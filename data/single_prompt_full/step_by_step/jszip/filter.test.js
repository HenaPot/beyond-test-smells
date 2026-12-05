const assert = require('assert');
const JSZip = require('jszip');
const { describe, it } = require('mocha');

describe('JSZip.prototype.filter', function() {
    let zip;

    beforeEach(function() {
        zip = new JSZip();
        zip.file("test.txt", "content");
        zip.file("data.json", '{"key": "value"}');
        zip.file("src/index.js", "console.log('test');");
        zip.folder("empty");
    });

    it('should return entries matching file extension', function() {
        const result = zip.filter((path) => path.endsWith('.js'));
        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].name, 'src/index.js');
    });

    it('should return entries in specific directory', function() {
        const result = zip.filter((path) => path.startsWith('src/'));
        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].name, 'src/index.js');
    });

    it('should return all entries when search always returns true', function() {
        const result = zip.filter(() => true);
        assert.strictEqual(result.length, 4); // 3 files + 1 folder
    });

    it('should return empty array when search always returns false', function() {
        const result = zip.filter(() => false);
        assert.strictEqual(result.length, 0);
    });

    it('should return empty array for empty zip', function() {
        const emptyZip = new JSZip();
        const result = emptyZip.filter(() => true);
        assert.strictEqual(result.length, 0);
    });

    it('should throw when search is not a function', function() {
        assert.throws(() => zip.filter("not a function"), TypeError);
    });

    it('should propagate errors thrown by search function', function() {
        const error = new Error('Test error');
        assert.throws(() => zip.filter(() => { throw error; }), error);
    });

    it('should maintain iteration order in results', function() {
        const result = zip.filter(() => true);
        const names = result.map(entry => entry.name);
        assert.deepStrictEqual(names, ['test.txt', 'data.json', 'src/index.js', 'empty/']);
    });

    it('should include folders when they match search', function() {
        const result = zip.filter((path) => path.endsWith('/'));
        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].name, 'empty/');
    });
});
