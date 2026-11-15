const assert = require('assert');
const path = require('path');

// Import the function from the provided path
const { abortCb } = require('/UT/dataset/pull-stream/util/abort-cb.js');

describe('abortCb Function', () => {

  it('should call cb with the abort argument', () => {
    let calledWith;
    const mockCb = (abort) => { calledWith = abort; };
    abortCb(mockCb, 'testAbort', () => {});
    assert.strictEqual(calledWith, 'testAbort');
  });

  it('should call onAbort with null if abort is true', () => {
    let calledWith;
    const mockOnAbort = (value) => { calledWith = value; };
    abortCb(() => {}, true, mockOnAbort);
    assert.strictEqual(calledWith, null);
  });

  it('should call onAbort with abort if abort is not true', () => {
    const abortValue = 'someValue';
    let calledWith;
    const mockOnAbort = (value) => { calledWith = value; };
    abortCb(() => {}, abortValue, mockOnAbort);
    assert.strictEqual(calledWith, abortValue);
  });

  it('should not throw if onAbort is not provided', () => {
    const mockCb = () => {};
    assert.doesNotThrow(() => abortCb(mockCb, 'value'));
  });

  it('should handle abort as null without errors', () => {
    let cbCalledWith, onAbortCalledWith;
    const mockCb = (abort) => { cbCalledWith = abort; };
    const mockOnAbort = (abort) => { onAbortCalledWith = abort; };
    
    abortCb(mockCb, null, mockOnAbort);
    assert.strictEqual(cbCalledWith, null);
    assert.strictEqual(onAbortCalledWith, null);
  });

  it('should handle undefined onAbort without any errors', () => {
    const mockCb = () => {};
    assert.doesNotThrow(() => abortCb(mockCb, 'testAbort', undefined));
  });

  it('should handle various data types for abort argument', () => {
    const typesToTest = [undefined, null, NaN, '', 0, Infinity, -Infinity, {}, [], true, false];
    typesToTest.forEach(type => {
      let calledWith;
      const mockCb = (abort) => { calledWith = abort; };
      const mockOnAbort = (abort) => {};
      abortCb(mockCb, type, mockOnAbort);
      assert.strictEqual(calledWith, type);
    });
  });

  it('should handle NaN as the abort value', () => {
    let cbCalledWith, onAbortCalledWith;
    const mockCb = (abort) => { cbCalledWith = abort; };
    const mockOnAbort = (abort) => { onAbortCalledWith = abort; };

    abortCb(mockCb, NaN, mockOnAbort);
    assert.ok(Number.isNaN(cbCalledWith), 'cbCalledWith should be NaN');
    assert.ok(Number.isNaN(onAbortCalledWith), 'onAbortCalledWith should be NaN');
  });

});