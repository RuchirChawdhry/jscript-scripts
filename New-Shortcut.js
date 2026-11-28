// Usage: cscript //nologo New-Shortcut.js link.lnk target.exe [arguments]
var shell = new ActiveXObject("WScript.Shell");
var fso = new ActiveXObject("Scripting.FileSystemObject");
var shortcut = shell.CreateShortcut(fso.GetAbsolutePathName(WScript.Arguments.Item(0)));
shortcut.TargetPath = WScript.Arguments.Item(1);
if (WScript.Arguments.Count() > 2) shortcut.Arguments = WScript.Arguments.Item(2);
shortcut.Save();
