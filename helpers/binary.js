/** Shared binary and PE inspection; requires ADODB.Stream and xml.js. */
// ADO returns VT_ARRAY|VT_UI1, which classic JScript VBArray cannot unwrap.
function streamHex(stream, count) {
    var doc = new ActiveXObject("MSXML2.DOMDocument.3.0");
    var node = doc.createElement("bytes");
    node.dataType = "bin.hex";
    node.nodeTypedValue = stream.Read(count);
    return String(node.text).replace(/\s/g, "").toLowerCase();
}

function peHeaderXml(path) {
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    path = fso.GetAbsolutePathName(path);
    var stream = new ActiveXObject("ADODB.Stream");
    stream.Type = 1;
    stream.Open();
    try { stream.LoadFromFile(path); } catch (e) { stream.Close(); throw e; }
    var length = stream.Size;

    /**
     * Reads an exact byte range from the binary stream.
     * @param {number} offset File offset.
     * @param {number} count Byte count.
     * @returns {Array} Unsigned byte values.
     */
    function bytesAt(offset, count) {
        if (offset < 0 || count < 1 || offset + count > length)
            throw new Error("Truncated PE header at offset " + offset);
        stream.Position = offset;
        var encoded = streamHex(stream, count), bytes = [];
        for (var i = 0; i < encoded.length; i += 2) bytes.push(parseInt(encoded.substr(i, 2), 16));
        return bytes;
    }

    /**
     * Decodes a little-endian unsigned integer of up to four bytes.
     * @param {Array} bytes Byte array.
     * @param {number} offset Offset into the array.
     * @param {number} width Number of bytes.
     * @returns {number} Unsigned integer.
     */
    function uint(bytes, offset, width) {
        if (offset + width > bytes.length) throw new Error("Truncated header field");
        var value = 0;
        for (var i = width - 1; i >= 0; i--) value = value * 256 + bytes[offset + i];
        return value;
    }

    /**
     * Formats a little-endian byte field as exact hexadecimal text.
     * @param {Array} bytes Byte array.
     * @param {number} offset Offset into the array.
     * @param {number} width Byte count.
     * @returns {string} Hexadecimal value, including the 0x prefix.
     */
    function hex(bytes, offset, width) {
        if (offset + width > bytes.length) throw new Error("Truncated header field");
        var value = "0x";
        for (var i = width - 1; i >= 0; i--)
            value += ("0" + bytes[offset + i].toString(16)).slice(-2);
        return value;
    }

    /**
     * Reads a null-terminated ASCII section name of at most eight bytes.
     * @param {Array} bytes Section header.
     * @returns {string} Section name.
     */
    function sectionName(bytes) {
        var name = "";
        for (var i = 0; i < 8 && bytes[i] !== 0; i++)
            name += String.fromCharCode(bytes[i]);
        return name;
    }

    try {
        var dos = bytesAt(0, 64);
        if (uint(dos, 0, 2) !== 0x5a4d) throw new Error("Invalid DOS MZ signature");
        var peOffset = uint(dos, 60, 4);
        var coff = bytesAt(peOffset, 24);
        if (uint(coff, 0, 4) !== 0x4550) throw new Error("Invalid PE signature");
        var sectionCount = uint(coff, 6, 2);
        var optionalSize = uint(coff, 20, 2);
        var optional = bytesAt(peOffset + 24, optionalSize);
        var magic = uint(optional, 0, 2);
        if (magic !== 0x10b && magic !== 0x20b) throw new Error("Unsupported PE optional header");
        var is64 = magic === 0x20b;
        var directoryOffset = is64 ? 112 : 96;
        var directoryCount = uint(optional, directoryOffset - 4, 4);
        if (directoryCount > Math.floor((optional.length - directoryOffset) / 8))
            throw new Error("Truncated PE data directories");
        var machine = uint(coff, 4, 2);
        var architectures = {332: "x86", 34404: "x64", 43620: "arm64", 448: "arm", 452: "armnt", 512: "ia64"};
        var directories = [];
        for (var d = 0; d < directoryCount; d++) {
            directories.push({
                index: d,
                address: uint(optional, directoryOffset + d * 8, 4),
                size: uint(optional, directoryOffset + d * 8 + 4, 4)
            });
        }
        var sections = [];
        var sectionOffset = peOffset + 24 + optionalSize;
        for (var s = 0; s < sectionCount; s++) {
            var section = bytesAt(sectionOffset + s * 40, 40);
            sections.push({
                name: sectionName(section),
                virtualSize: uint(section, 8, 4),
                virtualAddress: uint(section, 12, 4),
                rawSize: uint(section, 16, 4),
                rawOffset: uint(section, 20, 4),
                characteristics: hex(section, 36, 4)
            });
        }
        var doc = newXml("peHeader");
        var root = doc.documentElement;
        xmlValue(doc, root, "path", path);
        xmlValue(doc, root, "fileSize", length);
        xmlObject(doc, root, "dosHeader", {signature: "MZ", peOffset: peOffset});
        xmlObject(doc, root, "coffHeader", {
            signature: "PE",
            machine: hex(coff, 4, 2),
            architecture: architectures[machine] || "unknown",
            numberOfSections: sectionCount,
            timeDateStamp: uint(coff, 8, 4),
            pointerToSymbolTable: uint(coff, 12, 4),
            numberOfSymbols: uint(coff, 16, 4),
            sizeOfOptionalHeader: optionalSize,
            characteristics: hex(coff, 22, 2)
        });
        xmlObject(doc, root, "optionalHeader", {
            format: is64 ? "PE32+" : "PE32",
            magic: hex(optional, 0, 2),
            majorLinkerVersion: optional[2],
            minorLinkerVersion: optional[3],
            sizeOfCode: uint(optional, 4, 4),
            sizeOfInitializedData: uint(optional, 8, 4),
            sizeOfUninitializedData: uint(optional, 12, 4),
            addressOfEntryPoint: uint(optional, 16, 4),
            baseOfCode: uint(optional, 20, 4),
            imageBase: hex(optional, is64 ? 24 : 28, is64 ? 8 : 4),
            sectionAlignment: uint(optional, 32, 4),
            fileAlignment: uint(optional, 36, 4),
            sizeOfImage: uint(optional, 56, 4),
            sizeOfHeaders: uint(optional, 60, 4),
            checksum: hex(optional, 64, 4),
            subsystem: uint(optional, 68, 2),
            dllCharacteristics: hex(optional, 70, 2),
            numberOfRvaAndSizes: directoryCount
        });
        xmlArray(doc, root, "dataDirectories", directories);
        xmlArray(doc, root, "sections", sections);
        return doc.xml;
    } finally {
        stream.Close();
    }
}

function readHex(path, offset, count) {
    offset = Number(offset); count = Number(count);
    if (offset < 0 || offset !== Math.floor(offset) || count < 0 || count !== Math.floor(count) || count > 1048576) throw new Error("Invalid binary range (max 1 MiB)");
    var stream = new ActiveXObject("ADODB.Stream");
    stream.Type = 1; stream.Open();
    try {
        stream.LoadFromFile(path);
        if (offset + count > stream.Size) throw new Error("Binary range exceeds file size");
        if (count === 0) return "";
        stream.Position = offset;
        return streamHex(stream, count);
    } finally { stream.Close(); }
}
