const assert = require('assert');
const sinon = require('sinon');
const pathsModule = require('/UT/dataset/node-dir/lib/paths.js');

describe('paths', function() {
    let filesStub;

    beforeEach(function() {
        // Reset the stub before each test
        filesStub = sinon.stub(pathsModule, 'files');
    });

    afterEach(function() {
        // Restore the original files function
        filesStub.restore();
    });

    it('should call the callback with an error if files function returns an error', function(done) {
        const fakeError = new Error('Test Error');
        filesStub.yields(fakeError);

        pathsModule.paths('/fake/dir', false, function(err, result) {
            assert.strictEqual(err, fakeError);
            assert.strictEqual(result, undefined);
            done();
        });
    });

    it('should call the callback with the concatenated results when combine is true', function(done) {
        const fakeResults = { files: ['file1', 'file2'], dirs: ['dir1', 'dir2'] };
        filesStub.yields(null, fakeResults);

        pathsModule.paths('/fake/dir', true, function(err, result) {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, ['file1', 'file2', 'dir1', 'dir2']);
            done();
        });
    });

    it('should call the callback with separate results when combine is false', function(done) {
        const fakeResults = { files: ['file1', 'file2'], dirs: ['dir1', 'dir2'] };
        filesStub.yields(null, fakeResults);

        pathsModule.paths('/fake/dir', false, function(err, result) {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, fakeResults);
            done();
        });
    });

    it('should correctly handle when combine parameter is omitted and callback is second argument', function(done) {
        const fakeResults = { files: ['file1'], dirs: ['dir1'] };
        filesStub.yields(null, fakeResults);

        pathsModule.paths('/fake/dir', function(err, result) {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, fakeResults);
            done();
        });
    });

    // Edge case: test with empty results
    it('should handle empty results correctly', function(done) {
        const fakeResults = { files: [], dirs: [] };
        filesStub.yields(null, fakeResults);

        pathsModule.paths('/fake/dir', true, function(err, result) {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, []);
            done();
        });
    });

    // Edge case: test with null directory
    it('should handle null directory gracefully', function(done) {
        filesStub.yields(null, { files: ['file1'], dirs: ['dir1'] });

        pathsModule.paths(null, false, function(err, result) {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, { files: ['file1'], dirs: ['dir1'] });
            done();
        });
    });

    // Test for unusual falsy directory
    it('should handle undefined directory gracefully', function(done) {
        filesStub.yields(null, { files: [], dirs: [] });

        pathsModule.paths(undefined, false, function(err, result) {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, { files: [], dirs: [] });
            done();
        });
    });

    // Test for unusual falsy directory
    it('should handle NaN directory gracefully', function(done) {
        filesStub.yields(null, { files: [], dirs: [] });

        pathsModule.paths(NaN, false, function(err, result) {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, { files: [], dirs: [] });
            done();
        });
    });

    // Test with incorrect type for combine parameter
    it('should handle incorrect type for combine parameter', function(done) {
        const fakeResults = { files: ['file1'], dirs: ['dir1'] };
        filesStub.yields(null, fakeResults);

        pathsModule.paths('/fake/dir', 'not-a-boolean', function(err, result) {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, fakeResults);
            done();
        });
    });

    // Simulating a large directory structure
    it('should handle large directory structures', function(done) {
        const fakeResults = {
            files: Array(1000).fill('file'),
            dirs: Array(1000).fill('dir')
        };
        filesStub.yields(null, fakeResults);

        pathsModule.paths('/large/dir', true, function(err, result) {
            assert.strictEqual(err, null);
            assert.strictEqual(result.length, 2000);
            done();
        });
    });

    // Test with path traversal input
    it('should handle path traversal sequences safely', function(done) {
        const fakeResults = { files: ['file1'], dirs: ['dir1'] };
        filesStub.yields(null, fakeResults);

        pathsModule.paths('../etc/passwd', false, function(err, result) {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, fakeResults);
            done();
        });
    });
});