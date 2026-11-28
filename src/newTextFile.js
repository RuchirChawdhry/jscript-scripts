/**
 * @file Creates or overwrites a text file using command-line arguments.
 * @requires Scripting.FileSystemObject
 *
 * Usage: cscript //nologo src\newTextFile.js <path> [line ...]
 *
 * Each argument after the path becomes a separate line (CRLF).
 * Quote paths and lines that contain spaces. Omit lines for an empty file.
 * Existing files are overwritten. Parent directories must already exist.
 * Output encoding is the system ANSI code page.
 *
 * @example cscript //nologo src\newTextFile.js report.txt "RetroDevMCP" "Hello world"
 * @example cscript //nologo src\newTextFile.js "C:\My Documents\report.txt" "First line" "Second line"
 * @example cscript //nologo src\newTextFile.js empty.txt
 * @example cscript //nologo src\newTextFile.js report.txt "First line" "" "Third line"
 */

var args = WScript.Arguments;

if (args.Count() === 0) {
    WScript.Echo("Usage: cscript //nologo src\\newTextFile.js <path> [line ...]");
    WScript.Quit(1);
}

var fso = new ActiveXObject("Scripting.FileSystemObject");
var file = fso.CreateTextFile(args.Item(0), true, false);

for (var i = 1; i < args.Count(); i++) {
    file.WriteLine(args.Item(i));
}

file.Close();
