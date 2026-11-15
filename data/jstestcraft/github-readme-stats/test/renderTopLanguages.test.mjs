// Import necessary modules and functions
const assert = require('assert');
const path = require('path');
const topLanguagesCard = require('/UT/dataset/github-readme-stats/src/cards/top-languages-card');
const { I18n, Card, trimTopLanguages, getCardColors, calculateNormalLayoutHeight, calculatePieLayoutHeight, calculateDonutVerticalLayoutHeight, calculateCompactLayoutHeight, calculateDonutLayoutHeight, renderPieLayout, renderDonutVerticalLayout, renderCompactLayout, renderDonutLayout, renderNormalLayout, noLanguagesDataNode } = require('/UT/dataset/github-readme-stats/src/utils'); // Assume utility functions are exported from a utils module

describe('Top Languages Card', function () {
  it('should render card with default settings', function () {
    const options = {};
    const topLangs = [{ name: 'JavaScript', size: 100 }];
    const card = topLanguagesCard(topLangs, options);
    assert.ok(card.includes('<svg data-testid="lang-items"'));
  });

  it('should apply custom title and hide default title', function () {
    const options = { custom_title: 'My Custom Title', hide_title: true };
    const topLangs = [{ name: 'JavaScript', size: 100 }];
    const card = topLanguagesCard(topLangs, options);
    assert.ok(card.includes('My Custom Title'));
    assert.ok(!card.includes('langcard.title'));
  });

  it('should handle empty languages array', function () {
    const options = {};
    const topLangs = [];
    const card = topLanguagesCard(topLangs, options);
    assert.ok(card.includes('langcard.nodata'));
  });

  it('should correctly handle pie layout', function () {
    const options = { layout: 'pie' };
    const topLangs = [{ name: 'JavaScript', size: 100 }];
    const card = topLanguagesCard(topLangs, options);
    assert.ok(card.includes('renderPieLayout'));
  });

  it('should handle NaN card width gracefully', function () {
    const options = { card_width: NaN };
    const topLangs = [{ name: 'JavaScript', size: 100 }];
    const card = topLanguagesCard(topLangs, options);
    assert.ok(card.includes(`width="${DEFAULT_CARD_WIDTH}"`));
  });

  it('should handle card width below minimum', function () {
    const options = { card_width: 0 };
    const topLangs = [{ name: 'JavaScript', size: 100 }];
    const card = topLanguagesCard(topLangs, options);
    assert.ok(card.includes(`width="${MIN_CARD_WIDTH}"`));
  });

  it('should handle compact layout with hidden progress', function () {
    const options = { layout: 'compact', hide_progress: true };
    const topLangs = [{ name: 'JavaScript', size: 100 }];
    const card = topLanguagesCard(topLangs, options);
    assert.ok(card.includes('renderCompactLayout'));
  });

  it('should correctly handle donut layout', function () {
    const options = { layout: 'donut' };
    const topLangs = [{ name: 'JavaScript', size: 100 }];
    const card = topLanguagesCard(topLangs, options);
    assert.ok(card.includes('renderDonutLayout'));
  });

  it('should handle undefined options gracefully', function () {
    const topLangs = [{ name: 'JavaScript', size: 100 }];
    const card = topLanguagesCard(topLangs, undefined);
    assert.ok(card.includes('<svg data-testid="lang-items"'));
  });

  it('should throw error for invalid inputs', function () {
    assert.throws(() => {
      topLanguagesCard(null, {});
    }, /TypeError/);

    assert.throws(() => {
      topLanguagesCard(undefined, {});
    }, /TypeError/);
  });

  it('should disable animations when specified', function () {
    const options = { disable_animations: true };
    const topLangs = [{ name: 'JavaScript', size: 100 }];
    const card = topLanguagesCard(topLangs, options);
    assert.ok(card.includes('card.disableAnimations'));
  });

  it('should apply theme-based colors with overrides', function () {
    const options = { theme: 'dark', title_color: 'red' };
    const topLangs = [{ name: 'JavaScript', size: 100 }];
    const card = topLanguagesCard(topLangs, options);
    assert.ok(card.includes('fill: red'));
  });

  it('should support locale translations', function () {
    const options = { locale: 'fr' };
    const topLangs = [{ name: 'JavaScript', size: 100 }];
    const card = topLanguagesCard(topLangs, options);
    assert.ok(card.includes('langcard.title'));
  });

  it('should handle edge cases for language count', function () {
    const options = { langs_count: -1 };
    const topLangs = [{ name: 'JavaScript', size: 100 }];
    const card = topLanguagesCard(topLangs, options);
    assert.ok(card.includes('<svg data-testid="lang-items"'));
  });

  // More tests covering other edge cases, error scenarios, and security vulnerabilities can be added here
});