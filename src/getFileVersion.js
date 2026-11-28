/**
 * @file Returns the version resource of a file as XML.
 * @example cscript //nologo src\getFileVersion.js "C:\Windows\System32\kernel32.dll"
 * @requires Scripting.FileSystemObject
 * @requires helpers/xml.js
 */

var fso = new ActiveXObject("Scripting.FileSystemObject");
var scriptDir = fso.GetParentFolderName(WScript.ScriptFullName);
var helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\xml.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);

var path = fso.GetAbsolutePathName(WScript.Arguments.Item(0));
var doc = newXml("fileVersion");
xmlValue(doc, doc.documentElement, "path", path);
xmlValue(doc, doc.documentElement, "version", fso.GetFileVersion(path));
WScript.Echo(doc.xml);
