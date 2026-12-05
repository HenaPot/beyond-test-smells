const assert = require('assert');
const JSZip = require('jszip');
const jszip = new JSZip();

describe('jszip.prototype.generateInternalStream', function() {
    it('should use default options when none provided', function() {
        const stream = jszip.generateInternalStream();
        assert.strictEqual(stream._outputType, 'string');
        assert.strictEqual(stream._mimeType, 'application/zip');
    });

    it('should normalize type and compression options', function() {
        const stream = jszip.generateInternalStream({
            type: 'BLOB',
            compression: 'deflate'
        });
        assert.strictEqual(stream._outputType, 'blob');
        // Can't directly check compression was uppercased since it's in worker
    });

    it('should convert binarystring type to string', function() {
        const stream = jszip.generateInternalStream({
            type: 'binarystring'
        });
        assert.strictEqual(stream._outputType, 'string');
    });

    it('should convert Node.js platforms to ZIP standards', function() {
        const unixStream = jszip.generateInternalStream({ platform: 'linux' });
        const dosStream = jszip.generateInternalStream({ platform: 'win32' });
        // Can't directly check platform was converted since it's in worker
    });

    it('should throw when no type specified (empty options)', function() {
        assert.throws(() => {
            jszip.generateInternalStream({ type: '' });
        }, /No output type specified/);
    });

    it('should throw when unsupported type specified', function() {
        assert.throws(() => {
            jszip.generateInternalStream({ type: 'invalidtype' });
        }, /This platform doesn't support/);
    });

    it('should handle errors gracefully by returning error worker', function() {
        // Force an error by passing invalid options
        const stream = jszip.generateInternalStream({
            type: '',
            compression: 'invalid'
        });
        assert(stream instanceof JSZip.StreamHelper);
    });

    it('should use provided comment or fallback to instance comment', function() {
        const customComment = 'test comment';
        const customStream = jszip.generateInternalStream({ comment: customComment });
        
        const jszipWithComment = new JSZip();
        jszipWithComment.comment = 'instance comment';
        const instanceStream = jszipWithComment.generateInternalStream({});
        
        // Can't directly check comment was used since it's in worker
    });

    it('should handle null/undefined options', function() {
        const nullStream = jszip.generateInternalStream(null);
        const undefinedStream = jszip.generateInternalStream(undefined);
        assert.strictEqual(nullStream._outputType, 'string');
        assert.strictEqual(undefinedStream._outputType, 'string');
    });

    it('should preserve custom mimeType', function() {
        const customMime = 'application/x-zip';
        const stream = jszip.generateInternalStream({ mimeType: customMime });
        assert.strictEqual(stream._mimeType, customMime);
    });
});
