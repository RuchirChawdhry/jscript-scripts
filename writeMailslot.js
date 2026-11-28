/**
 * @file Sends text to an existing local Windows mailslot.
 * @example cscript //nologo writeMailslot.js retro "Hello"
 * @example type message.xml | cscript //nologo writeMailslot.js retro --stdin
 * @requires Scripting.FileSystemObject
 * @requires helpers/xml.js
 * @requires helpers/mailslot.js
 */
var fso = new ActiveXObject("Scripting.FileSystemObject");
var scriptDir = fso.GetParentFolderName(WScript.ScriptFullName);
var helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\xml.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);
helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\mailslot.js"), 1);
source = helper.ReadAll();
helper.Close();
eval(source);

var args = WScript.Arguments;
if (args.Count() === 1 && args.Item(0) === "--help") {
    WScript.Echo("Usage: writeMailslot.js <name> <message|--stdin>");
    WScript.Quit(0);
}
try {
    if (args.Count() !== 2) throw new Error("Usage: writeMailslot.js <name> <message|--stdin>");
    var name = args.Item(0);
    var path = mailslotPath(name);
    var message = args.Item(1) === "--stdin" ? WScript.StdIn.ReadAll() : args.Item(1);
    var hex = mailslotHex(message);
    // FSO append mode is the mode proven to work.
    var stream = fso.OpenTextFile(path, 8, false, 0);
    stream.Write(message);
    stream.Close();
    var doc = newXml("mailslotWrite");
    xmlValue(doc, doc.documentElement, "name", name);
    xmlValue(doc, doc.documentElement, "bytes", hex.length / 2);
    xmlValue(doc, doc.documentElement, "hex", hex);
    xmlValue(doc, doc.documentElement, "written", true);
    WScript.Echo(doc.xml);
} catch (e) {
    WScript.StdErr.WriteLine("writeMailslot: " + e.message);
    WScript.Quit(1);
}
