const assert = require('assert');
const { compileQueryParser } = require('/UT/dataset/express/lib/utils.js');
const querystring = require('querystring');

// Mock function for 'extended' case
function parseExtendedQueryString() {
  return { extended: true };
}

describe('compileQueryParser', function () {
  it('should return the function itself if val is a function', function () {
    function customParser() {}
    const result = compileQueryParser(customParser);
    assert.strictEqual(result, customParser);
  });

  it('should return querystring.parse when val is true', function () {
    const result = compileQueryParser(true);
    assert.strictEqual(result, querystring.parse);
  });

  it('should return querystring.parse when val is "simple"', function () {
    const result = compileQueryParser('simple');
    assert.strictEqual(result, querystring.parse);
  });

  it('should return undefined when val is false', function () {
    const result = compileQueryParser(false);
    assert.strictEqual(result, undefined);
  });

  it('should return parseExtendedQueryString when val is "extended"', function () {
    // Temporarily replace the global parseExtendedQueryString
    global.parseExtendedQueryString = parseExtendedQueryString;
    const result = compileQueryParser('extended');
    assert.strictEqual(result, parseExtendedQueryString);
    delete global.parseExtendedQueryString; // Cleanup
  });

  it('should throw TypeError for unknown values', function () {
    assert.throws(() => {
      compileQueryParser('unknown');
    }, {
      name: 'TypeError',
      message: 'unknown value for query parser function: unknown'
    });

    assert.throws(() => {
      compileQueryParser(null);
    }, {
      name: 'TypeError',
      message: 'unknown value for query parser function: null'
    });

    assert.throws(() => {
      compileQueryParser(undefined);
    }, {
      name: 'TypeError',
      message: 'unknown value for query parser function: undefined'
    });

    assert.throws(() => {
      compileQueryParser(NaN);
    }, {
      name: 'TypeError',
      message: 'unknown value for query parser function: NaN'
    });

    assert.throws(() => {
      compileQueryParser(123);
    }, {
      name: 'TypeError',
      message: 'unknown value for query parser function: 123'
    });

    assert.throws(() => {
      compileQueryParser({});
    }, {
      name: 'TypeError',
      message: 'unknown value for query parser function: [object Object]'
    });

    assert.throws(() => {
      compileQueryParser([]);
    }, {
      name: 'TypeError',
      message: 'unknown value for query parser function: '
    });
  });
});