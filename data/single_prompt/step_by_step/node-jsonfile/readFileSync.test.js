const assert = require('assert');
const path = require('path');
const fs = require('fs');
const jsonfile = require('jsonfile');
const sinon = require('sinon');

describe('jsonfile.readFileSync', function() {
  const testDir = path.join(__dirname, 'test-temp');
  const validFile = path.join(testDir, 'valid.json');
  const invalidFile = path.join(testDir, 'invalid.json');
  const nonExistentFile = path.join(testDir, 'nonexistent.json');
  const bomFile = path.join(testDir, 'bom.json');

  before(function() {
    // Create test directory and files
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir);
    }
    fs.writeFileSync(validFile, '{"name": "test", "value": 42}');
    fs.writeFileSync(invalidFile, 'not json');
    fs.writeFileSync(bomFile, '\uFEFF{"name": "test"}');
    fs.writeFileSync(path.join(testDir, 'empty.json'), '');
  });

  after(function() {
    // Clean up
    fs.rmSync(testDir, { recursive: true, force: true });
  });

  it('should read and parse valid JSON file', function() {
    const result = jsonfile.readFileSync(validFile);
    assert.deepStrictEqual(result, { name: 'test', value: 42 });
  });

  it('should apply reviver function when provided', function() {
    const reviver = (key, value) => key === 'value' ? value * 2 : value;
    const result = jsonfile.readFileSync(validFile, { reviver });
    assert.deepStrictEqual(result, { name: 'test', value: 84 });
  });

  it('should strip BOM from file', function() {
    const result = jsonfile.readFileSync(bomFile);
    assert.deepStrictEqual(result, { name: 'test' });
  });

  it('should throw for non-existent file by default', function() {
    assert.throws(() => {
      jsonfile.readFileSync(nonExistentFile);
    }, /nonexistent\.json/);
  });

  it('should return null for non-existent file when throws=false', function() {
    const result = jsonfile.readFileSync(nonExistentFile, { throws: false });
    assert.strictEqual(result, null);
  });

  it('should throw for invalid JSON by default', function() {
    assert.throws(() => {
      jsonfile.readFileSync(invalidFile);
    }, /invalid\.json/);
  });

  it('should return null for invalid JSON when throws=false', function() {
    const result = jsonfile.readFileSync(invalidFile, { throws: false });
    assert.strictEqual(result, null);
  });

  it('should handle string options as encoding', function() {
    // This just verifies the option processing, actual encoding test would be similar
    const result = jsonfile.readFileSync(validFile, 'utf8');
    assert.deepStrictEqual(result, { name: 'test', value: 42 });
  });

  it('should use custom fs implementation when provided', function() {
    const customFs = {
      readFileSync: sinon.stub().returns('{"custom": "fs"}')
    };
    const result = jsonfile.readFileSync('any-file.json', { fs: customFs });
    assert.deepStrictEqual(result, { custom: 'fs' });
    sinon.assert.calledOnce(customFs.readFileSync);
  });

  it('should throw for empty file by default', function() {
    const emptyFile = path.join(testDir, 'empty.json');
    assert.throws(() => {
      jsonfile.readFileSync(emptyFile);
    }, /empty\.json/);
  });

  it('should return null for empty file when throws=false', function() {
    const emptyFile = path.join(testDir, 'empty.json');
    const result = jsonfile.readFileSync(emptyFile, { throws: false });
    assert.strictEqual(result, null);
  });
});
