function stripBom(content) {
    if (content === null || content === undefined) {
        throw new TypeError(`Cannot read properties of ${content}`);
    }
    
    // Convert to string if not Buffer or string
    let str = content;
    if (typeof str !== 'string' && !Buffer.isBuffer(content)) {
        str = String(str);
    }
    
    // Handle Buffer
    if (Buffer.isBuffer(content)) {
        str = str.toString('utf8');
    }
    
    // Remove BOM
    if (str.charCodeAt(0) === 0xFEFF) {
        return str.slice(1);
    }
    
    return str;
}

module.exports = { stripBom };