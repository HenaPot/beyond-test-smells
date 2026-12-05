const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const os = require('os');

describe('fs_extra.outputJsonSync', function() {
  let tempDir;
  const testFileName = 'test.json';

  beforeEach(function() {
    // Create a temporary directory for each test
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-extra-test-'));
  });

  afterEach(function() {
    // Clean up the temporary directory after each test
    fs_extra.removeSync(tempDir);
  });

  it('should create a JSON file with the given data', function() {
    const testData = { key: 'value', number: 123, array: [1, 2, 3] };
    const filePath = path.join(tempDir, testFileName);

    fs_extra.outputJsonSync(filePath, testData);

    // Verify file exists
    assert.strictEqual(fs.existsSync(filePath), true);

    // Verify file content
    const fileContent = fs.readFileSync(filePath, 'utf8');
    assert.deepStrictEqual(JSON.parse(fileContent), testData);
  });

  it('should create directories recursively if they don\'t exist', function() {
    const testData = { test: 'data' };
    const nestedPath = path.join(tempDir, 'nested', 'directory', testFileName);

    fs_extra.outputJsonSync(nestedPath, testData);

    // Verify file exists in nested directory
    assert.strictEqual(fs.existsSync(nestedPath), true);
  });

  it('should respect formatting options', function() {
    const testData = { a: 1, b: 2 };
    const filePath = path.join(tempDir, testFileName);
    const spaces = 4;
    
    fs_extra.outputJsonSync(filePath, testData, { spaces });

    // Verify formatting
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const lines = fileContent.split('\n');
    assert.strictEqual(lines[1].startsWith(' '.repeat(spaces)), true);
  });

  it('should overwrite existing file by default', function() {
    const initialData = { old: 'data' };
    const newData = { new: 'data' };
    const filePath = path.join(tempDir, testFileName);

    fs_extra.outputJsonSync(filePath, initialData);
    fs_extra.outputJsonSync(filePath, newData);

    const fileContent = fs.readFileSync(filePath, 'utf8');
    assert.deepStrictEqual(JSON.parse(fileContent), newData);
  });

  it('should throw error for invalid data that cannot be stringified', function() {
    const circularObj = {};
    circularObj.circular = circularObj;
    const filePath = path.join(tempDir, testFileName);

    assert.throws(() => {
      fs_extra.outputJsonSync(filePath, circularObj);
    }, TypeError);
  });
});
