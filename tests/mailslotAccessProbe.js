/**
 * @file Isolated stock JScript attempts to call Win32 or read an existing mailslot.
 * @example cscript //nologo //T:5 tests\mailslotAccessProbe.js fsoRead test
 */
var mode = WScript.Arguments.Item(0);
var name = WScript.Arguments.Item(1);
var path = "\\\\.\\mailslot\\" + name;
var stage = "start";
try {
    var obj, stream;
    switch (mode) {
        case "global":
            stage = "CreateMailslotA";
            var handle = CreateMailslotA(path, 4096, 1000, 0);
            WScript.Echo("HANDLE=" + handle);
            if (handle !== -1 && handle !== 0) CloseHandle(handle);
            break;
        case "activex":
            stage = "ActiveXObject(kernel32.dll)";
            obj = new ActiveXObject("kernel32.dll");
            stage = "CreateMailslotA";
            WScript.Echo("HANDLE=" + obj.CreateMailslotA(path, 4096, 1000, 0));
            break;
        case "getobject":
            stage = "GetObject(kernel32.dll)";
            obj = GetObject("", "kernel32.dll");
            stage = "CreateMailslotA";
            WScript.Echo("HANDLE=" + obj.CreateMailslotA(path, 4096, 1000, 0));
            break;
        case "fsoWrite":
        case "fsoAppend":
            obj = new ActiveXObject("Scripting.FileSystemObject");
            var openMode = mode === "fsoWrite" ? 2 : 8;
            stage = "OpenTextFile(" + openMode + ",false,0)";
            stream = obj.OpenTextFile(path, openMode, false, 0);
            stage = "Write";
            stream.Write("Hello from JScript");
            stage = "Close";
            stream.Close();
            WScript.Echo("WRITTEN");
            break;
        case "fsoRead":
            obj = new ActiveXObject("Scripting.FileSystemObject");
            stage = "OpenTextFile(1,false,0)";
            stream = obj.OpenTextFile(path, 1, false, 0);
            stage = "Read";
            WScript.Echo("DATA=" + stream.Read(5));
            stream.Close();
            break;
        case "fsoCreate":
            obj = new ActiveXObject("Scripting.FileSystemObject");
            stage = "OpenTextFile(2,true,0)";
            stream = obj.OpenTextFile(path, 2, true, 0);
            WScript.Echo("OPENED");
            stream.Close();
            break;
        case "adoRead":
            obj = new ActiveXObject("ADODB.Stream");
            obj.Type = 1;
            obj.Open();
            stage = "LoadFromFile";
            obj.LoadFromFile(path);
            stage = "Read";
            WScript.Echo("DATA=" + new VBArray(obj.Read(5)).toArray().join(","));
            obj.Close();
            break;
        default:
            throw new Error("Unknown probe");
    }
    WScript.Quit(0);
} catch (e) {
    WScript.Echo("STAGE=" + stage + "; HRESULT=0x" + (e.number >>> 0).toString(16) + "; " + e.message);
    WScript.Quit(1);
}
