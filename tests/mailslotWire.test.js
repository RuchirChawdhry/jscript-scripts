/**
 * @file Measures real local mailslot datagrams, encoding, sizes and redirection.
 * @example cscript //nologo tests\mailslotWire.test.wsf
 */
var report = newReport("mailslotWire");
var experiments = xmlElement(report, report.documentElement, "experiments");
var shell = new ActiveXObject("WScript.Shell");
var peer = "native\\mailslot.exe ";
var prefix = "wire-" + new Date().getTime() + "-";
var index = 0;
var script = "tests\\mailslotWireProbe.js ";
var marker = "f00d526574726f456e64a55a";
var host = '"' + WScript.FullName + '" //nologo //E:JScript //T:20 ';

function collect(child) {
    var out = child.StdOut.ReadAll();
    var err = child.StdErr.ReadAll();
    while (child.Status === 0) WScript.Sleep(10);
    return {output: out, errors: err, code: child.ExitCode};
}

function measure(label, mode, size, cap, redirect) {
    var name = prefix + index++;
    var path = "\\\\.\\mailslot\\" + name;
    var receiver = shell.Exec(peer + "capture " + name + " " + cap + " 25000");
    if (!check(report, "receiver ready " + label, "READY", receiver.StdOut.ReadLine()))
        throw new Error(receiver.StdErr.ReadAll());
    var command = host + script + mode + " " + name + " " + size;
    if (redirect === "cmd>" || redirect === "cmd>>")
        command = "cmd.exe /d /c echo Alpha" + redirect.substr(3) + path;
    else if (redirect)
        command = "cmd.exe /d /c cscript.exe //nologo //E:JScript //T:20 " +
            (redirect.indexOf("unicode") === 0 ? "//U " : "") +
            script + mode + " " + name + " " + size +
            (redirect.indexOf(">>") >= 0 ? " >> " : " > ") + path;
    var sender = collect(shell.Exec(command));
    var end = collect(shell.Exec(peer + "send " + name + " " + marker));
    var received = collect(receiver);
    var summary = /^CAPTURE (\d+) (\d+) (\d+) (\d+) ([01]) ([01])/m.exec(received.output);
    check(report, "capture completed " + label, true,
        !!summary && end.code === 0 && received.code === 0 && summary[6] === "1");
    if (!summary) {
        xmlObject(report, experiments, "item", {method: label, senderCode: sender.code,
            senderStderr: sender.errors, receiverCode: received.code, receiverStderr: received.errors});
        throw new Error("Missing capture summary: " + received.output);
    }
    var record = {
        method: label, requestedBytes: size, declaredSlotLimit: cap,
        senderCode: sender.code, senderStdout: sender.output, senderStderr: sender.errors,
        receiverCode: received.code, receiverStderr: received.errors, markerCode: end.code,
        datagrams: Number(summary[1]), receivedBytes: Number(summary[2]),
        smallestDatagram: Number(summary[3]), largestDatagram: Number(summary[4]),
        allAsciiA: summary[5] === "1", markerReceived: summary[6] === "1",
        sampleWire: received.output.replace(/^CAPTURE[^\r\n]*\r?\n/, "")
    };
    if (mode === "size") {
        record.completePayload = record.receivedBytes === size && record.allAsciiA;
        record.singleDatagram = record.completePayload && record.datagrams === 1;
    }
    xmlObject(report, experiments, "item", record);
    return record;
}
try {
    measure("WriteLine once", "line", 0, 0, "");
    measure("WriteLine twice", "twoLines", 0, 0, "");
    measure("Write plus WriteLine plus Write", "mixed", 0, 0, "");
    measure("WriteLine empty", "emptyLine", 0, 0, "");
    measure("FSO Unicode -1", "unicode", 0, 0, "");
    measure("FSO ANSI 0", "ansi", 0, 0, "");
    measure("FSO system default -2", "defaultEncoding", 0, 0, "");
    measure("CScript StdOut.Write >", "stdoutWrite", 0, 0, ">");
    measure("CScript StdOut.Write >>", "stdoutWrite", 0, 0, ">>");
    measure("CScript StdOut.WriteLine >", "stdoutLine", 0, 0, ">");
    measure("CScript Echo >", "echo", 0, 0, ">");
    measure("CScript //U StdOut.Write >", "stdoutUnicode", 0, 0, "unicode>");
    measure("CScript //U StdOut.Write >>", "stdoutUnicode", 0, 0, "unicode>>");
    measure("CMD echo >", "echo", 0, 0, "cmd>");
    measure("CMD echo >>", "echo", 0, 0, "cmd>>");
    var sizes = [1, 400, 401, 424, 425, 426, 511, 512, 513, 4095, 4096, 4097,
        8192, 16384, 32768, 65535, 65536, 65537, 131072, 262144, 1048576, 4194304];
    for (var i = 0; i < sizes.length; i++) {
        var observation = measure("Uncapped " + sizes[i], "size", sizes[i], 0, "");
        if (sizes[i] === 1)
            check(report, "one-byte native control", true,
                observation.senderCode === 0 && observation.singleDatagram);
    }
    var capped = [4095, 4096, 4097, 8192];
    for (i = 0; i < capped.length; i++)
        measure("4096-byte cap " + capped[i], "size", capped[i], 4096, "");
} catch (e) {
    check(report, "unexpected error", "none", e.message, false);
}
finishReport(report);
