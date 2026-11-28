/**
 * @file Runs a command synchronously and propagates its exit code.
 * Pass the entire command line as a single argument.
 * @example cscript //nologo src\invokeCommand.js "cmd.exe /c echo Hello"
 * @requires WScript.Shell
 */

var shell = new ActiveXObject("WScript.Shell");
WScript.Quit(shell.Run(WScript.Arguments.Item(0), 1, true));
