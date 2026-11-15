const assert = require('assert');
const jsonfile = require('jsonfile');
const fs = require('fs');
const { describe, it, beforeEach, afterEach } = require('mocha');
const sinon = require('sinon');
const { promisify } = require('util');

describe('jsonfile.readFile', () => {
  const testFile = 'test.json';
  const testData = { key: 'value' };
  let readFileStub;

  beforeEach(() => {
    // Write test file
    fs.writeFileSync(testFile, JSON.stringify(testData));
    // Stub the underlying implementation to control behavior
    readFileStub = sinon.stub(jsonfile, 'readFile').callThrough();
  });

  afterEach(() => {
    // Clean up
    if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
    readFileStub.restore();
  });

  describe('Promise-style usage', () => {
    it('should resolve with JSON content when no callback provided', async () => {
      const result = await jsonfile.readFile(testFile);
      assert.deepStrictEqual(result, testData);
    });

    it('should reject with error when file does not exist', async () => {
      const missingFile = 'missing.json';
      await assert.rejects(
        jsonfile.readFile(missingFile),
        { code: 'ENOENT' } // File not found error
      );
    });
  });

  describe('Callback-style usage', () => {
    it('should call callback with (null, data) on success', (done) => {
      jsonfile.readFile(testFile, (err, data) => {
        assert.ifError(err);
        assert.deepStrictEqual(data, testData);
        done();
      });
    });

    it('should call callback with error on failure', (done) => {
      const missingFile = 'missing.json';
      jsonfile.readFile(missingFile, (err, data) => {
        assert(err);
        assert.strictEqual(err.code, 'ENOENT');
        assert.strictEqual(data, undefined);
        done();
      });
    });
  });

  describe('Edge cases', () => {
    it('should treat as promise when last arg is not a function', async () => {
      const result = await jsonfile.readFile(testFile, {});
      assert.deepStrictEqual(result, testData);
    });

    it('should throw when no arguments provided', () => {
      assert.throws(
        () => jsonfile.readFile(),
        { name: 'TypeError' }
      );
    });
  });
});
