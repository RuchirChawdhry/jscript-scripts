/**
 * @file Reusable MSXML 3.0 DOM helpers for classic Windows Script Host.
 * Include this file with a WSF script element before dependent scripts.
 * @requires MSXML2.DOMDocument.3.0
 */

/**
 * Creates a synchronous XML DOM with XPath enabled.
 * @param {string} [rootName] Optional root element name.
 * @returns {Object} MSXML DOM document.
 */
function newXml(rootName) {
    var doc = new ActiveXObject("MSXML2.DOMDocument.3.0");
    doc.async = false;
    doc.validateOnParse = false;
    doc.resolveExternals = false;
    doc.setProperty("SelectionLanguage", "XPath");
    if (rootName) doc.appendChild(doc.createElement(rootName));
    return doc;
}

/**
 * Parses an XML string.
 * @param {string} source XML text.
 * @returns {Object} Parsed MSXML DOM document.
 * @throws {Error} If parsing fails.
 */
function parseXml(source) {
    var doc = newXml();
    if (!doc.loadXML(source)) throw new Error(doc.parseError.reason);
    return doc;
}

/**
 * Loads an XML document from a file.
 * @param {string} path Document path.
 * @returns {Object} Loaded MSXML DOM document.
 * @throws {Error} If loading or parsing fails.
 */
function loadXml(path) {
    var doc = newXml();
    if (!doc.load(path)) throw new Error(doc.parseError.reason);
    return doc;
}

/**
 * Appends an element with optional text and attributes. MSXML escapes both.
 * @param {Object} doc Owning MSXML DOM document.
 * @param {Object} parent Parent DOM node.
 * @param {string} name Element name.
 * @param {*} [value] Text value; null or undefined omits text.
 * @param {Object} [attributes] Attribute name/value pairs.
 * @returns {Object} Appended MSXML element.
 */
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

/**
 * Appends an XML comment.
 * @param {Object} doc Owning MSXML DOM document.
 * @param {Object} parent Parent DOM node.
 * @param {string} value Comment text.
 * @returns {Object} Appended comment node.
 */
function xmlComment(doc, parent, value) {
    return parent.appendChild(doc.createComment(value));
}

/**
 * Selects nodes using XPath.
 * @param {Object} node Context DOM node.
 * @param {string} xpath XPath expression.
 * @returns {Object} MSXML node list.
 */
function xmlSelect(node, xpath) {
    return node.selectNodes(xpath);
}

/**
 * Saves the XML document to a file.
 * @param {Object} doc MSXML DOM document.
 * @param {string} path Destination file path.
 * @returns {void}
 */
function xmlSave(doc, path) {
    doc.save(path);
}
