const assert = require('assert');
const JSZip = require('jszip');

describe('jszip.prototype.forEach', function() {
    let zip;

    beforeEach(function() {
        zip = new JSZip();
    });

    it('should call callback for each file in root directory', function() {
        zip.file('test.txt', 'content');
        zip.file('other.txt', 'content2');

        const calledWith = [];
        zip.forEach((relativePath, file) => {
            calledWith.push({ relativePath, file });
        });

        assert.strictEqual(calledWith.length, 2);
        assert.strictEqual(calledWith[0].relativePath, 'test.txt');
        assert.strictEqual(calledWith[1].relativePath, 'other.txt');
        assert.strictEqual(calledWith[0].file.name, 'test.txt');
        assert.strictEqual(calledWith[1].file.name, 'other.txt');
    });

    it('should handle files in subdirectories', function() {
        zip.file('dir/test.txt', 'content');
        zip.file('dir/sub/other.txt', 'content2');

        const calledWith = [];
        zip.forEach((relativePath, file) => {
            calledWith.push(relativePath);
        });

        assert.deepStrictEqual(calledWith, ['dir/test.txt', 'dir/sub/other.txt']);
    });

    it('should respect root path when set', function() {
        zip.file('dir/test.txt', 'content');
        zip.file('dir/sub/other.txt', 'content2');
        zip.root = 'dir/';

        const calledWith = [];
        zip.forEach((relativePath, file) => {
            calledWith.push(relativePath);
        });

        assert.deepStrictEqual(calledWith, ['test.txt', 'sub/other.txt']);
    });

    it('should skip files not matching root path', function() {
        zip.file('dir/test.txt', 'content');
        zip.file('other/file.txt', 'content2');
        zip.root = 'dir/';

        const calledWith = [];
        zip.forEach((relativePath, file) => {
            calledWith.push(relativePath);
        });

        assert.deepStrictEqual(calledWith, ['test.txt']);
    });

    it('should handle empty zip file', function() {
        let called = false;
        zip.forEach(() => {
            called = true;
        });

        assert.strictEqual(called, false);
    });

    it('should handle root path being empty string', function() {
        zip.file('test.txt', 'content');
        zip.root = '';

        const calledWith = [];
        zip.forEach((relativePath, file) => {
            calledWith.push(relativePath);
        });

        assert.deepStrictEqual(calledWith, ['test.txt']);
    });

    it('should skip file that exactly matches root path', function() {
        zip.file('dir/', ''); // directory entry
        zip.file('dir/file.txt', 'content');
        zip.root = 'dir/';

        const calledWith = [];
        zip.forEach((relativePath, file) => {
            calledWith.push(relativePath);
        });

        assert.deepStrictEqual(calledWith, ['file.txt']);
    });

    it('should throw when callback is missing', function() {
        assert.throws(() => {
            zip.forEach();
        }, /callback is a mandatory argument/);
    });

    it('should throw when callback is not a function', function() {
        assert.throws(() => {
            zip.forEach('not a function');
        }, /callback is a mandatory argument/);
    });
});
