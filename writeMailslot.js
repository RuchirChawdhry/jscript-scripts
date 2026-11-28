/**
 * @file Experimental text writer for an existing local Windows mailslot.
 * @example cscript //nologo writeMailslot.js retro "Hello"
 * @requires Scripting.FileSystemObject
 * Optional third argument selects FSO mode 8 (append, default) or 2 (write).
 */
var fso = new ActiveXObject("Scripting.FileSystemObject");
var name = WScript.Arguments.Item(0);
var message = WScript.Arguments.Item(1);
var mode = WScript.Arguments.Count() > 2 ? Number(WScript.Arguments.Item(2)) : 8;
var stream = fso.OpenTextFile("\\\\.\\mailslot\\" + name, mode, false, 0);
stream.Write(message);
stream.Close();
