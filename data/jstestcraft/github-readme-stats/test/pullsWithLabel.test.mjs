const assert = require('assert');
const filterPRsByLabel = require('/UT/dataset/github-readme-stats/scripts/close-stale-theme-prs.js');

describe('filterPRsByLabel', function() {
  
  it('should return an empty array if no PRs are provided', function() {
    const result = filterPRsByLabel([], 'bug');
    assert.deepStrictEqual(result, []);
  });
  
  it('should return an empty array if no PRs have the specified label', function() {
    const pulls = [
      { labels: { nodes: [{ name: 'feature' }] } },
      { labels: { nodes: [{ name: 'enhancement' }] } }
    ];
    const result = filterPRsByLabel(pulls, 'bug');
    assert.deepStrictEqual(result, []);
  });
  
  it('should return all PRs that have the specified label', function() {
    const pulls = [
      { labels: { nodes: [{ name: 'bug' }] } },
      { labels: { nodes: [{ name: 'enhancement' }] } },
      { labels: { nodes: [{ name: 'bug' }] } }
    ];
    const result = filterPRsByLabel(pulls, 'bug');
    assert.strictEqual(result.length, 2);
  });
  
  it('should handle PRs with multiple labels correctly', function() {
    const pulls = [
      { labels: { nodes: [{ name: 'feature' }, { name: 'bug' }] } },
      { labels: { nodes: [{ name: 'enhancement' }, { name: 'bug' }] } }
    ];
    const result = filterPRsByLabel(pulls, 'bug');
    assert.strictEqual(result.length, 2);
  });
  
  it('should handle the case where the label is not a string', function() {
    const pulls = [
      { labels: { nodes: [{ name: 'feature' }] } }
    ];
    assert.throws(() => {
      filterPRsByLabel(pulls, null);
    }, TypeError);
    
    assert.throws(() => {
      filterPRsByLabel(pulls, undefined);
    }, TypeError);
  });

  it('should handle PRs with no labels gracefully', function() {
    const pulls = [
      { labels: { nodes: [] } }
    ];
    const result = filterPRsByLabel(pulls, 'bug');
    assert.deepStrictEqual(result, []);
  });

  it('should handle diverse label types (e.g., non-string labels)', function() {
    const pulls = [
      { labels: { nodes: [{ name: 123 }] } },
      { labels: { nodes: [{ name: null }] } }
    ];
    const result = filterPRsByLabel(pulls, 'bug');
    assert.deepStrictEqual(result, []);
  });

  it('should handle edge cases with very large inputs', function() {
    const pulls = Array(10000).fill({ labels: { nodes: [{ name: 'bug' }] } });
    const result = filterPRsByLabel(pulls, 'bug');
    assert.strictEqual(result.length, 10000);
  });
});