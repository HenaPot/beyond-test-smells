const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { files } = require('/UT/dataset/node-dir/lib/paths');

describe('files', function() {
    const testDir = path.join(__dirname, 'testDirectory');

    before(function() {
        // Create test directories and files for the tests
        fs.mkdirSync(testDir, { recursive: true });
        fs.writeFileSync(path.join(testDir, 'file1.txt'), 'Content of file1');
        fs.mkdirSync(path.join(testDir, 'subdir'));
        fs.writeFileSync(path.join(testDir, 'subdir', 'file2.txt'), 'Content of file2');
    });

    after(function() {
        // Cleanup test directories and files
        fs.rmdirSync(testDir, { recursive: true });
    });

    it('should list all files when type is "file"', function(done) {
        files(testDir, 'file', function(err, results) {
            assert.ifError(err);
            assert.deepStrictEqual(results, ['testDirectory/file1.txt', 'testDirectory/subdir/file2.txt']);
            done();
        });
    });

    it('should list all directories when type is "dir"', function(done) {
        files(testDir, 'dir', function(err, results) {
            assert.ifError(err);
            assert.deepStrictEqual(results, ['testDirectory/subdir']);
            done();
        });
    });

    it('should list both files and directories when type is "all"', function(done) {
        files(testDir, 'all', function(err, results) {
            assert.ifError(err);
            assert.deepStrictEqual(results.files, ['testDirectory/file1.txt', 'testDirectory/subdir/file2.txt']);
            assert.deepStrictEqual(results.dirs, ['testDirectory/subdir']);
            done();
        });
    });

    it('should handle an empty directory', function(done) {
        const emptyDir = path.join(testDir, 'emptyDir');
        fs.mkdirSync(emptyDir);

        files(emptyDir, 'file', function(err, results) {
            assert.ifError(err);
            assert.deepStrictEqual(results, []);
            done();
        });
    });

    it('should handle non-existent directory', function(done) {
        files('non-existent', 'file', function(err, results) {
            assert(err);
            assert.strictEqual(results, undefined);
            done();
        });
    });

    it('should work with options.sync = true', function() {
        const results = files(testDir, 'file', () => {}, { sync: true });
        assert.deepStrictEqual(results, ['testDirectory/file1.txt', 'testDirectory/subdir/file2.txt']);
    });

    it('should handle incorrect type input gracefully', function(done) {
        files(testDir, 123, function(err, results) {
            assert.ifError(err);
            assert.deepStrictEqual(results, ['testDirectory/file1.txt', 'testDirectory/subdir/file2.txt']);
            done();
        });
    });

    it('should handle a buffer directory input', function(done) {
        files(Buffer.from(testDir), 'file', function(err, results) {
            assert.ifError(err);
            assert.deepStrictEqual(results, ['testDirectory/file1.txt', 'testDirectory/subdir/file2.txt']);
            done();
        });
    });

    it('should handle options.shortName', function(done) {
        files(testDir, 'file', function(err, results) {
            assert.ifError(err);
            assert.deepStrictEqual(results, ['file1.txt', 'file2.txt']);
            done();
        }, { shortName: true });
    });

    it('should trigger error on fs.stat failure', function(done) {
        // Mock fs.stat to simulate an error
        const originalStat = fs.stat;
        fs.stat = (path, callback) => callback(new Error('Mocked error'));

        files(testDir, 'file', function(err, results) {
            assert(err);
            assert.strictEqual(results, undefined);

            // Restore original fs.stat
            fs.stat = originalStat;
            done();
        });
    });

    it('should handle options.recursive = false', function(done) {
        files(testDir, 'all', function(err, results) {
            assert.ifError(err);
            assert.deepStrictEqual(results.files, ['testDirectory/file1.txt']);
            assert.deepStrictEqual(results.dirs, ['testDirectory/subdir']);
            done();
        }, { recursive: false });
    });

    it('should combine files and directories when type is "combine"', function(done) {
        files(testDir, 'combine', function(err, results) {
            assert.ifError(err);
            assert.deepStrictEqual(results.sort(), [
                'testDirectory/file1.txt',
                'testDirectory/subdir',
                'testDirectory/subdir/file2.txt'
            ].sort());
            done();
        });
    });
});