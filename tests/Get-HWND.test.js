// Open a real Explorer window and verify that Get-HWND.js reports its handle.
var shell = new ActiveXObject("Shell.Application");
var wsh = new ActiveXObject("WScript.Shell");
var fso = new ActiveXObject("Scripting.FileSystemObject");
var folder = fso.BuildPath(fso.GetSpecialFolder(2), "hwnd-" + fso.GetTempName());
fso.CreateFolder(folder);
WScript.Echo("Opening Explorer: " + folder);
shell.Explore(folder);

var hwnd = null;
for (var attempt = 0; attempt < 60 && hwnd === null; attempt++) {
    var windows = shell.Windows();
    for (var i = 0; i < windows.Count; i++) {
        var win = windows.Item(i);
        try {
            if (String(win.Document.Folder.Self.Path).toLowerCase() === folder.toLowerCase()) {
                hwnd = String(win.HWND);
                break;
            }
        } catch (e) {
            // Ignore windows that do not expose a folder document.
        }
    }
    if (hwnd === null) WScript.Sleep(500);
}
if (hwnd === null || !/^-?[1-9][0-9]*$/.test(hwnd)) {
    WScript.Echo("FAIL: Explorer fixture did not expose a nonzero HWND.");
    WScript.Quit(1);
}

WScript.Echo("Expected Explorer HWND: " + hwnd);
WScript.Echo("Running Get-HWND.js:");
var child = wsh.Exec('"' + WScript.FullName + '" //nologo //E:JScript Get-HWND.js');
var output = child.StdOut.ReadAll();
var errors = child.StdErr.ReadAll();
WScript.Echo(output);
if (errors) WScript.Echo(errors);
if (child.ExitCode !== 0 || ("\n" + output.replace(/\r/g, "") + "\n").indexOf("\n" + hwnd + "\n") === -1) {
    WScript.Echo("FAIL: expected HWND " + hwnd);
    WScript.Quit(1);
}
WScript.Echo("PASS: found Explorer HWND " + hwnd);
