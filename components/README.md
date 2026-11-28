# Reusable Windows Script Components

These six standalone WSC files are generated from shared classic JScript helpers and `manifest.js`. Each has a stable CLSID and a read-only Version property. Copy a WSC file to a local permanent directory; no adjacent JS sources are required. WSC uses scrobj.dll and COM Automation, not the WScript host. Dependencies are installed COM runtimes: FSO, WScript.Shell/Network, Shell.Application, MSXML 3.0, and ADODB.Stream for binary inspection.

## Interface

### Retro.Xml — xml.wsc

Properties: `Version` (read-only).

Methods: `NewDocument(rootName)`, `Parse(source)`, `Load(path)`, `AppendElement(doc, parent, name, value)`, `AppendComment(doc, parent, value)`, `Select(node, xpath)`, `Save(doc, path)`.

### Retro.FileSystem — filesystem.wsc

Properties: `Version` (read-only), `Unicode` (read/write).

Methods: `FileInfo(path)`, `ChildItems(path)`, `ReadText(path)`, `WriteText(path, text, overwrite)`, `FileExists(path)`, `FolderExists(path)`, `AbsolutePath(path)`, `FileVersion(path)`, `GetFile(path)`, `GetFolder(path)`.

### Retro.Registry — registry.wsc

Properties: `Version` (read-only).

Methods: `Read(path)`, `ReadText(path)`, `Write(path, value, type)`, `Delete(path)`.

### Retro.Shell — shell.wsc

Properties: `Version` (read-only), `WindowStyle` (read/write), `CurrentDirectory` (read/write).

Methods: `Item(path)`, `VerbLabel(label)`, `ContextMenu(path)`, `InvokeContextMenu(path, index)`, `ControlPanelItems()`, `InvokeVerb(path, verb, args)`, `SpecialFolder(name)`, `Environment(scope)`, `Windows()`, `Run(command, wait)`, `CreateShortcut(path, target, args)`.

### Retro.Binary — binary.wsc

Properties: `Version` (read-only).

Methods: `ReadHex(path, offset, count)`, `PeHeader(path)`.

### Retro.Network — network.wsc

Properties: `Version` (read-only), `ComputerName` (read-only), `UserName` (read-only), `UserDomain` (read-only).

Methods: `MailslotPath(name)`, `MailslotHex(text)`, `MailslotText(hex)`, `SendMailslot(name, text)`, `NetworkDrives()`, `PrinterConnections()`.

XML NewDocument, Parse and Load return MSXML DOM objects; AppendElement and AppendComment return nodes; Select returns a node list. FileInfo, ChildItems, ContextMenu, ControlPanelItems, InvokeContextMenu, InvokeVerb and PeHeader return XML strings with the existing CLI schemas. FileSystem GetFile/GetFolder and Shell Item/Environment/Windows return native COM objects. Unicode selects UTF-16LE with BOM versus system ANSI for text I/O. Registry Read returns the native VARIANT; ReadText converts array values to comma-separated text. Registry Write accepts WScript.Shell supported types (e.g. REG_SZ or REG_DWORD). Delete can remove values or keys according to WSH semantics. Shell CurrentDirectory changes the host process working directory; WindowStyle affects Run. Invoke methods report dispatch rather than completion. Binary ReadHex returns lowercase hex for at most 1 MiB per call. Network drive/printer collections contain alternating local and remote names. Mailslot methods operate on existing local slots; SendMailslot requires a receiver. Native receive remains in src/readMailslot.js and native/mailslot.exe, not a WSC method. No WMI or PowerShell required by components.

## Registration-free use

From the repository root:

```javascript
var fso = new ActiveXObject("Scripting.FileSystemObject");
var fs = GetObject("script:" + fso.GetAbsolutePathName("components\\filesystem.wsc"));
WScript.Echo(fs.FileInfo("C:\\WINDOWS\\NOTEPAD.EXE"));
fs.Unicode = true;
fs.WriteText("example.txt", "Hello", false);
```

```vbscript
Set fso = CreateObject("Scripting.FileSystemObject")
Set fs = GetObject("script:" & fso.GetAbsolutePathName("components\filesystem.wsc"))
WScript.Echo fs.FileInfo("C:\WINDOWS\NOTEPAD.EXE")
fs.Unicode = True
```

To register locally, use the WSC file's Explorer Register command or the compatible regsvr32 with the absolute local WSC path (elevation may be required). Then use CreateObject("Retro.FileSystem") or new ActiveXObject("Retro.FileSystem"). Keep registered files at their permanent location; unregister before removing them. Match COM client/runtime bitness where applicable. No registration occurs in tests or generation. Only activate trusted source.

## Build and test

```cmd
cscript //nologo src\buildComponents.js
cscript //nologo src\buildComponents.js --check
cscript //nologo tests\components.test.wsf
cscript //nologo tests\components.vbs
```

Generated files are committed; modify shared helpers or manifest adapters, then regenerate. The JScript and VBScript tests exercise local activation and properties. Registration, actual mailslot transport through the WSC, and Windows 98 execution are not covered by this suite. Windows 98 requires an installed compatible WSH/WSC runtime and relevant COM dependencies; Shell and ADO capabilities depend on installed versions. Other COM clients need an Automation-capable runtime, with late binding or a suitable type library.
