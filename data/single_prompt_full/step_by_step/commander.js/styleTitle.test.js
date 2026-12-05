const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.styleTitle', function() {
  let help;

  beforeEach(function() {
    help = new Help();
  });

  it('should return regular strings unchanged', function() {
    assert.strictEqual(help.styleTitle('test'), 'test');
    assert.strictEqual(help.styleTitle('cli title'), 'cli title');
  });

  it('should return empty string unchanged', function() {
    assert.strictEqual(help.styleTitle(''), '');
  });

  it('should return strings with special characters unchanged', function() {
    assert.strictEqual(help.styleTitle('title-with-hyphen'), 'title-with-hyphen');
    assert.strictEqual(help.styleTitle('Title With Spaces'), 'Title With Spaces');
    assert.strictEqual(help.styleTitle('title_with_underscore'), 'title_with_underscore');
  });

  it('should return non-string primitives unchanged', function() {
    assert.strictEqual(help.styleTitle(123), 123);
    assert.strictEqual(help.styleTitle(true), true);
  });

  it('should return null and undefined unchanged', function() {
    assert.strictEqual(help.styleTitle(null), null);
    assert.strictEqual(help.styleTitle(undefined), undefined);
  });

  it('should return objects unchanged', function() {
    const obj = { toString: () => 'object string' };
    assert.strictEqual(help.styleTitle(obj), obj);
  });

  it('should return symbols unchanged', function() {
    const sym = Symbol('test');
    assert.strictEqual(help.styleTitle(sym), sym);
  });
});
