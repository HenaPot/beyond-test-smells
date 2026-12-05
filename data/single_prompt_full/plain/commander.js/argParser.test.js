const assert = require('assert');
const commander = require('commander');
const { Option } = commander;

describe('Option.prototype.argParser', function() {
  it('should set the parseArg function and return the option instance', function() {
    const option = new Option('-f, --file <path>', 'file path');
    const parserFn = (value) => value.toUpperCase();

    // Test that the function returns the option instance (chaining)
    const returned = option.argParser(parserFn);
    assert.strictEqual(returned, option);

    // Test that the parser function was set correctly
    assert.strictEqual(option.parseArg, parserFn);
  });

  it('should use the custom parser when processing arguments', function() {
    const option = new Option('-c, --color <color>', 'color value');
    const colors = ['red', 'green', 'blue'];
    let parseCalled = false;

    option.argParser((value) => {
      parseCalled = true;
      if (!colors.includes(value)) {
        throw new Error('Invalid color');
      }
      return value;
    });

    // Test valid input
    assert.strictEqual(option.parseArg('red'), 'red');
    assert(parseCalled);

    // Test invalid input
    parseCalled = false;
    assert.throws(
      () => option.parseArg('yellow'),
      /Invalid color/
    );
    assert(parseCalled);
  });

  it('should overwrite previous parser when called multiple times', function() {
    const option = new Option('-n, --number <num>', 'a number');
    
    const firstParser = (value) => parseInt(value, 10);
    option.argParser(firstParser);
    assert.strictEqual(option.parseArg, firstParser);

    const secondParser = (value) => parseFloat(value);
    option.argParser(secondParser);
    assert.strictEqual(option.parseArg, secondParser);
    assert.notStrictEqual(option.parseArg, firstParser);
  });

  it('should handle complex parsing logic', function() {
    const option = new Option('-d, --date <date>', 'date value');
    
    option.argParser((value) => {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        throw new Error('Invalid date');
      }
      return date;
    });

    const testDate = new Date('2023-01-01');
    const parsed = option.parseArg('2023-01-01');
    assert(parsed instanceof Date);
    assert.strictEqual(parsed.getTime(), testDate.getTime());

    assert.throws(
      () => option.parseArg('invalid-date'),
      /Invalid date/
    );
  });
});
