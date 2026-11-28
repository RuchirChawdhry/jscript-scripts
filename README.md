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

Script filenames use lower camel case and the original WSH `.js` extension. Source comments use `//` or `/* ... */`.

`getChildItem.js` emits a `<directory>` XML document with `folder` and `file` elements (name, absolute path and file size in bytes). It loads `helpers/xml.js` relative to its own location and does not recurse.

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

XML functions: `newXml`, `parseXml`, `loadXml`, `xmlElement`, `xmlComment`, `xmlSelect`, `xmlSave`. MSXML 3.0 supplies parsing, XPath, escaping and serialization.

## Tests

All test suites use `helpers/xml.js` and `tests/report.js` to emit XML assertions containing expected and actual values. Run from the repository root:

```cmd
cscript //nologo tests\getHwnd.test.wsf
cscript //nologo tests\xml.test.wsf
cscript //nologo tests\helpers.test.wsf
```

The HWND suite opens Explorer, records its expected handle, lists the handles returned by `getHwnd.js`, and checks them using XPath. A failed assertion exits with code 1.

## Compatibility

CI uses Windows Server 2022. Scripts use classic JScript syntax. XML requires MSXML 3.0; Windows 98 SE must have the necessary WSH and MSXML versions installed. getHwnd.js enumerates Shell windows. Windows 98 execution has not been validated.
