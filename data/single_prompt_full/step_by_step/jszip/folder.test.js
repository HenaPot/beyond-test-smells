const assert = require('assert');
const JSZip = require('jszip');

describe('JSZip.prototype.folder', function() {
    let zip;

    beforeEach(function() {
        zip = new JSZip();
        // Add some existing folders/files for testing
        zip.file('test.txt', 'content');
        zip.folder('existing');
    });

    it('should return the instance when no argument is provided', function() {
        const result = zip.folder();
        assert.strictEqual(result, zip);
    });

    it('should return matching folders when regex is provided', function() {
        // Add another folder for testing
        zip.folder('another');
        
        const result = zip.folder(/exist/);
        assert.strictEqual(result instanceof JSZip, true);
        
        const files = result.files;
        assert.strictEqual(Object.keys(files).length, 1);
        assert.strictEqual(files['existing/'].dir, true);
    });

    it('should create new folder and return new instance when string is provided', function() {
        const newFolder = zip.folder('new');
        
        assert.notStrictEqual(newFolder, zip);
        assert.strictEqual(newFolder instanceof JSZip, true);
        assert.strictEqual(newFolder.root, 'new/');
        
        // Verify the folder was actually created
        assert.strictEqual(zip.files['new/'].dir, true);
    });

    it('should handle empty string by creating a folder with empty name', function() {
        const newFolder = zip.folder('');
        
        assert.notStrictEqual(newFolder, zip);
        assert.strictEqual(newFolder.root, '/');
        assert.strictEqual(zip.files['/'].dir, true);
    });

    it('should handle nested folder creation', function() {
        const nested = zip.folder('parent').folder('child');
        
        assert.strictEqual(nested.root, 'parent/child/');
        assert.strictEqual(zip.files['parent/'].dir, true);
        assert.strictEqual(zip.files['parent/child/'].dir, true);
    });

    it('should return an empty result when regex matches nothing', function() {
        const result = zip.folder(/no-match/);
        
        assert.strictEqual(result instanceof JSZip, true);
        assert.strictEqual(Object.keys(result.files).length, 0);
    });

    it('should throw when invalid argument type is provided', function() {
        assert.throws(() => zip.folder(null), /Invalid argument/);
        assert.throws(() => zip.folder(123), /Invalid argument/);
        assert.throws(() => zip.folder({}), /Invalid argument/);
    });
});
