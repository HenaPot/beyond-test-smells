const assert = require('assert');
const JSZip = require('jszip');

describe('JSZip.prototype.forEach', function() {
    let zip;

    beforeEach(function() {
        zip = new JSZip();
        // Add some files to the zip
        zip.file('file1.txt', 'content1');
        zip.file('folder/file2.txt', 'content2');
        zip.file('folder/subfolder/file3.txt', 'content3');
        zip.folder('emptyfolder');
    });

    it('should iterate over all files in the root', function() {
        const results = [];
        zip.forEach((relativePath, file) => {
            results.push({ path: relativePath, file });
        });

        assert.strictEqual(results.length, 1);
        assert.strictEqual(results[0].path, 'file1.txt');
        assert.strictEqual(results[0].file.name, 'file1.txt');
    });

    it('should iterate over all files when root is changed', function() {
        zip.root = 'folder/';
        const results = [];
        zip.forEach((relativePath, file) => {
            results.push({ path: relativePath, file });
        });

        assert.strictEqual(results.length, 2);
        assert.strictEqual(results[0].path, 'file2.txt');
        assert.strictEqual(results[0].file.name, 'folder/file2.txt');
        assert.strictEqual(results[1].path, 'subfolder/file3.txt');
        assert.strictEqual(results[1].file.name, 'folder/subfolder/file3.txt');
    });

    it('should not include directories in iteration', function() {
        const results = [];
        zip.forEach((relativePath, file) => {
            results.push(relativePath);
        });

        assert.strictEqual(results.length, 1);
        assert.strictEqual(results.includes('emptyfolder'), false);
    });

    it('should call the callback with correct arguments for each file', function() {
        const calledWith = [];
        zip.forEach((relativePath, file) => {
            calledWith.push({
                relativePath,
                fileName: file.name
            });
        });

        assert.deepStrictEqual(calledWith, [
            {
                relativePath: 'file1.txt',
                fileName: 'file1.txt'
            }
        ]);
    });

    it('should handle empty zip files', function() {
        const emptyZip = new JSZip();
        let called = false;
        emptyZip.forEach(() => {
            called = true;
        });

        assert.strictEqual(called, false);
    });

    it('should properly handle different root lengths', function() {
        zip.root = 'folder/subfolder/';
        const results = [];
        zip.forEach((relativePath, file) => {
            results.push(relativePath);
        });

        assert.strictEqual(results.length, 1);
        assert.strictEqual(results[0], 'file3.txt');
    });
});
