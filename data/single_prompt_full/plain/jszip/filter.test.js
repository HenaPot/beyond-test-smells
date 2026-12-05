const assert = require('assert');
const JSZip = require('jszip');
const { describe, it } = require('mocha');

describe('JSZip.prototype.filter', function() {
    it('should return an empty array when no files match the filter', async function() {
        const zip = new JSZip();
        zip.file('test.txt', 'content');
        zip.file('readme.md', 'documentation');

        const result = zip.filter((path, entry) => path.endsWith('.js'));
        assert.strictEqual(result.length, 0);
    });

    it('should return all entries when filter always returns true', async function() {
        const zip = new JSZip();
        zip.file('file1.txt', 'content1');
        zip.file('file2.txt', 'content2');
        zip.file('file3.txt', 'content3');

        const result = zip.filter(() => true);
        assert.strictEqual(result.length, 3);
    });

    it('should return only matching entries based on path', async function() {
        const zip = new JSZip();
        zip.file('images/photo.jpg', 'binarydata');
        zip.file('documents/resume.pdf', 'pdfdata');
        zip.file('scripts/main.js', 'jsdata');

        const result = zip.filter((path) => path.includes('scripts/'));
        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].name, 'scripts/main.js');
    });

    it('should return only matching entries based on entry properties', async function() {
        const zip = new JSZip();
        zip.file('small.txt', 'short');
        zip.file('large.txt', 'a'.repeat(1000));

        // Filter files with size > 100 bytes
        const result = zip.filter((path, entry) => entry._data.uncompressedSize > 100);
        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].name, 'large.txt');
    });

    it('should work with nested directory structures', async function() {
        const zip = new JSZip();
        zip.file('root.txt', 'root content');
        const folder = zip.folder('subdir');
        folder.file('nested.txt', 'nested content');
        folder.file('nested.js', 'js content');

        const result = zip.filter((path) => path.endsWith('.js'));
        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].name, 'subdir/nested.js');
    });

    it('should pass both path and entry to the filter function', async function() {
        const zip = new JSZip();
        zip.file('test.txt', 'content');

        let receivedPath, receivedEntry;
        zip.filter((path, entry) => {
            receivedPath = path;
            receivedEntry = entry;
            return false;
        });

        assert.strictEqual(receivedPath, 'test.txt');
        assert(receivedEntry instanceof JSZip.JSZipObject);
        assert.strictEqual(receivedEntry.name, 'test.txt');
    });
});
