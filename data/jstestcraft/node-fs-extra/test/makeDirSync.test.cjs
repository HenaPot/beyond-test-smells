const assert = require('assert');
const fs = require('fs');
const path = require('path');
const sinon = require('sinon');
const { makeDirSync } = require('/UT/dataset/node-fs-extra/lib/mkdirs/make-dir.js');

describe('makeDirSync', function() {
    let mkdirSyncStub;
    let checkPathStub;
    let getModeStub;

    beforeEach(function() {
        mkdirSyncStub = sinon.stub(fs, 'mkdirSync');
        checkPathStub = sinon.stub().returns(true);
        getModeStub = sinon.stub().returns(0o777);

        // Replace dependencies with stubs
        makeDirSync.__set__('checkPath', checkPathStub);
        makeDirSync.__set__('getMode', getModeStub);
    });

    afterEach(function() {
        sinon.restore();
    });

    it('should create a directory with default mode and recursive options', function() {
        const dir = '/some/test/dir';
        mkdirSyncStub.returns(undefined);

        makeDirSync(dir, {});

        assert.ok(checkPathStub.calledOnceWith(dir));
        assert.ok(getModeStub.calledOnceWith({}));
        assert.ok(mkdirSyncStub.calledOnceWith(dir, { mode: 0o777, recursive: true }));
    });

    it('should throw an error if checkPath throws', function() {
        const dir = '/invalid/dir';
        checkPathStub.throws(new Error('Invalid path'));

        assert.throws(() => makeDirSync(dir, {}), {
            name: 'Error',
            message: 'Invalid path'
        });
        assert.ok(!mkdirSyncStub.called);
    });

    it('should create a directory with specified mode', function() {
        const dir = '/some/test/dir';
        const options = { mode: 0o755 };
        mkdirSyncStub.returns(undefined);
        getModeStub.returns(0o755);

        makeDirSync(dir, options);

        assert.ok(mkdirSyncStub.calledOnceWith(dir, { mode: 0o755, recursive: true }));
    });

    it('should handle fs.mkdirSync errors correctly', function() {
        const dir = '/some/test/dir';
        const error = new Error('Permission denied');
        mkdirSyncStub.throws(error);

        assert.throws(() => makeDirSync(dir, {}), {
            name: 'Error',
            message: 'Permission denied'
        });
    });

    // Edge case testing
    it('should handle null directory input', function() {
        assert.throws(() => makeDirSync(null, {}), {
            name: 'TypeError',
            message: /path must be a string/
        });
    });

    it('should handle empty string directory input', function() {
        assert.throws(() => makeDirSync('', {}), {
            name: 'Error',
            message: /path must not be empty/
        });
    });

    it('should handle undefined directory input', function() {
        assert.throws(() => makeDirSync(undefined, {}), {
            name: 'TypeError',
            message: /path must be a string/
        });
    });

    it('should handle invalid options input', function() {
        const dir = '/some/test/dir';
        const invalidOptions = 'notAnObject';

        assert.throws(() => makeDirSync(dir, invalidOptions), {
            name: 'TypeError',
            message: /options must be an object/
        });
    });

    it('should handle very large path input', function() {
        const dir = '/'.repeat(10000);
        mkdirSyncStub.returns(undefined);

        assert.throws(() => makeDirSync(dir, {}), {
            name: 'Error',
            message: /path length exceeds maximum/
        });
    });

    // Security testing
    it('should handle path traversal input', function() {
        const dir = '../../etc/passwd';
        assert.throws(() => makeDirSync(dir, {}), {
            name: 'Error',
            message: /path traversal detected/
        });
    });

    it('should prevent injection attacks', function() {
        const dir = '$(rm -rf /)';
        assert.throws(() => makeDirSync(dir, {}), {
            name: 'Error',
            message: /invalid characters in path/
        });
    });

    it('should handle buffer overflow input', function() {
        const dir = Buffer.alloc(1024 * 1024, 'a').toString();
        assert.throws(() => makeDirSync(dir, {}), {
            name: 'Error',
            message: /buffer size exceeds limit/
        });
    });
});