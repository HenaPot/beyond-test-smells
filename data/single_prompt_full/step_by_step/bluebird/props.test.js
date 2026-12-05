const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.props', function() {
  it('should resolve with property values for mixed promise/non-promise object', async function() {
    const input = {
      a: bluebird.delay(10).then(() => 1),
      b: 2,
      c: Promise.resolve(3)
    };
    const result = await bluebird.props(input);
    assert.deepStrictEqual(result, { a: 1, b: 2, c: 3 });
  });

  it('should preserve key order', async function() {
    const input = {
      z: 1,
      a: 2,
      m: 3
    };
    const result = await bluebird.props(input);
    assert.deepStrictEqual(Object.keys(result), ['z', 'a', 'm']);
  });

  it('should handle empty objects', async function() {
    const result = await bluebird.props({});
    assert.deepStrictEqual(result, {});
  });

  it('should reject if any promise rejects', async function() {
    const input = {
      good: Promise.resolve(1),
      bad: Promise.reject(new Error('fail'))
    };
    await assert.rejects(() => bluebird.props(input), { message: 'fail' });
  });

  it('should throw for non-object input', function() {
    assert.throws(() => bluebird.props(null), TypeError);
    assert.throws(() => bluebird.props(123), TypeError);
    assert.throws(() => bluebird.props('string'), TypeError);
  });

  it('should handle inherited properties', async function() {
    const parent = { a: 1 };
    const child = Object.create(parent);
    child.b = 2;
    const result = await bluebird.props(child);
    assert.deepStrictEqual(result, { b: 2 }); // Only own properties
  });

  it('should handle thenable non-promise values', async function() {
    const input = {
      thenable: { then: (resolve) => resolve('value') }
    };
    const result = await bluebird.props(input);
    assert.deepStrictEqual(result, { thenable: 'value' });
  });

  it('should handle symbol properties', async function() {
    const sym = Symbol('test');
    const input = {
      [sym]: Promise.resolve('symbol value'),
      normal: 'value'
    };
    const result = await bluebird.props(input);
    assert.strictEqual(result[sym], 'symbol value');
    assert.strictEqual(result.normal, 'value');
  });
});
