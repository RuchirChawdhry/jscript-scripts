// Shared XML test results. Every check records its expected and actual values.
function newReport(name) {
    var doc = newXml("tests");
    doc.documentElement.setAttribute("suite", name);
    return doc;
}

function check(report, name, expected, actual, passed) {
    var root = report.documentElement;
    var ok = typeof passed === "undefined" ? String(expected) === String(actual) : passed;
    var node = xmlElement(report, root, "test", null, {name: name, status: ok ? "pass" : "fail"});
    xmlElement(report, node, "expected", expected);
    xmlElement(report, node, "actual", actual);
    return ok;
}

function finishReport(report) {
    var root = report.documentElement;
    var total = xmlSelect(root, "test").length;
    var failures = xmlSelect(root, "test[@status='fail']").length;
    root.setAttribute("total", String(total));
    root.setAttribute("failures", String(failures));
    WScript.Echo(report.xml);
    WScript.Quit(failures ? 1 : 0);
}

function runScript(name, args) {
    var shell = new ActiveXObject("WScript.Shell");
    var command = '"' + WScript.FullName + '" //nologo //E:JScript "' + name + '"';
    for (var i = 0; i < args.length; i++) command += ' "' + args[i] + '"';
    var child = shell.Exec(command);
    var output = child.StdOut.ReadAll();
    var errors = child.StdErr.ReadAll();
    return {output: output.replace(/\s+$/, ""), errors: errors, code: child.ExitCode};
}
