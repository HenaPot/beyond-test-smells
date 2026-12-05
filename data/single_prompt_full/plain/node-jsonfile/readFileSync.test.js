const assert = require('assert');
const jsonfile = require('jsonfile');
const fs = require('fs');
const path = require('path');
const { stub, restore } = require('sinon');

describe('jsonfile.readFileSync', function() {
  const testFilePath = path.join(__dirname, 'test.json');
  const testData = { name: 'Test', value: 42 };

  beforeEach(function() {
    // Create a test file before each test
    fs.writeFileSync(testFilePath, JSON.stringify(testData));
  });

  afterEach(function() {
    // Clean up test file after each test
    try { fs.unlinkSync(testFilePath); } catch {}
    restore(); // Restore any stubbed methods
  });

  it('should read and parse JSON file successfully', function() {
    const result = jsonfile.readFileSync(testFilePath);
    assert.deepStrictEqual(result, testData);
  });

  it('should accept options object', function() {
    const result = jsonfile.readFileSync(testFilePath, { encoding: 'utf8' });
    assert.deepStrictEqual(result, testData);
  });

  it('should accept encoding string as options', function() {
    const result = jsonfile.readFileSync(testFilePath, 'utf8');
    assert.deepStrictEqual(result, testData);
  });

  it('should use custom fs implementation when provided', function() {
    const customFs = {
      readFileSync: (file, options) => JSON.stringify({ custom: 'data' })
    };
    const result = jsonfile.readFileSync(testFilePath, { fs: customFs });
    assert.deepStrictEqual(result, { custom: 'data' });
  });

  it('should throw error when file does not exist and throws=true', function() {
    assert.throws(() => {
      jsonfile.readFileSync('nonexistent.json');
    }, /nonexistent\.json/);
  });

  it('should return null when file does not exist and throws=false', function() {
    const result = jsonfile.readFileSync('nonexistent.json', { throws: false });
    assert.strictEqual(result, null);
  });

  it('should throw error with modified message when JSON parsing fails', function() {
    fs.writeFileSync(testFilePath, 'invalid json');
    assert.throws(() => {
      jsonfile.readFileSync(testFilePath);
    }, new RegExp(`${testFilePath}`));
  });

  it('should apply reviver function when provided', function() {
    const reviver = (key, value) => key === 'value' ? value * 2 : value;
    const result = jsonfile.readFileSync(testFilePath, { reviver });
    assert.deepStrictEqual(result, { name: 'Test', value: 84 });
  });

  it('should handle BOM in files', function() {
    const contentWithBom = '\uFEFF' + JSON.stringify(testData);
    fs.writeFileSync(testFilePath, contentWithBom);
    const result = jsonfile.readFileSync(testFilePath);
    assert.deepStrictEqual(result, testData);
  });
});
