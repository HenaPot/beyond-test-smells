// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function/module we're testing
const wakatimeCard = require('/UT/dataset/github-readme-stats/src/cards/wakatime-card.js');

// Mock dependencies if needed
const { recalculatePercentages, I18n, getCardColors, getStyles, createLanguageTextNode, noCodingActivityNode, flexLayout, createTextNode, formatLanguageValue, Card, clampValue, lowercaseTrim, wakatimeCardLocales, languageColors } = require('./mocks');

// Mocked data
const mockStats = {
  languages: [
    { name: 'JavaScript', percent: 60, hours: 5, minutes: 30 },
    { name: 'Python', percent: 40, hours: 3, minutes: 20 },
  ],
  range: 'last_7_days',
  is_coding_activity_visible: true,
  is_other_usage_visible: false,
};

const mockOptions = {
  hide_title: false,
  hide_border: false,
  hide: ['python'],
  line_height: 25,
  title_color: '000000',
  icon_color: 'FFFFFF',
  text_color: '333333',
  bg_color: 'CCCCCC',
  theme: 'default',
  hide_progress: false,
  custom_title: 'My Custom Title',
  locale: 'en',
  layout: 'compact',
  langs_count: 2,
  border_radius: 5,
  border_color: 'FF5733',
  display_format: 'time',
  disable_animations: false,
};

describe('wakatimeCard', () => {
  it('should render the card correctly with default options', () => {
    const result = wakatimeCard(mockStats, mockOptions);
    assert.ok(result.includes('<svg x="0" y="0" width="100%">'), 'SVG element should be present');
  });

  it('should handle when languages are hidden', () => {
    const options = { ...mockOptions, hide: ['JavaScript'] };
    const result = wakatimeCard(mockStats, options);
    assert.ok(!result.includes('JavaScript'), 'JavaScript should be hidden');
  });

  it('should respect the custom title option', () => {
    const options = { ...mockOptions, custom_title: 'My Custom Title' };
    const result = wakatimeCard(mockStats, options);
    assert.ok(result.includes('My Custom Title'), 'Custom title should be present');
  });

  it('should handle empty languages array', () => {
    const stats = { ...mockStats, languages: [] };
    const result = wakatimeCard(stats, mockOptions);
    assert.ok(result.includes('No coding activity'), 'Should show no coding activity message');
  });

  it('should not throw when options are undefined', () => {
    assert.doesNotThrow(() => {
      wakatimeCard(mockStats);
    }, 'Should not throw an error');
  });

  it('should not throw when stats are undefined', () => {
    assert.doesNotThrow(() => {
      wakatimeCard(undefined, mockOptions);
    }, 'Should not throw an error');
  });

  it('should handle invalid inputs gracefully', () => {
    assert.doesNotThrow(() => {
      wakatimeCard({ languages: null }, { hide: 'not an array' });
    }, 'Should handle invalid inputs gracefully');
  });

  it('should calculate correct layout for compact mode', () => {
    const options = { ...mockOptions, layout: 'compact' };
    const result = wakatimeCard(mockStats, options);
    assert.ok(result.includes('width="495"'), 'Width should be adjusted for compact layout');
  });

  it('should recalculate percentages correctly', () => {
    recalculatePercentages(mockStats.languages);
    const total = mockStats.languages.reduce((acc, lang) => acc + lang.percent, 0);
    assert.strictEqual(total, 100, 'Total percentages should equal 100');
  });

  it('should correctly identify the titles for different ranges', () => {
    const statsWithRange = { ...mockStats, range: 'last_year' };
    const result = wakatimeCard(statsWithRange, mockOptions);
    assert.ok(result.includes('Last Year'), 'Title should include last year');
  });

  it('should handle hide_progress option', () => {
    const options = { ...mockOptions, hide_progress: true };
    const result = wakatimeCard(mockStats, options);
    assert.ok(!result.includes('lang-progress'), 'Progress bars should be hidden');
  });

  it('should default to current locale', () => {
    const options = { ...mockOptions, locale: undefined };
    const result = wakatimeCard(mockStats, options);
    assert.ok(result.includes('Hours'), 'Default locale should be English');
  });

  it('should disable animations when requested', () => {
    const options = { ...mockOptions, disable_animations: true };
    const result = wakatimeCard(mockStats, options);
    assert.ok(!result.includes('@keyframes'), 'Animations should be disabled');
  });
});