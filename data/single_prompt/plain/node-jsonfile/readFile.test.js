const assert = require('assert');
const fs = require('fs');
const path = require('path');
const jsonfile = require('jsonfile');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('jsonfile.readFile', () => {
  const testFilePath = path.join(__dirname, 'testfile.json');
  const testData = { key: 'value', num: 123, arr: [1, 2, 3] };

  beforeEach(() => {
    // Create a test file before each test
    fs.writeFileSync(testFilePath, JSON.stringify(testData));
  });

  afterEach(() => {
    // Clean up after each test
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }
  });

  describe('Promise version', () => {
    it('should read and parse JSON file successfully', async () => {
      const result = await jsonfile.readFile(testFilePath);
      assert.deepStrictEqual(result, testData);
    });

    it('should reject when file does not exist', async () => {
      const nonExistentPath = path.join(__dirname, 'nonexistent.json');
      try {
        await jsonfile.readFile(nonExistentPath);
        assert.fail('Should have thrown an error');
      } catch (err) {
        assert(err instanceof Error);
      }
    });

    it('should reject when file contains invalid JSON', async () => {
      fs.writeFileSync(testFilePath, 'invalid json');
      try {
        await jsonfile.readFile(testFilePath);
        assert.fail('Should have thrown an error');
      } catch (err) {
        assert(err instanceof Error);
      }
    });
  });

  describe('Callback version', () => {
    it('should read and parse JSON file successfully', (done) => {
      jsonfile.readFile(testFilePath, (err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, testData);
        done();
      });
    });

    it('should return error when file does not exist', (done) => {
      const nonExistentPath = path.join(__dirname, 'nonexistent.json');
      jsonfile.readFile(nonExistentPath, (err, result) => {
        assert(err instanceof Error);
        assert.strictEqual(result, undefined);
        done();
      });
    });

    it('should return error when file contains invalid JSON', (done) => {
      fs.writeFileSync(testFilePath, 'invalid json');
      jsonfile.readFile(testFilePath, (err, result) => {
        assert(err instanceof Error);
        assert.strictEqual(result, undefined);
        done();
      });
    });
  });

  describe('Parameter validation', () => {
    it('should throw when no path is provided (Promise version)', async () => {
      try {
        await jsonfile.readFile();
        assert.fail('Should have thrown an error');
      } catch (err) {
        assert(err instanceof Error);
      }
    });

    it('should return error when no path is provided (Callback version)', (done) => {
      jsonfile.readFile(undefined, (err, result) => {
        assert(err instanceof Error);
        assert.strictEqual(result, undefined);
        done();
      });
    });
  });
});
