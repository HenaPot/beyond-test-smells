const assert = require('assert');
const fs_extra = require('fs-extra');
const { promisify } = require('util');
const { stub } = require('sinon');

describe('fs_extra.outputJson', () => {
  let mockFn;
  let originalFn;

  before(() => {
    // Store original function
    originalFn = fs_extra.outputJson.__get__('fn');
    // Create mock function
    mockFn = stub();
    // Replace with our mock
    fs_extra.outputJson.__set__('fn', mockFn);
  });

  after(() => {
    // Restore original function
    fs_extra.outputJson.__set__('fn', originalFn);
  });

  beforeEach(() => {
    mockFn.reset();
  });

  it('should work in promise mode', async () => {
    const testResult = { success: true };
    mockFn.resolves(testResult);
    
    const result = await fs_extra.outputJson('file.json', { data: 1 });
    assert.deepStrictEqual(result, testResult);
    assert.strictEqual(mockFn.callCount, 1);
  });

  it('should work in callback mode', (done) => {
    const testResult = { success: true };
    mockFn.resolves(testResult);
    
    fs_extra.outputJson('file.json', { data: 1 }, (err, result) => {
      try {
        assert.ifError(err);
        assert.deepStrictEqual(result, testResult);
        assert.strictEqual(mockFn.callCount, 1);
        done();
      } catch (e) {
        done(e);
      }
    });
  });

  it('should handle errors in promise mode', async () => {
    const testError = new Error('Failed');
    mockFn.rejects(testError);
    
    await assert.rejects(
      fs_extra.outputJson('file.json', { data: 1 }),
      testError
    );
    assert.strictEqual(mockFn.callCount, 1);
  });

  it('should handle errors in callback mode', (done) => {
    const testError = new Error('Failed');
    mockFn.rejects(testError);
    
    fs_extra.outputJson('file.json', { data: 1 }, (err, result) => {
      try {
        assert.strictEqual(err, testError);
        assert.strictEqual(result, undefined);
        assert.strictEqual(mockFn.callCount, 1);
        done();
      } catch (e) {
        done(e);
      }
    });
  });

  it('should pass through arguments correctly', async () => {
    mockFn.resolves(true);
    
    await fs_extra.outputJson('file.json', { data: 1 }, { spaces: 2 });
    assert.deepStrictEqual(mockFn.firstCall.args, [
      'file.json',
      { data: 1 },
      { spaces: 2 }
    ]);
  });

  it('should handle no callback provided', async () => {
    const testResult = { success: true };
    mockFn.resolves(testResult);
    
    const result = await fs_extra.outputJson('file.json');
    assert.deepStrictEqual(result, testResult);
  });

  it('should handle non-function callback', async () => {
    const testResult = { success: true };
    mockFn.resolves(testResult);
    
    // This would throw if the function didn't handle non-function callbacks
    const result = await fs_extra.outputJson('file.json', 'not a function');
    assert.deepStrictEqual(result, testResult);
    assert.strictEqual(mockFn.callCount, 1);
  });
});
