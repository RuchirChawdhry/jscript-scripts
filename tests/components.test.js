/** Real local COM activation and property/method tests; no registration. */
var report = newReport("components");
var fso = new ActiveXObject("Scripting.FileSystemObject");
var root = fso.GetAbsolutePathName("components");
var dir = fso.CreateFolder(fso.BuildPath(fso.GetSpecialFolder(2), fso.GetTempName())).Path;
var key = "HKCU\\Software\\JScriptComponentsTest-" + fso.GetTempName() + "\\";
function open(name) { return GetObject("script:" + fso.BuildPath(root, name + ".wsc")); }
try {
    var xml = open("xml");
    check(report, "XML Version", "1.0", xml.Version);
    var doc = xml.NewDocument("root");
    xml.AppendElement(doc, doc.documentElement, "item", "A & B");
    check(report, "XML COM DOM round trip", "A & B", xml.Select(xml.Parse(doc.xml), "/root/item").item(0).text);

    var fs = open("filesystem");
    check(report, "FileSystem Version", "1.0", fs.Version);
    check(report, "Unicode default", false, fs.Unicode);
    fs.Unicode = true;
    check(report, "Unicode property setter", true, fs.Unicode);
    var path = fso.BuildPath(dir, "fixture.txt");
    fs.WriteText(path, "\u03a9", false);
    check(report, "Unicode round trip", "\u03a9", fs.ReadText(path));
    check(report, "File exists", true, fs.FileExists(path));
    check(report, "File info", "fixture.txt", parseXml(fs.FileInfo(path)).documentElement.getAttribute("name"));
    check(report, "Child items", 1, xmlSelect(parseXml(fs.ChildItems(dir)), "/directory/items/item").length);
    fs.Unicode = false;
    check(report, "Instance default independent", false, open("filesystem").Unicode);
    fs.WriteText(path, "ABC", true);

    var registry = open("registry");
    check(report, "Registry Version", "1.0", registry.Version);
    registry.Write(key + "Value", 42, "REG_DWORD");
    check(report, "Registry round trip", 42, registry.Read(key + "Value"));
    registry.Delete(key + "Value");

    var shell = open("shell");
    check(report, "Shell Version", "1.0", shell.Version);
    shell.WindowStyle = 0;
    check(report, "Shell WindowStyle setter", 0, shell.WindowStyle);
    check(report, "Shell label", "Open", shell.VerbLabel("&Open"));
    var wsh = new ActiveXObject("WScript.Shell");
    check(report, "Desktop folder", wsh.SpecialFolders("Desktop"), shell.SpecialFolder("Desktop"));
    check(report, "Shell item path", fso.GetFile(path).ShortPath.toLowerCase(), fso.GetFile(shell.Item(path).Path).ShortPath.toLowerCase());

    var binary = open("binary");
    check(report, "Binary Version", "1.0", binary.Version);
    check(report, "Binary hex", "414243", binary.ReadHex(path, 0, 3));
    var exe = wsh.ExpandEnvironmentStrings("%SystemRoot%") + "\\System32\\cmd.exe";
    check(report, "PE signature", "MZ", parseXml(binary.PeHeader(exe)).selectSingleNode("/peHeader/dosHeader/signature").text);

    var network = open("network");
    check(report, "Network Version", "1.0", network.Version);
    check(report, "Computer name", new ActiveXObject("WScript.Network").ComputerName, network.ComputerName);
    check(report, "Slot path", "\\\\.\\mailslot\\retro", network.MailslotPath("retro"));
    check(report, "ASCII hex", "4142", network.MailslotHex("AB"));
    check(report, "ASCII decode", "AB", network.MailslotText("4142"));
} catch (e) {
    check(report, "Unexpected component error", "none", e.message, false);
} finally {
    try { new ActiveXObject("WScript.Shell").RegDelete(key); } catch (e) {}
    fso.DeleteFolder(dir, true);
}
finishReport(report);
