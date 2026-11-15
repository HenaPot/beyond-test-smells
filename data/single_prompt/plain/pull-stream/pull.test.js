const assert = require('assert');
const pull = require('pull-stream').pull;

describe('pull-stream', function() {
  describe('pull()', function() {
    it('should handle simple single transform function', function() {
      const transform = (read) => {
        return function next(end, cb) {
          read(end, (end, data) => {
            if (end) return cb(end);
            cb(null, data + '!');
          });
        };
      };

      const source = (abort, cb) => {
        cb(null, 'hello');
      };

      const stream = pull(source, transform);
      stream(null, (end, data) => {
        assert.strictEqual(end, null);
        assert.strictEqual(data, 'hello!');
      });
    });

    it('should handle multiple transform functions', function() {
      const upper = (read) => {
        return function next(end, cb) {
          read(end, (end, data) => {
            if (end) return cb(end);
            cb(null, data.toUpperCase());
          });
        };
      };

      const exclaim = (read) => {
        return function next(end, cb) {
          read(end, (end, data) => {
            if (end) return cb(end);
            cb(null, data + '!');
          });
        };
      };

      const source = (abort, cb) => {
        cb(null, 'hello');
      };

      const stream = pull(source, upper, exclaim);
      stream(null, (end, data) => {
        assert.strictEqual(end, null);
        assert.strictEqual(data, 'HELLO!');
      });
    });

    it('should handle object-style duplex streams', function() {
      const duplex = {
        sink: function(read) {
          this.source = (abort, cb) => {
            read(abort, (end, data) => {
              if (end) return cb(end);
              cb(null, data + ' processed');
            });
          };
        }
      };

      const source = (abort, cb) => {
        cb(null, 'input');
      };

      const stream = pull(source, duplex);
      stream(null, (end, data) => {
        assert.strictEqual(end, null);
        assert.strictEqual(data, 'input processed');
      });
    });

    it('should handle partial sink application', function() {
      const transform = function(read) {
        return function next(end, cb) {
          read(end, (end, data) => {
            if (end) return cb(end);
            cb(null, data + ' transformed');
          });
        };
      };

      const partial = pull(transform);
      assert.strictEqual(typeof partial, 'function');

      const source = (abort, cb) => {
        cb(null, 'data');
      };

      const stream = partial(source);
      stream(null, (end, data) => {
        assert.strictEqual(end, null);
        assert.strictEqual(data, 'data transformed');
      });
    });

    it('should throw when calling partial sink multiple times', function() {
      const transform = function(read) {
        return function next(end, cb) {
          read(end, cb);
        };
      };

      const partial = pull(transform);
      const source = (abort, cb) => cb(null, 'data');

      // First call should work
      partial(source);

      // Second call should throw
      assert.throws(() => {
        partial(source);
      }, TypeError);
    });

    it('should handle source objects with .source property', function() {
      const sourceObj = {
        source: (abort, cb) => {
          cb(null, 'from object');
        }
      };

      const transform = (read) => {
        return function next(end, cb) {
          read(end, (end, data) => {
            if (end) return cb(end);
            cb(null, data + '!');
          });
        };
      };

      const stream = pull(sourceObj, transform);
      stream(null, (end, data) => {
        assert.strictEqual(end, null);
        assert.strictEqual(data, 'from object!');
      });
    });
  });
});
