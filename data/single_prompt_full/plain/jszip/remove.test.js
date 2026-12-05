const assert = require('assert');
const JSZip = require('jszip');

describe('JSZip.prototype.remove', function() {
    let zip;

    beforeEach(function() {
        zip = new JSZip();
    });

    it('should remove an existing file', function() {
        // Setup
        const fileName = 'test.txt';
        zip.file(fileName, 'content');

        // Test
        const result = zip.remove(fileName);

        // Assert
        assert.strictEqual(result, zip); // should return the instance
        assert.strictEqual(zip.files[fileName], undefined);
    });

    it('should return the instance when file doesn\'t exist', function() {
        // Test
        const result = zip.remove('nonexistent.txt');

        // Assert
        assert.strictEqual(result, zip);
    });

    it('should remove a folder and its contents', function() {
        // Setup
        const folderName = 'folder/';
        const fileInFolder = 'folder/file.txt';
        zip.file(fileInFolder, 'content');

        // Test
        const result = zip.remove(folderName);

        // Assert
        assert.strictEqual(result, zip);
        assert.strictEqual(zip.files[folderName], undefined);
        assert.strictEqual(zip.files[fileInFolder], undefined);
    });

    it('should remove a folder when given path without trailing slash', function() {
        // Setup
        const folderName = 'folder';
        const fileInFolder = 'folder/file.txt';
        zip.file(fileInFolder, 'content');

        // Test
        const result = zip.remove(folderName);

        // Assert
        assert.strictEqual(result, zip);
        assert.strictEqual(zip.files[folderName + '/'], undefined);
        assert.strictEqual(zip.files[fileInFolder], undefined);
    });

    it('should handle root folder correctly', function() {
        // Setup
        zip.root = 'prefix/';
        const fileName = 'prefix/test.txt';
        zip.file(fileName, 'content');

        // Test
        const result = zip.remove('test.txt');

        // Assert
        assert.strictEqual(result, zip);
        assert.strictEqual(zip.files[fileName], undefined);
    });

    it('should not throw when removing from empty zip', function() {
        assert.doesNotThrow(() => {
            zip.remove('anything');
        });
    });

    it('should only remove files within the specified folder', function() {
        // Setup
        const folderName = 'target/';
        const fileToKeep = 'other/file.txt';
        const fileToRemove1 = 'target/file1.txt';
        const fileToRemove2 = 'target/sub/file2.txt';
        zip.file(fileToKeep, 'content');
        zip.file(fileToRemove1, 'content');
        zip.file(fileToRemove2, 'content');

        // Test
        const result = zip.remove(folderName);

        // Assert
        assert.strictEqual(result, zip);
        assert.ok(zip.files[fileToKeep], 'File outside folder should remain');
        assert.strictEqual(zip.files[fileToRemove1], undefined);
        assert.strictEqual(zip.files[fileToRemove2], undefined);
    });
});
