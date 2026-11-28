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
