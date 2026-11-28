/**
 * @file Opens Explorer and verifies that getHwnd.js returns its HWND.
 * Reports expected and actual values as XML.
 * @example cscript //nologo tests\getHwnd.test.wsf
 * @requires helpers/xml.js
 * @requires tests/report.js
 */

var report = newReport("getHwnd");
var shell = new ActiveXObject("Shell.Application");
var fso = new ActiveXObject("Scripting.FileSystemObject");
var folder = fso.GetAbsolutePathName("hwnd-test-fixture");
fso.CreateFolder(folder);
xmlComment(report, report.documentElement, "Open Explorer before executing getHwnd.js");
xmlElement(report, report.documentElement, "fixture", folder);
shell.Explore(folder);

var hwnd = null;
var explorer = null;
for (var attempt = 0; attempt < 60 && hwnd === null; attempt++) {
    var windows = shell.Windows();
    for (var i = 0; i < windows.Count; i++) {
        var win = windows.Item(i);
        try {
            if (String(win.Document.Folder.Self.Path).toLowerCase() === folder.toLowerCase()) {
                hwnd = String(win.HWND);
                explorer = win;
                break;
            }
        } catch (e) {
            // Other Shell windows may not expose a folder document.
        }
    }
    if (hwnd === null) WScript.Sleep(500);
}
if (check(report, "Explorer HWND", "nonzero integer", hwnd === null ? "not found" : hwnd,
        hwnd !== null && /^-?[1-9][0-9]*$/.test(hwnd))) {
    var result = runScript("getHwnd.js", []);
    check(report, "exit code", 0, result.code);
    var actual = xmlElement(report, report.documentElement, "windows", null);
    var handles = result.output ? result.output.split(/\r?\n/) : [];
    for (var j = 0; j < handles.length; j++) {
        xmlElement(report, actual, "window", null, {hwnd: handles[j]});
    }
    check(report, "Explorer HWND returned", hwnd, handles.join(", "),
        xmlSelect(actual, "window[@hwnd='" + hwnd + "']").length === 1);
    if (result.errors) xmlElement(report, report.documentElement, "stderr", result.errors);
    explorer.Quit();
}
fso.DeleteFolder(folder);
finishReport(report);
