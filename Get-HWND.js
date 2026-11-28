// Enumerate open Shell windows and print their native window handles.
var windows = new ActiveXObject("Shell.Application").Windows();

for (var i = 0; i < windows.Count; i++) {
    WScript.Echo(windows.Item(i).HWND);
}
