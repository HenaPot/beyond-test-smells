const assert = require('assert');
const commander = require('commander');

describe('commander.Option.prototype.is', function() {
  let option;

  beforeEach(function() {
    // Create a fresh option with both short and long forms for each test
    option = new commander.Option('-s, --long');
  });

  it('should return true for matching short form', function() {
    assert.strictEqual(option.is('-s'), true);
  });

  it('should return true for matching long form', function() {
    assert.strictEqual(option.is('--long'), true);
  });

  it('should return false for non-matching string', function() {
    assert.strictEqual(option.is('-x'), false);
    assert.strictEqual(option.is('--other'), false);
  });

  it('should return false for empty string', function() {
    assert.strictEqual(option.is(''), false);
  });

  it('should return false for undefined input', function() {
    assert.strictEqual(option.is(undefined), false);
  });

  it('should return false for null input', function() {
    assert.strictEqual(option.is(null), false);
  });

  it('should return false for non-string input', function() {
    assert.strictEqual(option.is(123), false);
    assert.strictEqual(option.is({}), false);
  });

  it('should be case sensitive', function() {
    assert.strictEqual(option.is('-S'), false);
    assert.strictEqual(option.is('--LONG'), false);
  });

  describe('when option has only short form', function() {
    beforeEach(function() {
      option = new commander.Option('-s');
    });

    it('should match short form', function() {
      assert.strictEqual(option.is('-s'), true);
    });

    it('should not match long form', function() {
      assert.strictEqual(option.is('--long'), false);
    });
  });

  describe('when option has only long form', function() {
    beforeEach(function() {
      option = new commander.Option('--long');
    });

    it('should match long form', function() {
      assert.strictEqual(option.is('--long'), true);
    });

    it('should not match short form', function() {
      assert.strictEqual(option.is('-s'), false);
    });
  });

  describe('when option has no forms', function() {
    beforeEach(function() {
      option = new commander.Option('');
    });

    it('should not match anything', function() {
      assert.strictEqual(option.is('-s'), false);
      assert.strictEqual(option.is('--long'), false);
      assert.strictEqual(option.is(''), false);
    });
  });
});
