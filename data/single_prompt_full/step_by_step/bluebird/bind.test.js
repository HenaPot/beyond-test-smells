const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.bind', function() {
  it('should return a promise bound to thisArg', function() {
    const thisArg = { prop: 'test' };
    const value = 'success';
    const result = bluebird.bind(thisArg, value);

    assert(result instanceof Promise, 'should return a Promise');
    return result.then(function(res) {
      assert.strictEqual(res, value);
      assert.strictEqual(this.prop, 'test');
    }.bind(thisArg));
  });

  it('should work with undefined values', function() {
    const thisArg = {};
    const result = bluebird.bind(thisArg, undefined);

    return result.then(function(res) {
      assert.strictEqual(res, undefined);
      assert.strictEqual(this, thisArg);
    }.bind(thisArg));
  });

  it('should work with null values', function() {
    const thisArg = {};
    const result = bluebird.bind(thisArg, null);

    return result.then(function(res) {
      assert.strictEqual(res, null);
      assert.strictEqual(this, thisArg);
    }.bind(thisArg));
  });

  it('should maintain context in promise chain', function() {
    const thisArg = { count: 0 };
    const increment = function() { this.count++; return this.count; };
    
    return bluebird.bind(thisArg, 0)
      .then(increment.bind(thisArg))
      .then(function(res) {
        assert.strictEqual(res, 1);
        assert.strictEqual(this.count, 1);
      }.bind(thisArg));
  });

  it('should work with promise values', function() {
    const thisArg = { name: 'bluebird' };
    const promise = Promise.resolve('promise value');
    const result = bluebird.bind(thisArg, promise);

    return result.then(function(res) {
      assert.strictEqual(res, 'promise value');
      assert.strictEqual(this.name, 'bluebird');
    }.bind(thisArg));
  });

  it('should work with non-object thisArg', function() {
    const thisArg = 42; // primitive
    const result = bluebird.bind(thisArg, 'value');

    return result.then(function(res) {
      assert.strictEqual(res, 'value');
      // In strict mode, primitives won't be coerced to objects
      assert.notStrictEqual(typeof this, 'object');
    }.bind(thisArg));
  });

  it('should work with rejected promises', function() {
    const thisArg = {};
    const error = new Error('test error');
    const rejectedPromise = Promise.reject(error);
    const result = bluebird.bind(thisArg, rejectedPromise);

    return result.catch(function(err) {
      assert.strictEqual(err, error);
      assert.strictEqual(this, thisArg);
    }.bind(thisArg));
  });
});
