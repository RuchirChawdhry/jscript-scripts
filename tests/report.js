/**
 * @file Shared XML assertions, test reports and subprocess execution.
 * @requires src/helpers/xml.js
 * @requires WScript.Shell
 */

/**
 * Creates an XML test suite report.
 * @param {string} name Suite name.
 * @returns {Object} MSXML report document.
 */
function newReport(name) {
    var doc = newXml("tests");
    doc.documentElement.setAttribute("suite", name);
    return doc;
}

/**
 * Records an assertion with expected and actual values.
 * @param {Object} report MSXML report document.
 * @param {string} name Assertion name.
 * @param {*} expected Expected value.
 * @param {*} actual Observed value.
 * @param {boolean} [passed] Explicit result; defaults to string equality.
 * @returns {boolean} Whether the assertion passed.
 */
function check(report, name, expected, actual, passed) {
    var root = report.documentElement;
    var ok = typeof passed === "undefined" ? String(expected) === String(actual) : passed;
    var node = xmlElement(report, root, "test", null, {name: name, status: ok ? "pass" : "fail"});
    xmlElement(report, node, "expected", expected);
    xmlElement(report, node, "actual", actual);
    return ok;
}

/**
 * Prints the report with totals and exits with code 1 if any assertion failed.
 * @param {Object} report MSXML report document.
 * @returns {void}
 */
function finishReport(report) {
    var root = report.documentElement;
    var total = xmlSelect(root, "test").length;
    var failures = xmlSelect(root, "test[@status='fail']").length;
    root.setAttribute("total", String(total));
    root.setAttribute("failures", String(failures));
    WScript.Echo(report.xml);
    WScript.Quit(failures ? 1 : 0);
}

/**
 * Runs a standalone JScript using the current console script host.
 * @param {string} name Script path.
 * @param {Array.<string>} args Command-line arguments without embedded quotes.
 * @returns {{output: string, errors: string, code: number}} Captured stdout, stderr and process exit code.
 */
function runScript(name, args) {
    var shell = new ActiveXObject("WScript.Shell");
    var command = '"' + WScript.FullName + '" //nologo //E:JScript "src\\' + name + '"';
    for (var i = 0; i < args.length; i++) command += ' "' + args[i] + '"';
    var child = shell.Exec(command);
    var output = child.StdOut.ReadAll();
    var errors = child.StdErr.ReadAll();
    return {output: output.replace(/\s+$/, ""), errors: errors, code: child.ExitCode};
}
