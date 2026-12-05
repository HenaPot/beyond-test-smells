const commander = require('commander');
const assert = require('assert');
const { describe, it } = require('mocha');

describe('Option.prototype.argParser', () => {
  it('should set the parseArg function and return the option instance', () => {
    const option = new commander.Option('-f, --file <file>');
    const parserFn = (val) => val.toUpperCase();
    
    const result = option.argParser(parserFn);
    
    assert.strictEqual(result, option, 'should return the option instance');
    assert.strictEqual(option.parseArg, parserFn, 'should set the parser function');
  });

  it('should allow chaining multiple argParser calls', () => {
    const option = new commander.Option('-c, --color <color>');
    const parser1 = (val) => val;
    const parser2 = (val) => val.toLowerCase();
    
    const result = option.argParser(parser1).argParser(parser2);
    
    assert.strictEqual(result, option);
    assert.strictEqual(option.parseArg, parser2);
  });

  it('should accept undefined as parser function', () => {
    const option = new commander.Option('-n, --number <num>');
    option.argParser(undefined);
    
    assert.strictEqual(option.parseArg, undefined);
  });

  it('should accept null as parser function', () => {
    const option = new commander.Option('-n, --number <num>');
    option.argParser(null);
    
    assert.strictEqual(option.parseArg, null);
  });

  it('should not validate the parser function type', () => {
    const option = new commander.Option('-s, --string <str>');
    const notAFunction = 'not a function';
    
    option.argParser(notAFunction);
    
    assert.strictEqual(option.parseArg, notAFunction);
  });

  it('should maintain this context when parseArg is called', () => {
    const option = new commander.Option('-t, --test <value>');
    let context;
    const parserFn = function(val) {
      context = this;
      return val;
    };
    
    option.argParser(parserFn);
    option.parseArg('test-value');
    
    assert.strictEqual(context, option);
  });
});
