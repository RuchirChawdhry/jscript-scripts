/**
 * @file Enumerates items in the Control Panel Shell namespace (CSIDL_CONTROLS).
 * @example cscript //nologo src\getControlPanelItems.js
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

WScript.Echo(controlPanelXml());
