/** Canonical component interface declarations and adapters. Used by buildComponents.js. */
var components = [
    {
        "name": "xml",
        "progid": "Retro.Xml",
        "id": "{52CFD729-2C58-4C6D-81F9-E320BF06C65D}",
        "description": "XML utilities",
        "sources": [
            "src/helpers/xml.js"
        ],
        "properties": [
            [
                "Version",
                "get"
            ]
        ],
        "methods": [
            [
                "NewDocument",
                "rootName"
            ],
            [
                "Parse",
                "source"
            ],
            [
                "Load",
                "path"
            ],
            [
                "AppendElement",
                "doc",
                "parent",
                "name",
                "value"
            ],
            [
                "AppendComment",
                "doc",
                "parent",
                "value"
            ],
            [
                "Select",
                "node",
                "xpath"
            ],
            [
                "Save",
                "doc",
                "path"
            ]
        ],
        "code": "\nfunction NewDocument(rootName) { return newXml(String(rootName)); }\nfunction Parse(source) { return parseXml(String(source)); }\nfunction Load(path) { return loadXml(String(path)); }\nfunction AppendElement(doc, parent, name, value) { return xmlElement(doc, parent, String(name), value); }\nfunction AppendComment(doc, parent, value) { return xmlComment(doc, parent, String(value)); }\nfunction Select(node, xpath) { return xmlSelect(node, String(xpath)); }\nfunction Save(doc, path) { xmlSave(doc, String(path)); }\n"
    },
    {
        "name": "filesystem",
        "progid": "Retro.FileSystem",
        "id": "{64646064-716B-4C3E-9DB2-5A917E172683}",
        "description": "Filesystem utilities",
        "sources": [
            "src/helpers/xml.js",
            "src/helpers/filesystem.js"
        ],
        "properties": [
            [
                "Version",
                "get"
            ],
            [
                "Unicode",
                "get",
                "put"
            ]
        ],
        "methods": [
            [
                "FileInfo",
                "path"
            ],
            [
                "ChildItems",
                "path"
            ],
            [
                "ReadText",
                "path"
            ],
            [
                "WriteText",
                "path",
                "text",
                "overwrite"
            ],
            [
                "FileExists",
                "path"
            ],
            [
                "FolderExists",
                "path"
            ],
            [
                "AbsolutePath",
                "path"
            ],
            [
                "FileVersion",
                "path"
            ],
            [
                "GetFile",
                "path"
            ],
            [
                "GetFolder",
                "path"
            ]
        ],
        "code": "\nvar unicode = false;\nfunction get_Unicode() { return unicode; }\nfunction put_Unicode(value) { unicode = Boolean(value); }\nfunction FileInfo(path) { return fileInfoXml(String(path)); }\nfunction ChildItems(path) { return childItemsXml(String(path)); }\nfunction ReadText(path) { return readTextFile(String(path), unicode); }\nfunction WriteText(path, text, overwrite) { writeTextFile(String(path), String(text), overwrite, unicode); }\nfunction FileExists(path) { return new ActiveXObject(\"Scripting.FileSystemObject\").FileExists(path); }\nfunction FolderExists(path) { return new ActiveXObject(\"Scripting.FileSystemObject\").FolderExists(path); }\nfunction AbsolutePath(path) { return new ActiveXObject(\"Scripting.FileSystemObject\").GetAbsolutePathName(path); }\nfunction FileVersion(path) { return new ActiveXObject(\"Scripting.FileSystemObject\").GetFileVersion(path); }\nfunction GetFile(path) { return new ActiveXObject(\"Scripting.FileSystemObject\").GetFile(path); }\nfunction GetFolder(path) { return new ActiveXObject(\"Scripting.FileSystemObject\").GetFolder(path); }\n"
    },
    {
        "name": "registry",
        "progid": "Retro.Registry",
        "id": "{A3026B44-01BE-47B1-9A31-2C851B5EF640}",
        "description": "Registry utilities",
        "sources": [],
        "properties": [
            [
                "Version",
                "get"
            ]
        ],
        "methods": [
            [
                "Read",
                "path"
            ],
            [
                "ReadText",
                "path"
            ],
            [
                "Write",
                "path",
                "value",
                "type"
            ],
            [
                "Delete",
                "path"
            ]
        ],
        "code": "\nfunction Read(path) { return new ActiveXObject(\"WScript.Shell\").RegRead(path); }\nfunction ReadText(path) {\n    var value = Read(path);\n    return typeof value === \"unknown\" ? new VBArray(value).toArray().join(\",\") : String(value);\n}\nfunction Write(path, value, type) { new ActiveXObject(\"WScript.Shell\").RegWrite(path, value, type); }\nfunction Delete(path) { new ActiveXObject(\"WScript.Shell\").RegDelete(path); }\n"
    },
    {
        "name": "shell",
        "progid": "Retro.Shell",
        "id": "{50B5D120-FC18-48D9-A85A-9509D5B10C2E}",
        "description": "Windows Shell utilities",
        "sources": [
            "src/helpers/xml.js",
            "src/helpers/shell.js"
        ],
        "properties": [
            [
                "Version",
                "get"
            ],
            [
                "WindowStyle",
                "get",
                "put"
            ],
            [
                "CurrentDirectory",
                "get",
                "put"
            ]
        ],
        "methods": [
            [
                "Item",
                "path"
            ],
            [
                "VerbLabel",
                "label"
            ],
            [
                "ContextMenu",
                "path"
            ],
            [
                "InvokeContextMenu",
                "path",
                "index"
            ],
            [
                "ControlPanelItems"
            ],
            [
                "InvokeVerb",
                "path",
                "verb",
                "args"
            ],
            [
                "SpecialFolder",
                "name"
            ],
            [
                "Environment",
                "scope"
            ],
            [
                "Windows"
            ],
            [
                "Run",
                "command",
                "wait"
            ],
            [
                "CreateShortcut",
                "path",
                "target",
                "args"
            ]
        ],
        "code": "\nvar windowStyle = 1;\nfunction get_WindowStyle() { return windowStyle; }\nfunction put_WindowStyle(value) {\n    value = Number(value);\n    if (value !== Math.floor(value) || value < 0 || value > 10) throw new Error(\"Invalid window style\");\n    windowStyle = value;\n}\nfunction get_CurrentDirectory() { return new ActiveXObject(\"WScript.Shell\").CurrentDirectory; }\nfunction put_CurrentDirectory(value) { var shell = new ActiveXObject(\"WScript.Shell\"); shell.CurrentDirectory = String(value); }\nfunction Item(path) { return shellItem(String(path)); }\nfunction VerbLabel(label) { return shellVerbLabel(String(label)); }\nfunction ContextMenu(path) { return contextMenuXml(String(path)); }\nfunction InvokeContextMenu(path, index) { return invokeContextMenuXml(String(path), index); }\nfunction ControlPanelItems() { return controlPanelXml(); }\nfunction InvokeVerb(path, verb, args) { return invokeShellVerbXml(String(path), String(verb), String(args)); }\nfunction SpecialFolder(name) { return new ActiveXObject(\"WScript.Shell\").SpecialFolders(name); }\nfunction Environment(scope) { return new ActiveXObject(\"WScript.Shell\").Environment(scope); }\nfunction Windows() { return new ActiveXObject(\"Shell.Application\").Windows(); }\nfunction Run(command, wait) { return new ActiveXObject(\"WScript.Shell\").Run(String(command), windowStyle, Boolean(wait)); }\nfunction CreateShortcut(path, target, args) {\n    var fso = new ActiveXObject(\"Scripting.FileSystemObject\");\n    var shortcut = new ActiveXObject(\"WScript.Shell\").CreateShortcut(fso.GetAbsolutePathName(path));\n    shortcut.TargetPath = String(target); shortcut.Arguments = String(args); shortcut.Save();\n}\n"
    },
    {
        "name": "binary",
        "progid": "Retro.Binary",
        "id": "{B8887475-5B4D-4D7B-9D40-BD5C055DE278}",
        "description": "Binary and PE inspection",
        "sources": [
            "src/helpers/xml.js",
            "src/helpers/binary.js"
        ],
        "properties": [
            [
                "Version",
                "get"
            ]
        ],
        "methods": [
            [
                "ReadHex",
                "path",
                "offset",
                "count"
            ],
            [
                "PeHeader",
                "path"
            ]
        ],
        "code": "\nfunction ReadHex(path, offset, count) { return readHex(String(path), offset, count); }\nfunction PeHeader(path) { return peHeaderXml(String(path)); }\n"
    },
    {
        "name": "network",
        "progid": "Retro.Network",
        "id": "{5B8B7A81-A73D-4E09-AD95-9EB880EF23CC}",
        "description": "Network identity and local mailslots",
        "sources": [
            "src/helpers/mailslot.js"
        ],
        "properties": [
            [
                "Version",
                "get"
            ],
            [
                "ComputerName",
                "get"
            ],
            [
                "UserName",
                "get"
            ],
            [
                "UserDomain",
                "get"
            ]
        ],
        "methods": [
            [
                "MailslotPath",
                "name"
            ],
            [
                "MailslotHex",
                "text"
            ],
            [
                "MailslotText",
                "hex"
            ],
            [
                "SendMailslot",
                "name",
                "text"
            ],
            [
                "NetworkDrives"
            ],
            [
                "PrinterConnections"
            ]
        ],
        "code": "\nfunction get_ComputerName() { return new ActiveXObject(\"WScript.Network\").ComputerName; }\nfunction get_UserName() { return new ActiveXObject(\"WScript.Network\").UserName; }\nfunction get_UserDomain() { return new ActiveXObject(\"WScript.Network\").UserDomain; }\nfunction MailslotPath(name) { return mailslotPath(String(name)); }\nfunction MailslotHex(text) { return mailslotHex(String(text)); }\nfunction MailslotText(hex) {\n    hex = String(hex);\n    if (!/^(?:[0-9a-f]{2})*$/i.test(hex)) throw new Error(\"Invalid hexadecimal bytes\");\n    var text = mailslotText(hex);\n    if (text === null) throw new Error(\"Not XML-safe ASCII text\");\n    return text;\n}\nfunction SendMailslot(name, text) { return sendMailslot(String(name), String(text)); }\nfunction NetworkDrives() { return new ActiveXObject(\"WScript.Network\").EnumNetworkDrives(); }\nfunction PrinterConnections() { return new ActiveXObject(\"WScript.Network\").EnumPrinterConnections(); }\n"
    }
];
