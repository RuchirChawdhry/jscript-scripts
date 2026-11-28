// Usage: cscript //nologo Get-Xml.js file.xml [xpath]
var doc = new ActiveXObject("MSXML2.DOMDocument.3.0");
doc.async = false;
doc.validateOnParse = false;
doc.resolveExternals = false;
doc.setProperty("SelectionLanguage", "XPath");
if (!doc.load(WScript.Arguments.Item(0))) {
    WScript.StdErr.WriteLine(doc.parseError.reason);
    WScript.Quit(1);
}
if (WScript.Arguments.Count() === 1) {
    WScript.Echo(doc.xml);
} else {
    var nodes = doc.selectNodes(WScript.Arguments.Item(1));
    for (var i = 0; i < nodes.length; i++) {
        WScript.Echo(nodes.item(i).xml);
    }
}
