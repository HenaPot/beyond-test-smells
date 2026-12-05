const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.each', function() {
  it('should process each item in sequence and return original array', function() {
    const items = [1, 2, 3];
    const processed = [];
    const expectedResults = [1, 2, 3];
    
    return bluebird.each(items, function(item) {
      return bluebird.delay(10).then(() => {
        processed.push(item);
      });
    }).then(results => {
      assert.deepStrictEqual(results, expectedResults);
      assert.deepStrictEqual(processed, expectedResults);
    });
  });

  it('should maintain order of processing', function() {
    const items = [1, 2, 3];
    const processed = [];
    
    return bluebird.each(items, function(item) {
      // Reverse delay - later items process faster
      const delay = (4 - item) * 10;
      return bluebird.delay(delay).then(() => {
        processed.push(item);
      });
    }).then(() => {
      assert.deepStrictEqual(processed, [1, 2, 3]);
    });
  });

  it('should wait for promises returned by the iterator', function() {
    const items = [1, 2];
    let processed = 0;
    
    return bluebird.each(items, function(item) {
      return new Promise(resolve => {
        setTimeout(() => {
          processed++;
          resolve();
        }, 50);
      });
    }).then(() => {
      assert.strictEqual(processed, 2);
    });
  });

  it('should reject if iterator function rejects', function() {
    const items = [1, 2, 3];
    const error = new Error('Test error');
    
    return bluebird.each(items, function(item) {
      if (item === 2) {
        return Promise.reject(error);
      }
      return Promise.resolve();
    }).then(() => {
      assert.fail('Should not resolve');
    }).catch(err => {
      assert.strictEqual(err, error);
    });
  });

  it('should work with empty array', function() {
    return bluebird.each([], function() {
      assert.fail('Iterator should not be called');
    }).then(result => {
      assert.deepStrictEqual(result, []);
    });
  });

  it('should pass the correct index', function() {
    const items = ['a', 'b', 'c'];
    const indices = [];
    
    return bluebird.each(items, function(item, index) {
      indices.push(index);
      return Promise.resolve();
    }).then(() => {
      assert.deepStrictEqual(indices, [0, 1, 2]);
    });
  });
});
