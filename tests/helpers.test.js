/**
 * @file Integration tests for standalone JScript utilities.
 * Creates temporary filesystem, registry and environment fixtures.
 * @example cscript //nologo tests\helpers.test.wsf
 * @requires helpers/xml.js
 * @requires tests/report.js
 */

var report = newReport("helpers");
var fso = new ActiveXObject("Scripting.FileSystemObject");
var shell = new ActiveXObject("WScript.Shell");
var dir = fso.BuildPath(fso.GetSpecialFolder(2), fso.GetTempName());
fso.CreateFolder(dir);
var reg = "HKCU\\Software\\JScriptScriptsTest\\";
var process = shell.Environment("PROCESS");

/**
 * Runs a script and records its exit-code assertion.
 * @param {string} name Script path.
 * @param {Array.<string>} args Command-line arguments.
 * @returns {string} Standard output with trailing whitespace removed.
 * @throws {Error} If the subprocess exits unsuccessfully.
 */
function invoke(name, args) {
    var result = runScript(name, args);
    if (!check(report, name + " exit code", 0, result.code)) {
        xmlElement(report, report.documentElement, "stderr", result.errors);
        throw new Error(name + " failed");
    }
    return result.output;
}

try {
    var file = fso.BuildPath(dir, "example.xml");
    var doc = newXml("root");
    xmlElement(doc, doc.documentElement, "item", "hello", {id: 1});
    xmlSave(doc, file);
    var output = invoke("getXml.js", [file, "/root/item"]);
    check(report, "XPath output", "hello", parseXml(output).documentElement.text);

    var subdir = fso.CreateFolder(fso.BuildPath(dir, "A & B"));
    var extensionless = fso.CreateTextFile(fso.BuildPath(dir, "README"));
    extensionless.Close();
    var listing = parseXml(invoke("getChildItem.js", [dir]));
    check(report, "directory path", dir, listing.documentElement.getAttribute("path"));
    check(report, "file count", 2, xmlSelect(listing, "/directory/items/item[type='file']").length);
    check(report, "folder count", 1, xmlSelect(listing, "/directory/items/item[type='directory']").length);
    var listedFile = listing.selectSingleNode("/directory/items/item[name='example.xml' and type='file']");
    check(report, "listed file path", file, listedFile.selectSingleNode("path").text);
    check(report, "listed file size", fso.GetFile(file).Size, listedFile.selectSingleNode("size").text);
    check(report, "file extension", "xml", listedFile.selectSingleNode("extension").text);
    var extensionlessFile = listing.selectSingleNode("/directory/items/item[name='README' and type='file']");
    check(report, "extensionless file node", 1, xmlSelect(extensionlessFile, "extension").length);
    check(report, "extensionless file value", "", extensionlessFile.selectSingleNode("extension").text);
    var listedFolder = listing.selectSingleNode("/directory/items/item[name='A & B' and type='directory']");
    check(report, "directory has no extension node", 0, xmlSelect(listedFolder, "extension").length);
    check(report, "listed folder path and XML escaping", subdir.Path, listedFolder.selectSingleNode("path").text);

    check(report, "directory item count", 3, xmlSelect(listing, "/directory/items/item").length);
    var emptyListing = parseXml(invoke("getChildItem.js", [subdir.Path]));
    check(report, "empty collection container", 1, xmlSelect(emptyListing, "/directory/items").length);
    check(report, "empty item count", 0, xmlSelect(emptyListing, "/directory/items/item").length);

    var info = parseXml(invoke("getFileInfo.js", [file])).documentElement;
    check(report, "file name", "example.xml", info.getAttribute("name"));
    var nativeFile = fso.GetFile(file);
    check(report, "file size", nativeFile.Size, info.getAttribute("size"));
    check(report, "file path", nativeFile.Path, info.getAttribute("path"));
    check(report, "file type", nativeFile.Type, info.getAttribute("type"));
    check(report, "file attributes", nativeFile.Attributes, info.getAttribute("attributes"));
    check(report, "file short name", nativeFile.ShortName, info.getAttribute("shortName"));
    check(report, "file short path", nativeFile.ShortPath, info.getAttribute("shortPath"));
    check(report, "file created", String(nativeFile.DateCreated), info.getAttribute("created"));
    check(report, "file modified", String(nativeFile.DateLastModified), info.getAttribute("modified"));
    check(report, "file accessed present", true, String(info.getAttribute("accessed")).length > 0 && info.getAttributeNode("accessed") !== null);
    check(report, "file drive", nativeFile.Drive.Path, info.getAttribute("drive"));
    check(report, "file parent folder", nativeFile.ParentFolder.Path, info.getAttribute("parentFolder"));
    check(report, "file base name", "example", info.getAttribute("baseName"));
    check(report, "file extension", "xml", info.getAttribute("extension"));

    var noExtension = fso.BuildPath(dir, "README");
    var attrFile = fso.GetFile(noExtension);
    var originalAttributes = attrFile.Attributes;
    attrFile.Attributes = originalAttributes | 2 | 32;
    try {
        var attrInfo = parseXml(invoke("getFileInfo.js", [noExtension])).documentElement;
        check(report, "extensionless file info", "", attrInfo.getAttribute("extension"));
        var decoded = "," + attrInfo.getAttribute("attributeNames") + ",";
        check(report, "hidden attribute decoded", true, decoded.indexOf(",Hidden,") !== -1);
        check(report, "archive attribute decoded", true, decoded.indexOf(",Archive,") !== -1);
        check(report, "unknown attribute bits present", true, /^\d+$/.test(attrInfo.getAttribute("unknownAttributeBits")));
    } finally {
        attrFile.Attributes = originalAttributes;
    }
    check(report, "missing file info argument", 1, runScript("getFileInfo.js", []).code);

    process("JSCRIPT_TEST") = "present";
    output = invoke("getEnvironment.js", ["PROCESS"]);
    var present = ("\n" + output.replace(/\r/g, "") + "\n").indexOf("\nJSCRIPT_TEST=present\n") !== -1;
    check(report, "environment variable", "JSCRIPT_TEST=present", present ? "JSCRIPT_TEST=present" : "missing");

    shell.RegWrite(reg + "Example", "hello", "REG_SZ");
    check(report, "registry value", "hello", invoke("getRegistryValue.js", [reg + "Example"]));

    check(report, "Desktop folder", shell.SpecialFolders("Desktop"), invoke("getSpecialFolder.js", ["Desktop"]));

    var folders = parseXml(invoke("getSpecialFolders.js", []));
    check(report, "special folder count", 16, xmlSelect(folders, "/specialFolders/items/item").length);
    var desktop = folders.selectSingleNode("/specialFolders/items/item[name='Desktop']");
    check(report, "Desktop available", "true", desktop.selectSingleNode("available").text);
    check(report, "Desktop path in collection", shell.SpecialFolders("Desktop"), desktop.selectSingleNode("path").text);
    check(report, "available folders have paths", 0, xmlSelect(folders, "/specialFolders/items/item[available='true' and not(path)]").length);
    check(report, "unavailable folders omit paths", 0, xmlSelect(folders, "/specialFolders/items/item[available='false' and path]").length);

    var helpDir = fso.CreateFolder(fso.BuildPath(dir, "help fixture"));
    var helpSub = fso.CreateFolder(fso.BuildPath(helpDir.Path, "nested"));
    var topicFile = fso.CreateTextFile(fso.BuildPath(helpDir.Path, "intro.htm"));
    topicFile.Write("<html><head><title>Getting &amp; Started &#33;</title></head></html>");
    topicFile.Close();
    topicFile = fso.CreateTextFile(fso.BuildPath(helpSub.Path, "details.html"));
    topicFile.Write("<html><body>Untitled topic</body></html>");
    topicFile.Close();
    topicFile = fso.CreateTextFile(fso.BuildPath(helpDir.Path, "style.css"));
    topicFile.Close();
    var topics = parseXml(invoke("getHelpTopics.js", [helpDir.Path]));
    check(report, "help topic count", 2, xmlSelect(topics, "/helpTopics/items/item").length);
    check(report, "help topic decoded title", "Getting & Started !", topics.selectSingleNode("/helpTopics/items/item[path='intro.htm']/title").text);
    check(report, "nested untitled topic", 1, xmlSelect(topics, "/helpTopics/items/item[path='nested/details.html' and not(title)]").length);
    check(report, "missing help file rejected", 1, runScript("getHelpTopics.js", [fso.BuildPath(dir, "missing.chm")]).code);

    var textPath = fso.BuildPath(dir, "new text.txt");
    invoke("newTextFile.js", [textPath, "RetroDevMCP", "Second line", "", "Fourth line"]);
    var createdText = fso.OpenTextFile(textPath, 1);
    check(report, "text file lines and CRLF", "RetroDevMCP\r\nSecond line\r\n\r\nFourth line\r\n", createdText.ReadAll());
    createdText.Close();
    invoke("newTextFile.js", [textPath, "Replacement"]);
    createdText = fso.OpenTextFile(textPath, 1);
    check(report, "text file overwrite", "Replacement\r\n", createdText.ReadAll());
    createdText.Close();
    invoke("newTextFile.js", [textPath]);
    check(report, "empty text file", 0, fso.GetFile(textPath).Size);
    check(report, "missing text file path rejected", 1, runScript("newTextFile.js", []).code);

    var wscPath = fso.BuildPath(dir, "test component.wsc");
    var wscSource = fso.BuildPath(dir, "component.js");
    var wscCode = fso.CreateTextFile(wscSource);
    wscCode.Write("function Add(a,b) { return Number(a)+Number(b); }\r\n" +
        "function Less(a,b) { return Number(a)<Number(b); }\r\n" +
        "function Version() { return '1.0'; }\r\n");
    wscCode.Close();
    var clsid = "{7BC54801-B89A-476E-9311-C5FBAE910E2D}";
    var wscArgs = [wscPath, "JScriptScripts.Test", "Math & utilities", "1.0", clsid,
        wscSource, "Add(a,b)", "Less(a,b)", "Version()"];
    invoke("newScriptComponent.js", wscArgs);
    var wscDoc = loadXml(wscPath);
    check(report, "WSC ProgID", "JScriptScripts.Test", wscDoc.selectSingleNode("/component/registration").getAttribute("progid"));
    check(report, "WSC description XML escaping", "Math & utilities", wscDoc.selectSingleNode("/component/registration").getAttribute("description"));
    check(report, "WSC CLSID", clsid, wscDoc.selectSingleNode("/component/registration").getAttribute("classid"));
    check(report, "WSC public method count", 3, xmlSelect(wscDoc, "/component/public/method").length);
    check(report, "WSC parameter order", "b", wscDoc.selectSingleNode("/component/public/method[@name='Add']/parameter[2]").getAttribute("name"));
    check(report, "WSC zero parameters", 0, xmlSelect(wscDoc, "/component/public/method[@name='Version']/parameter").length);
    var wscObject = GetObject("script:" + wscPath);
    check(report, "WSC real COM Add", 5, wscObject.Add(2,3));
    check(report, "WSC real COM Less", true, wscObject.Less(2,3));
    check(report, "WSC real COM Version", "1.0", wscObject.Version());
    wscObject = null;
    check(report, "WSC overwrite rejected", 1, runScript("newScriptComponent.js", wscArgs).code);
    var invalidWsc = fso.BuildPath(dir, "invalid.wsc");
    check(report, "invalid WSC signature rejected", 1, runScript("newScriptComponent.js",
        [invalidWsc, "JScriptScripts.Test", "Test", "1.0", "-", wscSource, "Bad(a,a)"]).code);
    check(report, "invalid WSC not created", false, fso.FileExists(invalidWsc));

    var link = fso.BuildPath(dir, "example.lnk");
    var target = shell.ExpandEnvironmentStrings("%SystemRoot%") + "\\System32\\cmd.exe";
    invoke("newShortcut.js", [link, target, "/c exit 0"]);
    var shortcut = shell.CreateShortcut(link);
    check(report, "shortcut target", target, shortcut.TargetPath);
    check(report, "shortcut arguments", "/c exit 0", shortcut.Arguments);

    check(report, "command exit code", 7, runScript("invokeCommand.js", ["cmd.exe /c exit 7"]).code);
} catch (e) {
    check(report, "unexpected error", "none", e.message, false);
} finally {
    fso.DeleteFolder(dir, true);
    process.Remove("JSCRIPT_TEST");
    try { shell.RegDelete(reg + "Example"); shell.RegDelete(reg); } catch (e) {}
}
finishReport(report);
