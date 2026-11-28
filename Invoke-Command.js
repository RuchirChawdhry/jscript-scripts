// Usage: cscript //nologo Invoke-Command.js "cmd.exe /c echo Hello"
var shell = new ActiveXObject("WScript.Shell");
WScript.Quit(shell.Run(WScript.Arguments.Item(0), 1, true));
