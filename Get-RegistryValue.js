// Usage: cscript //nologo Get-RegistryValue.js "HKCU\\Software\\Vendor\\Value"
var shell = new ActiveXObject("WScript.Shell");
var value = shell.RegRead(WScript.Arguments.Item(0));
if (typeof value === "unknown") {
    WScript.Echo(new VBArray(value).toArray().join(","));
} else {
    WScript.Echo(value);
}
