const assert = require('assert');
const fs_extra = require('fs-extra');
const sinon = require('sinon');

describe('outputJsonSync', () => {
  let outputFileSyncStub;

  beforeEach(() => {
    // Stub the underlying file operation
    outputFileSyncStub = sinon.stub(fs_extra, 'outputFileSync');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should write valid JSON data to file', () => {
    const testData = { name: 'test', value: 42 };
    const testFile = 'test.json';
    
    fs_extra.outputJsonSync(testFile, testData);
    
    assert.strictEqual(outputFileSyncStub.calledOnce, true);
    assert.strictEqual(outputFileSyncStub.firstCall.args[0], testFile);
    assert.strictEqual(outputFileSyncStub.firstCall.args[1], JSON.stringify(testData));
  });

  it('should handle empty objects', () => {
    fs_extra.outputJsonSync('empty.json', {});
    
    assert.strictEqual(outputFileSyncStub.firstCall.args[1], '{}');
  });

  it('should handle primitive values', () => {
    fs_extra.outputJsonSync('primitive.json', 42);
    assert.strictEqual(outputFileSyncStub.firstCall.args[1], '42');
  });

  it('should pass options to stringify and outputFileSync', () => {
    const options = { spaces: 2, flag: 'wx' };
    const testData = { a: 1 };
    
    fs_extra.outputJsonSync('with-options.json', testData, options);
    
    // Verify stringify got spaces option
    const writtenJson = outputFileSyncStub.firstCall.args[1];
    assert.strictEqual(writtenJson.includes('\n'), true);
    
    // Verify outputFileSync got the options
    assert.deepStrictEqual(outputFileSyncStub.firstCall.args[2], options);
  });

  it('should throw on circular references', () => {
    const circularObj = { a: 1 };
    circularObj.self = circularObj;
    
    assert.throws(
      () => fs_extra.outputJsonSync('circular.json', circularObj),
      TypeError
    );
  });

  it('should propagate filesystem errors', () => {
    const testError = new Error('Permission denied');
    outputFileSyncStub.throws(testError);
    
    assert.throws(
      () => fs_extra.outputJsonSync('/root/protected.json', {}),
      testError
    );
  });

  it('should handle null and undefined values', () => {
    fs_extra.outputJsonSync('null.json', null);
    assert.strictEqual(outputFileSyncStub.firstCall.args[1], 'null');
    
    fs_extra.outputJsonSync('undefined.json', undefined);
    assert.strictEqual(outputFileSyncStub.firstCall.args[1], undefined);
  });
});
