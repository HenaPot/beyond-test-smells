const assert = require('assert');
const { describe, it } = require('mocha');
const eslint = require('eslint');
const path = require('path');

describe('ESLint.prototype.lintText', () => {
  const eslintInstance = new eslint.ESLint();

  it('should throw error when code is not a string', async () => {
    try {
      await eslintInstance.lintText(123);
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err.message, "'code' must be a string");
    }
  });

  it('should throw error when options is not an object', async () => {
    try {
      await eslintInstance.lintText('const x = 1;', 'invalid');
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err.message, "'options' must be an object, null, or undefined");
    }
  });

  it('should throw error when unknown options are provided', async () => {
    try {
      await eslintInstance.lintText('const x = 1;', { unknownOption: true });
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.match(err.message, /'options' must not include the unknown option/);
    }
  });

  it('should throw error when filePath is not a non-empty string', async () => {
    try {
      await eslintInstance.lintText('const x = 1;', { filePath: '' });
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err.message, "'options.filePath' must be a non-empty string or undefined");
    }
  });

  it('should throw error when warnIgnored is not a boolean', async () => {
    try {
      await eslintInstance.lintText('const x = 1;', { warnIgnored: 'true' });
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err.message, "'options.warnIgnored' must be a boolean or undefined");
    }
  });

  it('should successfully lint valid code with no options', async () => {
    const results = await eslintInstance.lintText('const x = 1;');
    assert(Array.isArray(results));
    assert(results.length > 0);
  });

  it('should successfully lint with filePath option', async () => {
    const results = await eslintInstance.lintText('const x = 1;', { 
      filePath: 'test.js' 
    });
    assert(Array.isArray(results));
    assert(results.length > 0);
  });

  it('should successfully lint with absolute filePath', async () => {
    const results = await eslintInstance.lintText('const x = 1;', { 
      filePath: path.resolve(process.cwd(), 'test.js') 
    });
    assert(Array.isArray(results));
    assert(results.length > 0);
  });

  it('should handle warnIgnored option', async () => {
    const results = await eslintInstance.lintText('const x = 1;', { 
      warnIgnored: true 
    });
    assert(Array.isArray(results));
  });

  it('should return lint results for invalid code', async () => {
    const results = await eslintInstance.lintText('var x = 1;');
    assert(Array.isArray(results));
    assert(results[0].messages.some(msg => msg.ruleId === 'no-var'));
  });
});
