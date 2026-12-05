const assert = require('assert');
const jsonfile = require('jsonfile');
const fs = require('fs');
const path = require('path');
const { tmpdir } = require('os');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('jsonfile.readFileSync', () => {
  let testDir;
  let validJsonFile;
  let invalidJsonFile;
  let nonExistentFile;

  beforeEach(() => {
    testDir = tmpdir();
    validJsonFile = path.join(testDir, 'valid.json');
    invalidJsonFile = path.join(testDir, 'invalid.json');
    nonExistentFile = path.join(testDir, 'nonexistent.json');

    // Setup test files
    fs.writeFileSync(validJsonFile, '{"name": "test", "value": 42}');
    fs.writeFileSync(invalidJsonFile, 'not valid json');
  });

  afterEach(() => {
    try {
      fs.unlinkSync(validJsonFile);
      fs.unlinkSync(invalidJsonFile);
    } catch (err) {
      // Ignore errors
    }
  });

  it('should read and parse a valid JSON file', () => {
    const result = jsonfile.readFileSync(validJsonFile);
    assert.deepStrictEqual(result, { name: 'test', value: 42 });
  });

  it('should throw when reading invalid JSON file', () => {
    assert.throws(() => {
      jsonfile.readFileSync(invalidJsonFile);
    }, /Unexpected token/);
  });

  it('should throw with file path in error message', () => {
    assert.throws(() => {
      jsonfile.readFileSync(nonExistentFile);
    }, new RegExp(`${nonExistentFile}:`));
  });

  it('should return null for invalid file when throws=false', () => {
    const result = jsonfile.readFileSync(nonExistentFile, { throws: false });
    assert.strictEqual(result, null);
  });

  it('should accept options as encoding string', () => {
    const result = jsonfile.readFileSync(validJsonFile, 'utf8');
    assert.deepStrictEqual(result, { name: 'test', value: 42 });
  });

  it('should work with custom fs implementation', () => {
    const customFs = {
      readFileSync: () => '{"custom": "fs"}'
    };
    const result = jsonfile.readFileSync('anyfile.json', { fs: customFs });
    assert.deepStrictEqual(result, { custom: 'fs' });
  });

  it('should apply reviver function', () => {
    const reviver = (key, value) => key === 'value' ? value * 2 : value;
    const result = jsonfile.readFileSync(validJsonFile, { reviver });
    assert.deepStrictEqual(result, { name: 'test', value: 84 });
  });

  it('should strip BOM from content', () => {
    const fileWithBom = path.join(testDir, 'bom.json');
    const bomContent = '\uFEFF{"with": "bom"}';
    fs.writeFileSync(fileWithBom, bomContent);
    
    const result = jsonfile.readFileSync(fileWithBom);
    assert.deepStrictEqual(result, { with: 'bom' });
    
    fs.unlinkSync(fileWithBom);
  });

  it('should throw proper error for permission denied', () => {
    if (process.platform === 'win32') return; // Skip on Windows
    
    const protectedFile = '/protected.json';
    assert.throws(() => {
      jsonfile.readFileSync(protectedFile);
    }, /EACCES/);
  });
});
