/**
 * @file Tests FSO append and write modes against independent native mailslots.
 * @example cscript //nologo tests\writeMailslot.test.wsf
 * @requires helpers/xml.js
 * @requires tests/report.js
 */
var report = newReport("writeMailslot");
var shell = new ActiveXObject("WScript.Shell");
var message = "Hello from JScript & XML";
var modes = [8, 2];
var successful = [];
var root = report.documentElement;
var experiments = xmlElement(report, root, "experiments");

for (var i = 0; i < modes.length; i++) {
    var mode = modes[i];
    var name = "jscript-test-" + new Date().getTime() + "-" + mode;
    var receiver = shell.Exec('powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File tests\\mailslotReceiver.ps1 ' + name);
    var ready = receiver.StdOut.ReadLine();
    var nativeOk = check(report, "native control mode " + mode, "READY", ready);
    var attempt = xmlElement(report, experiments, "item");
    xmlElement(report, attempt, "mode", mode);
    if (!nativeOk) {
        xmlElement(report, attempt, "receiverError", receiver.StdErr.ReadAll());
        continue;
    }
    var result = runScript("writeMailslot.js", [name, message, String(mode)]);
    var received = receiver.StdOut.ReadAll().replace(/\r?\n$/, "");
    var receiverError = receiver.StdErr.ReadAll();
    var matched = result.code === 0 && receiver.ExitCode === 0 && received === message;
    xmlElement(report, attempt, "writerExitCode", result.code);
    xmlElement(report, attempt, "writerError", result.errors);
    xmlElement(report, attempt, "receiverExitCode", receiver.ExitCode);
    xmlElement(report, attempt, "receiverError", receiverError);
    xmlElement(report, attempt, "expected", message);
    xmlElement(report, attempt, "actual", received);
    xmlElement(report, attempt, "matched", matched);
    if (matched) successful.push(mode);
}
check(report, "at least one FSO mode delivers exact message", "one or more modes", successful.join(", "), successful.length > 0);
finishReport(report);
