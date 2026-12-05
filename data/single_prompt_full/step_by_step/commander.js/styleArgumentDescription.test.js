const assert = require('node:assert');
const commander = require('commander');
const { describe, it, beforeEach, afterEach } = require('mocha');
const sinon = require('sinon');

describe('commander.Help.prototype.styleArgumentDescription', () => {
  let helpInstance;
  let styleDescriptionTextStub;

  beforeEach(() => {
    helpInstance = new commander.Help();
    styleDescriptionTextStub = sinon.stub(helpInstance, 'styleDescriptionText');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should call styleDescriptionText with the same string', () => {
    const testString = 'test description';
    helpInstance.styleArgumentDescription(testString);
    assert.ok(styleDescriptionTextStub.calledOnce);
    assert.strictEqual(styleDescriptionTextStub.firstCall.args[0], testString);
  });

  it('should return the result of styleDescriptionText', () => {
    const expected = 'styled text';
    styleDescriptionTextStub.returns(expected);
    const result = helpInstance.styleArgumentDescription('input');
    assert.strictEqual(result, expected);
  });

  it('should handle empty string', () => {
    styleDescriptionTextStub.callsFake(str => str);
    const result = helpInstance.styleArgumentDescription('');
    assert.strictEqual(result, '');
    assert.ok(styleDescriptionTextStub.calledWith(''));
  });

  it('should handle strings with special characters', () => {
    const testString = 'description with \n newline and \t tab';
    styleDescriptionTextStub.callsFake(str => str);
    const result = helpInstance.styleArgumentDescription(testString);
    assert.strictEqual(result, testString);
    assert.ok(styleDescriptionTextStub.calledWith(testString));
  });

  it('should convert non-string inputs to string', () => {
    const testCases = [
      [123, '123'],
      [true, 'true'],
      [null, 'null'],
      [undefined, 'undefined'],
      [{}, '[object Object]'],
      [[1, 2], '1,2']
    ];

    styleDescriptionTextStub.callsFake(str => String(str));

    testCases.forEach(([input, expected]) => {
      const result = helpInstance.styleArgumentDescription(input);
      assert.strictEqual(result, expected);
      assert.ok(styleDescriptionTextStub.calledWith(input));
    });
  });
});
