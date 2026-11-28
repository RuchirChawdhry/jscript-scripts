// Usage: cscript //nologo Get-Environment.js [PROCESS|USER|SYSTEM|VOLATILE]
var shell = new ActiveXObject("WScript.Shell");
var scope = WScript.Arguments.Count() ? WScript.Arguments.Item(0) : "PROCESS";
var entries = new Enumerator(shell.Environment(scope));
for (; !entries.atEnd(); entries.moveNext()) WScript.Echo(entries.item());
