// File: /UT/dataset/pull-stream/throughs/async-map.test.js

const assert = require('assert');
const asyncMap = require('/UT/dataset/pull-stream/throughs/async-map');

function id(x) {
  return x;
}

function prop(fn) {
  return typeof fn === 'function' ? fn : id;
}

describe('asyncMap', function() {
  let read;

  beforeEach(() => {
    read = function (abort, cb) {
      if (abort) cb(abort);
      else cb(null, 'data');
    };
  });

  it('should return id function when map is falsy', () => {
    const result = asyncMap(null);
    assert.strictEqual(result, id);
  });

  it('should handle normal data flow without interruption', (done) => {
    const map = (data, cb) => cb(null, data.toUpperCase());
    const transformedRead = asyncMap(map)(read);

    transformedRead(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, 'DATA');
      done();
    });
  });

  it('should propagate abort signal immediately if not busy', (done) => {
    const map = (data, cb) => setTimeout(() => cb(null, data.toUpperCase()), 100);
    const transformedRead = asyncMap(map)(read);

    transformedRead(true, (end, data) => {
      assert.strictEqual(end, true);
      done();
    });
  });

  it('should wait for mapper to complete before propagating abort', (done) => {
    let mapComplete = false;
    const map = (data, cb) => setTimeout(() => {
      mapComplete = true;
      cb(null, data.toUpperCase());
    }, 100);
    
    const transformedRead = asyncMap(map)(read);

    transformedRead(null, (end, data) => {
      assert.strictEqual(mapComplete, true);
      assert.strictEqual(data, 'DATA');
      done();
    });

    transformedRead(true, (end) => {
      assert.strictEqual(end, true);
    });
  });

  it('should handle errors from map function', (done) => {
    const map = (data, cb) => cb(new Error('Map Error'));
    const transformedRead = asyncMap(map)(read);

    transformedRead(null, (end, data) => {
      assert(end instanceof Error);
      assert.strictEqual(end.message, 'Map Error');
      done();
    });
  });

  it('should handle errors from read function', (done) => {
    const map = (data, cb) => cb(null, data);
    const errorRead = function (abort, cb) {
      cb(new Error('Read Error'));
    };
    const transformedRead = asyncMap(map)(errorRead);

    transformedRead(null, (end, data) => {
      assert(end instanceof Error);
      assert.strictEqual(end.message, 'Read Error');
      done();
    });
  });

  it('should handle end signal from read function', (done) => {
    const map = (data, cb) => cb(null, data);
    const endRead = function (abort, cb) {
      cb(true);
    };
    const transformedRead = asyncMap(map)(endRead);

    transformedRead(null, (end, data) => {
      assert.strictEqual(end, true);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should handle null data from read function', (done) => {
    const map = (data, cb) => cb(null, data);
    const nullDataRead = function (abort, cb) {
      cb(null, null);
    };
    const transformedRead = asyncMap(map)(nullDataRead);

    transformedRead(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, null);
      done();
    });
  });

  it('should handle undefined data from read function', (done) => {
    const map = (data, cb) => cb(null, data);
    const undefinedDataRead = function (abort, cb) {
      cb(null, undefined);
    };
    const transformedRead = asyncMap(map)(undefinedDataRead);

    transformedRead(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should handle NaN data from read function', (done) => {
    const map = (data, cb) => cb(null, data);
    const nanDataRead = function (abort, cb) {
      cb(null, NaN);
    };
    const transformedRead = asyncMap(map)(nanDataRead);

    transformedRead(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.ok(isNaN(data));
      done();
    });
  });

  it('should handle empty string data from read function', (done) => {
    const map = (data, cb) => cb(null, data);
    const emptyStringRead = function (abort, cb) {
      cb(null, '');
    };
    const transformedRead = asyncMap(map)(emptyStringRead);

    transformedRead(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, '');
      done();
    });
  });

  it('should handle zero data from read function', (done) => {
    const map = (data, cb) => cb(null, data);
    const zeroDataRead = function (abort, cb) {
      cb(null, 0);
    };
    const transformedRead = asyncMap(map)(zeroDataRead);

    transformedRead(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, 0);
      done();
    });
  });

  it('should handle very large number data from read function', (done) => {
    const map = (data, cb) => cb(null, data);
    const largeNumberRead = function (abort, cb) {
      cb(null, Number.MAX_SAFE_INTEGER);
    };
    const transformedRead = asyncMap(map)(largeNumberRead);

    transformedRead(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, Number.MAX_SAFE_INTEGER);
      done();
    });
  });

  it('should handle very small number data from read function', (done) => {
    const map = (data, cb) => cb(null, data);
    const smallNumberRead = function (abort, cb) {
      cb(null, Number.MIN_VALUE);
    };
    const transformedRead = asyncMap(map)(smallNumberRead);

    transformedRead(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, Number.MIN_VALUE);
      done();
    });
  });

  it('should handle Infinity from read function', (done) => {
    const map = (data, cb) => cb(null, data);
    const infinityRead = function (abort, cb) {
      cb(null, Infinity);
    };
    const transformedRead = asyncMap(map)(infinityRead);

    transformedRead(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, Infinity);
      done();
    });
  });

  it('should handle -Infinity from read function', (done) => {
    const map = (data, cb) => cb(null, data);
    const negInfinityRead = function (abort, cb) {
      cb(null, -Infinity);
    };
    const transformedRead = asyncMap(map)(negInfinityRead);

    transformedRead(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, -Infinity);
      done();
    });
  });

  it('should handle incorrect data type from read function', (done) => {
    const map = (data, cb) => cb(null, data);
    const incorrectTypeRead = function (abort, cb) {
      cb(null, { some: 'object' });
    };
    const transformedRead = asyncMap(map)(incorrectTypeRead);

    transformedRead(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.deepStrictEqual(data, { some: 'object' });
      done();
    });
  });

  it('should handle path traversal-like input', (done) => {
    const map = (data, cb) => cb(null, data);
    const pathTraversalRead = function (abort, cb) {
      cb(null, '../../../etc/passwd');
    };
    const transformedRead = asyncMap(map)(pathTraversalRead);

    transformedRead(null, (end, data) => {
      assert.strictEqual(end, null);
      assert.strictEqual(data, '../../../etc/passwd');
      done();
    });
  });

});