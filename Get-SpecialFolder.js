// Usage: cscript //nologo Get-SpecialFolder.js Desktop
var shell = new ActiveXObject("WScript.Shell");
WScript.Echo(shell.SpecialFolders(WScript.Arguments.Item(0)));
