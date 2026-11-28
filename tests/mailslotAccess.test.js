/**
 * @file Reports actual stock JScript Win32 invocation and mailslot access attempts.
 * @example cscript //nologo tests\mailslotAccess.test.wsf
 * @requires helpers/xml.js
 * @requires tests/report.js
 */
var report = newReport("mailslotAccess");
var shell = new ActiveXObject("WScript.Shell");
var experiments = xmlElement(report, report.documentElement, "experiments");
var prefix = "access-" + new Date().getTime();
var host = '"' + WScript.FullName + '" //nologo //E:JScript //T:5 ';
var peerCommand = 'native\\mailslot.exe ';
/**
 * Runs a bounded probe and records its real output and exit status.
 * @param {string} mode Experiment identifier.
 * @param {string} slot Local mailslot name.
 * @returns {Object} Experiment output and exit code.
 */
function probe(mode, slot) {
    var child = shell.Exec(host + "tests\\mailslotAccessProbe.js " + mode + " " + slot);
    var output = child.StdOut.ReadAll();
    var errors = child.StdErr.ReadAll();
    while (child.Status === 0) WScript.Sleep(10);
    xmlObject(report, experiments, "item", {method: mode, output: output, stderr: errors, exitCode: child.ExitCode});
    return {output: output, code: child.ExitCode};
}
try {
    var symbols = ["CreateMailslotA", "GetMailslotInfo", "SetMailslotInfo", "ReadFile",
        "WriteFile", "CreateFileA", "CloseHandle"];
    for (var i = 0; i < symbols.length; i++)
        xmlObject(report, experiments, "item", {method: "global:" + symbols[i], type: eval("typeof " + symbols[i])});
    probe("global", prefix + "-global");
    probe("activex", prefix + "-activex");
    probe("getobject", prefix + "-getobject");
    probe("fsoCreate", prefix + "-create");
    var writeModes = ["fsoWrite", "fsoAppend"];
    for (i = 0; i < writeModes.length; i++) {
        var writeSlot = prefix + "-write-" + i;
        var writePeer = shell.Exec(peerCommand + "receive " + writeSlot + " 1 10000");
        if (!check(report, "native receiver ready " + writeModes[i], "READY", writePeer.StdOut.ReadLine()))
            throw new Error(writePeer.StdErr.ReadAll());
        var writeResult = probe(writeModes[i], writeSlot);
        var wire = writePeer.StdOut.ReadAll();
        var wireErrors = writePeer.StdErr.ReadAll();
        while (writePeer.Status === 0) WScript.Sleep(10);
        var delivered = writePeer.ExitCode === 0 &&
            wire.replace(/\r?\n$/, "") === "DATA 48656c6c6f2066726f6d204a536372697074";
        xmlObject(report, experiments, "item", {
            method: writeModes[i] + ":nativeDelivery",
            output: wire, stderr: wireErrors, exitCode: writePeer.ExitCode,
            delivered: delivered
        });
        // Append mode is the established production path; write mode is exploratory.
        check(report, "native result accounted for " + writeModes[i], true,
            delivered || (writePeer.ExitCode === 2 && wire === ""));
        if (writeModes[i] === "fsoAppend")
            check(report, "append delivered exact bytes", true, delivered && writeResult.code === 0);
    }
    var modes = ["fsoRead", "adoRead"];
    for (i = 0; i < modes.length; i++) {
        var slot = prefix + "-" + i;
        var receiver = shell.Exec(peerCommand + "hold " + slot + " 1 2000");
        if (!check(report, "native slot created " + modes[i], "READY", receiver.StdOut.ReadLine()))
            throw new Error(receiver.StdErr.ReadAll());
        var sender = shell.Exec(peerCommand + "send " + slot + " 48656c6c6f");
        var senderOutput = sender.StdOut.ReadAll();
        var senderErrors = sender.StdErr.ReadAll();
        while (sender.Status === 0) WScript.Sleep(10);
        check(report, "native sender queued Hello " + modes[i], 0, sender.ExitCode, sender.ExitCode === 0 && senderErrors === "");
        var result = probe(modes[i], slot);
        receiver.StdIn.WriteLine("read");
        receiver.StdIn.Close();
        var received = receiver.StdOut.ReadAll();
        var receiverErrors = receiver.StdErr.ReadAll();
        while (receiver.Status === 0) WScript.Sleep(10);
        xmlObject(report, experiments, "item", {method: modes[i] + ":nativeQueueAfterProbe",
            output: received, stderr: receiverErrors, exitCode: receiver.ExitCode});
        // Either the probe gets Hello, or the original native owner must still receive it.
        var probeRead = result.code === 0 && (result.output.indexOf("DATA=Hello") === 0 ||
            result.output.indexOf("DATA=72,101,108,108,111") === 0);
        check(report, "payload accounted for " + modes[i], true,
            probeRead || (receiver.ExitCode === 0 && received.indexOf("DATA 48656c6c6f") === 0));
    }
} catch (e) {
    check(report, "unexpected error", "none", e.message, false);
}
finishReport(report);
