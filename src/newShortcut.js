/**
 * @file Creates a Windows shortcut with a target and optional arguments.
 * @example cscript //nologo src\newShortcut.js example.lnk "C:\Windows\notepad.exe"
 * @requires WScript.Shell
 * @requires Scripting.FileSystemObject
 */

var shell = new ActiveXObject("WScript.Shell");
var fso = new ActiveXObject("Scripting.FileSystemObject");
var shortcut = shell.CreateShortcut(fso.GetAbsolutePathName(WScript.Arguments.Item(0)));
shortcut.TargetPath = WScript.Arguments.Item(1);
if (WScript.Arguments.Count() > 2) shortcut.Arguments = WScript.Arguments.Item(2);
shortcut.Save();
