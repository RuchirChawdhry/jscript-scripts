// Usage: cscript //nologo Get-FileInfo.js file
var fso = new ActiveXObject("Scripting.FileSystemObject");
var file = fso.GetFile(WScript.Arguments.Item(0));
var doc = new ActiveXObject("MSXML2.DOMDocument.3.0");
var root = doc.createElement("file");
doc.appendChild(root);
root.setAttribute("name", file.Name);
root.setAttribute("path", file.Path);
root.setAttribute("size", String(file.Size));
root.setAttribute("type", file.Type);
root.setAttribute("attributes", String(file.Attributes));
root.setAttribute("modified", String(file.DateLastModified));
WScript.Echo(doc.xml);
