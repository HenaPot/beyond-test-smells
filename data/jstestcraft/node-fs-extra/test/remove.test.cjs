const assert = require('assert');
const fs = require('fs');
const path = require('path');
const sinon = require('sinon');
const { remove } = require('/UT/dataset/node-fs-extra/lib/remove/index.js');

describe('remove', function() {
    let fsRmStub;

    beforeEach(function() {
        // Stub fs.rm to control its behavior during tests
        fsRmStub = sinon.stub(fs, 'rm');
    });

    afterEach(function() {
        // Restore the original fs.rm after each test
        sinon.restore();
    });

    it('should call fs.rm with correct parameters and handle success', function(done) {
        const filePath = path.join(__dirname, 'test-file.txt');
        fsRmStub.yields(null);

        remove(filePath, (err) => {
            assert.strictEqual(err, null);
            assert(fsRmStub.calledOnce);
            assert(fsRmStub.calledWith(filePath, { recursive: true, force: true }));
            done();
        });
    });

    it('should handle fs.rm errors correctly', function(done) {
        const filePath = path.join(__dirname, 'test-file.txt');
        const expectedError = new Error('Operation failed');
        fsRmStub.yields(expectedError);

        remove(filePath, (err) => {
            assert.strictEqual(err, expectedError);
            assert(fsRmStub.calledOnce);
            done();
        });
    });

    it('should handle invalid path inputs', function(done) {
        // Test with undefined
        fsRmStub.yields(null);

        remove(undefined, (err) => {
            assert.strictEqual(err, null);
            assert(fsRmStub.calledOnce);
            assert(fsRmStub.calledWith(undefined, { recursive: true, force: true }));

            // Test with null
            remove(null, (err) => {
                assert.strictEqual(err, null);
                assert(fsRmStub.calledWith(null, { recursive: true, force: true }));
                done();
            });
        });
    });

    it('should handle path traversal attempts', function(done) {
        const maliciousPath = '../../../etc/passwd';
        fsRmStub.yields(null);

        remove(maliciousPath, (err) => {
            assert.strictEqual(err, null);
            assert(fsRmStub.calledOnce);
            assert(fsRmStub.calledWith(maliciousPath, { recursive: true, force: true }));
            done();
        });
    });

    it('should handle empty string as path', function(done) {
        const emptyPath = '';
        fsRmStub.yields(null);

        remove(emptyPath, (err) => {
            assert.strictEqual(err, null);
            assert(fsRmStub.calledOnce);
            assert(fsRmStub.calledWith(emptyPath, { recursive: true, force: true }));
            done();
        });
    });

    it('should handle fs.rm throwing synchronous errors', function(done) {
        const filePath = path.join(__dirname, 'test-file.txt');
        const expectedError = new Error('Synchronous error');
        fsRmStub.throws(expectedError);

        try {
            remove(filePath, () => {
                assert.fail('Callback should not be called if fs.rm throws');
            });
        } catch (err) {
            assert.strictEqual(err, expectedError);
            assert(fsRmStub.calledOnce);
            done();
        }
    });

    it('should handle removal of non-existent file gracefully', function(done) {
        const filePath = path.join(__dirname, 'non-existent-file.txt');
        const expectedError = { code: 'ENOENT' };
        fsRmStub.yields(expectedError);

        remove(filePath, (err) => {
            assert.strictEqual(err, expectedError);
            assert(fsRmStub.calledOnce);
            done();
        });
    });

    it('should attempt to remove large file paths', function(done) {
        const largeFilePath = '/'.repeat(10000); // simulate a very long path
        fsRmStub.yields(null);

        remove(largeFilePath, (err) => {
            assert.strictEqual(err, null);
            assert(fsRmStub.calledOnce);
            assert(fsRmStub.calledWith(largeFilePath, { recursive: true, force: true }));
            done();
        });
    });
});