/**
 * @file Tests XML comments, escaping, XPath, parsing and file round trips.
 * @example cscript //nologo tests\xml.test.wsf
 * @requires helpers/xml.js
 * @requires tests/report.js
 */

var report = newReport("xml");
var doc = newXml("report");
var root = doc.documentElement;
xmlComment(doc, root, "Generated report");
xmlElement(doc, root, "item", "A & <B>", {id: "1", enabled: true});
check(report, "comment", true, doc.xml.indexOf("<!--Generated report-->") !== -1);
check(report, "escaping", true, doc.xml.indexOf("A &amp; &lt;B&gt;") !== -1 || doc.xml.indexOf("A &amp; &lt;B>") !== -1);
check(report, "XPath matches", 1, xmlSelect(root, "item[@id='1']").length);
check(report, "parsed comment node type", 8, parseXml(doc.xml).documentElement.firstChild.nodeType);
var fso = new ActiveXObject("Scripting.FileSystemObject");
var path = fso.BuildPath(fso.GetSpecialFolder(2), fso.GetTempName());
xmlSave(doc, path);
check(report, "round trip", "A & <B>", loadXml(path).selectSingleNode("/report/item").text);
fso.DeleteFile(path);
finishReport(report);
