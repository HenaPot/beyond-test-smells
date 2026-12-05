const assert = require('assert');
const pull = require('pull-stream').pull;

describe('pull-stream', function() {
  describe('pull()', function() {
    it('should return the same function when called with only a source', function() {
      const source = function() {};
      const result = pull(source);
      assert.strictEqual(result, source);
    });

    it('should compose simple function transforms', function() {
      const source = function() {};
      const transform1 = function(read) {
        return function() { return read() * 2; };
      };
      const transform2 = function(read) {
        return function() { return read() + 1; };
      };

      const result = pull(source, transform1, transform2);
      assert.notStrictEqual(result, source);
      assert.strictEqual(typeof result, 'function');
    });

    it('should handle duplex streams (object with sink/source)', function() {
      const source = function() { return 5; };
      const duplex = {
        sink: function(read) {
          return function() { return read() * 3; };
        },
        source: function(read) {
          return function() { return read() + 2; };
        }
      };

      const result = pull(source, duplex);
      assert.notStrictEqual(result, source);
      assert.strictEqual(typeof result, 'function');
      assert.strictEqual(result(), 17); // (5 * 3) + 2
    });

    it('should create partial sinks when given a function with arity 1', function() {
      const sink = function(read) {
        return function() { return read() * 2; };
      };

      const partial = pull(sink);
      assert.strictEqual(typeof partial, 'function');
      
      const source = function() { return 5; };
      const result = partial(source);
      assert.strictEqual(typeof result, 'function');
      assert.strictEqual(result(), 10);
    });

    it('should throw when partial sink is called more than once', function() {
      const sink = function(read) {
        return function() { return read() * 2; };
      };

      const partial = pull(sink);
      const source = function() { return 5; };
      partial(source); // First call is fine
      
      assert.throws(() => {
        partial(source);
      }, {
        name: 'TypeError',
        message: 'partial sink should only be called once!'
      });
    });

    it('should handle multiple arguments efficiently (switch cases)', function() {
      const source = function() { return 1; };
      const t1 = function(read) { return function() { return read() + 1; }; };
      const t2 = function(read) { return function() { return read() * 2; }; };
      const t3 = function(read) { return function() { return read() - 3; }; };
      const t4 = function(read) { return function() { return read() / 4; }; };

      // Test different numbers of arguments
      const r1 = pull(source, t1);
      assert.strictEqual(r1(), 2);

      const r2 = pull(source, t1, t2);
      assert.strictEqual(r2(), 4);

      const r3 = pull(source, t1, t2, t3);
      assert.strictEqual(r3(), 1);

      const r4 = pull(source, t1, t2, t3, t4);
      assert.strictEqual(r4(), 0.25);

      // Test more than 4 arguments
      const t5 = function(read) { return function() { return read() + 5; }; };
      const r5 = pull(source, t1, t2, t3, t4, t5);
      assert.strictEqual(r5(), 5.25);
    });
  });
});
