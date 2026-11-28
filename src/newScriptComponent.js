/**
 * @file Generates a Windows Script Component from JScript and public method signatures.
 * @requires Scripting.FileSystemObject, MSXML2.DOMDocument.3.0
 *
 * Usage: cscript //nologo src\newScriptComponent.js <output.wsc> <progid> <description> <version> <classid|-> <source.js> "<Method(a,b)>" ...
 *
 * Provide a unique CLSID in braces, or "-" to omit it and let registration
 * assign one. Keep the same explicit CLSID when updating a component.
 * The source file must define the named functions and use classic JScript.
 * Only explicitly listed methods are exported; quote every signature.
 * A method without parameters is written as "Method()".
 * Source is read using the system ANSI code page; XML output is UTF-8.
 * Existing output files are not overwritten. No code is executed or registered.
 *
 * @example cscript //nologo src\newScriptComponent.js Math.wsc Retro.Math "Math utilities" 1.0 "{67F52E75-7CE3-4C22-A514-CED381BA16B0}" math.js "Add(a,b)" "Multiply(a,b)"
 * @example cscript //nologo src\newScriptComponent.js Tools.wsc Retro.Tools "Tools" 1.0 - tools.js "Version()" "Join(a,b)"
 *
 * Test without registration in a separate JScript:
 *   var obj = GetObject("script:C:\\Retro\\Math.wsc");
 *   WScript.Echo(obj.Add(2, 3));
 *
 * To register explicitly using a compatible regsvr32:
 *   regsvr32 "C:\Retro\Math.wsc"
 * Then use new ActiveXObject("Retro.Math") in a client script.
 * Unregister: regsvr32 /u "C:\Retro\Math.wsc"
 * Windows 98 SE needs the WSC runtime (scrobj.dll), WSH and MSXML 3.0.
 * The component itself does not have a global WScript object.
 */

var args = WScript.Arguments;
var fso = new ActiveXObject("Scripting.FileSystemObject");

function trim(value) {
    return value.replace(/^\s+|\s+$/g, "");
}

function element(doc, parent, name, attributes) {
    var node = doc.createElement(name);
    for (var key in attributes) {
        if (Object.prototype.hasOwnProperty.call(attributes, key)) {
            node.setAttribute(key, attributes[key]);
        }
    }
    parent.appendChild(node);
    return node;
}

try {
    if (args.Count() < 7) {
        throw new Error('Usage: cscript //nologo src\\newScriptComponent.js <output.wsc> <progid> <description> <version> <classid|-> <source.js> "Method(a,b)" ...');
    }

    var output = fso.GetAbsolutePathName(args.Item(0));
    var progid = args.Item(1);
    var description = args.Item(2);
    var version = args.Item(3);
    var classid = args.Item(4);
    var sourcePath = args.Item(5);

    if (!/\.wsc$/i.test(output) || fso.FileExists(output) || fso.FolderExists(output)) {
        throw new Error("Output must be a new .wsc file: " + output);
    }
    if (!/^[A-Za-z][A-Za-z0-9]*(\.[A-Za-z0-9]+)+$/.test(progid) || progid.length > 39) {
        throw new Error("Invalid ProgID: " + progid);
    }
    if (!/^\d+\.\d+$/.test(version)) throw new Error("Version must be major.minor");
    if (classid !== "-" && !/^\{[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\}$/i.test(classid)) {
        throw new Error("CLSID must be a braced GUID or -");
    }

    var stream = fso.OpenTextFile(sourcePath, 1);
    var source = stream.ReadAll();
    stream.Close();
    if (source.indexOf("]]>") !== -1) throw new Error("Source contains the XML CDATA terminator");

    var doc = new ActiveXObject("MSXML2.DOMDocument.3.0");
    doc.appendChild(doc.createProcessingInstruction("xml", 'version="1.0" encoding="UTF-8"'));
    var component = element(doc, doc, "component", {});
    var registration = {description: description, progid: progid, version: version};
    if (classid !== "-") registration.classid = classid;
    element(doc, component, "registration", registration);
    var publicApi = element(doc, component, "public", {});
    var methods = {};

    for (var i = 6; i < args.Count(); i++) {
        var signature = /^([A-Za-z_$][A-Za-z0-9_$]*)\s*\(([^()]*)\)$/.exec(trim(args.Item(i)));
        if (!signature) throw new Error("Invalid method signature: " + args.Item(i));
        var name = signature[1];
        var normalized = "#" + name.toLowerCase();
        if (methods[normalized]) throw new Error("Duplicate method: " + name);
        methods[normalized] = true;

        var method = element(doc, publicApi, "method", {name: name});
        var parameters = trim(signature[2]);
        if (parameters === "") continue;
        var names = parameters.split(",");
        var seen = {};
        for (var j = 0; j < names.length; j++) {
            var parameter = trim(names[j]);
            if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(parameter) || seen["#" + parameter.toLowerCase()]) {
                throw new Error("Invalid or duplicate parameter: " + parameter);
            }
            seen["#" + parameter.toLowerCase()] = true;
            element(doc, method, "parameter", {name: parameter});
        }
    }

    var body = element(doc, component, "script", {language: "JScript"});
    body.appendChild(doc.createCDATASection("\n" + source + "\n"));
    doc.save(output);
    WScript.Echo(output);
} catch (e) {
    WScript.StdErr.WriteLine(e.message);
    WScript.Quit(1);
}
