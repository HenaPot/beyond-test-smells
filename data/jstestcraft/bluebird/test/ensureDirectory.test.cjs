const assert = require('assert');
const sinon = require('sinon');
const rimraf = require('rimraf');
const mkdirp = require('mkdirp');
const path = require('path');
const { promisify } = require('util');
const ensureDirectory = require('/UT/dataset/bluebird/tools/build.js');

const rimrafAsync = promisify(rimraf);
const mkdirpStub = sinon.stub(mkdirp, 'thenReturn');

describe('ensureDirectory', function() {
    
    beforeEach(function() {
        mkdirpStub.reset();
    });

    it('should resolve with the directory when clean is false and isUsed is false', async function() {
        const dir = '/some/path';
        const result = await ensureDirectory(dir, false, false);
        assert.strictEqual(result, dir);
    });

    it('should clean the directory when clean is true', async function() {
        const dir = '/some/path';
        const rimrafSpy = sinon.spy(rimrafAsync);
        await ensureDirectory(dir, false, true);
        assert(rimrafSpy.calledWith(dir));
    });

    it('should create the directory when isUsed is true', async function() {
        const dir = '/some/path';
        mkdirpStub.withArgs(dir).resolves();
        const result = await ensureDirectory(dir, true, false);
        assert(mkdirpStub.calledWith(dir));
        assert.strictEqual(result, dir);
    });

    it('should clean and create the directory when clean is true and isUsed is true', async function() {
        const dir = '/some/path';
        mkdirpStub.withArgs(dir).resolves();
        const rimrafSpy = sinon.spy(rimrafAsync);
        const result = await ensureDirectory(dir, true, true);
        assert(rimrafSpy.calledWith(dir));
        assert(mkdirpStub.calledWith(dir));
        assert.strictEqual(result, dir);
    });

    it('should handle errors in rimraf gracefully', async function() {
        const dir = '/some/path';
        const error = new Error('rimraf error');
        sinon.stub(rimraf, 'promisify').throws(error);
        try {
            await ensureDirectory(dir, false, true);
            assert.fail('Expected error was not thrown');
        } catch (err) {
            assert.strictEqual(err, error);
        }
        sinon.restore();
    });

    it('should handle errors in mkdirp gracefully', async function() {
        const dir = '/some/path';
        const error = new Error('mkdirp error');
        mkdirpStub.withArgs(dir).rejects(error);
        try {
            await ensureDirectory(dir, true, false);
            assert.fail('Expected error was not thrown');
        } catch (err) {
            assert.strictEqual(err, error);
        }
    });

    it('should throw an error if invalid directory path is provided', async function() {
        const invalidDir = '../../../etc/passwd';
        try {
            await ensureDirectory(invalidDir, true, true);
            assert.fail('Expected error was not thrown');
        } catch (err) {
            assert(err instanceof Error);
        }
    });
});