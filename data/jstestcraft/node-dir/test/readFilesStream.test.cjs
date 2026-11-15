// Import necessary modules
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { describe, it, beforeEach, afterEach } = require('mocha');
const sinon = require('sinon');
const readFilesStream = require('/UT/dataset/node-dir/lib/readfilesstream.js');

// Mock helper function
function matches(filename, pattern) {
  return new RegExp(pattern).test(filename);
}

// Begin test suite
describe('readFilesStream', function() {
    let sandbox;

    beforeEach(function() {
        sandbox = sinon.createSandbox();
        sandbox.stub(fs, 'readdir');
        sandbox.stub(fs, 'stat');
        sandbox.stub(fs, 'createReadStream');
    });

    afterEach(function() {
        sandbox.restore();
    });

    it('should handle no options parameter', function(done) {
        fs.readdir.yields(null, ['file1.txt', 'file2.txt']);
        fs.stat.yields(null, { isDirectory: () => false, isFile: () => true });
        fs.createReadStream.returns({ on: (event, callback) => event === 'error' ? callback(new Error('Test error')) : null });

        readFilesStream('/test/dir', (err, stream, next) => {
            assert.strictEqual(err, null);
            assert.ok(stream);
            next();
        }, (err, files) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(files, ['/test/dir/file1.txt', '/test/dir/file2.txt']);
            done();
        });
    });

    it('should handle error when reading directory', function(done) {
        const error = new Error('ReadDir Error');
        error.code = 'ENOENT';
        fs.readdir.yields(error);

        readFilesStream('/test/dir', {}, null, (err, files) => {
            assert.strictEqual(err, error);
            assert.deepStrictEqual(files, []);
            done();
        });
    });

    it('should handle directory traversal with recursive option', function(done) {
        fs.readdir.onCall(0).yields(null, ['dir1']);
        fs.stat.yields(null, { isDirectory: () => true, isFile: () => false });

        readFilesStream('/test/dir', { recursive: true }, () => {}, (err, files) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(files, []);
            done();
        });
    });

    it('should handle file read error with doneOnErr option', function(done) {
        const error = new Error('Stat Error');
        error.code = 'EACCES';
        fs.readdir.yields(null, ['file1.txt']);
        fs.stat.yields(error);

        readFilesStream('/test/dir', { doneOnErr: true }, () => {}, (err, files) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(files, []);
            done();
        });
    });

    it('should sort files in descending order when specified', function(done) {
        fs.readdir.yields(null, ['b.txt', 'a.txt']);
        fs.stat.yields(null, { isDirectory: () => false, isFile: () => true });
        fs.createReadStream.returns({ on: sinon.stub() });

        readFilesStream('/test/dir', { sort: 'desc' }, (err, stream, next) => {
            assert.strictEqual(err, null);
            next();
        }, (err, files) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(files, ['/test/dir/b.txt', '/test/dir/a.txt']);
            done();
        });
    });

    it('should handle empty directory', function(done) {
        fs.readdir.yields(null, []);
        
        readFilesStream('/test/dir', {}, (err, stream, next) => {
            assert.fail('Callback should not be called for empty directory');
        }, (err, files) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(files, []);
            done();
        });
    });

    it('should not affect files when exclude option matches', function(done) {
        fs.readdir.yields(null, ['exclude.txt', 'include.txt']);
        fs.stat.yields(null, { isDirectory: () => false, isFile: () => true });
        fs.createReadStream.returns({ on: sinon.stub() });

        readFilesStream('/test/dir', { exclude: 'exclude\\.txt' }, (err, stream, next) => {
            assert.strictEqual(err, null);
            next();
        }, (err, files) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(files, ['/test/dir/include.txt']);
            done();
        });
    });

    it('should handle callback with shortName option', function(done) {
        fs.readdir.yields(null, ['file.txt']);
        fs.stat.yields(null, { isDirectory: () => false, isFile: () => true });
        fs.createReadStream.returns({ on: sinon.stub() });

        readFilesStream('/test/dir', { shortName: true }, (err, stream, filename, next) => {
            assert.strictEqual(err, null);
            assert.strictEqual(filename, 'file.txt');
            next();
        }, (err, files) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(files, ['file.txt']);
            done();
        });
    });

    it('should not push file if it does not match filter function', function(done) {
        fs.readdir.yields(null, ['file1.txt', 'file2.txt']);
        fs.stat.yields(null, { isDirectory: () => false, isFile: () => true });
        fs.createReadStream.returns({ on: sinon.stub() });

        const filterFunction = sinon.stub().returns(false);

        readFilesStream('/test/dir', { filter: filterFunction }, (err, stream, next) => {
            assert.fail('Callback should not be called for filtered out files');
        }, (err, files) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(files, []);
            assert.strictEqual(filterFunction.callCount, 2);
            done();
        });
    });
});