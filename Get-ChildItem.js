// Usage: cscript //nologo Get-ChildItem.js directory
var fso = new ActiveXObject("Scripting.FileSystemObject");
var folder = fso.GetFolder(WScript.Arguments.Item(0));
var folders = new Enumerator(folder.SubFolders);
var files = new Enumerator(folder.Files);
for (; !folders.atEnd(); folders.moveNext()) WScript.Echo(folders.item().Path);
for (; !files.atEnd(); files.moveNext()) WScript.Echo(files.item().Path);
