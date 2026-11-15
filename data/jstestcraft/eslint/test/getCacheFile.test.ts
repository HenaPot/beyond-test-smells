const assert = require('assert');
const path = require('path');
const fs = require('fs');
const sinon = require('sinon');

// Import the function for testing
const { getCacheFile } = require('/UT/dataset/eslint/lib/eslint/eslint-helpers.js');

// Mock a hash function
const hash = sinon.stub().returns('mockedHash');

describe('getCacheFile', function() {
    let originalHash;

    before(function() {
        // Save original hash function
        originalHash = global.hash;
        global.hash = hash;
    });

    after(function() {
        // Restore original hash function
        global.hash = originalHash;
    });

    afterEach(function() {
        // Restore the default sandbox here
        sinon.restore();
    });

    it('should return the resolved cache file path when a valid file path is provided', function() {
        const cacheFile = 'somefile.txt';
        const cwd = '/some/path';

        const resolvedPath = path.resolve(cwd, cacheFile);
        sinon.stub(fs, 'lstatSync').returns({
            isDirectory: () => false,
        });

        const result = getCacheFile(cacheFile, cwd);
        assert.strictEqual(result, resolvedPath);
    });

    it('should return a path with prefix if a directory is provided', function() {
        const cacheFile = 'someDir/';
        const cwd = '/some/path';
        const expectedPath = path.join(path.resolve(cwd, cacheFile), '.cache_mockedHash');

        sinon.stub(fs, 'lstatSync').returns({
            isDirectory: () => true,
        });

        const result = getCacheFile(cacheFile, cwd);
        assert.strictEqual(result, expectedPath);
    });

    it('should return a path with prefix when a non-existent directory is provided', function() {
        const cacheFile = 'newDir/';
        const cwd = '/some/path';
        const expectedPath = path.join(path.resolve(cwd, cacheFile), '.cache_mockedHash');

        sinon.stub(fs, 'lstatSync').throws(new Error('ENOENT'));

        const result = getCacheFile(cacheFile, cwd);
        assert.strictEqual(result, expectedPath);
    });

    it('should return the cache file path with prefix when a directory-looking path is provided', function() {
        const cacheFile = 'anotherDir';
        const cwd = '/some/path';
        const expectedPath = path.join(path.resolve(cwd, cacheFile), '.cache_mockedHash');

        sinon.stub(fs, 'lstatSync').returns({
            isDirectory: () => false,
        });

        const result = getCacheFile(cacheFile + path.sep, cwd);
        assert.strictEqual(result, expectedPath);
    });

    it('should handle null, undefined, and invalid inputs gracefully', function() {
        assert.throws(() => getCacheFile(null, '/some/path'), /TypeError/);
        assert.throws(() => getCacheFile(undefined, '/some/path'), /TypeError/);
        assert.throws(() => getCacheFile(123, '/some/path'), /TypeError/);
    });

    it('should handle edge cases for path separators', function() {
        const cacheFile = './weirdPath/';
        const cwd = '/another/path';
        const expectedPath = path.join(path.resolve(cwd, cacheFile), '.cache_mockedHash');

        sinon.stub(fs, 'lstatSync').throws(new Error('ENOENT'));

        const result = getCacheFile(cacheFile, cwd);
        assert.strictEqual(result, expectedPath);
    });

    it('should handle non-string cwd gracefully', function() {
        assert.throws(() => getCacheFile('somefile.txt', 123), /TypeError/);
    });

    it('should handle paths that look like directories but aren\'t', function() {
        const cacheFile = 'fileWithTrailingSep/';
        const cwd = '/some/path';
        const resolvedPath = path.resolve(cwd, cacheFile);

        sinon.stub(fs, 'lstatSync').returns({
            isDirectory: () => false,
        });

        const result = getCacheFile(cacheFile, cwd);
        assert.strictEqual(result, resolvedPath);
    });
});