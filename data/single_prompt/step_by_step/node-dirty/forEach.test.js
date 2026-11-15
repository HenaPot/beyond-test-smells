const assert = require('assert');
const dirty = require('dirty');
const Dirty = dirty.Dirty;

describe('Dirty.prototype.forEach', function() {
  let db;
  
  beforeEach(function() {
    db = new Dirty();
    // Manually populate internal _data Map since Dirty doesn't expose direct API
    db._data = new Map([
      ['key1', 'value1'],
      ['key2', 'value2'],
      ['key3', 'value3']
    ]);
  });

  it('should call callback for each key-value pair', function() {
    const calledWith = [];
    db.forEach((key, val) => {
      calledWith.push({ key, val });
    });
    
    assert.deepStrictEqual(calledWith, [
      { key: 'key1', val: 'value1' },
      { key: 'key2', val: 'value2' },
      { key: 'key3', val: 'value3' }
    ]);
  });

  it('should stop iteration when callback returns false', function() {
    const calledWith = [];
    db.forEach((key, val) => {
      calledWith.push({ key, val });
      if (key === 'key2') return false;
    });
    
    assert.deepStrictEqual(calledWith, [
      { key: 'key1', val: 'value1' },
      { key: 'key2', val: 'value2' }
    ]);
  });

  it('should not stop for other falsy return values', function() {
    const calledWith = [];
    db.forEach((key, val) => {
      calledWith.push({ key, val });
      if (key === 'key2') return 0; // falsy but not false
    });
    
    assert.strictEqual(calledWith.length, 3);
  });

  it('should handle empty database', function() {
    db._data = new Map();
    let called = false;
    db.forEach(() => called = true);
    assert.strictEqual(called, false);
  });

  it('should throw if callback is not a function', function() {
    assert.throws(() => db.forEach(), TypeError);
    assert.throws(() => db.forEach(null), TypeError);
    assert.throws(() => db.forEach('not a function'), TypeError);
  });

  it('should propagate errors thrown by callback', function() {
    const testError = new Error('Test error');
    assert.throws(() => {
      db.forEach(() => {
        throw testError;
      });
    }, testError);
  });
});
