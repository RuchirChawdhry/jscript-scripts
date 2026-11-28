/**
 * @file Shared Shell automation helpers for filesystem items and context menus.
 * @requires Shell.Application
 */

/**
 * Resolves a filesystem path to a Shell FolderItem.
 * @param {string} path Absolute filesystem path.
 * @returns {Object} Shell FolderItem.
 * @throws {Error} If the Shell cannot resolve the item.
 */
function shellItem(path) {
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    var shell = new ActiveXObject("Shell.Application");
    var absolute = fso.GetAbsolutePathName(path);
    var folder = shell.NameSpace(fso.GetParentFolderName(absolute));
    if (!folder) {
        folder = shell.NameSpace(absolute);
        if (!folder) throw new Error("Shell folder not found: " + absolute);
        return folder.Self;
    }
    var item = folder.ParseName(fso.GetFileName(absolute));
    if (!item) throw new Error("Shell item not found: " + absolute);
    return item;
}

/**
 * Removes accelerator markers from a localized Shell menu label.
 * @param {string} label Raw Shell verb name.
 * @returns {string} Display label without keyboard accelerators.
 */
function shellVerbLabel(label) {
    return label.replace(/&&/g, "\x01").replace(/&/g, "").replace(/\x01/g, "&");
}

function contextMenuXml(path) {
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    path = fso.GetAbsolutePathName(path);
    var verbs = shellItem(path).Verbs();
    var items = [];
    for (var i = 0; i < verbs.Count; i++) {
        var name = String(verbs.Item(i).Name);
        if (name !== "") items.push({index: i, name: name, label: shellVerbLabel(name)});
    }
    var doc = newXml("contextMenu");
    doc.documentElement.setAttribute("path", path);
    xmlArray(doc, doc.documentElement, "items", items);
    return doc.xml;
}

function controlPanelXml() {
    var fso = new ActiveXObject("Scripting.FileSystemObject");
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
    return doc.xml;
}

function invokeContextMenuXml(path, index) {
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    path = fso.GetAbsolutePathName(path);
    index = Number(index);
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
    return doc.xml;
}

function invokeShellVerbXml(path, verb, args) {
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    path = fso.GetAbsolutePathName(path);
    var shell = new ActiveXObject("Shell.Application");
    shell.ShellExecute(path, args, fso.GetParentFolderName(path), verb, 1);
    var doc = newXml("shellVerbInvocation");
    xmlValue(doc, doc.documentElement, "path", path);
    xmlValue(doc, doc.documentElement, "verb", verb);
    xmlValue(doc, doc.documentElement, "arguments", args);
    xmlValue(doc, doc.documentElement, "dispatched", true);
    return doc.xml;
}
