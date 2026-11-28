/**
 * @file Lists environment variables as NAME=VALUE lines.
 * The optional scope is PROCESS (default), USER, SYSTEM or VOLATILE.
 * @example cscript //nologo getEnvironment.js PROCESS
 * @requires WScript.Shell
 */

var shell = new ActiveXObject("WScript.Shell");
var scope = WScript.Arguments.Count() ? WScript.Arguments.Item(0) : "PROCESS";
var entries = new Enumerator(shell.Environment(scope));
for (; !entries.atEnd(); entries.moveNext()) WScript.Echo(entries.item());
