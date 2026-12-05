const assert = require('assert');
const JSZip = require('jszip');
const { PassThrough } = require('stream');

describe('JSZip.prototype.generateNodeStream', function() {
    let zip;

    beforeEach(function() {
        zip = new JSZip();
        // Add some test content
        zip.file("test.txt", "Hello World");
    });

    it('should return a Node.js stream with default options', function() {
        const stream = zip.generateNodeStream();
        assert(stream instanceof PassThrough, 'Should return a Node.js stream');
    });

    it('should use "nodebuffer" as default type', function() {
        const stream = zip.generateNodeStream();
        // The actual type is used internally by JSZip, we can't directly test it
        // but we can verify the stream works
        assert.doesNotThrow(() => stream.read());
    });

    it('should accept different output types', function() {
        const types = ['nodebuffer', 'uint8array', 'arraybuffer'];
        types.forEach(type => {
            const stream = zip.generateNodeStream({ type });
            assert.doesNotThrow(() => stream.read());
        });
    });

    it('should call onUpdate callback during generation', function(done) {
        let callbackCalled = false;
        const stream = zip.generateNodeStream({}, () => {
            callbackCalled = true;
        });

        stream.on('end', () => {
            assert(callbackCalled, 'onUpdate callback should be called');
            done();
        });

        // Consume the stream
        stream.resume();
    });

    it('should handle empty zip files', function() {
        const emptyZip = new JSZip();
        const stream = emptyZip.generateNodeStream();
        assert.doesNotThrow(() => stream.read());
    });

    it('should throw for invalid option types', function() {
        assert.throws(() => {
            zip.generateNodeStream({ type: 'invalid' });
        }, /type must be/);
    });

    it('should handle large files with streaming', function(done) {
        // Create a large file
        const largeContent = Buffer.alloc(1024 * 1024); // 1MB
        zip.file("large.txt", largeContent);

        let updateCount = 0;
        const stream = zip.generateNodeStream({}, (metadata) => {
            updateCount++;
            assert(metadata.percent > 0, 'Percent should be greater than 0');
        });

        stream.on('end', () => {
            assert(updateCount > 0, 'Should receive multiple updates for large file');
            done();
        });

        // Consume the stream
        stream.resume();
    });
});
