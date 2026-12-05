const assert = require('assert');
const commander = require('commander');

describe('commander.Argument.prototype.argRequired', () => {
  it('should set required to true and return the instance', () => {
    const argument = new commander.Argument('[test]');
    const returnValue = argument.argRequired();

    assert.strictEqual(argument.required, true);
    assert.strictEqual(returnValue, argument);
  });

  it('should be chainable', () => {
    const argument = new commander.Argument('[test]');
    const returnValue = argument.argRequired().argRequired();

    assert.strictEqual(argument.required, true);
    assert.strictEqual(returnValue, argument);
  });

  it('should work when called multiple times', () => {
    const argument = new commander.Argument('[test]');
    argument.argRequired();
    argument.argRequired();

    assert.strictEqual(argument.required, true);
  });

  it('should work on a fresh instance', () => {
    const argument = new commander.Argument('[test]');
    assert.strictEqual(argument.required, undefined);
    
    argument.argRequired();
    assert.strictEqual(argument.required, true);
  });
});
