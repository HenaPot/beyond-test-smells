const assert = require('assert');
const uneval = require('uneval');

describe('uneval', function() {
  it('should handle null', function() {
    assert.strictEqual(uneval(null), 'null');
  });

  it('should handle undefined', function() {
    assert.strictEqual(uneval(undefined), 'undefined');
  });

  it('should handle NaN', function() {
    assert.strictEqual(uneval(NaN), 'NaN');
  });

  it('should handle Infinity', function() {
    assert.strictEqual(uneval(Infinity), 'Infinity');
    assert.strictEqual(uneval(-Infinity), '-Infinity');
  });

  it('should handle numbers', function() {
    assert.strictEqual(uneval(42), '42');
    assert.strictEqual(uneval(3.14), '3.14');
    assert.strictEqual(uneval(-1), '-1');
  });

  it('should handle strings', function() {
    assert.strictEqual(uneval('hello'), "'hello'");
    assert.strictEqual(uneval(''), "''");
    assert.strictEqual(uneval('with "quotes"'), '\'with "quotes"\'');
  });

  it('should handle booleans', function() {
    assert.strictEqual(uneval(true), 'true');
    assert.strictEqual(uneval(false), 'false');
  });

  it('should handle arrays', function() {
    assert.strictEqual(uneval([]), '[]');
    assert.strictEqual(uneval([1, 'a', true]), '[1,\'a\',true]');
    assert.strictEqual(uneval([[1], [2]]), '[[1],[2]]');
  });

  it('should handle objects', function() {
    assert.strictEqual(uneval({}), '{}');
    assert.strictEqual(uneval({a: 1}), '{a:1}');
    assert.strictEqual(uneval({a: 1, b: 'x'}), '{a:1,b:\'x\'}');
    assert.strictEqual(uneval({nested: {x: 1}}), '{nested:{x:1}}');
  });

  it('should handle dates', function() {
    const date = new Date('2023-01-01T00:00:00Z');
    assert.strictEqual(uneval(date), "(new Date('" + date.toString() + "'))");
  });

  it('should handle functions', function() {
    function testFn() { return 42; }
    assert.strictEqual(uneval(testFn), '(function testFn() { return 42; })');
    assert.strictEqual(uneval(() => 42), '(() => 42)');
  });

  it('should detect circular references', function() {
    const obj = {};
    obj.self = obj;
    assert.throws(() => uneval(obj), /Circular references detected/);

    const arr = [];
    arr.push(arr);
    assert.throws(() => uneval(arr), /Circular references detected/);

    const objA = {b: null};
    const objB = {a: objA};
    objA.b = objB;
    assert.throws(() => uneval(objA), /Circular references detected/);
  });

  it('should handle objects with inherited properties', function() {
    class Parent {
      constructor() {
        this.parentProp = 1;
      }
    }
    class Child extends Parent {
      constructor() {
        super();
        this.childProp = 2;
      }
    }
    const obj = new Child();
    assert.strictEqual(uneval(obj), '{parentProp:1,childProp:2}');
  });

  it('should evaluate back to original value', function() {
    const testCases = [
      42,
      'hello',
      true,
      null,
      undefined,
      [1, 2, 3],
      {a: 1, b: 'x'},
      new Date(),
      function() { return 42; },
      NaN,
      Infinity
    ];

    testCases.forEach(testCase => {
      if (Number.isNaN(testCase)) {
        assert(isNaN(eval(uneval(testCase))));
      } else {
        assert.deepStrictEqual(eval(uneval(testCase)), testCase);
      }
    });
  });
});
