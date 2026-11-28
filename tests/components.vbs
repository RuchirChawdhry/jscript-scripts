' Real VBScript client, using the same JScript components.
Set fso = CreateObject("Scripting.FileSystemObject")
Set xml = GetObject("script:" & fso.GetAbsolutePathName("components\xml.wsc"))
Set doc = xml.NewDocument("root")
Set node = xml.AppendElement(doc, doc.documentElement, "item", "hello")
If node.Text <> "hello" Then WScript.Quit 1
Set fs = GetObject("script:" & fso.GetAbsolutePathName("components\filesystem.wsc"))
fs.Unicode = True
If Not fs.Unicode Then WScript.Quit 1
Set network = GetObject("script:" & fso.GetAbsolutePathName("components\network.wsc"))
If network.MailslotHex("AB") <> "4142" Then WScript.Quit 1
WScript.Echo "VBScript COM activation and properties passed"
