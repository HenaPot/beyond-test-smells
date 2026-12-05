const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.settle', function() {
  it('should resolve with settlement objects for resolved promises', function() {
    const promises = [
      bluebird.resolve(1),
      bluebird.resolve(2)
    ];
    
    return bluebird.settle(promises).then(function(results) {
      assert.strictEqual(results.length, 2);
      assert.strictEqual(results[0].isFulfilled(), true);
      assert.strictEqual(results[0].value(), 1);
      assert.strictEqual(results[1].isFulfilled(), true);
      assert.strictEqual(results[1].value(), 2);
    });
  });

  it('should resolve with settlement objects for rejected promises', function() {
    const error = new Error('test error');
    const promises = [
      bluebird.reject(error),
      bluebird.reject(new Error('another error'))
    ];
    
    return bluebird.settle(promises).then(function(results) {
      assert.strictEqual(results.length, 2);
      assert.strictEqual(results[0].isRejected(), true);
      assert.strictEqual(results[0].reason(), error);
      assert.strictEqual(results[1].isRejected(), true);
    });
  });

  it('should handle mixed resolved/rejected promises', function() {
    const error = new Error('test error');
    const promises = [
      bluebird.resolve(1),
      bluebird.reject(error),
      bluebird.resolve(3)
    ];
    
    return bluebird.settle(promises).then(function(results) {
      assert.strictEqual(results.length, 3);
      assert.strictEqual(results[0].isFulfilled(), true);
      assert.strictEqual(results[1].isRejected(), true);
      assert.strictEqual(results[2].isFulfilled(), true);
    });
  });

  it('should work with empty array', function() {
    return bluebird.settle([]).then(function(results) {
      assert.strictEqual(results.length, 0);
    });
  });

  it('should work with non-promise values', function() {
    const promises = [1, 'test', null];
    
    return bluebird.settle(promises).then(function(results) {
      assert.strictEqual(results.length, 3);
      assert.strictEqual(results[0].isFulfilled(), true);
      assert.strictEqual(results[0].value(), 1);
      assert.strictEqual(results[1].isFulfilled(), true);
      assert.strictEqual(results[1].value(), 'test');
      assert.strictEqual(results[2].isFulfilled(), true);
      assert.strictEqual(results[2].value(), null);
    });
  });

  it('should reject when given non-array input', function() {
    assert.throws(() => {
      bluebird.settle({});
    }, TypeError);
  });

  it('should maintain order of input promises', function() {
    const promises = [
      bluebird.delay(30).then(() => 3),
      bluebird.delay(10).then(() => 1),
      bluebird.delay(20).then(() => 2)
    ];
    
    return bluebird.settle(promises).then(function(results) {
      assert.strictEqual(results[0].value(), 3);
      assert.strictEqual(results[1].value(), 1);
      assert.strictEqual(results[2].value(), 2);
    });
  });
});
