const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.props', function() {
  it('should resolve with an object containing resolved values', function() {
    const promises = {
      name: bluebird.resolve('Alice'),
      age: bluebird.resolve(30),
      isAdmin: bluebird.resolve(false)
    };

    return bluebird.props(promises)
      .then(function(result) {
        assert.deepStrictEqual(result, {
          name: 'Alice',
          age: 30,
          isAdmin: false
        });
      });
  });

  it('should reject if any promise rejects', function() {
    const promises = {
      success: bluebird.resolve('ok'),
      failure: bluebird.reject(new Error('Failed'))
    };

    return bluebird.props(promises)
      .then(function() {
        assert.fail('Should not resolve when any promise rejects');
      })
      .catch(function(err) {
        assert.strictEqual(err.message, 'Failed');
      });
  });

  it('should work with non-promise values', function() {
    const values = {
      id: 123,
      name: 'Bob',
      active: true
    };

    return bluebird.props(values)
      .then(function(result) {
        assert.deepStrictEqual(result, values);
      });
  });

  it('should work with mixed promise and non-promise values', function() {
    const mixed = {
      id: 123,
      name: bluebird.resolve('Carol'),
      status: bluebird.resolve('active'),
      active: true
    };

    return bluebird.props(mixed)
      .then(function(result) {
        assert.deepStrictEqual(result, {
          id: 123,
          name: 'Carol',
          status: 'active',
          active: true
        });
      });
  });

  it('should return empty object for empty input', function() {
    return bluebird.props({})
      .then(function(result) {
        assert.deepStrictEqual(result, {});
      });
  });

  it('should maintain property order', function() {
    const promises = {
      a: bluebird.delay(20).then(() => 1),
      b: bluebird.resolve(2),
      c: bluebird.delay(10).then(() => 3)
    };

    return bluebird.props(promises)
      .then(function(result) {
        assert.deepStrictEqual(Object.keys(result), ['a', 'b', 'c']);
      });
  });
});
