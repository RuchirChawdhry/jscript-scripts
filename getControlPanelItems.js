/**
 * @file Enumerates items in the Control Panel Shell namespace (CSIDL_CONTROLS).
 * @example cscript //nologo getControlPanelItems.js
 * @requires Shell.Application
 * @requires helpers/xml.js
 */

var fso = new ActiveXObject("Scripting.FileSystemObject");
var scriptDir = fso.GetParentFolderName(WScript.ScriptFullName);
var helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\xml.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);

var shell = new ActiveXObject("Shell.Application");
var folder = shell.NameSpace(3);
var entries = folder.Items();
var items = [];
for (var i = 0; i < entries.Count; i++) {
    var item = entries.Item(i);
    items.push({
        name: String(item.Name),
        path: String(item.Path),
        isFolder: Boolean(item.IsFolder),
        isFileSystem: Boolean(item.IsFileSystem)
    });
}
var doc = newXml("controlPanel");
xmlArray(doc, doc.documentElement, "items", items);
WScript.Echo(doc.xml);
