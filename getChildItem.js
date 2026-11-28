/**
 * @file Lists immediate subdirectories and files as XML.
 * @example cscript //nologo getChildItem.js "C:\Windows"
 * @requires Scripting.FileSystemObject
 * @requires helpers/xml.js
 */

var fso = new ActiveXObject("Scripting.FileSystemObject");

// Load the shared helper relative to this script, not the current directory.
var helper = fso.OpenTextFile(fso.BuildPath(
    fso.GetParentFolderName(WScript.ScriptFullName), "helpers\\xml.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);

var folder = fso.GetFolder(WScript.Arguments.Item(0));
var items = [];

var folders = new Enumerator(folder.SubFolders);
for (; !folders.atEnd(); folders.moveNext()) {
    var item = folders.item();
    items.push({
        name: item.Name,
        type: "directory",
        path: item.Path
    });
}

var files = new Enumerator(folder.Files);
for (; !files.atEnd(); files.moveNext()) {
    var file = files.item();
    items.push({
        name: file.Name,
        type: "file",
        path: file.Path,
        extension: fso.GetExtensionName(file.Name),
        size: file.Size
    });
}

var doc = newXml("directory");
var root = doc.documentElement;
root.setAttribute("path", folder.Path);
xmlArray(doc, root, "items", items);

WScript.Echo(doc.xml);
