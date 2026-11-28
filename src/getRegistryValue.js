/**
 * @file Reads a registry value and prints it to standard output.
 * Array-valued registry data is printed as comma-separated values.
 * @example cscript //nologo src\getRegistryValue.js "HKCU\Software\Vendor\Value"
 * @requires WScript.Shell
 */

var shell = new ActiveXObject("WScript.Shell");
var value = shell.RegRead(WScript.Arguments.Item(0));
if (typeof value === "unknown") {
    WScript.Echo(new VBArray(value).toArray().join(","));
} else {
    WScript.Echo(value);
}
