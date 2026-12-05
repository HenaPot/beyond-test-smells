const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.prepareContext', function() {
  let Help;
  let helpInstance;

  beforeEach(function() {
    Help = commander.Help.prototype.constructor;
    helpInstance = new Help();
  });

  it('should preserve existing helpWidth if set', function() {
    helpInstance.helpWidth = 120;
    helpInstance.prepareContext({ helpWidth: 100 });
    assert.strictEqual(helpInstance.helpWidth, 120);
  });

  it('should use contextOptions.helpWidth when no existing helpWidth', function() {
    helpInstance.prepareContext({ helpWidth: 100 });
    assert.strictEqual(helpInstance.helpWidth, 100);
  });

  it('should use default 80 when no helpWidth provided', function() {
    helpInstance.prepareContext({});
    assert.strictEqual(helpInstance.helpWidth, 80);
  });

  it('should handle null contextOptions', function() {
    helpInstance.prepareContext(null);
    assert.strictEqual(helpInstance.helpWidth, 80);
  });

  it('should handle undefined contextOptions', function() {
    helpInstance.prepareContext(undefined);
    assert.strictEqual(helpInstance.helpWidth, 80);
  });

  it('should accept 0 as valid helpWidth', function() {
    helpInstance.prepareContext({ helpWidth: 0 });
    assert.strictEqual(helpInstance.helpWidth, 0);
  });

  it('should handle undefined helpWidth in contextOptions', function() {
    helpInstance.prepareContext({ helpWidth: undefined });
    assert.strictEqual(helpInstance.helpWidth, 80);
  });

  it('should handle null helpWidth in contextOptions', function() {
    helpInstance.prepareContext({ helpWidth: null });
    assert.strictEqual(helpInstance.helpWidth, 80);
  });
});
