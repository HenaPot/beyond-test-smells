const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.each', function() {
  it('should process an empty array immediately', function(done) {
    let count = 0;
    bluebird.each([], () => {
      count++;
    }).then((result) => {
      assert.strictEqual(count, 0);
      assert.deepStrictEqual(result, []);
      done();
    }).catch(done);
  });

  it('should process values sequentially', function(done) {
    const input = [1, 2, 3];
    const processed = [];
    bluebird.each(input, (num) => {
      processed.push(num);
      return bluebird.delay(10).then(() => {
        // Verify processing is sequential by checking the array
        assert.deepStrictEqual(processed, input.slice(0, num));
      });
    }).then((result) => {
      assert.deepStrictEqual(processed, input);
      assert.deepStrictEqual(result, input);
      done();
    }).catch(done);
  });

  it('should handle promise values', function(done) {
    const promises = [
      bluebird.delay(30).then(() => 1),
      bluebird.delay(20).then(() => 2),
      bluebird.delay(10).then(() => 3)
    ];
    const processed = [];
    bluebird.each(promises, (num) => {
      processed.push(num);
      return bluebird.delay(5);
    }).then((result) => {
      assert.deepStrictEqual(processed, [1, 2, 3]);
      assert.deepStrictEqual(result, [1, 2, 3]);
      done();
    }).catch(done);
  });

  it('should reject if iterator throws', function(done) {
    const error = new Error('Test error');
    bluebird.each([1, 2, 3], (num) => {
      if (num === 2) throw error;
    }).then(() => {
      done(new Error('Should have rejected'));
    }).catch((err) => {
      assert.strictEqual(err, error);
      done();
    });
  });

  it('should reject if iterator returns rejected promise', function(done) {
    const error = new Error('Test error');
    bluebird.each([1, 2, 3], (num) => {
      if (num === 3) return bluebird.reject(error);
      return bluebird.resolve();
    }).then(() => {
      done(new Error('Should have rejected'));
    }).catch((err) => {
      assert.strictEqual(err, error);
      done();
    });
  });

  it('should throw for non-array input', function() {
    assert.throws(() => {
      bluebird.each({}, () => {});
    }, /expects an array/);
  });

  it('should preserve original array when iterator returns values', function(done) {
    const input = [1, 2, 3];
    bluebird.each(input, (num) => {
      return num * 2; // return value should be ignored
    }).then((result) => {
      assert.deepStrictEqual(result, input);
      done();
    }).catch(done);
  });
});
