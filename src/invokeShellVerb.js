/**
 * @file Dispatches a canonical Shell verb using ShellExecute.
 * @example cscript //nologo src\invokeShellVerb.js "C:\Windows" open
 * @requires Shell.Application
 * @requires helpers/xml.js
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

WScript.Echo(invokeShellVerbXml(WScript.Arguments.Item(0), WScript.Arguments.Item(1), WScript.Arguments.Count() > 2 ? WScript.Arguments.Item(2) : ""));
