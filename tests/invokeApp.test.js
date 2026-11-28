/**
 * @file Integration test for Notepad invocation only.
 * @example cscript //nologo tests\invokeApp.test.wsf
 * @requires src/helpers/xml.js
 * @requires tests/report.js
 */

var report = newReport("invokeApp");
var shell = new ActiveXObject("WScript.Shell");
var locator = new ActiveXObject("WbemScripting.SWbemLocator");
var wmi = locator.ConnectServer(".", "root\\cimv2");

/** Returns an enumerator over running Notepad processes. */
function notepadProcesses() {
    return new Enumerator(wmi.ExecQuery("SELECT ProcessId FROM Win32_Process WHERE Name = 'notepad.exe'"));
}

var existing = {};
var processes = notepadProcesses();
for (; !processes.atEnd(); processes.moveNext()) {
    existing[String(processes.item().ProcessId)] = true;
}

var launched = null;
try {
    var code = shell.Run('"' + WScript.FullName + '" //nologo //E:JScript src\\invokeApp.js notepad', 1, true);
    check(report, "Notepad invocation exit code", 0, code);

    // Poll for a process created after the baseline snapshot.
    for (var attempt = 0; attempt < 40 && launched === null; attempt++) {
        processes = notepadProcesses();
        for (; !processes.atEnd(); processes.moveNext()) {
            var process = processes.item();
            if (!existing[String(process.ProcessId)]) {
                launched = process;
                break;
            }
        }
        if (launched === null) WScript.Sleep(500);
    }

    check(report, "New Notepad process observed", true, launched !== null);
} catch (e) {
    check(report, "Unexpected error", "none", e.message, false);
} finally {
    if (launched !== null) {
        // Rebind to obtain the full process object before calling Terminate.
        var pid = launched.ProcessId;
        var target = wmi.Get("Win32_Process.Handle='" + pid + "'");
        check(report, "Notepad cleanup exit code", 0, target.Terminate(0));
    }
}

finishReport(report);
