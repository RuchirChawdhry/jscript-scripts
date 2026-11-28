/**
 * @file Invokes an enumerated context-menu verb by its zero-based Shell index.
 * @example cscript //nologo invokeContextMenu.js "C:\Windows" 0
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
var shellHelper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\shell.js"), 1);
var shellSource = shellHelper.ReadAll();
shellHelper.Close();
eval(shellSource);

var path = fso.GetAbsolutePathName(WScript.Arguments.Item(0));
var index = Number(WScript.Arguments.Item(1));
var verbs = shellItem(path).Verbs();
if (index !== Math.floor(index) || index < 0 || index >= verbs.Count)
    throw new Error("Invalid context-menu index");
var verb = verbs.Item(index);
var name = String(verb.Name);
if (!name) throw new Error("Index identifies a menu separator");
verb.DoIt();
var doc = newXml("contextMenuInvocation");
xmlValue(doc, doc.documentElement, "path", path);
xmlValue(doc, doc.documentElement, "index", index);
xmlValue(doc, doc.documentElement, "name", name);
xmlValue(doc, doc.documentElement, "dispatched", true);
WScript.Echo(doc.xml);
