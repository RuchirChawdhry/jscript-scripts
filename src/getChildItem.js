/**
 * @file Lists immediate subdirectories and files as XML.
 * @example cscript //nologo src\getChildItem.js "C:\Windows"
 * @requires Scripting.FileSystemObject
 * @requires helpers/xml.js
 */

var fso = new ActiveXObject("Scripting.FileSystemObject");
var scriptDir = fso.GetParentFolderName(WScript.ScriptFullName);
var helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\xml.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);
var helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\filesystem.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);

WScript.Echo(childItemsXml(WScript.Arguments.Item(0)));
