/**
 * @file Lists immediate subdirectories and files, one absolute path per line.
 * @example cscript //nologo getChildItem.js "C:\Windows"
 * @requires Scripting.FileSystemObject
 */

var fso = new ActiveXObject("Scripting.FileSystemObject");
var folder = fso.GetFolder(WScript.Arguments.Item(0));
var folders = new Enumerator(folder.SubFolders);
var files = new Enumerator(folder.Files);
for (; !folders.atEnd(); folders.moveNext()) WScript.Echo(folders.item().Path);
for (; !files.atEnd(); files.moveNext()) WScript.Echo(files.item().Path);
