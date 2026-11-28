/**
 * @file Integration tests for Shell inspection, invocation and PE metadata.
 * @example cscript //nologo tests\shellPe.test.wsf
 * @requires helpers/xml.js
 * @requires tests/report.js
 */
var report = newReport("shellPe");
var fso = new ActiveXObject("Scripting.FileSystemObject");
var wsh = new ActiveXObject("WScript.Shell");
var shell = new ActiveXObject("Shell.Application");
var fixture = fso.GetAbsolutePathName("shell-pe-test-fixture");
fso.CreateFolder(fixture);

/**
 * Runs a utility and parses its structured XML output.
 * @param {string} name Script filename.
 * @param {Array} args Command arguments.
 * @returns {Object} Parsed XML DOM.
 */
function invoke(name, args) {
    var result = runScript(name, args);
    if (!check(report, name + " exit code", 0, result.code,
            result.code === 0 && result.errors === "")) {
        xmlElement(report, report.documentElement, "stderr", result.errors);
        throw new Error(name + " failed");
    }
    return parseXml(result.output);
}

/**
 * Finds and closes the Explorer window opened for a fixture directory.
 * @param {string} path Expected folder.
 * @returns {boolean} Whether the window was observed.
 */
function observeExplorer(path) {
    for (var attempt = 0; attempt < 40; attempt++) {
        var windows = shell.Windows();
        for (var i = 0; i < windows.Count; i++) {
            var win = windows.Item(i);
            try {
                if (String(win.Document.Folder.Self.Path).toLowerCase() === path.toLowerCase()) {
                    win.Quit();
                    return true;
                }
            } catch (e) {}
        }
        WScript.Sleep(500);
    }
    return false;
}

try {
    var systemRoot = wsh.ExpandEnvironmentStrings("%SystemRoot%");
    var exe = systemRoot + "\\System32\\cmd.exe";
    var version = invoke("getFileVersion.js", [exe]);
    var value = version.selectSingleNode("/fileVersion/version").text;
    check(report, "file version value", fso.GetFileVersion(exe), value);
    check(report, "file version format", "four numeric components", value, /^\d+\.\d+\.\d+\.\d+$/.test(value));

    var panel = invoke("getControlPanelItems.js", []);
    var panelItems = xmlSelect(panel, "/controlPanel/items/item");
    check(report, "Control Panel item count", "positive", panelItems.length, panelItems.length > 0);
    check(report, "Control Panel records have names", panelItems.length,
        xmlSelect(panel, "/controlPanel/items/item[name and path and isFolder and isFileSystem]").length);

    var folderA = fso.CreateFolder(fso.BuildPath(fixture, "context")).Path;
    var folderB = fso.CreateFolder(fso.BuildPath(fixture, "verb")).Path;
    var menu = invoke("getContextMenu.js", [folderA]);
    var verbs = xmlSelect(menu, "/contextMenu/items/item");
    check(report, "context menu contains verbs", "positive", verbs.length, verbs.length > 0);
    var open = null;
    for (var i = 0; i < verbs.length; i++) {
        var item = verbs.item(i);
        var label = item.selectSingleNode("label").text.toLowerCase();
        if (label === "open") {
            open = item;
            break;
        }
    }
    if (check(report, "Explorer Open context menu verb", "present", open ? "present" : "missing")) {
        var index = open.selectSingleNode("index").text;
        var context = invoke("invokeContextMenu.js", [folderA, index]);
        check(report, "context menu dispatched", "true", context.selectSingleNode("/contextMenuInvocation/dispatched").text);
        check(report, "context menu opens Explorer", true, observeExplorer(folderA));
    }
    var verb = invoke("invokeShellVerb.js", [folderB, "open"]);
    check(report, "Shell verb dispatched", "true", verb.selectSingleNode("/shellVerbInvocation/dispatched").text);
    check(report, "Shell verb opens Explorer", true, observeExplorer(folderB));

    var binaries = [
        {path: exe, format: "PE32+", machine: "0x8664"},
        {path: systemRoot + "\\SysWOW64\\cmd.exe", format: "PE32", machine: "0x014c"}
    ];
    for (var b = 0; b < binaries.length; b++) {
        var binary = binaries[b];
        var pe = invoke("getPeHeader.js", [binary.path]);
        check(report, binary.format + " DOS signature", "MZ", pe.selectSingleNode("/peHeader/dosHeader/signature").text);
        check(report, binary.format + " PE signature", "PE", pe.selectSingleNode("/peHeader/coffHeader/signature").text);
        check(report, binary.format + " format", binary.format, pe.selectSingleNode("/peHeader/optionalHeader/format").text);
        check(report, binary.format + " machine", binary.machine, pe.selectSingleNode("/peHeader/coffHeader/machine").text);
        check(report, binary.format + " file size", fso.GetFile(binary.path).Size, pe.selectSingleNode("/peHeader/fileSize").text);
        var sections = xmlSelect(pe, "/peHeader/sections/item");
        check(report, binary.format + " section count", pe.selectSingleNode("/peHeader/coffHeader/numberOfSections").text, sections.length);
        check(report, binary.format + " nonempty sections", "positive", sections.length, sections.length > 0);
        var directories = xmlSelect(pe, "/peHeader/dataDirectories/item");
        check(report, binary.format + " data directory count", pe.selectSingleNode("/peHeader/optionalHeader/numberOfRvaAndSizes").text, directories.length);
    }
    var badPath = fso.BuildPath(fixture, "invalid.exe");
    var bad = fso.CreateTextFile(badPath);
    bad.Write("not a PE");
    bad.Close();
    var invalid = runScript("getPeHeader.js", [badPath]);
    check(report, "invalid PE rejected", 1, invalid.code);
} catch (e) {
    check(report, "unexpected error", "none", e.message, false);
} finally {
    fso.DeleteFolder(fixture, true);
}
finishReport(report);
