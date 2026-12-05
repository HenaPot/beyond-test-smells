const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.map', function() {
  it('should map array values with the provided function', function(done) {
    const input = [1, 2, 3];
    const mapper = x => Promise.resolve(x * 2);

    bluebird.map(input, mapper)
      .then(results => {
        assert.deepStrictEqual(results, [2, 4, 6]);
        done();
      })
      .catch(done);
  });

  it('should handle empty arrays', function(done) {
    const input = [];
    const mapper = x => Promise.resolve(x);

    bluebird.map(input, mapper)
      .then(results => {
        assert.deepStrictEqual(results, []);
        done();
      })
      .catch(done);
  });

  it('should respect the concurrency option', function(done) {
    const input = [1, 2, 3, 4];
    let running = 0;
    const maxRunning = [];
    const mapper = x => {
      running++;
      maxRunning.push(running);
      return new Promise(resolve => {
        setTimeout(() => {
          running--;
          resolve(x);
        }, 10);
      });
    };

    bluebird.map(input, mapper, { concurrency: 2 })
      .then(() => {
        assert.strictEqual(Math.max(...maxRunning), 2);
        done();
      })
      .catch(done);
  });

  it('should reject if mapper function throws', function(done) {
    const input = [1, 2, 3];
    const error = new Error('Test error');
    const mapper = x => {
      if (x === 2) throw error;
      return Promise.resolve(x);
    };

    bluebird.map(input, mapper)
      .then(() => done(new Error('Should have rejected')))
      .catch(err => {
        assert.strictEqual(err, error);
        done();
      });
  });

  it('should work with non-promise values in input', function(done) {
    const input = [1, Promise.resolve(2), 3];
    const mapper = x => Promise.resolve(x * 2);

    bluebird.map(input, mapper)
      .then(results => {
        assert.deepStrictEqual(results, [2, 4, 6]);
        done();
      })
      .catch(done);
  });

  it('should work with the _filter option (filtering)', function() {
    const input = [1, 2, 3, 4];
    const mapper = x => Promise.resolve(x);
    const _filter = x => x % 2 === 0;

    return bluebird.map(input, mapper, { _filter })
      .then(results => {
        assert.deepStrictEqual(results, [2, 4]);
      });
  });
});
