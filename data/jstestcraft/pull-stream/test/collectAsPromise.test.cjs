// test/collect-as-promise.test.js

const assert = require('assert');
const collectAsPromise = require('/UT/dataset/pull-stream/sinks/collect-as-promise.js');

// Mock collect function
function collect(callback) {
  return (source) => {
    try {
      const result = [];
      source.forEach(item => result.push(item));
      callback(null, result);
    } catch (err) {
      callback(err);
    }
  }
}

describe('collectAsPromise', () => {
  it('should resolve with collected array when no errors occur', async () => {
    const source = [1, 2, 3];
    const collectFunc = collectAsPromise();

    const result = await collectFunc((collect((err, ary) => {
      if (err) throw err;
      else return ary;
    }))(source));

    assert.deepStrictEqual(result, source);
  });

  it('should reject with an error when an error occurs', async () => {
    const error = new Error('Test Error');
    const collectFunc = collectAsPromise();

    const faultyCollect = (callback) => {
      return () => {
        callback(error);
      };
    };

    await assert.rejects(() => collectFunc(faultyCollect((err) => {
      if (err) throw err;
    })), {
      name: 'Error',
      message: 'Test Error'
    });
  });

  it('should handle empty source array and resolve with an empty array', async () => {
    const source = [];
    const collectFunc = collectAsPromise();

    const result = await collectFunc((collect((err, ary) => {
      if (err) throw err;
      else return ary;
    }))(source));

    assert.deepStrictEqual(result, []);
  });

  it('should handle null source array and throw an error', async () => {
    const source = null;
    const collectFunc = collectAsPromise();

    await assert.rejects(() => collectFunc((collect((err, ary) => {
      if (err) throw err;
      else return ary;
    }))(source)), {
      name: 'TypeError',
    });
  });

  it('should handle undefined source array and throw an error', async () => {
    const source = undefined;
    const collectFunc = collectAsPromise();

    await assert.rejects(() => collectFunc((collect((err, ary) => {
      if (err) throw err;
      else return ary;
    }))(source)), {
      name: 'TypeError',
    });
  });

  it('should handle non-iterable sources and throw an error', async () => {
    const source = 42; // Non-iterable source
    const collectFunc = collectAsPromise();

    await assert.rejects(() => collectFunc((collect((err, ary) => {
      if (err) throw err;
      else return ary;
    }))(source)), {
      name: 'TypeError',
    });
  });
});