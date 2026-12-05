const assert = require('assert');
const JSZip = require('jszip');
const jszip = new JSZip();

describe('jszip.prototype.generateInternalStream', function() {
    it('should return a StreamHelper with default options', function() {
        const stream = jszip.generateInternalStream();
        assert.strictEqual(stream._outputType, 'string');
        assert.strictEqual(stream._mimeType, 'application/zip');
    });

    it('should handle binarystring type by converting to string', function() {
        const stream = jszip.generateInternalStream({ type: 'binarystring' });
        assert.strictEqual(stream._outputType, 'string');
    });

    it('should throw error for unsupported output types', function() {
        assert.throws(() => {
            jszip.generateInternalStream({ type: 'invalidtype' });
        }, /No output type specified/);
    });

    it('should handle platform conversion correctly', function() {
        const unixStream = jszip.generateInternalStream({ platform: 'linux' });
        assert.strictEqual(unixStream._worker.options.platform, 'UNIX');
        
        const dosStream = jszip.generateInternalStream({ platform: 'win32' });
        assert.strictEqual(dosStream._worker.options.platform, 'DOS');
        
        const defaultStream = jszip.generateInternalStream();
        assert.strictEqual(defaultStream._worker.options.platform, 'DOS');
    });

    it('should handle compression options', function() {
        const stream = jszip.generateInternalStream({
            compression: 'DEFLATE',
            compressionOptions: { level: 9 }
        });
        assert.strictEqual(stream._worker.options.compression, 'DEFLATE');
        assert.deepStrictEqual(stream._worker.options.compressionOptions, { level: 9 });
    });

    it('should handle comments', function() {
        const customComment = 'test comment';
        const stream = jszip.generateInternalStream({ comment: customComment });
        assert.strictEqual(stream._worker.options.comment, customComment);
    });

    it('should handle error cases', function() {
        // Force an error by passing invalid options
        const stream = jszip.generateInternalStream({ 
            type: '', // This should trigger the "No output type specified" error
            compression: 'INVALID' // This will be caught by the try-catch
        });
        
        // The stream should still be returned but in error state
        assert(stream instanceof JSZip.StreamHelper);
        assert(stream._worker instanceof JSZip.GenericWorker);
        assert(stream._worker.isError);
    });

    it('should handle mimeType override', function() {
        const customMime = 'application/x-zip';
        const stream = jszip.generateInternalStream({ mimeType: customMime });
        assert.strictEqual(stream._mimeType, customMime);
    });

    it('should use utf8 encoding for file names by default', function() {
        const stream = jszip.generateInternalStream();
        assert.strictEqual(stream._worker.options.encodeFileName, JSZip.utf8.utf8encode);
    });
});
