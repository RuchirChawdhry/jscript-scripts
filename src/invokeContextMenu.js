/**
 * @file Invokes an enumerated context-menu verb by its zero-based Shell index.
 * @example cscript //nologo src\invokeContextMenu.js "C:\Windows" 0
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

WScript.Echo(invokeContextMenuXml(WScript.Arguments.Item(0), WScript.Arguments.Item(1)));
