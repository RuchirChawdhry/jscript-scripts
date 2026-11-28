# jscript-scripts

Standalone Windows Script Host JScript utilities and reusable COM helpers. No Node.js, third-party packages or compiled code. Run with `cscript //nologo`.

| Script | Example arguments |
| --- | --- |
| `getHwnd.js` | none |
| `getXml.js` | `report.xml "/report/item"` |
| `getChildItem.js` | `C:\Windows` |
| `getFileInfo.js` | `report.xml` |
| `getRegistryValue.js` | `"HKCU\Software\Example\Value"` |
| `getEnvironment.js` | `PROCESS` |
| `getSpecialFolder.js` | `Desktop` |
| `newShortcut.js` | `example.lnk C:\Windows\notepad.exe` |
| `invokeCommand.js` | `"cmd.exe /c exit 7"` |
| `getFileVersion.js` | `C:\Windows\System32\kernel32.dll` |
| `getContextMenu.js` | `C:\Windows` |
| `invokeContextMenu.js` | `C:\Windows 0` |
| `getControlPanelItems.js` | none |
| `invokeShellVerb.js` | `C:\Windows open` |
| `getPeHeader.js` | `C:\Windows\System32\kernel32.dll` |
| `writeMailslot.js` (experimental) | `retro "Hello"` |

Script filenames use lower camel case and the original WSH `.js` extension. Source comments use `//` or `/* ... */`.

`getChildItem.js` emits a `<directory>` XML document with a uniform `items/item` collection (name, type, absolute path, plus extension and size in bytes for files). It loads `helpers/xml.js` relative to its own location and does not recurse.

## Reusable XML helper

Include `helpers/xml.js` in a Windows Script File (WSF) to share the functions without installing modules.

```xml
<job>
  <script language="JScript" src="helpers/xml.js"/>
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

## Shell and executable inspection

`getFileVersion.js` returns the native file version resource.
`getContextMenu.js` enumerates automation-visible verbs with their original zero-based index, raw localized name and display label. It is not a capture of the full graphical context menu. Use the current enumeration to select an index for `invokeContextMenu.js`; indices are not stable across items or machines.
`invokeShellVerb.js` dispatches a canonical verb (for example, `open`) with optional command-line arguments. Invocation reports indicate dispatch, not completion.
`getControlPanelItems.js` enumerates the Control Panel Shell namespace.
`getPeHeader.js` reads PE32 and PE32+ headers, data directories and section metadata through ADODB.Stream. Addresses up to 32 bits use decimal text; imageBase and flags use exact hexadecimal strings. A malformed or unsupported PE image exits nonzero.

All six scripts emit structured XML through the shared helper.

## Mailslot experiment

`writeMailslot.js` attempts to write to an existing local mailslot using FSO. It does not create a receiver. The optional third argument selects FSO mode 8 (default) or 2. The dedicated test creates real mailslots, verifies each with a native positive control, then checks exact message delivery by JScript. The native receiver is only a test fixture. Run `cscript //nologo tests\\writeMailslot.test.wsf` on Windows.

## Tests

All test suites use `helpers/xml.js` and `tests/report.js` to emit XML assertions containing expected and actual values. Run from the repository root:

```cmd
cscript //nologo tests\getHwnd.test.wsf
cscript //nologo tests\xml.test.wsf
cscript //nologo tests\helpers.test.wsf
cscript //nologo tests\shellPe.test.wsf
```

The HWND suite opens Explorer, records its expected handle, lists the handles returned by `getHwnd.js`, and checks them using XPath. A failed assertion exits with code 1.
