const assert = require('assert');
const { invokeAll } = require('/UT/dataset/mindjs/packages/common/src/utils/invoke.utils.js');
const sinon = require('sinon');

// Assuming `isArray`, `invokeFn`, and `flatten` are utilities or functions used within `invokeAll`
// We need to mock these for testing purposes
function isArray(arg) {
  return Array.isArray(arg);
}

async function invokeFn(arg) {
  // Assume an async operation
  return arg;
}

function flatten(arr) {
  return arr.flat(Infinity);
}

describe('invokeAll', function () {
  // Mock the dependencies
  beforeEach(function () {
    sinon.stub(global, 'isArray').callsFake(isArray);
    sinon.stub(global, 'invokeFn').callsFake(invokeFn);
    sinon.stub(global, 'flatten').callsFake(flatten);
  });

  afterEach(function () {
    sinon.restore();
  });

  it('should return an empty array when no arguments are passed', async function () {
    const result = await invokeAll();
    assert.deepStrictEqual(result, []);
  });

  it('should invoke a single non-array argument', async function () {
    const result = await invokeAll('test');
    assert.deepStrictEqual(result, ['test']);
    assert(global.invokeFn.calledOnceWith('test'));
  });

  it('should recursively process nested arrays', async function () {
    const result = await invokeAll(['a', 'b'], 'c', [['d', 'e'], 'f']);
    assert.deepStrictEqual(result, ['a', 'b', 'c', 'd', 'e', 'f']);
  });

  it('should handle mixed arrays and non-array arguments', async function () {
    const result = await invokeAll(['a', 'b', 'c'], 'd', 'e');
    assert.deepStrictEqual(result, ['a', 'b', 'c', 'd', 'e']);
  });

  it('should handle empty nested arrays gracefully', async function () {
    const result = await invokeAll([], [[]], 'x');
    assert.deepStrictEqual(result, ['x']);
  });

  it('should correctly flatten deeply nested arrays', async function () {
    const result = await invokeAll([[[['a']]], 'b']);
    assert.deepStrictEqual(result, ['a', 'b']);
  });

  it('should throw an error for invalid inputs and refrain from invoking functions', async function () {
    await assert.rejects(
      async () => {
        await invokeAll(null);
      },
      {
        name: 'TypeError',
        message: 'invokeFn is not a function',
      }
    );
  });

  it('should call flatten with the correct result array', async function () {
    const result = await invokeAll(['a', ['b', ['c']], 'd']);
    assert(flatten.calledOnce);
    assert.deepStrictEqual(flatten.firstCall.args[0], [['a', 'b', 'c'], ['d']]);
  });
});