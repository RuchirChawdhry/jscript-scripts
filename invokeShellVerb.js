/**
 * @file Dispatches a canonical Shell verb using ShellExecute.
 * @example cscript //nologo invokeShellVerb.js "C:\Windows" open
 * @requires Shell.Application
 * @requires helpers/xml.js
 */

var fso = new ActiveXObject("Scripting.FileSystemObject");
var scriptDir = fso.GetParentFolderName(WScript.ScriptFullName);
var helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\xml.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);

var path = fso.GetAbsolutePathName(WScript.Arguments.Item(0));
var verb = WScript.Arguments.Item(1);
var args = WScript.Arguments.Count() > 2 ? WScript.Arguments.Item(2) : "";
var shell = new ActiveXObject("Shell.Application");
shell.ShellExecute(path, args, fso.GetParentFolderName(path), verb, 1);
var doc = newXml("shellVerbInvocation");
xmlValue(doc, doc.documentElement, "path", path);
xmlValue(doc, doc.documentElement, "verb", verb);
xmlValue(doc, doc.documentElement, "arguments", args);
xmlValue(doc, doc.documentElement, "dispatched", true);
WScript.Echo(doc.xml);
