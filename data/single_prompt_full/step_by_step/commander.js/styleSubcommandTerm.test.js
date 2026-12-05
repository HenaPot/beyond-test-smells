const assert = require('assert');
const commander = require('commander');
const { describe, it, beforeEach } = require('mocha');

describe('commander.Help.prototype.styleSubcommandTerm', () => {
  let helpInstance;
  let styleOptionTextCalls;
  let styleArgumentTextCalls;
  let styleSubcommandTextCalls;

  beforeEach(() => {
    // Create a fresh instance before each test
    helpInstance = new commander.Help();
    
    // Reset call counters and mocks
    styleOptionTextCalls = 0;
    styleArgumentTextCalls = 0;
    styleSubcommandTextCalls = 0;

    // Mock the styling functions
    helpInstance.styleOptionText = (word) => {
      styleOptionTextCalls++;
      return `OPTION:${word}`;
    };
    helpInstance.styleArgumentText = (word) => {
      styleArgumentTextCalls++;
      return `ARG:${word}`;
    };
    helpInstance.styleSubcommandText = (word) => {
      styleSubcommandTextCalls++;
      return `CMD:${word}`;
    };
  });

  it('should style a complete subcommand term with all parts', () => {
    const input = 'subcommand [options] <required> [optional]';
    const result = helpInstance.styleSubcommandTerm(input);
    
    assert.strictEqual(result, 'CMD:subcommand OPTION:[options] ARG:<required> ARG:[optional]');
    assert.strictEqual(styleOptionTextCalls, 1);
    assert.strictEqual(styleArgumentTextCalls, 2);
    assert.strictEqual(styleSubcommandTextCalls, 1);
  });

  it('should handle just a subcommand', () => {
    const input = 'subcommand';
    const result = helpInstance.styleSubcommandTerm(input);
    
    assert.strictEqual(result, 'CMD:subcommand');
    assert.strictEqual(styleOptionTextCalls, 0);
    assert.strictEqual(styleArgumentTextCalls, 0);
    assert.strictEqual(styleSubcommandTextCalls, 1);
  });

  it('should handle just options', () => {
    const input = '[options]';
    const result = helpInstance.styleSubcommandTerm(input);
    
    assert.strictEqual(result, 'OPTION:[options]');
    assert.strictEqual(styleOptionTextCalls, 1);
    assert.strictEqual(styleArgumentTextCalls, 0);
    assert.strictEqual(styleSubcommandTextCalls, 0);
  });

  it('should handle just arguments', () => {
    const input = '<required> [optional]';
    const result = helpInstance.styleSubcommandTerm(input);
    
    assert.strictEqual(result, 'ARG:<required> ARG:[optional]');
    assert.strictEqual(styleOptionTextCalls, 0);
    assert.strictEqual(styleArgumentTextCalls, 2);
    assert.strictEqual(styleSubcommandTextCalls, 0);
  });

  it('should handle empty string', () => {
    const input = '';
    const result = helpInstance.styleSubcommandTerm(input);
    
    assert.strictEqual(result, '');
    assert.strictEqual(styleOptionTextCalls, 0);
    assert.strictEqual(styleArgumentTextCalls, 0);
    assert.strictEqual(styleSubcommandTextCalls, 0);
  });

  it('should normalize multiple spaces between words', () => {
    const input = 'subcommand  [options]   <required>';
    const result = helpInstance.styleSubcommandTerm(input);
    
    assert.strictEqual(result, 'CMD:subcommand OPTION:[options] ARG:<required>');
    assert.strictEqual(styleOptionTextCalls, 1);
    assert.strictEqual(styleArgumentTextCalls, 1);
    assert.strictEqual(styleSubcommandTextCalls, 1);
  });

  it('should handle words that look like but aren\'t exactly patterns', () => {
    const input = 'subcommand [option <notarg [maybe]';
    const result = helpInstance.styleSubcommandTerm(input);
    
    assert.strictEqual(result, 'CMD:subcommand CMD:[option CMD:<notarg ARG:[maybe]');
    assert.strictEqual(styleOptionTextCalls, 0);
    assert.strictEqual(styleArgumentTextCalls, 1);
    assert.strictEqual(styleSubcommandTextCalls, 3);
  });

  it('should handle mixed bracket types', () => {
    const input = '<required> different [options] [optional]';
    const result = helpInstance.styleSubcommandTerm(input);
    
    assert.strictEqual(result, 'ARG:<required> CMD:different OPTION:[options] ARG:[optional]');
    assert.strictEqual(styleOptionTextCalls, 1);
    assert.strictEqual(styleArgumentTextCalls, 2);
    assert.strictEqual(styleSubcommandTextCalls, 1);
  });
});
