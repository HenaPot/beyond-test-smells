const assert = require('assert');
const JSZip = require('jszip');

describe('JSZip.remove', function() {
    let zip;

    beforeEach(function() {
        zip = new JSZip();
        // Setup initial files and folders
        zip.file("test.txt", "content");
        zip.file("doc.pdf", "pdf content");
        zip.folder("emptyFolder");
        zip.folder("folder").file("nested.txt", "nested content");
        zip.folder("folder").file("another.txt", "more content");
    });

    it('should remove an existing file', function() {
        const initialCount = Object.keys(zip.files).length;
        zip.remove("test.txt");
        assert.strictEqual(zip.file("test.txt"), null);
        assert.strictEqual(Object.keys(zip.files).length, initialCount - 1);
    });

    it('should do nothing when removing non-existent file', function() {
        const initialCount = Object.keys(zip.files).length;
        zip.remove("nonexistent.txt");
        assert.strictEqual(Object.keys(zip.files).length, initialCount);
    });

    it('should remove a directory with trailing slash', function() {
        const initialCount = Object.keys(zip.files).length;
        zip.remove("folder/");
        assert.strictEqual(zip.file("folder/nested.txt"), null);
        assert.strictEqual(zip.file("folder/another.txt"), null);
        assert.strictEqual(Object.keys(zip.files).length, initialCount - 3); // folder + 2 files
    });

    it('should remove a directory without trailing slash', function() {
        const initialCount = Object.keys(zip.files).length;
        zip.remove("folder");
        assert.strictEqual(zip.file("folder/nested.txt"), null);
        assert.strictEqual(zip.file("folder/another.txt"), null);
        assert.strictEqual(Object.keys(zip.files).length, initialCount - 3);
    });

    it('should remove empty directory', function() {
        const initialCount = Object.keys(zip.files).length;
        zip.remove("emptyFolder/");
        assert.strictEqual(zip.file("emptyFolder/"), null);
        assert.strictEqual(Object.keys(zip.files).length, initialCount - 1);
    });

    it('should return the JSZip instance for chaining', function() {
        const result = zip.remove("test.txt");
        assert.strictEqual(result, zip);
    });

    it('should handle empty string input', function() {
        const initialCount = Object.keys(zip.files).length;
        zip.remove("");
        assert.strictEqual(Object.keys(zip.files).length, initialCount);
    });

    it('should handle root directory removal (edge case)', function() {
        const initialCount = Object.keys(zip.files).length;
        zip.remove("/");
        // Should remove everything except root
        assert.strictEqual(Object.keys(zip.files).length, 1);
        assert.ok(zip.files["/"]);
    });

    it('should handle nested paths', function() {
        zip.file("a/b/c/file.txt", "content");
        const initialCount = Object.keys(zip.files).length;
        zip.remove("a/b/c/");
        assert.strictEqual(zip.file("a/b/c/file.txt"), null);
        assert.strictEqual(Object.keys(zip.files).length, initialCount - 1);
    });
});
