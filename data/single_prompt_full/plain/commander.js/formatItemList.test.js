const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.formatItemList', function() {
  let help;
  const mockHelper = {
    styleTitle: function(text) {
      return `styled:${text}`;
    }
  };

  beforeEach(function() {
    help = new Help();
  });

  it('should return empty array when items are empty', function() {
    const result = help.formatItemList('heading', [], mockHelper);
    assert.deepStrictEqual(result, []);
  });

  it('should format item list with heading and empty line', function() {
    const items = ['item1', 'item2'];
    const result = help.formatItemList('Test Heading', items, mockHelper);
    assert.deepStrictEqual(result, [
      'styled:Test Heading',
      'item1',
      'item2',
      ''
    ]);
  });

  it('should handle single item correctly', function() {
    const items = ['single'];
    const result = help.formatItemList('Single', items, mockHelper);
    assert.deepStrictEqual(result, [
      'styled:Single',
      'single',
      ''
    ]);
  });

  it('should use helper.styleTitle for heading', function() {
    const items = ['test'];
    const customHelper = {
      styleTitle: function(text) {
        return `CUSTOM:${text}`;
      }
    };
    const result = help.formatItemList('Custom', items, customHelper);
    assert.deepStrictEqual(result, [
      'CUSTOM:Custom',
      'test',
      ''
    ]);
  });
});
