// Usage: cscript //nologo getSpecialFolder.js Desktop
var shell = new ActiveXObject("WScript.Shell");
WScript.Echo(shell.SpecialFolders(WScript.Arguments.Item(0)));
