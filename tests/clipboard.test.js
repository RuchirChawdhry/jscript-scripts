/** Integration tests against the actual session clipboard. Run only in isolated CI. */
var report = newReport("clipboard");
var shell = new ActiveXObject("WScript.Shell");
try {
    var text = "RetroDevMCP clipboard test";
    var result = runScript("clipboard.js", ["set", text]);
    check(report, "set exit code", 0, result.code);
    var doc = new ActiveXObject("htmlfile");
    var clipboard = doc.parentWindow.clipboardData;
    check(report, "native clipboard contents", text, clipboard.getData("Text"));

    result = runScript("clipboard.js", ["get"]);
    check(report, "get exit code", 0, result.code);
    check(report, "get text", text, result.output);

    var multiline = "First line\r\nSecond line";
    var child = shell.Exec('"' + WScript.FullName + '" //nologo //E:JScript src\\clipboard.js set --stdin');
    child.StdIn.Write(multiline);
    child.StdIn.Close();
    child.StdOut.ReadAll();
    child.StdErr.ReadAll();
    check(report, "stdin set exit code", 0, child.ExitCode);
    check(report, "stdin clipboard contents", multiline, clipboard.getData("Text"));

    child = shell.Exec('"' + WScript.FullName + '" //nologo //E:JScript src\\clipboard.js get');
    var output = child.StdOut.ReadAll();
    child.StdErr.ReadAll();
    check(report, "get preserves multiline text", multiline, output);
    check(report, "get multiline exit code", 0, child.ExitCode);

    result = runScript("clipboard.js", ["clear"]);
    check(report, "clear exit code", 0, result.code);
    var cleared = clipboard.getData("Text");
    check(report, "clipboard text cleared", true, cleared === null || typeof cleared === "undefined" || cleared === "");
    result = runScript("clipboard.js", ["get"]);
    check(report, "get after clear exit code", 0, result.code);
    check(report, "get after clear output", "", result.output);

    check(report, "unknown action rejected", 1, runScript("clipboard.js", ["invalid"]).code);
    check(report, "missing set text rejected", 1, runScript("clipboard.js", ["set"]).code);
} catch (e) {
    check(report, "unexpected error", "none", e.message, false);
}
finishReport(report);
