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
var doc = newXml("directory");
var root = doc.documentElement;
root.setAttribute("path", folder.Path);

var folders = new Enumerator(folder.SubFolders);
for (; !folders.atEnd(); folders.moveNext()) {
    var item = folders.item();
    xmlElement(doc, root, "folder", null, {
        name: item.Name,
        path: item.Path
    });
}

var files = new Enumerator(folder.Files);
for (; !files.atEnd(); files.moveNext()) {
    var file = files.item();
    xmlElement(doc, root, "file", null, {
        name: file.Name,
        path: file.Path,
        size: file.Size
    });
}

WScript.Echo(doc.xml);
