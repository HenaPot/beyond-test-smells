const assert = require('assert');
const { describe, it } = require('mocha');
const path = require('path');
const { JSDOM } = require('jsdom');

// Mocking dependencies
const getCardColors = (options) => ({
  titleColor: options.title_color || '#000',
  textColor: options.text_color || '#000',
  iconColor: options.icon_color || '#000',
  bgColor: options.bg_color || '#fff',
  borderColor: options.border_color || '#ccc',
});

const parseEmojis = (description) => description;
const wrapTextMultiline = (text, lineWidth, linesLimit) => {
  return text.match(new RegExp(`.{1,${lineWidth}}`, 'g')) || [];
};
const encodeHTML = (str) => str;
const kFormatter = (num) => (num >= 1000 ? (num / 1000).toFixed(1) + 'k' : num);
const iconWithLabel = (icon, label, count, size) => `<g>${icon} ${label}</g>`;
const languageColors = { JavaScript: '#f1e05a' };
const createLanguageNode = (name, color) => `<rect fill="${color}" />`;
const flexLayout = ({ items }) => items;
const measureText = (text, fontSize) => text.length * fontSize;
const icons = {
  star: '<svg></svg>',
  fork: '<svg></svg>',
  gist: '<svg></svg>',
};
const Card = class {
  constructor({ defaultTitle, titlePrefixIcon, width, height, border_radius, colors }) {
    this.title = defaultTitle;
    this.width = width;
    this.height = height;
    this.border_radius = border_radius;
    this.colors = colors;
    this.css = '';
    this.hideBorder = false;
  }
  setCSS(css) {
    this.css = css;
  }
  setHideBorder(hide) {
    this.hideBorder = hide;
  }
  render(content) {
    return `<svg width="${this.width}" height="${this.height}">${content}</svg>`;
  }
};

const gistCard = require('/UT/dataset/github-readme-stats/src/cards/gist-card.js');

describe('Gist Card Function', function () {
  it('should render the card with default values', function () {
    const gistData = {
      name: 'Test Gist',
      nameWithOwner: 'User/Test Gist',
      description: '',
      language: 'JavaScript',
      starsCount: 500,
      forksCount: 150,
    };
    const options = {};

    const result = gistCard(gistData, options);
    assert.ok(result.includes('No description provided'));
    assert.ok(result.includes('500'));
    assert.ok(result.includes('150'));
    assert.ok(result.includes('#f1e05a'));
  });

  it('should handle null and undefined values', function () {
    const gistData = {
      name: null,
      nameWithOwner: undefined,
      description: null,
      language: null,
      starsCount: null,
      forksCount: null,
    };
    const options = {
      show_owner: true,
    };

    const result = gistCard(gistData, options);
    assert.ok(result.includes('Unspecified'));
    assert.ok(result.includes('0'));
  });

  it('should apply theme colors correctly', function () {
    const gistData = {
      name: 'Test Gist',
      description: 'Test Description',
      starsCount: 1500,
      forksCount: 300,
    };
    const options = {
      title_color: '#FF0',
      icon_color: '#F00',
      text_color: '#0F0',
      bg_color: '#00F',
      border_color: '#F0F',
    };

    const result = gistCard(gistData, options);
    assert.ok(result.includes('#FF0'));
    assert.ok(result.includes('#F00'));
    assert.ok(result.includes('#0F0'));
    assert.ok(result.includes('#00F'));
    assert.ok(result.includes('#F0F'));
  });

  it('should handle large numbers with kFormatter', function () {
    const gistData = {
      name: 'Large Numbers',
      starsCount: 15000,
      forksCount: 25000,
      language: 'JavaScript',
    };
    const result = gistCard(gistData);
    assert.ok(result.includes('15k'));
    assert.ok(result.includes('25k'));
  });

  it('should handle invalid data types gracefully', function () {
    const gistData = {
      name: 123,
      description: 456,
      starsCount: 'incorrect',
      forksCount: 'incorrect',
    };
    const options = {};

    const result = gistCard(gistData, options);
    assert.ok(result.includes('123'));
    assert.ok(result.includes('456'));
    assert.ok(result.includes('0'));
  });

  it('should apply hide border option', function () {
    const gistData = {
      name: 'Gist with Border',
      starsCount: 500,
      forksCount: 10,
    };
    const options = {
      hide_border: true,
    };
    const result = gistCard(gistData, options);
    const cardDom = new JSDOM(result);
    const svgElement = cardDom.window.document.querySelector('svg');
    assert.ok(svgElement);
    assert.ok(svgElement.outerHTML.includes('Gist with Border')); // Check for correct rendering
  });
});