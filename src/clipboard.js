/**
 * @file Reads, writes or clears clipboard text using MSHTML clipboardData.
 * @requires htmlfile (MSHTML / Internet Explorer runtime)
 *
 * Usage: cscript //nologo src\clipboard.js get
 *        cscript //nologo src\clipboard.js set <text|--stdin>
 *        cscript //nologo src\clipboard.js clear
 *
 * get writes clipboard text to stdout without adding a newline.
 * set replaces clipboard text. --stdin reads all redirected input.
 * clear calls clearData("Text"). Clipboard access is session-specific
 * and can be restricted by MSHTML security settings.
 *
 * @example cscript //nologo src\clipboard.js get
 * @example cscript //nologo src\clipboard.js set "Hello from JScript"
 * @example type report.txt | cscript //nologo src\clipboard.js set --stdin
 * @example cscript //nologo src\clipboard.js get > report.txt
 * @example cscript //nologo src\clipboard.js clear
 *
 * Windows 98 SE: depends on the installed MSHTML clipboardData interface.
 * Uses the Text format; other clipboard formats are not exposed here.
 */

var args = WScript.Arguments;
var usage = "Usage: cscript //nologo src\\clipboard.js get | set <text|--stdin> | clear";

if (!args.Count()) {
    WScript.StdErr.WriteLine(usage);
    WScript.Quit(1);
}

var action = args.Item(0).toLowerCase();
var actions = {
    get: function (clipboard) {
        var text = clipboard.getData("Text");
        if (text !== null && typeof text !== "undefined") {
            WScript.StdOut.Write(String(text));
        }
    },
    set: function (clipboard) {
        var text = args.Item(1) === "--stdin" ? WScript.StdIn.ReadAll() : args.Item(1);
        if (!clipboard.setData("Text", text)) throw new Error("Clipboard write failed");
    },
    clear: function (clipboard) {
        if (!clipboard.clearData("Text")) throw new Error("Clipboard clear failed");
    }
};

if (!Object.prototype.hasOwnProperty.call(actions, action) ||
        args.Count() !== (action === "set" ? 2 : 1)) {
    WScript.StdErr.WriteLine(usage);
    WScript.Quit(1);
}

try {
    var doc = new ActiveXObject("htmlfile");
    actions[action](doc.parentWindow.clipboardData);
} catch (e) {
    WScript.StdErr.WriteLine("clipboard: " + e.message);
    WScript.Quit(1);
}
