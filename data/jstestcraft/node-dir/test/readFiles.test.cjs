const assert = require('assert');
const path = require('path');
const fs = require('fs');
const sinon = require('sinon');
const { readFiles } = require('/UT/dataset/node-dir/lib/readfiles');

describe('readFiles', function() {
    let fsReaddirStub, fsStatStub, fsReadFileStub;

    beforeEach(function() {
        fsReaddirStub = sinon.stub(fs, 'readdir');
        fsStatStub = sinon.stub(fs, 'stat');
        fsReadFileStub = sinon.stub(fs, 'readFile');
    });

    afterEach(function() {
        sinon.restore();
    });

    it('should read all files in the directory', function(done) {
        const dir = '/test/dir';
        const files = ['file1.txt', 'file2.txt'];
        
        fsReaddirStub.yields(null, files);
        fsStatStub.yields(null, { isDirectory: () => false, isFile: () => true });
        fsReadFileStub.yields(null, 'file content');

        readFiles(dir, {}, (err, data, next) => {
            assert.strictEqual(err, null);
            assert.strictEqual(data, 'file content');
            next();
        }, (err, result) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, [
                path.join(dir, 'file1.txt'),
                path.join(dir, 'file2.txt')
            ]);
            done();
        });
    });

    it('should handle empty directory', function(done) {
        fsReaddirStub.yields(null, []);
        readFiles('/empty/dir', {}, () => {}, (err, result) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, []);
            done();
        });
    });

    it('should handle directory read error', function(done) {
        const error = new Error('readdir error');
        error.code = 'EACCES';
        fsReaddirStub.yields(error);

        readFiles('/error/dir', { doneOnErr: true }, () => {}, (err) => {
            assert.strictEqual(err, error);
            done();
        });
    });

    it('should not call complete if doneOnErr is false', function(done) {
        const error = new Error('readdir error');
        fsReaddirStub.yields(error);

        readFiles('/error/dir', { doneOnErr: false }, () => {}, (err) => {
            assert.strictEqual(err, undefined);
            done();
        });
    });

    it('should read files recursively', function(done) {
        const dir = '/test/dir';
        const files = ['subdir'];
        
        fsReaddirStub.onFirstCall().yields(null, files);
        fsStatStub.onFirstCall().yields(null, { isDirectory: () => true, isFile: () => false });
        fsReaddirStub.onSecondCall().yields(null, ['file.txt']);
        fsStatStub.onSecondCall().yields(null, { isDirectory: () => false, isFile: () => true });
        fsReadFileStub.yields(null, 'file content');

        readFiles(dir, { recursive: true }, (err, data, next) => {
            assert.strictEqual(err, null);
            assert.strictEqual(data, 'file content');
            next();
        }, (err, result) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, [
                path.join(dir, 'subdir', 'file.txt')
            ]);
            done();
        });
    });

    it('should exclude directories based on options', function(done) {
        const dir = '/test/dir';
        fsReaddirStub.yields(null, ['excludeDir']);
        fsStatStub.yields(null, { isDirectory: () => true, isFile: () => false });

        readFiles(dir, { excludeDir: /excludeDir/ }, () => {}, (err, result) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, []);
            done();
        });
    });

    it('should apply filters to filenames', function(done) {
        const dir = '/test/dir';
        fsReaddirStub.yields(null, ['file1.txt', 'file2.txt']);
        fsStatStub.yields(null, { isDirectory: () => false, isFile: () => true });
        fsReadFileStub.yields(null, 'file content');

        readFiles(dir, { filter: filename => filename === 'file1.txt' }, (err, data, next) => {
            assert.strictEqual(err, null);
            assert.strictEqual(data, 'file content');
            next();
        }, (err, result) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, [
                path.join(dir, 'file1.txt')
            ]);
            done();
        });
    });

    it('should handle file read error', function(done) {
        const dir = '/test/dir';
        fsReaddirStub.yields(null, ['file.txt']);
        fsStatStub.yields(null, { isDirectory: () => false, isFile: () => true });
        const error = new Error('readFile error');
        fsReadFileStub.yields(error);

        readFiles(dir, { doneOnErr: true }, () => {}, (err) => {
            assert.strictEqual(err, error);
            done();
        });
    });

    it('should handle when callback has more than 3 arguments', function(done) {
        const dir = '/test/dir';
        const files = ['file.txt'];
        
        fsReaddirStub.yields(null, files);
        fsStatStub.yields(null, { isDirectory: () => false, isFile: () => true });
        fsReadFileStub.yields(null, 'file content');

        readFiles(dir, {}, (err, data, filename, next) => {
            assert.strictEqual(err, null);
            assert.strictEqual(data, 'file content');
            assert.strictEqual(filename, path.join(dir, 'file.txt'));
            next();
        }, (err, result) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, [
                path.join(dir, 'file.txt')
            ]);
            done();
        });
    });
});