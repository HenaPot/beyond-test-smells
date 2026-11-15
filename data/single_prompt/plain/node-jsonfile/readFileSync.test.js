const assert = require('assert');
const jsonfile = require('jsonfile');
const path = require('path');
const fs = require('fs');
const { describe, it, beforeEach, afterEach } = require('mocha');
const sinon = require('sinon');

describe('jsonfile.readFileSync', () => {
  const testFile = path.join(__dirname, 'test.json');
  const testData = { foo: 'bar', baz: 42 };
  const testContent = JSON.stringify(testData);

  beforeEach(() => {
    // Create a test file before each test
    fs.writeFileSync(testFile, testContent);
  });

  afterEach(() => {
    // Clean up test file after each test
    if (fs.existsSync(testFile)) {
      fs.unlinkSync(testFile);
    }
  });

  it('should read and parse JSON file successfully', () => {
    const result = jsonfile.readFileSync(testFile);
    assert.deepStrictEqual(result, testData);
  });

  it('should use custom fs implementation when provided', () => {
    const mockFs = {
      readFileSync: sinon.stub().returns(testContent)
    };
    const options = { fs: mockFs };

    const result = jsonfile.readFileSync('dummy.json', options);
    assert.deepStrictEqual(result, testData);
    sinon.assert.calledOnce(mockFs.readFileSync);
  });

  it('should handle string options as encoding parameter', () => {
    const result = jsonfile.readFileSync(testFile, 'utf8');
    assert.deepStrictEqual(result, testData);
  });

  it('should handle reviver function', () => {
    const reviver = (key, value) => {
      return key === 'baz' ? value * 2 : value;
    };
    const result = jsonfile.readFileSync(testFile, { reviver });
    assert.deepStrictEqual(result, { foo: 'bar', baz: 84 });
  });

  it('should throw error when file does not exist and throws=true', () => {
    assert.throws(() => {
      jsonfile.readFileSync('nonexistent.json');
    }, /nonexistent\.json/);
  });

  it('should return null when file does not exist and throws=false', () => {
    const result = jsonfile.readFileSync('nonexistent.json', { throws: false });
    assert.strictEqual(result, null);
  });

  it('should throw error for invalid JSON content', () => {
    fs.writeFileSync(testFile, 'invalid json');
    assert.throws(() => {
      jsonfile.readFileSync(testFile);
    }, /test\.json/);
  });

  it('should strip BOM from file content', () => {
    const bomContent = '\uFEFF' + testContent;
    fs.writeFileSync(testFile, bomContent);
    const result = jsonfile.readFileSync(testFile);
    assert.deepStrictEqual(result, testData);
  });
});
