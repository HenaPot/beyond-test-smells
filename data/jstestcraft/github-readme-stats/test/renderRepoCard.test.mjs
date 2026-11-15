const assert = require('assert');
const { describe, it } = require('mocha');
const { createRepoCard } = require('/UT/dataset/github-readme-stats/src/cards/repo-card');
const sinon = require('sinon');

// Mock functions and data
const parseEmojis = sinon.stub();
const wrapTextMultiline = sinon.stub();
const encodeHTML = sinon.stub();
const clampValue = sinon.stub();
const I18n = sinon.stub();
const repoCardLocales = {};
const getCardColors = sinon.stub();
const createLanguageNode = sinon.stub();
const kFormatter = sinon.stub();
const iconWithLabel = sinon.stub();
const icons = { star: 'star-icon', fork: 'fork-icon', contribs: 'contribs-icon' };
const measureText = sinon.stub();
const Card = sinon.stub();
const getBadgeSVG = sinon.stub();
const DESCRIPTION_LINE_WIDTH = 40;
const DESCRIPTION_MAX_LINES = 5;
const ICON_SIZE = 16;

// Mock Card class behavior
Card.prototype.disableAnimations = sinon.spy();
Card.prototype.setHideBorder = sinon.spy();
Card.prototype.setHideTitle = sinon.spy();
Card.prototype.setCSS = sinon.spy();
Card.prototype.render = sinon.stub();

describe('Repo Card', function() {

  beforeEach(function() {
    // Reset stubs
    parseEmojis.resetHistory();
    wrapTextMultiline.resetHistory();
    encodeHTML.resetHistory();
    clampValue.resetHistory();
    I18n.resetHistory();
    getCardColors.resetHistory();
    createLanguageNode.resetHistory();
    kFormatter.resetHistory();
    iconWithLabel.resetHistory();
    measureText.resetHistory();
    Card.resetHistory();
    getBadgeSVG.resetHistory();
  });

  it('should return a card with default options', function() {
    const repo = {
      name: 'test-repo',
      nameWithOwner: 'owner/test-repo',
      description: 'A test repository',
      primaryLanguage: { name: 'JavaScript', color: '#f1e05a' },
      isArchived: false,
      isTemplate: false,
      starCount: 100,
      forkCount: 50,
    };
    const options = {};

    parseEmojis.returns('A test repository');
    wrapTextMultiline.returns(['A test repository']);
    encodeHTML.returns('A test repository');
    clampValue.returns(DESCRIPTION_MAX_LINES);
    I18n.returns({ t: sinon.stub().returns('Archived/Template') });
    getCardColors.returns({ textColor: '#333', iconColor: '#666' });
    createLanguageNode.returns('<svg>JavaScript</svg>');
    kFormatter.returns('100K');
    iconWithLabel.onCall(0).returns('<svg>Star</svg>');
    iconWithLabel.onCall(1).returns('<svg>Fork</svg>');
    Card.prototype.render.returns('<svg>Card Render</svg>');

    const cardSvg = createRepoCard(repo, options);

    assert.strictEqual(cardSvg, '<svg>Card Render</svg>');
    assert(Card.prototype.disableAnimations.calledOnce);
    assert(Card.prototype.setHideBorder.calledWith(false));
    assert(Card.prototype.setCSS.calledOnce);
  });

  it('should handle archived repositories correctly', function() {
    const repo = {
      name: 'test-repo',
      nameWithOwner: 'owner/test-repo',
      description: '',
      primaryLanguage: null,
      isArchived: true,
      isTemplate: false,
      starCount: 0,
      forkCount: 0,
    };
    const options = { show_owner: true };

    parseEmojis.returns('No description provided');
    wrapTextMultiline.returns(['No description provided']);
    encodeHTML.returns('No description provided');
    I18n.returns({ t: sinon.stub().returns('Archived') });
    getCardColors.returns({ textColor: '#333', iconColor: '#666' });
    Card.prototype.render.returns('<svg>Card Render</svg>');
    getBadgeSVG.returns('<svg>Badge</svg>');

    const cardSvg = createRepoCard(repo, options);

    assert.strictEqual(cardSvg, '<svg>Card Render</svg>');
    assert(getBadgeSVG.calledOnce);
    assert(I18n.calledWithNew());
    assert.strictEqual(I18n.firstCall.args[0].translations, repoCardLocales);
  });

  it('should handle invalid data gracefully', function() {
    const repo = {
      name: null,
      nameWithOwner: null,
      description: undefined,
      primaryLanguage: undefined,
      isArchived: null,
      isTemplate: null,
      starCount: NaN,
      forkCount: NaN,
    };
    const options = { theme: undefined };

    parseEmojis.returns('No description provided');
    wrapTextMultiline.returns(['No description provided']);
    encodeHTML.returns('No description provided');
    getCardColors.returns({ textColor: '#333', iconColor: '#666' });
    kFormatter.returns('0K');
    Card.prototype.render.returns('<svg>Card Render</svg>');

    const cardSvg = createRepoCard(repo, options);

    assert.strictEqual(cardSvg, '<svg>Card Render</svg>');
    assert.strictEqual(parseEmojis.firstCall.args[0], 'No description provided');
  });

  it('should apply custom colors and border settings', function() {
    const repo = {
      name: 'test-repo',
      nameWithOwner: 'owner/test-repo',
      description: 'A test repository',
      primaryLanguage: { name: 'JavaScript', color: '#f1e05a' },
      isArchived: false,
      isTemplate: false,
      starCount: 1000,
      forkCount: 500,
    };
    const options = {
      hide_border: true,
      title_color: '#ff0',
      icon_color: '#ff0',
      text_color: '#ff0',
      bg_color: '#000',
      border_color: '#f00',
    };

    parseEmojis.returns('A test repository');
    wrapTextMultiline.returns(['A test repository']);
    encodeHTML.returns('A test repository');
    getCardColors.returns({ textColor: '#ff0', iconColor: '#ff0' });
    kFormatter.returns('1K');
    Card.prototype.render.returns('<svg>Card Render</svg>');

    const cardSvg = createRepoCard(repo, options);

    assert.strictEqual(cardSvg, '<svg>Card Render</svg>');
    assert(Card.prototype.setHideBorder.calledWith(true));
    assert(getCardColors.calledWithMatch({
      title_color: '#ff0',
      icon_color: '#ff0',
      text_color: '#ff0',
      bg_color: '#000',
      border_color: '#f00',
    }));
  });

  it('should cap the description lines correctly', function() {
    const repo = {
      name: 'test-repo',
      nameWithOwner: 'owner/test-repo',
      description: 'A test repository with a very long description that should be capped by the maximum allowed lines for a description.',
      primaryLanguage: { name: 'JavaScript', color: '#f1e05a' },
      isArchived: false,
      isTemplate: false,
      starCount: 10,
      forkCount: 5,
    };
    const options = { description_lines_count: 10 };

    parseEmojis.returns('A very long description');
    wrapTextMultiline.returns(['line 1', 'line 2', 'line 3']);
    encodeHTML.onCall(0).returns('line 1');
    encodeHTML.onCall(1).returns('line 2');
    encodeHTML.onCall(2).returns('line 3');
    clampValue.returns(DESCRIPTION_MAX_LINES);
    Card.prototype.render.returns('<svg>Card Render</svg>');

    const cardSvg = createRepoCard(repo, options);

    assert.strictEqual(cardSvg, '<svg>Card Render</svg>');
    assert(clampValue.calledWith(10, 1, DESCRIPTION_MAX_LINES));
    assert.strictEqual(wrapTextMultiline.firstCall.returnValue.length, 3);
  });

});