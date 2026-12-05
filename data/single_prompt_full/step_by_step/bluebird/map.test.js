const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.map', function() {
  it('should map values synchronously', function() {
    const input = [1, 2, 3];
    const mapper = x => x * 2;
    
    return bluebird.map(input, mapper)
      .then(results => {
        assert.deepStrictEqual(results, [2, 4, 6]);
      });
  });

  it('should map promises to values', function() {
    const input = [Promise.resolve(1), Promise.resolve(2), Promise.resolve(3)];
    const mapper = x => x * 2;
    
    return bluebird.map(input, mapper)
      .then(results => {
        assert.deepStrictEqual(results, [2, 4, 6]);
      });
  });

  it('should handle async mapper functions', function() {
    const input = [1, 2, 3];
    const mapper = x => Promise.resolve(x * 2);
    
    return bluebird.map(input, mapper)
      .then(results => {
        assert.deepStrictEqual(results, [2, 4, 6]);
      });
  });

  it('should respect concurrency limit', function() {
    const input = [1, 2, 3, 4];
    let active = 0;
    const maxActive = [];
    const mapper = async x => {
      active++;
      maxActive.push(active);
      await bluebird.delay(10);
      active--;
      return x * 2;
    };
    
    return bluebird.map(input, mapper, { concurrency: 2 })
      .then(results => {
        assert.deepStrictEqual(results, [2, 4, 6, 8]);
        assert.strictEqual(Math.max(...maxActive), 2);
      });
  });

  it('should propagate errors from mapper', function() {
    const input = [1, 2, 3];
    const error = new Error('test error');
    const mapper = x => {
      if (x === 2) throw error;
      return x;
    };
    
    return bluebird.map(input, mapper)
      .then(() => assert.fail('should have rejected'))
      .catch(err => assert.strictEqual(err, error));
  });

  it('should propagate async errors from mapper', function() {
    const input = [1, 2, 3];
    const error = new Error('test error');
    const mapper = async x => {
      if (x === 2) throw error;
      return x;
    };
    
    return bluebird.map(input, mapper)
      .then(() => assert.fail('should have rejected'))
      .catch(err => assert.strictEqual(err, error));
  });

  it('should reject with TypeError for non-iterable input', function() {
    return bluebird.map(null, x => x)
      .then(() => assert.fail('should have rejected'))
      .catch(err => assert(err instanceof TypeError));
  });

  it('should resolve with empty array for empty input', function() {
    return bluebird.map([], x => x)
      .then(results => assert.deepStrictEqual(results, []));
  });
});
