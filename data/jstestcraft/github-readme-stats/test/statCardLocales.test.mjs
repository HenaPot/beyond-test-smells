// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const createTranslations = require(path.resolve('/UT/dataset/github-readme-stats/src/translations.js'));

// Mocking the encodeHTML function for testing purposes
const originalEncodeHTML = global.encodeHTML;
global.encodeHTML = (str) => str; // A simple identity function for testing

describe('createTranslations', () => {
  
  // Restore the original encodeHTML function after tests
  after(() => {
    global.encodeHTML = originalEncodeHTML;
  });

  it('should return an object with correct translation keys and values', () => {
    const name = 'TestUser';
    const apostrophe = '';
    const result = createTranslations({ name, apostrophe });

    // Check if the result is an object
    assert.ok(typeof result === 'object');

    // Check if it contains expected keys
    assert.ok(result.hasOwnProperty('statcard.title'));
    assert.ok(result.hasOwnProperty('statcard.ranktitle'));
    assert.ok(result.hasOwnProperty('statcard.totalstars'));
    assert.ok(result.hasOwnProperty('statcard.commits'));
    assert.ok(result.hasOwnProperty('statcard.prs'));
    assert.ok(result.hasOwnProperty('statcard.issues'));
    assert.ok(result.hasOwnProperty('statcard.contribs'));
    assert.ok(result.hasOwnProperty('statcard.reviews'));
    assert.ok(result.hasOwnProperty('statcard.discussions-started'));
    assert.ok(result.hasOwnProperty('statcard.discussions-answered'));
    assert.ok(result.hasOwnProperty('statcard.prs-merged'));
    assert.ok(result.hasOwnProperty('statcard.prs-merged-percentage'));

    // Check some specific translations
    assert.strictEqual(result['statcard.title'].en, "TestUser' GitHub Stats");
    assert.strictEqual(result['statcard.prs'].de, "PRs Insgesamt");
  });

  it('should handle empty name and apostrophe gracefully', () => {
    const name = '';
    const apostrophe = '';
    const result = createTranslations({ name, apostrophe });

    // Check some specific translations with empty name
    assert.strictEqual(result['statcard.title'].en, "' GitHub Stats");
    assert.strictEqual(result['statcard.ranktitle'].en, "' GitHub Rank");
  });

  it('should handle null name and apostrophe gracefully', () => {
    const name = null;
    const apostrophe = null;
    const result = createTranslations({ name, apostrophe });

    // Check that null values are handled without throwing errors
    assert.strictEqual(result['statcard.title'].en, "null'null GitHub Stats");
  });

  it('should handle undefined name and apostrophe gracefully', () => {
    const name = undefined;
    const apostrophe = undefined;
    const result = createTranslations({ name, apostrophe });

    // Check that undefined values are handled without throwing errors
    assert.strictEqual(result['statcard.title'].en, "undefined'undefined GitHub Stats");
  });

  it('should properly encode HTML characters', () => {
    global.encodeHTML = (str) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const name = '&<>';
    const apostrophe = '&<>';
    const result = createTranslations({ name, apostrophe });

    assert.strictEqual(result['statcard.title'].en, "&amp;&lt;&gt;'&amp;&lt;&gt; GitHub Stats");
  });

  it('should throw an error if input is not an object', () => {
    assert.throws(() => createTranslations(null), {
      name: 'TypeError',
      message: /Cannot destructure property/,
    });

    assert.throws(() => createTranslations(undefined), {
      name: 'TypeError',
      message: /Cannot destructure property/,
    });

    assert.throws(() => createTranslations('string'), {
      name: 'TypeError',
      message: /Cannot destructure property/,
    });
  });

  it('should handle numeric name and apostrophe gracefully', () => {
    const name = 123;
    const apostrophe = 456;
    const result = createTranslations({ name, apostrophe });

    // Check that numeric values are converted to string and handled
    assert.strictEqual(result['statcard.title'].en, "123'456 GitHub Stats");
  });
});