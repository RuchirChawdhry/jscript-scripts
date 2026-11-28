/** Shared filesystem metadata and text I/O; no script-host dependency. */
function fileInfoXml(path) {
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    var file = fso.GetFile(path);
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
    return doc.xml;
}

function childItemsXml(path) {
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    var folder = fso.GetFolder(path);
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
    return doc.xml;
}

function writeTextFile(path, text, overwrite, unicode) {
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    var file = fso.CreateTextFile(path, Boolean(overwrite), Boolean(unicode));
    try { file.Write(String(text)); } finally { file.Close(); }
}

function readTextFile(path, unicode) {
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    var file = fso.OpenTextFile(path, 1, false, unicode ? -1 : 0);
    try { return file.AtEndOfStream ? "" : file.ReadAll(); } finally { file.Close(); }
}
