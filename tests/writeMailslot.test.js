/**
 * @file Integration tests for actual local mailslots using independent native peers.
 * @example cscript //nologo tests\writeMailslot.test.wsf
 * @requires src/helpers/xml.js
 * @requires src/helpers/mailslot.js
 * @requires tests/report.js
 */
var report = newReport("mailslot");
var shell = new ActiveXObject("WScript.Shell");
var suffix = String(new Date().getTime());
var host = '"' + WScript.FullName + '" //nologo //E:JScript ';
var nativeCommand = 'native\\mailslot.exe ';
/**
 * @param {Object} child WshScriptExec instance.
 * @returns {Object} Exact output, diagnostics and exit code.
 */
function collect(child) {
    var output = child.StdOut.ReadAll();
    var errors = child.StdErr.ReadAll();
    while (child.Status === 0) WScript.Sleep(10);
    return {output: output, errors: errors, code: child.ExitCode};
}
/**
 * @param {string} name Slot name.
 * @param {string} message ASCII payload.
 * @param {boolean} stdin Send through stdin instead of argument.
 */
function sendJs(name, message, stdin) {
    var command = host + "src\\writeMailslot.js " + name + (stdin ? " --stdin" : ' "' + message + '"');
    var child = shell.Exec(command);
    if (stdin) { child.StdIn.Write(message); child.StdIn.Close(); }
    var result = collect(child);
    if (!check(report, "JS writer exit", 0, result.code, result.code === 0 && result.errors === ""))
        throw new Error(result.errors);
    var ack = parseXml(result.output);
    check(report, "writer hex", mailslotHex(message), ack.selectSingleNode("/mailslotWrite/hex").text);
    check(report, "writer byte count", message.length, ack.selectSingleNode("/mailslotWrite/bytes").text);
}
/**
 * @param {string} name Slot name.
 * @param {number} count Expected messages.
 * @param {number} timeout Per-message timeout.
 * @returns {Object} Reader subprocess after real readiness acknowledgement.
 */
function startJsReader(name, count, timeout) {
    var reader = shell.Exec(host + "src\\readMailslot.js " + name + " " + count + " " + timeout);
    var ready = reader.StdErr.ReadLine();
    if (!check(report, "reader ready " + name, "READY", ready)) throw new Error("Reader failed to start");
    return reader;
}
try {
    var slot = "js-writer-" + suffix;
    var peer = shell.Exec(nativeCommand + "receive " + slot + " 3 10000");
    if (!check(report, "native receiver ready", "READY", peer.StdOut.ReadLine())) throw new Error("Native receiver unavailable");
    var messages = ["Hello from JScript & XML", "second  ", "line 1\r\nline 2\tend"];
    for (var i = 0; i < messages.length; i++) {
        sendJs(slot, messages[i], i === 2);
        check(report, "native datagram " + i, "DATA " + mailslotHex(messages[i]), peer.StdOut.ReadLine());
    }
    var nativeResult = collect(peer);
    check(report, "native receiver exit", 0, nativeResult.code);
    check(report, "native receiver no extra datagrams", "", nativeResult.output);

    slot = "js-reader-" + suffix;
    var reader = startJsReader(slot, 2, 10000);
    var payloads = ["6e61746976652d636f6e74726f6c", "00017f80ff"];
    for (i = 0; i < payloads.length; i++) {
        var nativeSend = collect(shell.Exec(nativeCommand + "send " + slot + " " + payloads[i]));
        check(report, "native writer exit " + i, 0, nativeSend.code);
    }
    var result = collect(reader);
    check(report, "JS reader exit", 0, result.code);
    var parsed = parseXml(result.output);
    check(report, "JS reader status", "complete", parsed.selectSingleNode("/mailslotRead/status").text);
    check(report, "JS reader count", 2, xmlSelect(parsed, "/mailslotRead/items/item").length);
    for (i = 0; i < payloads.length; i++) {
        var node = parsed.selectSingleNode("/mailslotRead/items/item[" + (i + 1) + "]");
        check(report, "reader native datagram " + i, payloads[i], node.selectSingleNode("hex").text);
    }
    check(report, "reader ASCII text", "native-control", parsed.selectSingleNode("/mailslotRead/items/item[1]/message").text);
    check(report, "binary message has no misleading text", 0, xmlSelect(parsed, "/mailslotRead/items/item[2]/message").length);

    slot = "js-roundtrip-" + suffix;
    reader = startJsReader(slot, 1, 10000);
    sendJs(slot, "A & <B>", false);
    result = collect(reader);
    check(report, "roundtrip exit", 0, result.code);
    parsed = parseXml(result.output);
    check(report, "roundtrip text", "A & <B>", parsed.selectSingleNode("/mailslotRead/items/item/message").text);

    var missing = collect(shell.Exec(host + "src\\writeMailslot.js missing-" + suffix + " hello"));
    check(report, "missing receiver writer exit", 1, missing.code);
    check(report, "missing receiver no acknowledgement", "", missing.output);
    reader = startJsReader("js-timeout-" + suffix, 1, 300);
    result = collect(reader);
    check(report, "timeout exit", 2, result.code);
    parsed = parseXml(result.output);
    check(report, "timeout status", "timeout", parsed.selectSingleNode("/mailslotRead/status").text);
    check(report, "timeout received count", 0, parsed.selectSingleNode("/mailslotRead/receivedCount").text);
} catch (e) {
    check(report, "unexpected error", "none", e.message, false);
}
finishReport(report);
