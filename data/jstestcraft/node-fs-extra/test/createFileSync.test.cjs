// Import necessary modules for testing
const assert = require('assert');
const path = require('path');
const fs = require('fs');
const mkdir = require('/UT/dataset/node-fs-extra/lib/mkdirs'); // Assuming mkdirsSync is exported from this module

// Import the function from the file
const createFileSync = require('/UT/dataset/node-fs-extra/lib/ensure/file.js');

describe('createFileSync', function() {
    
    // Set up and tear down files and directories
    beforeEach(function() {
        // Ensure clean environment for each test
        if (fs.existsSync('/tmp/testDir')) {
            fs.rmdirSync('/tmp/testDir', { recursive: true });
        }
        fs.mkdirSync('/tmp/testDir', { recursive: true });
    });

    afterEach(function() {
        // Clean up after each test
        if (fs.existsSync('/tmp/testDir')) {
            fs.rmdirSync('/tmp/testDir', { recursive: true });
        }
    });

    it('should create a new file if it does not exist', function() {
        const filePath = path.join('/tmp/testDir', 'testFile.txt');
        createFileSync(filePath);
        assert.strictEqual(fs.existsSync(filePath), true);
    });

    it('should not modify an existing file', function() {
        const filePath = path.join('/tmp/testDir', 'testFile.txt');
        fs.writeFileSync(filePath, 'existing content');
        createFileSync(filePath);
        const content = fs.readFileSync(filePath, 'utf8');
        assert.strictEqual(content, 'existing content');
    });

    it('should create parent directories if they do not exist', function() {
        const filePath = path.join('/tmp/testDir', 'nested', 'testFile.txt');
        createFileSync(filePath);
        assert.strictEqual(fs.existsSync(filePath), true);
    });

    it('should throw an error if a non-directory parent exists', function() {
        const dirPath = path.join('/tmp/testDir', 'notADir');
        fs.writeFileSync(dirPath, 'I am a file, not a directory');

        const filePath = path.join(dirPath, 'testFile.txt');
        assert.throws(() => createFileSync(filePath), { code: 'ENOTDIR' });
    });

    it('should handle errors while reading directory', function() {
        const dirPath = path.join('/tmp/testDir', 'nonExistentDir');
        const filePath = path.join(dirPath, 'testFile.txt');
        createFileSync(filePath);
        assert.strictEqual(fs.existsSync(filePath), true);
    });

    it('should throw the original error if statSync throws a non-ENOENT error', function() {
        const dirPath = path.join('/tmp/testDir', 'nested');
        fs.mkdirSync(dirPath);
        fs.chmodSync(dirPath, 0o000); // Set permissions to none
        const filePath = path.join(dirPath, 'testFile.txt');
        assert.throws(() => createFileSync(filePath), { code: 'EACCES' });
        fs.chmodSync(dirPath, 0o777); // Restore permissions
    });

    // Edge case tests
    it('should handle null and undefined inputs gracefully', function() {
        assert.throws(() => createFileSync(null), TypeError);
        assert.throws(() => createFileSync(undefined), TypeError);
    });

    it('should handle empty string input', function() {
        assert.throws(() => createFileSync(''), { code: 'ENOENT' });
    });

    it('should handle input with path traversal', function() {
        const filePath = path.join('/tmp/testDir', '../../etc/passwd');
        assert.throws(() => createFileSync(filePath), { code: 'EACCES' });
    });

    it('should handle large directory paths', function() {
        const longDirPath = '/tmp/testDir/' + 'a'.repeat(255);
        const filePath = path.join(longDirPath, 'testFile.txt');
        createFileSync(filePath);
        assert.strictEqual(fs.existsSync(filePath), true);
    });
});