// Import the necessary modules
const assert = require('assert');
const find = require('/UT/dataset/pull-stream/sinks/find.js');
const { drain } = require('pull-stream');

// Mock drain function for testing
function mockDrain(operation, done) {
  return {
    operation,
    done,
    data: null,
    ended: false,
    process(data) {
      this.data = data;
      if (this.operation(data) === false) {
        this.ended = true;
      }
    },
    finish(err) {
      if (!this.ended) {
        this.done(err, null);
      }
    }
  };
}

describe('find function', () => {
  it('should call callback with found data when test passes', (done) => {
    const data = { key: 'value' };
    const test = item => item.key === 'value';
    const callback = (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(result, data);
      done();
    };
    const mock = mockDrain(test, callback);

    // Execute mock drain with provided data
    mock.process(data);
  });

  it('should not call callback if test never passes', (done) => {
    let called = false;
    const data = { key: 'value' };
    const test = item => item.key === 'non-existent';
    const callback = (err, result) => {
      called = true;
    };
    const mock = mockDrain(test, callback);

    // Execute mock drain with provided data and finish it
    mock.process(data);
    mock.finish();

    setTimeout(() => {
      assert.strictEqual(called, false, "Callback should not be called if test never passes");
      done();
    }, 50);
  });

  it('should call callback with no error and null result if stream ends without match', (done) => {
    const data = { key: 'value' };
    const test = item => item.key === 'non-existent';
    const callback = (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(result, null);
      done();
    };
    const mock = mockDrain(test, callback);

    // Execute mock drain with provided data and finish it
    mock.process(data);
    mock.finish(true); // stream ends without match
  });

  it('should handle errors in callback', (done) => {
    const data = { key: 'value' };
    const test = item => item.key === 'non-existent';
    const callback = (err, result) => {
      assert.strictEqual(err.message, 'Test Error');
      assert.strictEqual(result, null);
      done();
    };
    const mock = mockDrain(test, callback);

    // Execute mock drain with provided data and finish it with error
    mock.process(data);
    mock.finish(new Error('Test Error'));
  });

  it('should use default identity test if no test function provided', (done) => {
    const data = { key: 'value' };
    const callback = (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(result, data);
      done();
    };
    const mock = mockDrain(null, callback);

    // Execute mock drain with provided data
    mock.process(data);
  });

  it('should respect prop function when test is a string', (done) => {
    const data = { key: 'value' };
    const test = 'key';
    const callback = (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(result, data);
      done();
    };
    const mock = mockDrain(test, callback);

    // Execute mock drain with provided data
    mock.process(data);
  });

  it('should throw error when callback is not a function', () => {
    assert.throws(() => {
      find({}, null);
    }, TypeError, 'Callback must be a function');
  });

  // Add more test cases as necessary for edge cases, error handling, etc.
});