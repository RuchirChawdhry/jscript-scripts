/**
 * @file Prints the native HWND of each open Shell window, one per line.
 * @example cscript //nologo src\getHwnd.js
 * @requires Shell.Application
 */

var windows = new ActiveXObject("Shell.Application").Windows();

for (var i = 0; i < windows.Count; i++) {
    WScript.Echo(windows.Item(i).HWND);
}
