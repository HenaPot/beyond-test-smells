const assert = require('assert');
const JSZip = require('jszip');
const { PassThrough } = require('stream');

describe('JSZip.prototype.generateNodeStream', function() {
    it('should generate a Node.js stream with default options', function(done) {
        const zip = new JSZip();
        zip.file('test.txt', 'Hello World');

        const stream = zip.generateNodeStream();
        assert.ok(stream instanceof PassThrough, 'Should return a PassThrough stream');

        let chunks = [];
        stream.on('data', (chunk) => chunks.push(chunk));
        stream.on('end', () => {
            const result = Buffer.concat(chunks);
            assert.ok(Buffer.isBuffer(result), 'Should generate a buffer by default');
            done();
        });
        stream.on('error', done);
    });

    it('should respect the type option', function(done) {
        const zip = new JSZip();
        zip.file('test.txt', 'Hello World');

        const stream = zip.generateNodeStream({ type: 'uint8array' });
        let chunks = [];
        stream.on('data', (chunk) => chunks.push(chunk));
        stream.on('end', () => {
            const result = chunks[0]; // For uint8array, it's a single chunk
            assert.ok(result instanceof Uint8Array, 'Should generate a Uint8Array when specified');
            done();
        });
        stream.on('error', done);
    });

    it('should call the onUpdate callback during generation', function(done) {
        const zip = new JSZip();
        zip.file('test.txt', 'Hello World'.repeat(1000)); // Larger file to ensure multiple updates

        let updateCalled = false;
        const stream = zip.generateNodeStream({}, (metadata) => {
            assert.ok(metadata.percent > 0, 'Should report progress > 0%');
            assert.ok(metadata.percent <= 100, 'Should report progress ≤ 100%');
            updateCalled = true;
        });

        stream.on('end', () => {
            assert.ok(updateCalled, 'onUpdate callback should have been called');
            done();
        });
        stream.on('error', done);
    });

    it('should handle empty zip files', function(done) {
        const zip = new JSZip();
        const stream = zip.generateNodeStream();

        let chunks = [];
        stream.on('data', (chunk) => chunks.push(chunk));
        stream.on('end', () => {
            const result = Buffer.concat(chunks);
            assert.ok(result.length > 0, 'Empty zip should still generate data');
            done();
        });
        stream.on('error', done);
    });

    it('should handle stream errors', function(done) {
        // This test simulates an error during stream generation
        // Note: We need to mock the internal stream generation for this test
        const originalGenerateInternalStream = JSZip.prototype.generateInternalStream;
        
        JSZip.prototype.generateInternalStream = function() {
            return {
                toNodejsStream: function() {
                    const stream = new PassThrough();
                    process.nextTick(() => stream.emit('error', new Error('Simulated error')));
                    return stream;
                }
            };
        };

        const zip = new JSZip();
        const stream = zip.generateNodeStream();

        stream.on('error', (err) => {
            assert.strictEqual(err.message, 'Simulated error');
            // Restore original implementation
            JSZip.prototype.generateInternalStream = originalGenerateInternalStream;
            done();
        });
    });
});
