/**
 * @file Lists environment variables as NAME=VALUE lines.
 * @requires WScript.Shell
 *
 * Usage: cscript //nologo src\getEnvironment.js [scope]
 *
 * Scope (optional):
 *   PROCESS  Current process environment (default).
 *   USER     Persistent environment variables for the current user.
 *   SYSTEM   System-wide environment variables.
 *   VOLATILE Temporary environment variables for the current user.
 *
 * Windows 98 SE: use PROCESS; other scopes are not guaranteed to be supported.
 *
 * @example cscript //nologo src\getEnvironment.js
 * @example cscript //nologo src\getEnvironment.js PROCESS
 * @example cscript //nologo src\getEnvironment.js USER
 * @example cscript //nologo src\getEnvironment.js SYSTEM
 * @example cscript //nologo src\getEnvironment.js VOLATILE
 *
 * Save the process environment to a text file:
 * @example cscript //nologo src\getEnvironment.js PROCESS > environment.txt
 *
 * Example output:
 *   windir=C:\WINDOWS
 *   TEMP=C:\WINDOWS\TEMP
 *   PATH=C:\WINDOWS;C:\WINDOWS\COMMAND
 */

var shell = new ActiveXObject("WScript.Shell");
var scope = WScript.Arguments.Count() ? WScript.Arguments.Item(0) : "PROCESS";
var entries = new Enumerator(shell.Environment(scope));
for (; !entries.atEnd(); entries.moveNext()) WScript.Echo(entries.item());
