/**
 * @file Lists named WScript.Shell special folders as XML.
 * @example cscript //nologo src\getSpecialFolders.js
 * @requires WScript.Shell
 * @requires helpers/xml.js
 */

var fso = new ActiveXObject("Scripting.FileSystemObject");
var scriptDir = fso.GetParentFolderName(WScript.ScriptFullName);
var helper = fso.OpenTextFile(fso.BuildPath(scriptDir, "helpers\\xml.js"), 1);
var source = helper.ReadAll();
helper.Close();
eval(source);

var shell = new ActiveXObject("WScript.Shell");
var names = [
    "AllUsersDesktop", "AllUsersStartMenu", "AllUsersPrograms",
    "AllUsersStartup", "Desktop", "Favorites", "Fonts",
    "MyDocuments", "NetHood", "PrintHood", "Programs",
    "Recent", "SendTo", "StartMenu", "Startup", "Templates"
];

var items = [];
for (var i = 0; i < names.length; i++) {
    var path = shell.SpecialFolders(names[i]);
    var item = {name: names[i], available: !!path};
    if (path) item.path = String(path);
    items.push(item);
}

var doc = newXml("specialFolders");
xmlArray(doc, doc.documentElement, "items", items);
WScript.Echo(doc.xml);
