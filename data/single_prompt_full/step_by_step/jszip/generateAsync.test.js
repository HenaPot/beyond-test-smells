const assert = require('assert');
const JSZip = require('jszip');

describe('JSZip.prototype.generateAsync', function() {
  let zip;

  beforeEach(function() {
    zip = new JSZip();
    // Add a test file to most test cases
    zip.file('test.txt', 'Hello World');
  });

  it('should return a Promise', function() {
    const result = zip.generateAsync();
    assert.ok(result instanceof Promise, 'Should return a Promise');
  });

  it('should resolve with Uint8Array by default', async function() {
    const result = await zip.generateAsync();
    assert.ok(result instanceof Uint8Array, 'Should resolve with Uint8Array');
  });

  it('should support different output types via options', async function() {
    const tests = [
      { type: 'uint8array', expected: Uint8Array },
      { type: 'arraybuffer', expected: ArrayBuffer },
      { type: 'blob', expected: typeof Blob !== 'undefined' ? Blob : Object },
      { type: 'nodebuffer', expected: Buffer }
    ];

    for (const test of tests) {
      const result = await zip.generateAsync({ type: test.type });
      assert.ok(result instanceof test.expected, `Should support ${test.type}`);
    }
  });

  it('should call onUpdate callback with progress updates', async function() {
    let updateCalled = false;
    const onUpdate = (metadata) => {
      updateCalled = true;
      assert.ok(typeof metadata.percent === 'number', 'Should include percent');
      assert.ok(metadata.currentFile, 'Should include currentFile');
    };

    await zip.generateAsync({ onUpdate });
    assert.ok(updateCalled, 'onUpdate should be called');
  });

  it('should handle empty zip files', async function() {
    const emptyZip = new JSZip();
    const result = await emptyZip.generateAsync();
    assert.ok(result instanceof Uint8Array, 'Should handle empty zip');
    assert.ok(result.length > 0, 'Empty zip should still have content');
  });

  it('should reject for invalid options', async function() {
    try {
      await zip.generateAsync({ type: 'invalid-type' });
      assert.fail('Should have thrown for invalid type');
    } catch (err) {
      assert.ok(err instanceof Error, 'Should reject with error');
    }
  });

  it('should handle multiple generation calls', async function() {
    const result1 = await zip.generateAsync();
    const result2 = await zip.generateAsync();
    assert.ok(result1 instanceof Uint8Array, 'First call should work');
    assert.ok(result2 instanceof Uint8Array, 'Second call should work');
    assert.notStrictEqual(result1, result2, 'Should return new buffer each time');
  });

  it('should handle onUpdate throwing error', async function() {
    const onUpdate = () => {
      throw new Error('Test error');
    };

    try {
      await zip.generateAsync({ onUpdate });
      assert.fail('Should have thrown');
    } catch (err) {
      assert.strictEqual(err.message, 'Test error', 'Should propagate error');
    }
  });
});
