/**
 * @file Creates a local mailslot and receives a bounded number of messages.
 * @example cscript //nologo src\readMailslot.js retro 3 10000
 * @requires native/mailslot.exe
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
    WScript.Echo("Usage: cscript //nologo src\\readMailslot.js <name> [count=1] [timeoutMs=10000]");
    WScript.Quit(0);
}
try {
    if (args.Count() < 1 || args.Count() > 3) throw new Error("Usage: readMailslot.js <name> [count] [timeoutMs]");
    var name = args.Item(0);
    mailslotPath(name);
    var count = args.Count() > 1 ? Number(args.Item(1)) : 1;
    var timeout = args.Count() > 2 ? Number(args.Item(2)) : 10000;
    if (count !== Math.floor(count) || count < 1 || count > 100 ||
        timeout !== Math.floor(timeout) || timeout < 1 || timeout > 60000)
        throw new Error("Count must be 1..100; timeoutMs must be 1..60000");
    var exe = fso.BuildPath(fso.GetParentFolderName(scriptDir), "native\\mailslot.exe");
    var shell = new ActiveXObject("WScript.Shell");
    var child = shell.Exec('"' + exe + '" receive ' + name + " " + count + " " + timeout);
    var items = [];
    if (!child.StdOut.AtEndOfStream && child.StdOut.ReadLine() === "READY") {
        WScript.StdErr.WriteLine("READY");
        while (!child.StdOut.AtEndOfStream) {
            var line = child.StdOut.ReadLine();
            if (!/^DATA (?:[0-9a-f]{2})*$/.test(line)) throw new Error("Invalid native response: " + line);
            var hex = line.substr(5);
            var item = {index: items.length, bytes: hex.length / 2, hex: hex};
            var text = mailslotText(hex);
            if (text !== null) item.message = text;
            items.push(item);
        }
    }
    var errors = child.StdErr.ReadAll();
    while (child.Status === 0) WScript.Sleep(10);
    var code = child.ExitCode;
    if (code === 0 && items.length !== count) code = 1;
    var doc = newXml("mailslotRead");
    var root = doc.documentElement;
    xmlValue(doc, root, "name", name);
    xmlValue(doc, root, "requestedCount", count);
    xmlValue(doc, root, "receivedCount", items.length);
    xmlValue(doc, root, "status", code === 0 ? "complete" : (code === 2 ? "timeout" : "error"));
    xmlArray(doc, root, "items", items);
    if (errors) xmlValue(doc, root, "error", errors);
    WScript.Echo(doc.xml);
    WScript.Quit(code);
} catch (e) {
    WScript.StdErr.WriteLine("readMailslot: " + e.message);
    WScript.Quit(1);
}
