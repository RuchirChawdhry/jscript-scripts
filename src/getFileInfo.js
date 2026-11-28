/**
 * @file Reads comprehensive filesystem metadata for a file and emits XML.
 * @requires Scripting.FileSystemObject
 * @requires MSXML2.DOMDocument.3.0
 *
 * Usage: cscript //nologo src\getFileInfo.js <file>
 *
 * @example cscript //nologo src\getFileInfo.js report.xml
 * @example cscript //nologo src\getFileInfo.js C:\WINDOWS\NOTEPAD.EXE
 * @example cscript //nologo src\getFileInfo.js "C:\My Documents\report.txt"
 * @example cscript //nologo src\getFileInfo.js report.txt > metadata.xml
 *
 * Output: a file element with metadata attributes.
 * Size is in bytes. Dates use the system date format, as in earlier versions.
 * Extension excludes the dot; extensionless files have an empty extension.
 * Short names and timestamps depend on the filesystem.
 * Raw attributes are retained alongside decoded FSO attribute flags.
 * Windows 98 SE: requires the Scripting Runtime and MSXML 3.0.
 */

var fso = new ActiveXObject("Scripting.FileSystemObject");
var scriptDir = fso.GetParentFolderName(WScript.ScriptFullName);
var helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\filesystem.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);

if (WScript.Arguments.Count() !== 1) {
    WScript.Echo("Usage: cscript //nologo src\\getFileInfo.js <file>");
    WScript.Quit(1);
}
WScript.Echo(fileInfoXml(WScript.Arguments.Item(0)));
