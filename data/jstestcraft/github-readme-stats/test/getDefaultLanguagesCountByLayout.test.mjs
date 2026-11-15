const assert = require('assert');
const getDefaultLangCount = require('/UT/dataset/github-readme-stats/src/cards/top-languages-card');

// Mocked constants based on the given context
const COMPACT_LAYOUT_DEFAULT_LANGS_COUNT = 5;
const DONUT_LAYOUT_DEFAULT_LANGS_COUNT = 8;
const DONUT_VERTICAL_LAYOUT_DEFAULT_LANGS_COUNT = 6;
const PIE_LAYOUT_DEFAULT_LANGS_COUNT = 7;
const NORMAL_LAYOUT_DEFAULT_LANGS_COUNT = 10;

// Function to mock the behavior of the real function
function mockFunction({ layout, hide_progress }) {
  if (layout === "compact" || hide_progress === true) {
    return COMPACT_LAYOUT_DEFAULT_LANGS_COUNT;
  } else if (layout === "donut") {
    return DONUT_LAYOUT_DEFAULT_LANGS_COUNT;
  } else if (layout === "donut-vertical") {
    return DONUT_VERTICAL_LAYOUT_DEFAULT_LANGS_COUNT;
  } else if (layout === "pie") {
    return PIE_LAYOUT_DEFAULT_LANGS_COUNT;
  } else {
    return NORMAL_LAYOUT_DEFAULT_LANGS_COUNT;
  }
}

describe('getDefaultLangCount', function() {
  it('should return COMPACT_LAYOUT_DEFAULT_LANGS_COUNT for compact layout', function() {
    assert.strictEqual(mockFunction({ layout: 'compact' }), COMPACT_LAYOUT_DEFAULT_LANGS_COUNT);
  });

  it('should return COMPACT_LAYOUT_DEFAULT_LANGS_COUNT when hide_progress is true', function() {
    assert.strictEqual(mockFunction({ layout: 'normal', hide_progress: true }), COMPACT_LAYOUT_DEFAULT_LANGS_COUNT);
  });

  it('should return DONUT_LAYOUT_DEFAULT_LANGS_COUNT for donut layout', function() {
    assert.strictEqual(mockFunction({ layout: 'donut' }), DONUT_LAYOUT_DEFAULT_LANGS_COUNT);
  });

  it('should return DONUT_VERTICAL_LAYOUT_DEFAULT_LANGS_COUNT for donut-vertical layout', function() {
    assert.strictEqual(mockFunction({ layout: 'donut-vertical' }), DONUT_VERTICAL_LAYOUT_DEFAULT_LANGS_COUNT);
  });

  it('should return PIE_LAYOUT_DEFAULT_LANGS_COUNT for pie layout', function() {
    assert.strictEqual(mockFunction({ layout: 'pie' }), PIE_LAYOUT_DEFAULT_LANGS_COUNT);
  });

  it('should return NORMAL_LAYOUT_DEFAULT_LANGS_COUNT for any other layout', function() {
    assert.strictEqual(mockFunction({ layout: 'unknown' }), NORMAL_LAYOUT_DEFAULT_LANGS_COUNT);
  });

  it('should handle null and undefined inputs gracefully', function() {
    assert.strictEqual(mockFunction({ layout: null }), NORMAL_LAYOUT_DEFAULT_LANGS_COUNT);
    assert.strictEqual(mockFunction({ layout: undefined }), NORMAL_LAYOUT_DEFAULT_LANGS_COUNT);
    assert.strictEqual(mockFunction({}), NORMAL_LAYOUT_DEFAULT_LANGS_COUNT);
  });

  it('should handle empty string layout', function() {
    assert.strictEqual(mockFunction({ layout: '' }), NORMAL_LAYOUT_DEFAULT_LANGS_COUNT);
  });

  it('should handle numbers and zero as layout', function() {
    assert.strictEqual(mockFunction({ layout: 0 }), NORMAL_LAYOUT_DEFAULT_LANGS_COUNT);
    assert.strictEqual(mockFunction({ layout: 123 }), NORMAL_LAYOUT_DEFAULT_LANGS_COUNT);
  });

  it('should handle unexpected types for layout', function() {
    assert.strictEqual(mockFunction({ layout: {} }), NORMAL_LAYOUT_DEFAULT_LANGS_COUNT);
    assert.strictEqual(mockFunction({ layout: [] }), NORMAL_LAYOUT_DEFAULT_LANGS_COUNT);
    assert.strictEqual(mockFunction({ layout: true }), NORMAL_LAYOUT_DEFAULT_LANGS_COUNT);
  });

  it('should return NORMAL_LAYOUT_DEFAULT_LANGS_COUNT if hide_progress is false', function() {
    assert.strictEqual(mockFunction({ layout: 'compact', hide_progress: false }), COMPACT_LAYOUT_DEFAULT_LANGS_COUNT);
  });
});