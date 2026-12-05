const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.groupItems', function() {
  it('should return empty map for empty inputs', function() {
    const help = new commander.Help();
    const result = help.groupItems([], [], () => {});
    assert.ok(result instanceof Map);
    assert.strictEqual(result.size, 0);
  });

  it('should group items by their group value', function() {
    const help = new commander.Help();
    const unsortedItems = [
      { name: 'a', group: 'alpha' },
      { name: 'b', group: 'beta' },
      { name: 'c', group: 'alpha' }
    ];
    const visibleItems = [
      { name: 'a', group: 'alpha' },
      { name: 'c', group: 'alpha' },
      { name: 'b', group: 'beta' }
    ];
    const result = help.groupItems(unsortedItems, visibleItems, item => item.group);
    
    assert.strictEqual(result.size, 2);
    assert.deepStrictEqual(Array.from(result.keys()), ['alpha', 'beta']);
    assert.deepStrictEqual(result.get('alpha'), [
      { name: 'a', group: 'alpha' },
      { name: 'c', group: 'alpha' }
    ]);
    assert.deepStrictEqual(result.get('beta'), [
      { name: 'b', group: 'beta' }
    ]);
  });

  it('should maintain group order from unsortedItems and item order from visibleItems', function() {
    const help = new commander.Help();
    const unsortedItems = [
      { name: 'c', group: 'gamma' },
      { name: 'a', group: 'alpha' },
      { name: 'b', group: 'beta' }
    ];
    const visibleItems = [
      { name: 'b', group: 'beta' },
      { name: 'a', group: 'alpha' },
      { name: 'c', group: 'gamma' }
    ];
    const result = help.groupItems(unsortedItems, visibleItems, item => item.group);
    
    assert.deepStrictEqual(Array.from(result.keys()), ['gamma', 'alpha', 'beta']);
    assert.deepStrictEqual(result.get('alpha'), [
      { name: 'a', group: 'alpha' }
    ]);
    assert.deepStrictEqual(result.get('beta'), [
      { name: 'b', group: 'beta' }
    ]);
    assert.deepStrictEqual(result.get('gamma'), [
      { name: 'c', group: 'gamma' }
    ]);
  });

  it('should include groups even if they have no visible items', function() {
    const help = new commander.Help();
    const unsortedItems = [
      { name: 'a', group: 'alpha' },
      { name: 'b', group: 'beta' }
    ];
    const visibleItems = [
      { name: 'a', group: 'alpha' }
    ];
    const result = help.groupItems(unsortedItems, visibleItems, item => item.group);
    
    assert.strictEqual(result.size, 2);
    assert.deepStrictEqual(Array.from(result.keys()), ['alpha', 'beta']);
    assert.deepStrictEqual(result.get('alpha'), [
      { name: 'a', group: 'alpha' }
    ]);
    assert.deepStrictEqual(result.get('beta'), []);
  });

  it('should handle items with undefined group', function() {
    const help = new commander.Help();
    const unsortedItems = [
      { name: 'a', group: 'alpha' },
      { name: 'b' }
    ];
    const visibleItems = [
      { name: 'a', group: 'alpha' },
      { name: 'b' }
    ];
    const result = help.groupItems(unsortedItems, visibleItems, item => item.group);
    
    assert.strictEqual(result.size, 2);
    assert.deepStrictEqual(Array.from(result.keys()), ['alpha', undefined]);
    assert.deepStrictEqual(result.get('alpha'), [
      { name: 'a', group: 'alpha' }
    ]);
    assert.deepStrictEqual(result.get(undefined), [
      { name: 'b' }
    ]);
  });
});
