const assert = require('assert');
const fs = require('fs');
const path = require('path');
const jsonfile = require('jsonfile');
const { describe, it, afterEach } = require('mocha');

// Temporary test file path
const TEST_FILE = path.join(__dirname, 'test.json');

describe('jsonfile.writeFile', function() {
  afterEach(function(done) {
    // Clean up: remove test file after each test
    fs.unlink(TEST_FILE, () => done());
  });

  it('should write JSON to file (callback style)', function(done) {
    const testData = { name: 'Test', value: 123 };
    
    jsonfile.writeFile(TEST_FILE, testData, function(err) {
      assert.ifError(err);
      
      // Verify file was written correctly
      fs.readFile(TEST_FILE, 'utf8', function(err, content) {
        assert.ifError(err);
        assert.deepStrictEqual(JSON.parse(content), testData);
        done();
      });
    });
  });

  it('should write JSON to file (promise style)', function() {
    const testData = { key: 'value', array: [1, 2, 3] };
    
    return jsonfile.writeFile(TEST_FILE, testData)
      .then(() => {
        // Verify file was written correctly
        const content = fs.readFileSync(TEST_FILE, 'utf8');
        assert.deepStrictEqual(JSON.parse(content), testData);
      });
  });

  it('should return a promise when no callback is provided', function() {
    const result = jsonfile.writeFile(TEST_FILE, {});
    assert(result instanceof Promise, 'Should return a Promise');
  });

  it('should handle errors in callback style', function(done) {
    // Attempt to write to invalid path
    const invalidPath = '/invalid/path/test.json';
    
    jsonfile.writeFile(invalidPath, {}, function(err) {
      assert(err instanceof Error, 'Should pass error to callback');
      done();
    });
  });

  it('should reject promise on error when no callback is provided', function() {
    // Attempt to write to invalid path
    const invalidPath = '/invalid/path/test.json';
    
    return jsonfile.writeFile(invalidPath, {})
      .then(
        () => assert.fail('Promise should have rejected'),
        err => assert(err instanceof Error, 'Should reject with Error')
      );
  });

  it('should support options parameter', function(done) {
    const testData = { a: 1 };
    const spaces = 4;
    
    jsonfile.writeFile(TEST_FILE, testData, { spaces }, function(err) {
      assert.ifError(err);
      
      // Verify file was formatted with 4 spaces
      const content = fs.readFileSync(TEST_FILE, 'utf8');
      assert.strictEqual(content, JSON.stringify(testData, null, spaces) + '\n');
      done();
    });
  });
});
