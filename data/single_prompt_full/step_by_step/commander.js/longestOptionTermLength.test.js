const assert = require('assert');
const commander = require('commander');
const { describe, it } = require('mocha');

describe('Help.prototype.longestOptionTermLength', function() {
  function createMockHelper(options) {
    return {
      visibleOptions: () => options || [],
      optionTerm: (option) => option.flags || '',
      styleOptionTerm: (term) => term, // no styling in tests
      ...commander.Help.prototype // fall back to real methods
    };
  }

  const help = new commander.Help();

  it('should return 0 for command with no options', function() {
    const cmd = new commander.Command('test');
    const helper = createMockHelper();
    assert.strictEqual(help.longestOptionTermLength(cmd, helper), 0);
  });

  it('should handle short flag options', function() {
    const cmd = new commander.Command('test');
    const helper = createMockHelper([
      { flags: '-a' },
      { flags: '-b' },
      { flags: '-c' }
    ]);
    assert.strictEqual(help.longestOptionTermLength(cmd, helper), 2); // '-a'
  });

  it('should handle long flag options', function() {
    const cmd = new commander.Command('test');
    const helper = createMockHelper([
      { flags: '--alpha' },
      { flags: '--beta' },
      { flags: '--gamma' }
    ]);
    assert.strictEqual(help.longestOptionTermLength(cmd, helper), 7); // '--gamma'
  });

  it('should handle mixed short and long options', function() {
    const cmd = new commander.Command('test');
    const helper = createMockHelper([
      { flags: '-a, --alpha' },
      { flags: '-b, --beta' },
      { flags: '--gamma' }
    ]);
    assert.strictEqual(help.longestOptionTermLength(cmd, helper), 12); // '-a, --alpha'
  });

  it('should handle options with parameters', function() {
    const cmd = new commander.Command('test');
    const helper = createMockHelper([
      { flags: '-p, --port <number>' },
      { flags: '--host <name>' },
      { flags: '-v' }
    ]);
    assert.strictEqual(help.longestOptionTermLength(cmd, helper), 18); // '-p, --port <number>'
  });

  it('should handle Unicode characters in options', function() {
    const cmd = new commander.Command('test');
    const helper = createMockHelper([
      { flags: '--café' }, // é is single width
      { flags: '--日本' }  // Each CJK char is double width
    ]);
    // '--日本' is 6 display width (2 chars * 2 + 2 dashes)
    assert.strictEqual(help.longestOptionTermLength(cmd, helper), 6);
  });

  it('should return 0 when helper.visibleOptions returns empty array', function() {
    const cmd = new commander.Command('test');
    const helper = createMockHelper([]);
    assert.strictEqual(help.longestOptionTermLength(cmd, helper), 0);
  });
});
