/**
 * @file Reads comprehensive filesystem metadata for a file and emits XML.
 * @requires Scripting.FileSystemObject
 * @requires MSXML2.DOMDocument.3.0
 *
 * Usage: cscript //nologo getFileInfo.js <file>
 *
 * @example cscript //nologo getFileInfo.js report.xml
 * @example cscript //nologo getFileInfo.js C:\WINDOWS\NOTEPAD.EXE
 * @example cscript //nologo getFileInfo.js "C:\My Documents\report.txt"
 * @example cscript //nologo getFileInfo.js report.txt > metadata.xml
 *
 * Output: a file element with metadata attributes.
 * Size is in bytes. Dates use the system date format, as in earlier versions.
 * Extension excludes the dot; extensionless files have an empty extension.
 * Short names and timestamps depend on the filesystem.
 * Raw attributes are retained alongside decoded FSO attribute flags.
 * Windows 98 SE: requires the Scripting Runtime and MSXML 3.0.
 */

if (WScript.Arguments.Count() !== 1) {
    WScript.Echo("Usage: cscript //nologo getFileInfo.js <file>");
    WScript.Quit(1);
}

var fso = new ActiveXObject("Scripting.FileSystemObject");
var file = fso.GetFile(WScript.Arguments.Item(0));
var attributes = Number(file.Attributes);

// Scripting Runtime FileAttribute bitmask values.
var flags = [
    [1, "ReadOnly"], [2, "Hidden"], [4, "System"], [8, "Volume"],
    [16, "Directory"], [32, "Archive"], [1024, "Alias"], [2048, "Compressed"]
];

var names = [];
var knownMask = 0;
for (var i = 0; i < flags.length; i++) {
    knownMask |= flags[i][0];
    if (attributes & flags[i][0]) names.push(flags[i][1]);
}
if (attributes === 0) names.push("Normal");

var metadata = {
    name: file.Name,
    path: file.Path,
    size: file.Size,
    type: file.Type,
    attributes: attributes,
    modified: file.DateLastModified,
    shortName: file.ShortName,
    shortPath: file.ShortPath,
    created: file.DateCreated,
    accessed: file.DateLastAccessed,
    drive: file.Drive.Path,
    parentFolder: file.ParentFolder.Path,
    baseName: fso.GetBaseName(file.Name),
    extension: fso.GetExtensionName(file.Name),
    attributeNames: names.join(","),
    unknownAttributeBits: (attributes & ~knownMask) >>> 0
};

var doc = new ActiveXObject("MSXML2.DOMDocument.3.0");
var root = doc.createElement("file");
doc.appendChild(root);
for (var key in metadata) {
    if (Object.prototype.hasOwnProperty.call(metadata, key)) {
        root.setAttribute(key, String(metadata[key]));
    }
}
WScript.Echo(doc.xml);
