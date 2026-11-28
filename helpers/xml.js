// MSXML 3.0 DOM helpers for classic Windows Script Host.
function newXml(rootName) {
    var doc = new ActiveXObject("MSXML2.DOMDocument.3.0");
    doc.async = false;
    doc.validateOnParse = false;
    doc.resolveExternals = false;
    doc.setProperty("SelectionLanguage", "XPath");
    if (rootName) doc.appendChild(doc.createElement(rootName));
    return doc;
}

function parseXml(source) {
    var doc = newXml();
    if (!doc.loadXML(source)) throw new Error(doc.parseError.reason);
    return doc;
}

function loadXml(path) {
    var doc = newXml();
    if (!doc.load(path)) throw new Error(doc.parseError.reason);
    return doc;
}

// Pass a document and its parent node. MSXML escapes text and attributes.
function xmlElement(doc, parent, name, value, attributes) {
    var node = doc.createElement(name);
    if (value !== null && typeof value !== "undefined") {
        node.appendChild(doc.createTextNode(String(value)));
    }
    if (attributes) {
        for (var key in attributes) {
            if (Object.prototype.hasOwnProperty.call(attributes, key)) {
                node.setAttribute(key, String(attributes[key]));
            }
        }
    }
    parent.appendChild(node);
    return node;
}

function xmlComment(doc, parent, value) {
    return parent.appendChild(doc.createComment(value));
}

function xmlSelect(node, xpath) {
    return node.selectNodes(xpath);
}

function xmlSave(doc, path) {
    doc.save(path);
}
