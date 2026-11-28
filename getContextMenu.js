/**
 * @file Enumerates Shell automation verbs for a filesystem item.
 * @example cscript //nologo getContextMenu.js "C:\Windows\notepad.exe"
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
var verbs = shellItem(path).Verbs();
var items = [];
for (var i = 0; i < verbs.Count; i++) {
    var name = String(verbs.Item(i).Name);
    if (name !== "") items.push({index: i, name: name, label: shellVerbLabel(name)});
}
var doc = newXml("contextMenu");
doc.documentElement.setAttribute("path", path);
xmlArray(doc, doc.documentElement, "items", items);
WScript.Echo(doc.xml);
