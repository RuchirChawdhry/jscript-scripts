/**
 * @file Stock JScript mailslot wire probes. No native sender or bridge.
 * @example cscript //nologo tests\mailslotWireProbe.js line slot
 */
var mode = WScript.Arguments.Item(0);
var name = WScript.Arguments.Item(1);
var path = "\\\\.\\mailslot\\" + name;
var stage = "start";
try {
    // Redirected stdout must contain only the test payload.
    if (mode === "stdoutWrite") {
        WScript.StdOut.Write("Alpha");
        WScript.StdOut.Write("Beta");
    } else if (mode === "stdoutLine") {
        WScript.StdOut.WriteLine("Alpha");
        WScript.StdOut.WriteLine("Beta");
    } else if (mode === "echo") {
        WScript.Echo("Alpha");
    } else if (mode === "stdoutUnicode") {
        WScript.StdOut.Write("A\u00e9\u20ac\u4e2d\u0939\ud83d\ude00Z");
    } else {
        var fso = new ActiveXObject("Scripting.FileSystemObject");
        var encoding = mode === "unicode" ? -1 : (mode === "defaultEncoding" ? -2 : 0);
        stage = "OpenTextFile(8,false," + encoding + ")";
        var stream = fso.OpenTextFile(path, 8, false, encoding);
        stage = "Write";
        if (mode === "line") {
            stream.WriteLine("Alpha");
        } else if (mode === "twoLines") {
            stream.WriteLine("Alpha");
            stream.WriteLine("Beta");
        } else if (mode === "mixed") {
            stream.Write("Alpha");
            stream.WriteLine("Beta");
            stream.Write("Gamma");
        } else if (mode === "emptyLine") {
            stream.WriteLine("");
        } else if (mode === "size") {
            stream.Write(new Array(Number(WScript.Arguments.Item(2)) + 1).join("A"));
        } else if (mode === "unicode" || mode === "ansi" || mode === "defaultEncoding") {
            stream.Write("A\u00e9\u20ac\u4e2d\u0939\ud83d\ude00Z");
        } else {
            throw new Error("Unknown wire probe");
        }
        stage = "Close";
        stream.Close();
    }
    WScript.Quit(0);
} catch (e) {
    WScript.StdErr.WriteLine("STAGE=" + stage + "; HRESULT=0x" + (e.number >>> 0).toString(16) + "; " + e.message);
    WScript.Quit(1);
}
