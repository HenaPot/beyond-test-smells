const assert = require('assert');
const pull = require('pull-stream/pull');

describe('pull-stream/pull', function() {
  it('should compose simple function streams', function() {
    const add1 = x => x + 1;
    const double = x => x * 2;
    const stream = x => pull(x, add1, double);

    assert.equal(stream(5), 12); // (5 + 1) * 2
  });

  it('should handle object-style sinks', function() {
    const mockSink = {
      sink: function(read) {
        this.source = function() {
          return read() + 10;
        };
      }
    };
    const stream = x => pull(x, mockSink);

    assert.equal(stream(5), 15); // 5 + 10
  });

  it('should support partial application', function() {
    const add1 = x => x + 1;
    const double = x => x * 2;
    const partial = pull(add1, double);
    const stream = x => partial(x);

    assert.equal(stream(5), 12);
  });

  it('should throw when partial is called twice', function() {
    const partial = pull(x => x);
    partial(5); // First call should work

    assert.throws(() => {
      partial(5); // Second call should throw
    }, /partial sink should only be called once/);
  });

  it('should handle different argument lengths', function() {
    const id = x => x;
    const add = (x, y) => x + y;

    // Test various lengths
    assert.equal(pull(5, id), 5);
    assert.equal(pull(5, id, id), 5);
    assert.equal(pull(5, id, id, id), 5);
    assert.equal(pull(5, id, id, id, id), 5);
    assert.equal(pull(5, id, id, id, id, id), 5);
  });

  it('should handle source property in input streams', function() {
    const mockStream = {
      source: x => x * 2
    };
    const add1 = x => x + 1;
    const stream = x => pull(mockStream, add1);

    assert.equal(stream(5), 11); // (5 * 2) + 1
  });

  it('should handle no-op with single argument', function() {
    assert.equal(pull(42), 42);
  });

  it('should throw with invalid arguments', function() {
    assert.throws(() => pull(null), /TypeError/);
    assert.throws(() => pull(undefined), /TypeError/);
  });
});
