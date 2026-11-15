const assert = require('assert');
const map = require('/UT/dataset/pull-stream/throughs/map.js');

describe('map function', function() {
  function id(data) { return data; }
  function prop(key) {
    return function(obj) {
      return obj[key];
    };
  }

  it('should return identity function if no mapper is provided', function() {
    const identity = map();
    assert.strictEqual(identity, id);
  });

  it('should return a function when a mapper is provided', function() {
    const mapper = prop('value');
    const mappedFunction = map(mapper);
    assert.strictEqual(typeof mappedFunction, 'function');
  });

  describe('mappedFunction', function() {
    it('should call the mapper on data', function(done) {
      const mapper = prop('value');
      const read = (abort, cb) => cb(null, { value: 42 });
      const mappedFunction = map(mapper)(read);

      mappedFunction(null, (end, data) => {
        assert.strictEqual(data, 42);
        done();
      });
    });

    it('should return null if read ends', function(done) {
      const mapper = prop('value');
      const read = (abort, cb) => cb(true, null);
      const mappedFunction = map(mapper)(read);

      mappedFunction(null, (end, data) => {
        assert.strictEqual(data, null);
        done();
      });
    });

    it('should propagate errors thrown by the mapper', function(done) {
      const mapper = () => { throw new Error('Mapper Error'); };
      const read = (abort, cb) => cb(null, { value: 42 });
      const mappedFunction = map(mapper)(read);

      mappedFunction(null, (end, data) => {
        assert.strictEqual(end.message, 'Mapper Error');
        done();
      });
    });

    it('should handle abort correctly', function(done) {
      const mapper = prop('value');
      const read = (abort, cb) => {
        if (abort) cb(abort);
      };
      const mappedFunction = map(mapper)(read);

      mappedFunction(true, (end, data) => {
        assert.strictEqual(end, true);
        done();
      });
    });

    it('should handle undefined mapper result', function(done) {
      const mapper = () => undefined;
      const read = (abort, cb) => cb(null, { value: 42 });
      const mappedFunction = map(mapper)(read);

      mappedFunction(null, (end, data) => {
        assert.strictEqual(data, undefined);
        done();
      });
    });
    
    it('should handle non-object mapper results gracefully', function(done) {
      const mapper = () => 100;
      const read = (abort, cb) => cb(null, { value: 42 });
      const mappedFunction = map(mapper)(read);

      mappedFunction(null, (end, data) => {
        assert.strictEqual(data, 100);
        done();
      });
    });

    it('should handle null and empty object mapper results', function(done) {
      const mapper = () => null;
      const read = (abort, cb) => cb(null, { value: 42 });
      const mappedFunction = map(mapper)(read);

      mappedFunction(null, (end, data) => {
        assert.strictEqual(data, null);
        done();
      });
    });
  });
});