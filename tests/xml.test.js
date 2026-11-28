function assert(condition, message) {
    if (!condition) throw new Error(message);
}
var doc = newXml("report");
var root = doc.documentElement;
xmlComment(doc, root, "Generated report");
xmlElement(doc, root, "item", "A & <B>", {id: "1", enabled: true});
assert(doc.xml.indexOf("<!--Generated report-->") !== -1, "Comment");
assert(doc.xml.indexOf("A &amp; &lt;B&gt;") !== -1 || doc.xml.indexOf("A &amp; &lt;B>") !== -1, "Escaping");
assert(xmlSelect(root, "item[@id='1']").length === 1, "XPath");
assert(parseXml(doc.xml).documentElement.firstChild.nodeType === 8, "Parse comment");
var fso = new ActiveXObject("Scripting.FileSystemObject");
var path = fso.BuildPath(fso.GetSpecialFolder(2), fso.GetTempName());
xmlSave(doc, path);
assert(loadXml(path).selectSingleNode("/report/item").text === "A & <B>", "Round trip");
fso.DeleteFile(path);
WScript.Echo("PASS: XML helper");
