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
var structured = newXml("data");
xmlObject(structured, structured.documentElement, "record", {
    name: "A & <B>",
    active: false,
    count: 0,
    timestamp: new Date(Date.UTC(2026, 10, 28, 12, 34, 56, 789)),
    nested: {label: "child"},
    items: [{name: "first"}, {name: "second"}],
    values: ["", true, 42],
    empty: [],
    matrix: [[1, 2], [3]]
});
var parsed = parseXml(structured.xml);
check(report, "XML declaration", true, structured.xml.indexOf('<?xml version="1.0"') === 0);
check(report, "record escaping", "A & <B>", parsed.selectSingleNode("/data/record/name").text);
check(report, "boolean field", "false", parsed.selectSingleNode("/data/record/active").text);
check(report, "numeric field", "0", parsed.selectSingleNode("/data/record/count").text);
check(report, "UTC timestamp", "2026-11-28T12:34:56.789Z", parsed.selectSingleNode("/data/record/timestamp").text);
check(report, "nested record", "child", parsed.selectSingleNode("/data/record/nested/label").text);
check(report, "record array count", 2, xmlSelect(parsed, "/data/record/items/item").length);
check(report, "record array value", "second", parsed.selectSingleNode("/data/record/items/item[2]/name").text);
check(report, "empty scalar", "", parsed.selectSingleNode("/data/record/values/item[1]").text);
check(report, "scalar array boolean", "true", parsed.selectSingleNode("/data/record/values/item[2]").text);
check(report, "scalar array number", "42", parsed.selectSingleNode("/data/record/values/item[3]").text);
check(report, "empty array container", 1, xmlSelect(parsed, "/data/record/empty").length);
check(report, "empty array count", 0, xmlSelect(parsed, "/data/record/empty/item").length);
check(report, "nested array", "2", parsed.selectSingleNode("/data/record/matrix/item[1]/item[2]").text);
finishReport(report);
