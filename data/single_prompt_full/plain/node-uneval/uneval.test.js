const assert = require('assert');
const uneval = require('uneval');
const util = require('util');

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
  });

  it('should handle -Infinity', function() {
    assert.strictEqual(uneval(-Infinity), '-Infinity');
  });

  it('should handle numbers', function() {
    assert.strictEqual(uneval(42), '42');
    assert.strictEqual(uneval(3.14), '3.14');
    assert.strictEqual(uneval(-10), '-10');
  });

  it('should handle strings', function() {
    assert.strictEqual(uneval('hello'), "'hello'");
    assert.strictEqual(uneval("world"), "'world'");
    assert.strictEqual(uneval("it's"), "'it\\'s'");
  });

  it('should handle booleans', function() {
    assert.strictEqual(uneval(true), 'true');
    assert.strictEqual(uneval(false), 'false');
  });

  it('should handle functions', function() {
    function testFn() {}
    const fnStr = uneval(testFn);
    assert.strictEqual(fnStr, `(${testFn.toString()})`);
  });

  it('should handle arrays', function() {
    assert.strictEqual(uneval([1, 2, 3]), '[1,2,3]');
    assert.strictEqual(uneval(['a', 'b', 'c']), "['a','b','c']");
  });

  it('should handle nested arrays', function() {
    assert.strictEqual(uneval([1, [2, 3], 4]), '[1,[2,3],4]');
  });

  it('should handle objects', function() {
    const obj = { a: 1, b: 'test' };
    const expected = "({a:1,b:'test'})";
    assert.strictEqual(uneval(obj), expected);
  });

  it('should handle nested objects', function() {
    const obj = { a: 1, b: { c: 2 } };
    const expected = "({a:1,b:{c:2}})";
    assert.strictEqual(uneval(obj), expected);
  });

  it('should handle dates', function() {
    const date = new Date('2023-01-01T00:00:00Z');
    const expected = `(new Date('${date.toString()}'))`;
    assert.strictEqual(uneval(date), expected);
  });

  it('should throw on circular references', function() {
    const obj = {};
    obj.self = obj;
    assert.throws(() => uneval(obj), /Circular references detected/);

    const arr = [];
    arr.push(arr);
    assert.throws(() => uneval(arr), /Circular references detected/);

    const obj1 = {};
    const obj2 = { ref: obj1 };
    obj1.ref = obj2;
    assert.throws(() => uneval(obj1), /Circular references detected/);
  });

  it('should not wrap non-root values in parentheses', function() {
    const obj = { a: 1 };
    const arr = [1, 2];
    assert.strictEqual(uneval(obj), '({a:1})'); // root gets wrapped
    assert.strictEqual(uneval(arr), '[1,2]');   // array root doesn't get wrapped
    assert.strictEqual(uneval(arr, []), '[1,2]'); // explicit known array
  });

  it('should handle complex nested structures', function() {
    const complexObj = {
      num: 42,
      str: 'hello',
      arr: [1, { a: 2 }, 3],
      date: new Date('2023-01-01'),
      bool: true,
      nullVal: null
    };
    
    const expected = `({num:42,str:'hello',arr:[1,{a:2},3],date:(new Date('${complexObj.date.toString()}')),bool:true,nullVal:null})`;
    assert.strictEqual(uneval(complexObj), expected);
  });
});
