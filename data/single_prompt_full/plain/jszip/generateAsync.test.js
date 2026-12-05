const assert = require('assert');
const JSZip = require('jszip');
const { PassThrough } = require('stream');

describe('JSZip#generateAsync', function() {
    it('should generate a zip file asynchronously without options or callback', async function() {
        const zip = new JSZip();
        zip.file('test.txt', 'Hello World');
        
        const result = await zip.generateAsync();
        assert(Buffer.isBuffer(result), 'Should return a Buffer by default');
        assert(result.length > 0, 'Generated zip should not be empty');
    });

    it('should generate a zip file with specified output type', async function() {
        const zip = new JSZip();
        zip.file('test.txt', 'Hello World');
        
        const result = await zip.generateAsync({ type: 'string' });
        assert.strictEqual(typeof result, 'string', 'Should return a string when type="string"');
    });

    it('should generate a zip file with base64 encoding', async function() {
        const zip = new JSZip();
        zip.file('test.txt', 'Hello World');
        
        const result = await zip.generateAsync({ type: 'base64' });
        assert(/^[A-Za-z0-9+/]+=*$/.test(result), 'Should return a base64 string when type="base64"');
    });

    it('should call the onUpdate callback with progress updates', async function() {
        const zip = new JSZip();
        zip.file('test.txt', 'Hello World');
        
        let updateCalled = false;
        const result = await zip.generateAsync({
            type: 'nodebuffer',
            compression: 'DEFLATE'
        }, (metadata) => {
            updateCalled = true;
            assert.strictEqual(typeof metadata.percent, 'number', 'Metadata should contain percent');
            assert(metadata.percent >= 0 && metadata.percent <= 100, 'Percent should be between 0 and 100');
            assert.strictEqual(typeof metadata.currentFile, 'string', 'Metadata should contain currentFile');
        });

        assert(updateCalled, 'onUpdate callback should have been called');
        assert(Buffer.isBuffer(result), 'Should return a Buffer');
    });

    it('should handle stream output type', async function() {
        const zip = new JSZip();
        zip.file('test.txt', 'Hello World');
        
        const result = await zip.generateAsync({ type: 'nodestream' });
        assert(result instanceof PassThrough, 'Should return a stream when type="nodestream"');
    });

    it('should reject if there is an error in generation', async function() {
        const zip = new JSZip();
        // Create an invalid entry to force an error
        zip.file('test.txt', {});
        
        try {
            await zip.generateAsync();
            assert.fail('Should have thrown an error');
        } catch (err) {
            assert(err instanceof Error, 'Should throw an error');
        }
    });
});
