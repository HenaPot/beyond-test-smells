const assert = require('node:assert');
const commander = require('commander');
const { describe, it } = require('mocha');

describe('commander.Help.prototype.longestArgumentTermLength', function() {
  function createMockHelper(args, displayWidth = str => str.length) {
    return {
      visibleArguments: () => args,
      styleArgumentTerm: term => term, // no styling by default
      argumentTerm: arg => arg,
    };
  }

  it('should return 0 for command with no arguments', function() {
    const help = new commander.Help();
    const helper = createMockHelper([]);
    const result = help.longestArgumentTermLength({}, helper);
    assert.strictEqual(result, 0);
  });

  it('should return length of single argument', function() {
    const help = new commander.Help();
    const helper = createMockHelper(['<file>']);
    const result = help.longestArgumentTermLength({}, helper);
    assert.strictEqual(result, 6); // length of '<file>'
  });

  it('should return longest length among multiple arguments', function() {
    const help = new commander.Help();
    const helper = createMockHelper(['<input>', '<output-file>', '<x>']);
    const result = help.longestArgumentTermLength({}, helper);
    assert.strictEqual(result, 12); // length of '<output-file>'
  });

  it('should handle styled argument terms', function() {
    const help = new commander.Help();
    const helper = {
      visibleArguments: () => ['<file>', '<dir>'],
      styleArgumentTerm: term => `\x1B[32m${term}\x1B[0m`, // add color codes
      argumentTerm: arg => arg,
    };
    // displayWidth should strip ANSI codes before measuring
    const result = help.longestArgumentTermLength({}, helper);
    assert.strictEqual(result, 5); // length of '<dir>' (longer than '<file>')
  });

  it('should handle unicode characters correctly', function() {
    const help = new commander.Help();
    // 'áéíóú' is 5 chars but may have different display width
    const helper = createMockHelper(['<file>', '<áéíóú>'], str => {
      // Simple mock: count each accented char as 1 width
      return str.replace(/[^\x00-\x7F]/g, 'a').length;
    });
    const result = help.longestArgumentTermLength({}, helper);
    assert.strictEqual(result, 7); // length of '<áéíóú>'
  });

  it('should ignore hidden arguments', function() {
    const help = new commander.Help();
    const helper = {
      visibleArguments: () => ['<visible>'], // would include hidden args normally
      styleArgumentTerm: term => term,
      argumentTerm: arg => arg,
    };
    const result = help.longestArgumentTermLength({}, helper);
    assert.strictEqual(result, 8); // only visible arg is considered
  });
});
