/**
 * @file Reads XML and optionally prints nodes selected by an XPath expression.
 * Exit code 1 indicates that the document could not be loaded.
 * @example cscript //nologo src\getXml.js report.xml "/report/item"
 * @requires MSXML2.DOMDocument.3.0
 */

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
