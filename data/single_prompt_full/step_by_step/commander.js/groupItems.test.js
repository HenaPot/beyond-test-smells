const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.groupItems', function() {
  it('should group items by simple property', function() {
    const help = new Help();
    const unsortedItems = [
      { name: 'a', group: 'X' },
      { name: 'b', group: 'Y' }
    ];
    const visibleItems = [
      { name: 'a', group: 'X' },
      { name: 'b', group: 'Y' },
      { name: 'c', group: 'X' }
    ];
    const getGroup = (item) => item.group;
    const result = help.groupItems(unsortedItems, visibleItems, getGroup);

    assert(result instanceof Map);
    assert.deepStrictEqual(Array.from(result.keys()), ['X', 'Y']);
    assert.deepStrictEqual(result.get('X'), [{ name: 'a', group: 'X' }, { name: 'c', group: 'X' }]);
    assert.deepStrictEqual(result.get('Y'), [{ name: 'b', group: 'Y' }]);
  });

  it('should handle empty inputs', function() {
    const help = new Help();
    const result = help.groupItems([], [], (item) => item.group);

    assert(result instanceof Map);
    assert.strictEqual(result.size, 0);
  });

  it('should preserve group order from unsortedItems', function() {
    const help = new Help();
    const unsortedItems = [
      { group: 'B' },
      { group: 'A' }
    ];
    const visibleItems = [
      { group: 'A' },
      { group: 'B' }
    ];
    const result = help.groupItems(unsortedItems, visibleItems, (item) => item.group);

    assert.deepStrictEqual(Array.from(result.keys()), ['B', 'A']);
  });

  it('should handle groups in unsortedItems but not in visibleItems', function() {
    const help = new Help();
    const unsortedItems = [
      { group: 'X' },
      { group: 'Y' }
    ];
    const visibleItems = [
      { group: 'X' }
    ];
    const result = help.groupItems(unsortedItems, visibleItems, (item) => item.group);

    assert.deepStrictEqual(Array.from(result.keys()), ['X', 'Y']);
    assert.deepStrictEqual(result.get('X'), [{ group: 'X' }]);
    assert.deepStrictEqual(result.get('Y'), []);
  });

  it('should handle groups in visibleItems but not in unsortedItems', function() {
    const help = new Help();
    const unsortedItems = [
      { group: 'X' }
    ];
    const visibleItems = [
      { group: 'X' },
      { group: 'NEW' }
    ];
    const result = help.groupItems(unsortedItems, visibleItems, (item) => item.group);

    assert.deepStrictEqual(Array.from(result.keys()), ['X', 'NEW']);
    assert.deepStrictEqual(result.get('X'), [{ group: 'X' }]);
    assert.deepStrictEqual(result.get('NEW'), [{ group: 'NEW' }]);
  });

  it('should handle non-string group names', function() {
    const help = new Help();
    const unsortedItems = [
      { id: 1 }
    ];
    const visibleItems = [
      { id: 1 },
      { id: null }
    ];
    const result = help.groupItems(unsortedItems, visibleItems, (item) => item.id);

    assert.deepStrictEqual(Array.from(result.keys()), [1, null]);
    assert.deepStrictEqual(result.get(1), [{ id: 1 }]);
    assert.deepStrictEqual(result.get(null), [{ id: null }]);
  });

  it('should throw if getGroup throws', function() {
    const help = new Help();
    const items = [{}];
    const badGetGroup = () => { throw new Error('test error'); };

    assert.throws(() => {
      help.groupItems(items, items, badGetGroup);
    }, /test error/);
  });
});
