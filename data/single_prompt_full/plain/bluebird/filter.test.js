const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.filter', function() {
  it('should filter array values synchronously', function() {
    const input = [1, 2, 3, 4, 5];
    const expected = [2, 4];
    
    return bluebird.filter(input, function(num) {
      return num % 2 === 0;
    }).then(function(result) {
      assert.deepStrictEqual(result, expected);
    });
  });

  it('should filter array values asynchronously', function() {
    const input = [10, 20, 30, 40, 50];
    const expected = [20, 40];
    
    return bluebird.filter(input, function(num) {
      return bluebird.delay(10).then(function() {
        return num % 20 === 0;
      });
    }).then(function(result) {
      assert.deepStrictEqual(result, expected);
    });
  });

  it('should filter promise values', function() {
    const input = [
      bluebird.resolve(1),
      bluebird.resolve(2),
      bluebird.resolve(3)
    ];
    const expected = [2];
    
    return bluebird.filter(input, function(num) {
      return num === 2;
    }).then(function(result) {
      assert.deepStrictEqual(result, expected);
    });
  });

  it('should handle empty array', function() {
    return bluebird.filter([], function() {
      return true;
    }).then(function(result) {
      assert.deepStrictEqual(result, []);
    });
  });

  it('should respect concurrency option', function() {
    const input = [1, 2, 3, 4, 5];
    const expected = [2, 4];
    let concurrent = 0;
    let maxConcurrent = 0;
    
    return bluebird.filter(input, function(num) {
      concurrent++;
      maxConcurrent = Math.max(maxConcurrent, concurrent);
      return bluebird.delay(10).then(function() {
        concurrent--;
        return num % 2 === 0;
      });
    }, {concurrency: 2}).then(function(result) {
      assert.deepStrictEqual(result, expected);
      assert.strictEqual(maxConcurrent, 2);
    });
  });

  it('should propagate errors', function() {
    const input = [1, 2, 3];
    const error = new Error('Test error');
    
    return bluebird.filter(input, function(num) {
      if (num === 2) {
        throw error;
      }
      return true;
    }).then(function() {
      assert.fail('Should not reach here');
    }, function(err) {
      assert.strictEqual(err, error);
    });
  });

  it('should handle mixed promise and non-promise values', function() {
    const input = [
      1,
      bluebird.resolve(2),
      3,
      bluebird.resolve(4)
    ];
    const expected = [2, 4];
    
    return bluebird.filter(input, function(num) {
      return num % 2 === 0;
    }).then(function(result) {
      assert.deepStrictEqual(result, expected);
    });
  });
});
