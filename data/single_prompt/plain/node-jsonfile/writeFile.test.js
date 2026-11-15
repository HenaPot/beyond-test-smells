const assert = require('assert');
const fs = require('fs');
const path = require('path');
const jsonfile = require('jsonfile');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('jsonfile.writeFile', () => {
  const testFilePath = path.join(__dirname, 'test.json');
  
  beforeEach(() => {
    // Ensure test file doesn't exist before each test
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }
  });
  
  afterEach(() => {
    // Clean up test file after each test
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }
  });

  it('should write JSON to file successfully with callback', (done) => {
    const testData = { key: 'value' };
    
    jsonfile.writeFile(testFilePath, testData, (err) => {
      assert.ifError(err);
      
      // Verify file exists
      assert.ok(fs.existsSync(testFilePath));
      
      // Verify content
      const content = fs.readFileSync(testFilePath, 'utf8');
      assert.strictEqual(content, JSON.stringify(testData) + '\n');
      done();
    });
  });

  it('should write JSON to file successfully with Promise', async () => {
    const testData = { key: 'value' };
    
    await jsonfile.writeFile(testFilePath, testData);
    
    // Verify file exists
    assert.ok(fs.existsSync(testFilePath));
    
    // Verify content
    const content = fs.readFileSync(testFilePath, 'utf8');
    assert.strictEqual(content, JSON.stringify(testData) + '\n');
  });

  it('should handle errors in callback style', (done) => {
    // Try to write to invalid path
    const invalidPath = '/non/existent/path.json';
    const testData = { key: 'value' };
    
    jsonfile.writeFile(invalidPath, testData, (err) => {
      assert.ok(err);
      assert.strictEqual(err.code, 'ENOENT');
      done();
    });
  });

  it('should handle errors in Promise style', async () => {
    // Try to write to invalid path
    const invalidPath = '/non/existent/path.json';
    const testData = { key: 'value' };
    
    try {
      await jsonfile.writeFile(invalidPath, testData);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.ok(err);
      assert.strictEqual(err.code, 'ENOENT');
    }
  });

  it('should support options parameter', (done) => {
    const testData = { key: 'value' };
    const options = { spaces: 2 };
    
    jsonfile.writeFile(testFilePath, testData, options, (err) => {
      assert.ifError(err);
      
      const content = fs.readFileSync(testFilePath, 'utf8');
      assert.strictEqual(content, JSON.stringify(testData, null, 2) + '\n');
      done();
    });
  });
});
