const assert = require('assert');
const pull = require('pull-stream').pull;

describe('pull-stream pull function', function() {
  describe('basic stream composition', function() {
    it('should compose source->sink', function() {
      const source = () => {};
      const sink = (read) => read;
      const result = pull(source, sink);
      assert.strictEqual(typeof result, 'function');
    });

    it('should compose source->through->sink', function() {
      const source = () => {};
      const through = (read) => read;
      const sink = (read) => read;
      const result = pull(source, through, sink);
      assert.strictEqual(typeof result, 'function');
    });

    it('should handle object streams', function() {
      const source = () => {};
      const throughObj = {
        sink: (read) => {},
        source: (read) => read
      };
      const sink = (read) => read;
      const result = pull(source, throughObj, sink);
      assert.strictEqual(typeof result, 'function');
    });
  });

  describe('partial application', function() {
    it('should return a partial sink when given one function', function() {
      const partial = pull(function() {});
      assert.strictEqual(typeof partial, 'function');
      assert.strictEqual(partial.length, 1);
    });

    it('should throw when partial sink is called twice', function() {
      const partial = pull(function() {});
      partial(() => {}); // First call is fine
      assert.throws(() => {
        partial(() => {});
      }, TypeError);
    });

    it('should work with different argument counts', function() {
      const testWithCount = (count) => {
        const funcs = Array(count).fill().map(() => (read) => read);
        const partial = pull(funcs[0]);
        for (let i = 1; i < count; i++) {
          partial = partial(funcs[i]);
        }
        const result = partial(() => {});
        assert.strictEqual(typeof result, 'function');
      };

      testWithCount(1); // 1 arg
      testWithCount(2); // 2 args
      testWithCount(3); // 3 args
      testWithCount(4); // 4 args
      testWithCount(5); // 5+ args
    });
  });

  describe('error cases', function() {
    it('should throw with invalid arguments', function() {
      assert.throws(() => pull(null), TypeError);
      assert.throws(() => pull(undefined), TypeError);
      assert.throws(() => pull(123), TypeError);
    });

    it('should throw with invalid through object', function() {
      assert.throws(() => pull(() => {}, { invalid: 'object' }), TypeError);
    });
  });

  describe('edge cases', function() {
    it('should handle empty calls', function() {
      assert.throws(() => pull(), TypeError);
    });

    it('should handle source property on read function', function() {
      const source = () => {};
      source.source = () => {};
      const sink = (read) => read;
      const result = pull(source, sink);
      assert.strictEqual(result, sink(source.source));
    });
  });
});
