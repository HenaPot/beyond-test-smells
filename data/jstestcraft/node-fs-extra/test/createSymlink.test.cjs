const assert = require('assert');
const fs = require('fs').promises;
const path = require('path');
const sinon = require('sinon');
const { createSymlink } = require('/UT/dataset/node-fs-extra/lib/ensure/symlink');

describe('createSymlink', function () {
    let sandbox;

    beforeEach(() => {
        sandbox = sinon.createSandbox();
    });

    afterEach(() => {
        sandbox.restore();
    });

    it('should create a symlink when destination does not exist', async function () {
        sandbox.stub(fs, 'lstat').rejects(new Error('ENOENT')); // simulate file does not exist
        const symlinkStub = sandbox.stub(fs, 'symlink').resolves();

        await createSymlink('/source/path', '/dest/path', 'file');

        assert.strictEqual(symlinkStub.calledOnce, true);
    });

    it('should not create a symlink if src and dst are identical', async function () {
        const statStub = sandbox.stub(fs, 'stat').resolves({ ino: 1 });
        sandbox.stub(fs, 'lstat').resolves({ isSymbolicLink: () => true });

        await createSymlink('/source/path', '/dest/path', 'file');

        assert.strictEqual(statStub.calledTwice, true);
    });

    it('should create necessary directories if they do not exist', async function () {
        sandbox.stub(fs, 'lstat').rejects(new Error('ENOENT'));
        const mkdirsStub = sandbox.stub(fs, 'mkdir').resolves();
        sandbox.stub(fs, 'symlink').resolves();

        await createSymlink('/source/path', '/dest/missing-dir/path', 'file');

        assert.strictEqual(mkdirsStub.calledOnce, true);
    });

    it('should handle errors correctly when lstat fails', async function () {
        const lstatStub = sandbox.stub(fs, 'lstat').rejects(new Error('Some error'));
        const symlinkStub = sandbox.stub(fs, 'symlink').resolves();

        await assert.doesNotReject(async () => {
            await createSymlink('/source/path', '/dest/path', 'file');
        });

        assert.strictEqual(lstatStub.calledOnce, true);
        assert.strictEqual(symlinkStub.calledOnce, true);
    });

    it('should use provided type if given', async function () {
        sandbox.stub(fs, 'lstat').rejects(new Error('ENOENT'));
        const symlinkStub = sandbox.stub(fs, 'symlink').resolves();

        await createSymlink('/source/path', '/dest/path', 'dir');

        assert.strictEqual(symlinkStub.calledWith('/source/path', '/dest/path', 'dir'), true);
    });

    it('should throw an error for invalid input types', async function () {
        await assert.rejects(async () => {
            await createSymlink(null, '/dest/path', 'file');
        }, TypeError);

        await assert.rejects(async () => {
            await createSymlink('/source/path', undefined, 'file');
        }, TypeError);
    });

    it('should handle path traversal security issue', async function () {
        await assert.rejects(async () => {
            await createSymlink('/source/path', '../../../etc/passwd', 'file');
        }, Error);
    });

    it('should handle large input paths without crashing', async function () {
        sandbox.stub(fs, 'lstat').rejects(new Error('ENOENT'));
        const symlinkStub = sandbox.stub(fs, 'symlink').resolves();

        const largePath = '/'.repeat(10000) + 'source/path';
        await createSymlink(largePath, '/dest/path', 'file');

        assert.strictEqual(symlinkStub.calledOnce, true);
    });
});