const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.visibleGlobalOptions', function() {
  let Help;
  let cmd;

  beforeEach(function() {
    Help = commander.Help.prototype;
    cmd = new commander.Command('test');
  });

  it('should return empty array when showGlobalOptions is false', function() {
    const help = new commander.Help();
    help.showGlobalOptions = false;
    assert.deepStrictEqual(help.visibleGlobalOptions(cmd), []);
  });

  it('should return empty array when no parent commands', function() {
    const help = new commander.Help();
    help.showGlobalOptions = true;
    assert.deepStrictEqual(help.visibleGlobalOptions(cmd), []);
  });

  it('should return visible options from parent commands', function() {
    const help = new commander.Help();
    help.showGlobalOptions = true;

    const parent = new commander.Command('parent');
    parent.option('--visible1');
    parent.option('--hidden1').hideHelp();
    const grandparent = new commander.Command('grandparent');
    grandparent.option('--visible2');
    grandparent.option('--hidden2').hideHelp();

    cmd.parent = parent;
    parent.parent = grandparent;

    const result = help.visibleGlobalOptions(cmd);
    assert.strictEqual(result.length, 2);
    assert(result.some(opt => opt.long === '--visible1'));
    assert(result.some(opt => opt.long === '--visible2'));
    assert(!result.some(opt => opt.long === '--hidden1'));
    assert(!result.some(opt => opt.long === '--hidden2'));
  });

  it('should sort options when sortOptions is true', function() {
    const help = new commander.Help();
    help.showGlobalOptions = true;
    help.sortOptions = true;

    // Mock compareOptions for predictable sorting
    help.compareOptions = (a, b) => a.long.localeCompare(b.long);

    const parent = new commander.Command('parent');
    parent.option('--beta');
    parent.option('--alpha');
    cmd.parent = parent;

    const result = help.visibleGlobalOptions(cmd);
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].long, '--alpha');
    assert.strictEqual(result[1].long, '--beta');
  });

  it('should maintain option order when sortOptions is false', function() {
    const help = new commander.Help();
    help.showGlobalOptions = true;
    help.sortOptions = false;

    const parent = new commander.Command('parent');
    parent.option('--second');
    parent.option('--first');
    cmd.parent = parent;

    const result = help.visibleGlobalOptions(cmd);
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].long, '--second');
    assert.strictEqual(result[1].long, '--first');
  });
});
