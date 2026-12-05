const assert = require('assert');
const fs = require('fs');
const path = require('path');
const jsonfile = require('jsonfile');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('jsonfile.readFile', () => {
  const testFilePath = path.join(__dirname, 'test.json');
  const testData = { name: 'Test', value: 42, nested: { key: 'value' } };

  beforeEach(() => {
    // Create a test JSON file before each test
    fs.writeFileSync(testFilePath, JSON.stringify(testData));
  });

  afterEach(() => {
    // Clean up the test file after each test
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }
  });

  it('should read JSON file successfully with callback', (done) => {
    jsonfile.readFile(testFilePath, (err, data) => {
      assert.ifError(err);
      assert.deepStrictEqual(data, testData);
      done();
    });
  });

  it('should return a promise that resolves with JSON data', async () => {
    const data = await jsonfile.readFile(testFilePath);
    assert.deepStrictEqual(data, testData);
  });

  it('should handle file not found error with callback', (done) => {
    const nonExistentPath = path.join(__dirname, 'nonexistent.json');
    jsonfile.readFile(nonExistentPath, (err, data) => {
      assert(err);
      assert.strictEqual(err.code, 'ENOENT');
      done();
    });
  });

  it('should reject promise when file not found', async () => {
    const nonExistentPath = path.join(__dirname, 'nonexistent.json');
    try {
      await jsonfile.readFile(nonExistentPath);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.strictEqual(err.code, 'ENOENT');
    }
  });

  it('should handle invalid JSON with callback', (done) => {
    fs.writeFileSync(testFilePath, 'invalid json');
    jsonfile.readFile(testFilePath, (err, data) => {
      assert(err);
      assert(err instanceof SyntaxError);
      done();
    });
  });

  it('should reject promise with invalid JSON', async () => {
    fs.writeFileSync(testFilePath, 'invalid json');
    try {
      await jsonfile.readFile(testFilePath);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert(err instanceof SyntaxError);
    }
  });

  it('should work with options parameter', (done) => {
    const options = { encoding: 'utf8' };
    jsonfile.readFile(testFilePath, options, (err, data) => {
      assert.ifError(err);
      assert.deepStrictEqual(data, testData);
      done();
    });
  });
});
