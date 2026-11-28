# jscript-scripts

Standalone Windows Script Host JScript utilities and reusable COM helpers. No Node.js, third-party packages or compiled code. Run from the repository root with `cscript //nologo src\\<script>.js` (use the actual script name). Production scripts and shared helpers live under `src/`; COM components, tests and native code retain separate directories.

| Script | Example arguments |
| --- | --- |
| `src/getHwnd.js` | none |
| `src/getXml.js` | `report.xml "/report/item"` |
| `src/getChildItem.js` | `C:\Windows` |
| `src/getFileInfo.js` | `report.xml` |
| `src/getRegistryValue.js` | `"HKCU\Software\Example\Value"` |
| `src/getEnvironment.js` | `PROCESS` |
| `src/clipboard.js` | `get`, `set "Hello"`, `clear` |
| `src/getSpecialFolder.js` | `Desktop` |
| `src/getSpecialFolders.js` | none |
| `src/getHelpTopics.js` | `manual.chm` |
| `src/newTextFile.js` | `report.txt "First line" "Second line"` |
| `src/newScriptComponent.js` | `Math.wsc Retro.Math "Math utilities" 1.0 - math.js "Add(a,b)" "Multiply(a,b)"` |
| `src/newShortcut.js` | `example.lnk C:\Windows\notepad.exe` |
| `src/invokeCommand.js` | `"cmd.exe /c exit 7"` |
| `src/invokeApp.js` | `notepad`, `calculator`, `paint`, `explorer` |
| `src/getFileVersion.js` | `C:\Windows\System32\kernel32.dll` |
| `src/getContextMenu.js` | `C:\Windows` |
| `src/invokeContextMenu.js` | `C:\Windows 0` |
| `src/getControlPanelItems.js` | none |
| `src/invokeShellVerb.js` | `C:\Windows open` |
| `src/getPeHeader.js` | `C:\Windows\System32\kernel32.dll` |
| `src/writeMailslot.js` | `retro "Hello"` |
| `src/readMailslot.js` | `retro 3 10000` |

Script filenames use lower camel case and the original WSH `.js` extension. Source comments use `//` or `/* ... */`.

`src/getChildItem.js` emits a `<directory>` XML document with a uniform `items/item` collection (name, type, absolute path, plus extension and size in bytes for files). It loads `helpers/xml.js` relative to its own location (under `src/`) and does not recurse.

`src/getSpecialFolders.js` lists all 16 documented WScript.Shell special folder names in `/specialFolders/items/item`. Each record has `name` and `available`; `path` is included when the API returns a nonempty path. Availability means the API resolved a path, not that the directory exists on disk. This is the WSH collection, not the full Shell namespace or modern Known Folder catalog.

`src/getFileInfo.js` returns comprehensive FSO file metadata in a single `<file>` element. Existing attributes (`name`, `path`, `size`, `type`, `attributes`, `modified`) are preserved. New attributes: `shortName`, `shortPath`, `created`, `accessed`, `drive`, `parentFolder`, `baseName`, `extension`, `attributeNames` (comma-separated decoded FSO flags), and `unknownAttributeBits` (numeric mask of unrecognized bits). Dates retain the original system-formatted representation. Short names, file type descriptions and timestamp precision depend on the host and filesystem.

## Clipboard text

```cmd
cscript //nologo src\clipboard.js get
cscript //nologo src\clipboard.js set "Hello from JScript"
type report.txt | cscript //nologo src\clipboard.js set --stdin
cscript //nologo src\clipboard.js get > report.txt
cscript //nologo src\clipboard.js clear
```

The script uses MSHTML's htmlfile and clipboardData interface. Text is supplied as one argument or through stdin; get emits text without appending a newline. Set and clear change the current session clipboard. Access depends on the installed MSHTML version and security settings. The isolated clipboard integration test modifies and clears the runner clipboard; do not run it against a clipboard you need to preserve.

## HTML Help topics

```cmd
cscript //nologo src\getHelpTopics.js C:\WINDOWS\HELP\NOTEPAD.CHM
cscript //nologo src\getHelpTopics.js "C:\Extracted Help"
cscript //nologo src\getHelpTopics.js manual.chm > topics.xml
```

The script uses the installed HTML Help viewer (hh.exe -decompile) to extract CHM files into a temporary directory, then recursively lists HTML and HTM files. It also accepts already extracted directories. Output contains relative paths and optional page titles, not the original contents tree or keyword index. Titles use the system ANSI code page with common entity decoding; other encodings and named entities may not be decoded correctly. Legacy HLP files are unsupported. Temporary extraction files are removed. CI covers directory enumeration and XML output; actual CHM extraction requires a compatible HTML Help runtime.

`src/newTextFile.js` creates or overwrites an ANSI text file. Each argument after the filename is written as a separate CRLF-terminated line; omit all line arguments for an empty file. Quote paths and lines containing spaces. Existing parent directories are required.

## Windows Script Components

Generate a COM Automation component from any classic JScript source file and explicit public method signatures. For the example below, create your own `math.js` containing `Add(a, b)` and `Multiply(a, b)` functions:

```cmd
cscript //nologo src\newScriptComponent.js Math.wsc Retro.Math "Math utilities" 1.0 "{67F52E75-7CE3-4C22-A514-CED381BA16B0}" math.js "Add(a,b)" "Multiply(a,b)"
```

Use a unique CLSID for your own component and retain it across updates, or use `-` to omit the CLSID. The generator reads ANSI source, emits UTF-8 XML with embedded CDATA, refuses to overwrite files and never executes or registers the supplied code. Public properties, events and type libraries are not generated by this version.

Instantiate a trusted generated file directly from a JScript client (no registration):

```javascript
var fso = new ActiveXObject("Scripting.FileSystemObject");
var math = GetObject("script:" + fso.GetAbsolutePathName("Math.wsc"));
WScript.Echo(math.Add(2, 3));
```

Alternatively, register from the final permanent path using a compatible `regsvr32 Math.wsc`, instantiate using `new ActiveXObject("Retro.Math")`, and unregister using `regsvr32 /u Math.wsc`. Registration may need administrator rights; use trusted source only. WSC requires scrobj.dll, and the component does not have the WScript global. The generator also requires MSXML 3.0. CI attempts actual registration-free COM activation.

## Reusable COM components

See [components/README.md](components/README.md) for six standalone Windows Script Components (Retro.Xml, Retro.FileSystem, Retro.Registry, Retro.Shell, Retro.Binary, Retro.Network), their properties and methods, registration-free use, and regeneration. Core XML, filesystem, Shell, binary and mailslot code is shared with CLI utilities. Run `cscript //nologo src\buildComponents.js --check` to verify generated files.

## Reusable XML helper

Include `src/helpers/xml.js` in a Windows Script File (WSF) to share the functions without installing modules.

```xml
<job>
  <script language="JScript" src="src/helpers/xml.js"/>
  <script language="JScript"><![CDATA[
    var doc = newXml("report");
    var root = doc.documentElement;
    xmlComment(doc, root, "Generated report");
    xmlElement(doc, root, "item", "Hello & goodbye", {id: "1"});
    WScript.Echo(doc.xml);
    xmlSave(doc, "report.xml");
  ]]></script>
</job>
```

Run the WSF using `cscript //nologo example.wsf`.

XML functions: `newXml`, `parseXml`, `loadXml`, `xmlElement`, `xmlComment`, `xmlSelect`, `xmlSave`, `xmlObject`, `xmlArray`, `xmlValue`, `xmlDate`. MSXML 3.0 supplies parsing, XPath, escaping and serialization.

## Structured XML output

New structured outputs use these conventions:

- XML 1.0 declaration; DOM serialization handles escaping.
- Records use camelCase child elements for data fields; attributes are reserved for metadata.
- Collections always have a named container and uniform `item` children, even when empty or containing one item.
- Booleans use true/false, numbers use decimal text, dates use UTC ISO 8601.
- Omit optional properties from records. The generic serializer does not accept null, undefined, non-finite numbers, functions or cyclic objects.
- Field types and collection cardinality are defined by the output schema, not guessed from XML text.

Example (directory listing):

```xml
<?xml version="1.0"?>
<directory path="C:\Windows">
  <items>
    <item>
      <name>System</name>
      <type>directory</type>
      <path>C:\Windows\System</path>
    </item>
    <item>
      <name>notepad.exe</name>
      <type>file</type>
      <path>C:\Windows\notepad.exe</path>
      <extension>exe</extension>
      <size>53248</size>
    </item>
  </items>
</directory>
```

File extensions exclude the leading dot and preserve their original case. Files without an extension have an empty `extension` element; directories omit it.

The directory contract is documented in [schemas/directory.xsd](schemas/directory.xsd). Modern consumers can select `/directory/items/item` without branching on element names. Existing unrelated command outputs are unchanged.

```javascript
var doc = newXml("result");
xmlArray(doc, doc.documentElement, "items", [
    {name: "example", active: true, count: 2}
]);
WScript.Echo(doc.xml);
```

## Application launcher

```cmd
cscript //nologo src\invokeApp.js notepad
cscript //nologo src\invokeApp.js calculator
cscript //nologo src\invokeApp.js paint
cscript //nologo src\invokeApp.js explorer
```

`src/invokeApp.js` launches the selected application asynchronously with `WScript.Shell.Run`. Add a lowercase application name and its executable command to the `apps` dispatch table to extend it. Notepad, Calculator, Paint and Explorer are registered. Only Notepad invocation is tested in CI. A successful exit indicates dispatch, not application completion. The Windows CI test checks that a new Notepad process appears and terminates only the observed test process.

## Shell and executable inspection

`src/getFileVersion.js` returns the native file version resource.
`src/getContextMenu.js` enumerates automation-visible verbs with their original zero-based index, raw localized name and display label. It is not a capture of the full graphical context menu. Use the current enumeration to select an index for `src/invokeContextMenu.js`; indices are not stable across items or machines.
`src/invokeShellVerb.js` dispatches a canonical verb (for example, `open`) with optional command-line arguments. Invocation reports indicate dispatch, not completion.
`src/getControlPanelItems.js` enumerates the Control Panel Shell namespace.
`src/getPeHeader.js` reads PE32 and PE32+ headers, data directories and section metadata through ADODB.Stream. Addresses up to 32 bits use decimal text; imageBase and flags use exact hexadecimal strings. A malformed or unsupported PE image exits nonzero.

All six scripts emit structured XML through the shared helper.

## Local mailslots

The writer is pure JScript using FSO append mode. The reader launches a small ANSI Win32 C backend that owns the slot handle. In an x86 Visual Studio developer command prompt, build it with:

```cmd
cl /nologo /O2 /MT /Fe:native\mailslot.exe /Fo:native\mailslot.obj native\mailslot.c
```

In separate console windows:

```cmd
cscript //nologo src\readMailslot.js retro 2 10000
cscript //nologo src\writeMailslot.js retro "Hello"
cscript //nologo src\writeMailslot.js retro "World"
```

The reader announces READY on stderr when the slot exists, then writes an XML document on stdout after the requested message count or a per-message timeout. Exit codes: 0 complete, 1 error, 2 timeout. Each item contains exact hexadecimal bytes, length and ASCII text when representable. The writer accepts local simple names and 1–4096 XML-safe ASCII characters, including piped stdin via --stdin; its XML acknowledgement reports bytes submitted, not remote delivery. Mailslots are one-way, local only in these utilities. The modern compiler build is for Windows Server CI, not a verified Windows 98 binary.

Tests use real native peers in both directions, public CLI round trips and missing-slot/timeout checks.

## Tests

All test suites use `src/helpers/xml.js` and `tests/report.js` to emit XML assertions containing expected and actual values. Run from the repository root:

```cmd
cscript //nologo tests\getHwnd.test.wsf
cscript //nologo tests\xml.test.wsf
cscript //nologo tests\helpers.test.wsf
cscript //nologo tests\shellPe.test.wsf
cscript //nologo tests\invokeApp.test.wsf
```

The HWND suite opens Explorer, records its expected handle, lists the handles returned by `src/getHwnd.js`, and checks them using XPath. A failed assertion exits with code 1.
