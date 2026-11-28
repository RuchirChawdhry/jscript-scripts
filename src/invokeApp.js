/**
 * @file Launches a registered application asynchronously.
 * @example cscript //nologo src\invokeApp.js notepad
 * @requires WScript.Shell
 */

var apps = {
    notepad: '"%windir%\\notepad.exe"',
    calculator: "calc.exe",
    paint: "mspaint.exe",
    explorer: "explorer.exe"
};

if (WScript.Arguments.length !== 1) {
    WScript.Echo("Usage: cscript //nologo src\\invokeApp.js <app>");
    WScript.Quit(1);
}

var name = WScript.Arguments.Item(0).toLowerCase();
var command = apps[name];

if (typeof command !== "string") {
    WScript.Echo("Unknown application: " + name);
    WScript.Quit(1);
}

var shell = new ActiveXObject("WScript.Shell");
shell.Run(command, 1, false);
