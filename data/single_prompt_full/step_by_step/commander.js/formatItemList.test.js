const assert = require('assert');
const commander = require('commander');
const Help = commander.Help.prototype;

describe('formatItemList', function() {
  // Mock helper object
  const mockHelper = {
    styleTitle: (text) => `styled:${text}`
  };

  it('should return empty array when items is empty', function() {
    const result = Help.formatItemList('heading', [], mockHelper);
    assert.deepStrictEqual(result, []);
  });

  it('should format non-empty items with heading and trailing empty string', function() {
    const items = ['item1', 'item2'];
    const result = Help.formatItemList('My Heading', items, mockHelper);
    assert.deepStrictEqual(result, ['styled:My Heading', 'item1', 'item2', '']);
  });

  it('should handle single item array', function() {
    const items = ['single'];
    const result = Help.formatItemList('Title', items, mockHelper);
    assert.deepStrictEqual(result, ['styled:Title', 'single', '']);
  });

  it('should call styleTitle with the heading', function() {
    let calledWith;
    const testHelper = {
      styleTitle: (text) => { calledWith = text; return text; }
    };
    Help.formatItemList('test heading', ['item'], testHelper);
    assert.strictEqual(calledWith, 'test heading');
  });

  it('should not modify input items array', function() {
    const items = ['a', 'b'];
    const itemsCopy = [...items];
    Help.formatItemList('heading', items, mockHelper);
    assert.deepStrictEqual(items, itemsCopy);
  });

  it('should handle non-string items', function() {
    const items = [1, {key: 'value'}, null];
    const result = Help.formatItemList('Types', items, mockHelper);
    assert.deepStrictEqual(result, ['styled:Types', 1, {key: 'value'}, null, '']);
  });

  it('should throw when helper is missing styleTitle', function() {
    assert.throws(() => {
      Help.formatItemList('heading', ['item'], {});
    }, /helper.styleTitle is not a function/);
  });
});
