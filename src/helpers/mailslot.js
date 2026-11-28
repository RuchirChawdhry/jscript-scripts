/**
 * @file Shared local mailslot names and byte encoding utilities.
 */
/**
 * @param {string} name Simple ASCII slot name.
 * @returns {string} Local mailslot path.
 */
function mailslotPath(name) {
    if (!/^[A-Za-z0-9_.-]{1,100}$/.test(name)) throw new Error("Invalid local mailslot name");
    return "\\\\.\\mailslot\\" + name;
}
/**
 * @param {string} text Nonempty XML-safe ASCII message, up to 4096 bytes.
 * @returns {string} Lowercase hexadecimal wire bytes.
 */
function mailslotHex(text) {
    if (!/^[\x09\x0a\x0d\x20-\x7e]{1,4096}$/.test(text))
        throw new Error("Message must contain 1 to 4096 ASCII text bytes");
    var hex = "";
    for (var i = 0; i < text.length; i++) hex += ("0" + text.charCodeAt(i).toString(16)).slice(-2);
    return hex;
}
/**
 * @param {string} hex Received wire bytes.
 * @returns {?string} ASCII text, or null for binary data.
 */
function mailslotText(hex) {
    var text = "";
    for (var i = 0; i < hex.length; i += 2) text += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
    return /^[\x09\x0a\x0d\x20-\x7e]*$/.test(text) ? text : null;
}

/** Writes ASCII text to an existing local slot; returns the submitted byte count. */
function sendMailslot(name, text) {
    var path = mailslotPath(name);
    var hex = mailslotHex(text);
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    var stream = fso.OpenTextFile(path, 8, false, 0);
    try { stream.Write(text); } finally { stream.Close(); }
    return hex.length / 2;
}
