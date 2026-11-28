/**
 * @file Reads DOS, COFF, PE optional headers and section records from an EXE or DLL.
 * @example cscript //nologo src\getPeHeader.js "C:\Windows\System32\kernel32.dll"
 * @requires ADODB.Stream
 * @requires Scripting.FileSystemObject
 * @requires helpers/xml.js
 */

var fso = new ActiveXObject("Scripting.FileSystemObject");
var scriptDir = fso.GetParentFolderName(WScript.ScriptFullName);
var helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\xml.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);
var helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\binary.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);

try {
    WScript.Echo(peHeaderXml(WScript.Arguments.Item(0)));
} catch (e) {
    WScript.StdErr.WriteLine(e.message);
    WScript.Quit(1);
}
