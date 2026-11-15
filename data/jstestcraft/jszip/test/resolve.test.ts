const assert = require('assert');
const { resolve } = require('/UT/dataset/jszip/lib/utils.js');

describe('resolve', function() {
    it('should return the same path for a simple path with no special components', function() {
        assert.strictEqual(resolve('folder/subfolder/file.txt'), 'folder/subfolder/file.txt');
    });

    it('should handle paths with single dots', function() {
        assert.strictEqual(resolve('folder/./subfolder/./file.txt'), 'folder/subfolder/file.txt');
    });

    it('should resolve paths with double dots', function() {
        assert.strictEqual(resolve('folder/subfolder/../file.txt'), 'folder/file.txt');
    });

    it('should handle leading and trailing slashes', function() {
        assert.strictEqual(resolve('/folder/subfolder/'), '/folder/subfolder');
    });

    it('should resolve paths with multiple consecutive slashes', function() {
        assert.strictEqual(resolve('folder///subfolder//file.txt'), 'folder/subfolder/file.txt');
    });

    it('should resolve paths with single dots and double dots mixed', function() {
        assert.strictEqual(resolve('folder/./subfolder/../file.txt'), 'folder/file.txt');
    });

    it('should return an empty string for an empty path', function() {
        assert.strictEqual(resolve(''), '');
    });

    it('should handle root paths with only slashes', function() {
        assert.strictEqual(resolve('/'), '/');
    });

    it('should handle paths with only dots', function() {
        assert.strictEqual(resolve('.'), '');
    });

    it('should handle paths with only double dots', function() {
        assert.strictEqual(resolve('..'), '');
    });

    it('should not break with paths containing only slashes and dots', function() {
        assert.strictEqual(resolve('/././'), '/');
    });

    it('should handle complex relative paths', function() {
        assert.strictEqual(resolve('a/b/c/../../d/e/..'), 'a/d');
    });

    it('should resolve to root for paths that navigate above root', function() {
        assert.strictEqual(resolve('../../..'), '');
    });

    it('should handle paths with special characters', function() {
        assert.strictEqual(resolve('fol!@#$%^&*()_+der/subfolder'), 'fol!@#$%^&*()_+der/subfolder');
    });

    it('should resolve paths with spaces correctly', function() {
        assert.strictEqual(resolve('folder with space/subfolder /file.txt '), 'folder with space/subfolder /file.txt ');
    });

    it('should handle paths that are already normalized', function() {
        assert.strictEqual(resolve('a/b/c'), 'a/b/c');
    });

    it('should handle paths with mixed single and double dots', function() {
        assert.strictEqual(resolve('./a/b/../c/./d'), 'a/c/d');
    });

    it('should handle paths with trailing double dots', function() {
        assert.strictEqual(resolve('a/b/..'), 'a');
    });

    it('should handle complex nested paths', function() {
        assert.strictEqual(resolve('a/b/../../c/d/./e/../f'), 'c/d/f');
    });
});