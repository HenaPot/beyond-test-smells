const assert = require('assert');
const JSZip = require('jszip');
const jszip = new JSZip();

describe('jszip.loadAsync', function() {
    // Test with valid ZIP content (Buffer)
    it('should resolve with a JSZip instance for valid ZIP buffer', async function() {
        // Create a sample ZIP file in memory
        const zip = new JSZip();
        zip.file('test.txt', 'Hello World');
        const zipContent = await zip.generateAsync({ type: 'nodebuffer' });

        const result = await jszip.loadAsync(zipContent);
        assert.ok(result instanceof JSZip, 'Should return a JSZip instance');
        assert.ok(result.files['test.txt'], 'Should contain the test file');
    });

    // Test with valid ZIP content (Uint8Array)
    it('should resolve with a JSZip instance for valid Uint8Array', async function() {
        const zip = new JSZip();
        zip.file('test.txt', 'Hello World');
        const zipContent = await zip.generateAsync({ type: 'uint8array' });

        const result = await jszip.loadAsync(zipContent);
        assert.ok(result instanceof JSZip, 'Should return a JSZip instance');
    });

    // Test with invalid content
    it('should reject with an error for invalid ZIP content', async function() {
        const invalidContent = Buffer.from('This is not a ZIP file');

        try {
            await jszip.loadAsync(invalidContent);
            assert.fail('Should have thrown an error');
        } catch (error) {
            assert.ok(error instanceof Error, 'Should throw an Error');
        }
    });

    // Test with options (check CRC32)
    it('should respect the checkCRC32 option', async function() {
        const zip = new JSZip();
        zip.file('test.txt', 'Hello World');
        const zipContent = await zip.generateAsync({ type: 'nodebuffer' });

        // This should pass with correct CRC
        await jszip.loadAsync(zipContent, { checkCRC32: true });

        // Corrupt the CRC by modifying the content
        zipContent[10] = (zipContent[10] + 1) % 256;
        
        try {
            await jszip.loadAsync(zipContent, { checkCRC32: true });
            assert.fail('Should have thrown a CRC error');
        } catch (error) {
            assert.ok(error instanceof Error, 'Should throw an Error');
            assert.match(error.message, /CRC32/, 'Error should mention CRC32');
        }
    });

    // Test with empty content
    it('should reject with empty content', async function() {
        try {
            await jszip.loadAsync(Buffer.alloc(0));
            assert.fail('Should have thrown an error');
        } catch (error) {
            assert.ok(error instanceof Error, 'Should throw an Error');
        }
    });
});
