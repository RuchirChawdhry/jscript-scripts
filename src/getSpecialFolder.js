/**
 * @file Resolves a named Windows special folder to its path.
 * @example cscript //nologo src\getSpecialFolder.js Desktop
 * @requires WScript.Shell
 */

var shell = new ActiveXObject("WScript.Shell");
WScript.Echo(shell.SpecialFolders(WScript.Arguments.Item(0)));
