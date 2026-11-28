/**
 * @file Enumerates Shell automation verbs for a filesystem item.
 * @example cscript //nologo src\getContextMenu.js "C:\Windows\notepad.exe"
 * @requires Shell.Application
 * @requires helpers/xml.js
 * @requires helpers/shell.js
 */

var fso = new ActiveXObject("Scripting.FileSystemObject");
var scriptDir = fso.GetParentFolderName(WScript.ScriptFullName);
var helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\xml.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);
var helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\shell.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);

WScript.Echo(contextMenuXml(WScript.Arguments.Item(0)));
