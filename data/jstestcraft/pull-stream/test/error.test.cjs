// Test file: /UT/dataset/pull-stream/sources/error.test.js

const assert = require('assert');
const error = require('/UT/dataset/pull-stream/sources/error');

describe('error function', () => {
  it('should return a function', () => {
    const result = error(new Error('some error'));
    assert.strictEqual(typeof result, 'function');
  });

  describe('returned function behavior', () => {
    it('should invoke callback with the error', (done) => {
      const testError = new Error('test error');
      const resultFunc = error(testError);
      resultFunc(null, (err) => {
        assert.strictEqual(err, testError);
        done();
      });
    });

    it('should handle null error gracefully', (done) => {
      const resultFunc = error(null);
      resultFunc(null, (err) => {
        assert.strictEqual(err, null);
        done();
      });
    });

    it('should handle undefined error gracefully', (done) => {
      const resultFunc = error(undefined);
      resultFunc(null, (err) => {
        assert.strictEqual(err, undefined);
        done();
      });
    });

    it('should handle non-error objects', (done) => {
      const testError = { message: 'some error', code: 123 };
      const resultFunc = error(testError);
      resultFunc(null, (err) => {
        assert.strictEqual(err, testError);
        done();
      });
    });

    it('should handle string errors', (done) => {
      const testError = 'string error';
      const resultFunc = error(testError);
      resultFunc(null, (err) => {
        assert.strictEqual(err, testError);
        done();
      });
    });

    it('should handle number errors', (done) => {
      const testError = 404;
      const resultFunc = error(testError);
      resultFunc(null, (err) => {
        assert.strictEqual(err, testError);
        done();
      });
    });

    it('should handle NaN error gracefully', (done) => {
      const resultFunc = error(NaN);
      resultFunc(null, (err) => {
        assert.strictEqual(Number.isNaN(err), true);
        done();
      });
    });

    it('should handle complex object errors', (done) => {
      const complexError = new Error('complex error');
      complexError.additionalInfo = { detail: 'Extra details' };
      const resultFunc = error(complexError);
      resultFunc(null, (err) => {
        assert.strictEqual(err, complexError);
        assert.deepStrictEqual(err.additionalInfo, { detail: 'Extra details' });
        done();
      });
    });

    it('should not throw if callback is not provided', () => {
      const testError = new Error('no callback');
      const resultFunc = error(testError);
      assert.doesNotThrow(() => {
        resultFunc(null, undefined);
      });
    });

    it('should not throw if no arguments are provided to the returned function', () => {
      const testError = new Error('no arguments');
      const resultFunc = error(testError);
      assert.doesNotThrow(() => {
        resultFunc();
      });
    });
  });
});