const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('Linter.prototype.getSuppressedMessages', () => {
  let linter;

  beforeEach(() => {
    linter = new Linter();
  });

  it('should return undefined when no messages have been suppressed', () => {
    const messages = linter.getSuppressedMessages();
    assert.strictEqual(messages, undefined);
  });

  it('should return suppressed messages after verification with suppression', () => {
    // Create a file with a suppressed error
    const code = '/* eslint-disable no-undef */\nconst x = someUndefinedVar;';
    const config = { rules: { 'no-undef': 'error' } };

    // Verify will trigger the suppression
    linter.verify(code, config, { filename: 'test.js' });
    
    const messages = linter.getSuppressedMessages();
    assert(Array.isArray(messages), 'should return an array');
    assert(messages.length > 0, 'should contain suppressed messages');
    assert.strictEqual(messages[0].ruleId, 'no-undef');
  });

  it('should maintain separate state for different linter instances', () => {
    const linter2 = new Linter();
    const code = '/* eslint-disable no-undef */\nconst x = someUndefinedVar;';
    const config = { rules: { 'no-undef': 'error' } };

    linter.verify(code, config, { filename: 'test.js' });
    
    assert(linter.getSuppressedMessages().length > 0, 
      'first linter should have suppressed messages');
    assert.strictEqual(linter2.getSuppressedMessages(), undefined,
      'second linter should have no suppressed messages');
  });

  it('should return a new array on each call', () => {
    const code = '/* eslint-disable no-undef */\nconst x = someUndefinedVar;';
    const config = { rules: { 'no-undef': 'error' } };
    
    linter.verify(code, config, { filename: 'test.js' });
    
    const firstCall = linter.getSuppressedMessages();
    const secondCall = linter.getSuppressedMessages();
    
    assert.notStrictEqual(firstCall, secondCall,
      'should return new array instances');
    assert.deepStrictEqual(firstCall, secondCall,
      'arrays should have same content');
  });
});
