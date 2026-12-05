const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.join', function() {
  it('should resolve with the combined values when all promises resolve', function(done) {
    const p1 = bluebird.resolve(1);
    const p2 = bluebird.resolve(2);
    const p3 = bluebird.resolve(3);

    bluebird.join(p1, p2, p3, function(a, b, c) {
      assert.strictEqual(a, 1);
      assert.strictEqual(b, 2);
      assert.strictEqual(c, 3);
      done();
    });
  });

  it('should work with mixed promises and plain values', function(done) {
    const p1 = bluebird.resolve('hello');
    const plainValue = 'world';

    bluebird.join(p1, plainValue, function(a, b) {
      assert.strictEqual(a, 'hello');
      assert.strictEqual(b, 'world');
      done();
    });
  });

  it('should reject if any promise rejects', function(done) {
    const p1 = bluebird.resolve(1);
    const p2 = bluebird.reject(new Error('fail'));
    const p3 = bluebird.resolve(3);

    bluebird.join(p1, p2, p3, function() {
      assert.fail('should not be called');
    }).catch(function(err) {
      assert.strictEqual(err.message, 'fail');
      done();
    });
  });

  it('should work with no callback function', function(done) {
    const p1 = bluebird.resolve(1);
    const p2 = bluebird.resolve(2);

    bluebird.join(p1, p2).then(function(results) {
      assert.deepStrictEqual(results, [1, 2]);
      done();
    });
  });

  it('should work with a single promise argument', function(done) {
    const p1 = bluebird.resolve(42);

    bluebird.join(p1, function(result) {
      assert.strictEqual(result, 42);
      done();
    });
  });

  it('should preserve the correct this context', function(done) {
    const context = { value: 'test' };
    const p1 = bluebird.resolve(1);

    function callback(a) {
      assert.strictEqual(this, context);
      assert.strictEqual(a, 1);
      done();
    }

    bluebird.join.call(context, p1, callback);
  });

  it('should work with up to 8 promises (optimized path)', function(done) {
    const promises = Array(8).fill().map((_, i) => bluebird.resolve(i + 1));

    bluebird.join(...promises, function() {
      const args = Array.from(arguments);
      assert.deepStrictEqual(args, [1, 2, 3, 4, 5, 6, 7, 8]);
      done();
    });
  });

  it('should work with more than 8 promises (fallback path)', function(done) {
    const promises = Array(10).fill().map((_, i) => bluebird.resolve(i + 1));

    bluebird.join(...promises, function() {
      const args = Array.from(arguments);
      assert.deepStrictEqual(args, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      done();
    });
  });

  it('should cancel properly when requested', function(done) {
    let canceled = false;
    const p1 = new bluebird((resolve) => {
      setTimeout(resolve, 50);
    }).onCancel(() => {
      canceled = true;
    });

    const joined = bluebird.join(p1, function() {});
    joined.cancel();

    setTimeout(() => {
      assert(canceled, 'should have been canceled');
      done();
    }, 10);
  });
});
