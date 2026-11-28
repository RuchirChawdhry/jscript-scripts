/**
 * @file Lists HTML topics from a compiled HTML Help file or extracted directory.
 * @requires WScript.Shell, Scripting.FileSystemObject, helpers/xml.js
 * @requires hh.exe for CHM extraction
 *
 * Usage: cscript //nologo src\getHelpTopics.js <chm-file-or-directory>
 *
 * @example cscript //nologo src\getHelpTopics.js C:\WINDOWS\HELP\NOTEPAD.CHM
 * @example cscript //nologo src\getHelpTopics.js "C:\My Help\manual.chm"
 * @example cscript //nologo src\getHelpTopics.js C:\ExtractedHelp
 * @example cscript //nologo src\getHelpTopics.js manual.chm > topics.xml
 *
 * Output: /helpTopics/items/item, with path and optional title.
 * Paths are relative to the extracted help root, using forward slashes.
 * Includes HTML/HTM files, not necessarily entries in the help contents tree.
 * Reads titles using the system ANSI code page and common HTML entities.
 * Legacy WinHelp (.hlp) files are not supported.
 * Windows 98 SE: requires the installed HTML Help runtime and XML helper's MSXML.
 */

var fso = new ActiveXObject("Scripting.FileSystemObject");
var shell = new ActiveXObject("WScript.Shell");
var scriptDir = fso.GetParentFolderName(WScript.ScriptFullName);
var helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\xml.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);

/** Decodes common HTML entities in plain-text titles without executing HTML. */
function decodeTitle(text) {
    var entities = {amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " "};
    return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, function (match, key) {
        key = key.toLowerCase();
        if (key.charAt(0) !== "#") {
            return typeof entities[key] === "string" ? entities[key] : match;
        }
        var code = key.charAt(1) === "x"
            ? parseInt(key.substring(2), 16) : parseInt(key.substring(1), 10);
        if (code === 9 || code === 10 || code === 13 ||
                (code >= 32 && code <= 55295) || (code >= 57344 && code <= 65533)) {
            return String.fromCharCode(code);
        }
        if (code >= 65536 && code <= 1114111) {
            code -= 65536;
            return String.fromCharCode(55296 + (code >> 10), 56320 + (code & 1023));
        }
        return match;
    }).replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

/** Walks extracted HTML files recursively, recording paths and titles. */
function collectTopics(folder, prefix, items) {
    var files = new Enumerator(folder.Files);
    for (; !files.atEnd(); files.moveNext()) {
        var file = files.item();
        if (!/^(html|htm)$/i.test(fso.GetExtensionName(file.Name))) continue;
        var stream = fso.OpenTextFile(file.Path, 1);
        var html = stream.ReadAll();
        stream.Close();
        var match = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(html.replace(/<!--[\s\S]*?-->/g, ""));
        var item = {path: prefix + file.Name};
        if (match) item.title = decodeTitle(match[1]);
        items.push(item);
    }
    var folders = new Enumerator(folder.SubFolders);
    for (; !folders.atEnd(); folders.moveNext()) {
        var child = folders.item();
        collectTopics(child, prefix + child.Name + "/", items);
    }
}

var temp = null;
var exitCode = 0;
try {
    if (WScript.Arguments.Count() !== 1) {
        throw new Error("Usage: cscript //nologo src\\getHelpTopics.js <chm-file-or-directory>");
    }
    var input = fso.GetAbsolutePathName(WScript.Arguments.Item(0));
    var root;
    var compiled = !fso.FolderExists(input);
    if (!compiled) {
        root = fso.GetFolder(input);
    } else {
        if (!fso.FileExists(input) || !/\.chm$/i.test(input)) {
            throw new Error("Expected an existing CHM file or extracted help directory: " + input);
        }
        temp = fso.CreateFolder(fso.BuildPath(fso.GetSpecialFolder(2), fso.GetTempName())).Path;
        var copy = fso.BuildPath(temp, "help.chm");
        fso.CopyFile(input, copy);
        root = fso.CreateFolder(fso.BuildPath(temp, "topics"));
        // Use short paths when available for older hh.exe command-line parsers.
        var command = '"%windir%\\hh.exe" -decompile "' + root.ShortPath +
            '" "' + fso.GetFile(copy).ShortPath + '"';
        var code = shell.Run(command, 0, true);
        if (code !== 0) throw new Error("hh.exe exited with code " + code);
    }

    var items = [];
    collectTopics(root, "", items);
    if (compiled && items.length === 0) {
        throw new Error("CHM extraction produced no HTML topics");
    }
    items.sort(function (a, b) {
        return a.path < b.path ? -1 : a.path > b.path ? 1 : 0;
    });

    var doc = newXml("helpTopics");
    doc.documentElement.setAttribute("source", input);
    xmlArray(doc, doc.documentElement, "items", items);
    WScript.Echo(doc.xml);
} catch (e) {
    WScript.StdErr.WriteLine(e.message);
    exitCode = 1;
} finally {
    if (temp !== null) fso.DeleteFolder(temp, true);
}
WScript.Quit(exitCode);
