// Import necessary modules and dependencies for testing
const assert = require('assert');
const { describe, it, beforeEach } = require('mocha');
const { createTextNode, getCardColors, getStyles, flexLayout, measureText, clampValue, CustomError, Card, rankIcon, I18n, icons, statCardLocales } = require('/UT/dataset/github-readme-stats/src/cards/stats-card.js');

describe('Stats Card Module', function () {
  let stats, options;

  beforeEach(() => {
    // Initialize default stats and options
    stats = {
      name: 'Stats Card',
      totalStars: 100,
      totalCommits: 150,
      totalIssues: 50,
      totalPRs: 30,
      totalPRsMerged: 20,
      mergedPRsPercentage: 66.67,
      totalReviews: 10,
      totalDiscussionsStarted: 5,
      totalDiscussionsAnswered: 3,
      contributedTo: 8,
      rank: { percentile: 10, level: 'A' },
    };

    options = {
      hide: [],
      show_icons: true,
      hide_title: false,
      hide_border: false,
      card_width: 300,
      hide_rank: false,
      include_all_commits: true,
      line_height: 25,
      title_color: '333',
      ring_color: '333',
      icon_color: '333',
      text_color: '333',
      text_bold: true,
      bg_color: 'fff',
      theme: 'default',
      custom_title: '',
      border_radius: 5,
      border_color: '000',
      number_format: 'short',
      locale: 'en',
      disable_animations: false,
      rank_icon: 'default',
      show: [],
    };
  });

  it('should render card with default settings and stats provided', function () {
    const card = statsCard(stats, options);
    assert.ok(card.includes('<svg')); 
    assert.ok(card.includes('Rank Circle'));
    assert.ok(card.includes(stats.name)); 
  });

  it('should hide elements based on options.hide', function () {
    options.hide = ['stars', 'commits'];
    const card = statsCard(stats, options);
    
    assert.ok(!card.includes('totalstars'));
    assert.ok(!card.includes('commits'));
  });

  it('should throw an error if both stats and rank are hidden', function () {
    options.hide = ['stars', 'commits', 'prs', 'issues', 'contribs'];
    options.hide_rank = true;
    
    assert.throws(() => {
      statsCard(stats, options);
    }, CustomError);
  });

  it('should handle large numbers gracefully', function () {
    stats.totalStars = Number.MAX_SAFE_INTEGER;
    const card = statsCard(stats, options);
    assert.ok(card.includes(stats.totalStars.toString()));
  });

  it('should render card without animations when disable_animations is true', function () {
    options.disable_animations = true;
    const card = statsCard(stats, options);
    assert.ok(!card.includes('animation'));
  });

  it('should validate card width against minimum required width', function () {
    options.card_width = 100;
    const card = statsCard(stats, options);
    assert.ok(card.includes('width="270"') || card.includes('width="340"')); 
  });

  it('should correctly translate rank circle for different widths', function () {
    options.card_width = 400;
    const card = statsCard(stats, options);
    assert.ok(card.includes('translate(')); 
  });

  it('should handle empty stats gracefully', function () {
    stats = {};
    const card = statsCard(stats, options);
    assert.ok(card.includes('Rank: A')); 
  });

  it('should correctly apply theme colors', function () {
    options.theme = 'dark';
    const card = statsCard(stats, options);
    assert.ok(card.includes(options.title_color));
  });

  it('should correctly handle non-numeric card_width', function () {
    options.card_width = 'non-numeric';
    const card = statsCard(stats, options);
    assert.ok(card.includes('width="'));
  });
});