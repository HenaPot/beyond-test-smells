const assert = require('assert');
const fs = require('fs');
const path = require('path');
const jsonfile = require('jsonfile');
const { describe, it, before, after } = require('mocha');

describe('jsonfile.readFile', () => {
  const testFile = path.join(__dirname, 'test.json');
  const invalidFile = path.join(__dirname, 'invalid.json');
  const nonExistentFile = path.join(__dirname, 'nonexistent.json');

  before(() => {
    // Setup test files
    fs.writeFileSync(testFile, JSON.stringify({ foo: 'bar' }));
    fs.writeFileSync(invalidFile, '{invalid: json}');
  });

  after(() => {
    // Cleanup test files
    fs.unlinkSync(testFile);
    fs.unlinkSync(invalidFile);
  });

  describe('promise mode', () => {
    it('should return a promise when no callback provided', () => {
      const result = jsonfile.readFile(testFile);
      assert.ok(result instanceof Promise, 'Should return a promise');
    });

    it('should resolve with parsed JSON for valid file', async () => {
      const data = await jsonfile.readFile(testFile);
      assert.deepStrictEqual(data, { foo: 'bar' });
    });

    it('should reject for non-existent file', async () => {
      try {
        await jsonfile.readFile(nonExistentFile);
        assert.fail('Should have thrown an error');
      } catch (err) {
        assert.ok(err instanceof Error);
      }
    });

    it('should reject for invalid JSON file', async () => {
      try {
        await jsonfile.readFile(invalidFile);
        assert.fail('Should have thrown an error');
      } catch (err) {
        assert.ok(err instanceof Error);
      }
    });
  });

  describe('callback mode', () => {
    it('should invoke callback with error for non-existent file', (done) => {
      jsonfile.readFile(nonExistentFile, (err, data) => {
        assert.ok(err instanceof Error);
        assert.strictEqual(data, undefined);
        done();
      });
    });

    it('should invoke callback with parsed JSON for valid file', (done) => {
      jsonfile.readFile(testFile, (err, data) => {
        assert.ifError(err);
        assert.deepStrictEqual(data, { foo: 'bar' });
        done();
      });
    });

    it('should ignore non-function last argument', () => {
      const result = jsonfile.readFile(testFile, 'not-a-function');
      assert.ok(result instanceof Promise, 'Should return promise when last arg is not a function');
    });

    it('should handle empty arguments', () => {
      assert.throws(() => {
        jsonfile.readFile();
      }, /path must be a string or Buffer/);
    });
  });

  describe('edge cases', () => {
    it('should handle being called with only callback', (done) => {
      jsonfile.readFile((err) => {
        assert.ok(err instanceof Error);
        done();
      });
    });

    it('should handle options object with callback', (done) => {
      jsonfile.readFile(testFile, { encoding: 'utf8' }, (err, data) => {
        assert.ifError(err);
        assert.deepStrictEqual(data, { foo: 'bar' });
        done();
      });
    });
  });
});
