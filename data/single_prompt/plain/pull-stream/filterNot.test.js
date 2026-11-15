const assert = require('assert');
const pull_stream = require('pull-stream');
const { Readable, drain } = pull_stream;

describe('pull_stream.filterNot', () => {
  it('should filter out items that pass the test', (done) => {
    const test = (x) => x > 5;
    const input = [1, 6, 2, 7, 3, 8, 4, 9, 5];
    const expected = [1, 2, 3, 4, 5];

    pull_stream(
      Readable(input),
      pull_stream.filterNot(test),
      drain((actual) => {
        assert.deepStrictEqual(actual, expected);
        done();
      })
    );
  });

  it('should handle empty arrays', (done) => {
    const test = (x) => x !== null;
    const input = [];
    const expected = [];

    pull_stream(
      Readable(input),
      pull_stream.filterNot(test),
      drain((actual) => {
        assert.deepStrictEqual(actual, expected);
        done();
      })
    );
  });

  it('should work with string tests', (done) => {
    const test = 'active';
    const input = [
      { name: 'Alice', active: true },
      { name: 'Bob', active: false },
      { name: 'Charlie', active: true },
      { name: 'Dave', active: false }
    ];
    const expected = [
      { name: 'Bob', active: false },
      { name: 'Dave', active: false }
    ];

    pull_stream(
      Readable(input),
      pull_stream.filterNot(test),
      drain((actual) => {
        assert.deepStrictEqual(actual, expected);
        done();
      })
    );
  });

  it('should work with function tests', (done) => {
    const test = (x) => x % 2 === 0;
    const input = [1, 2, 3, 4, 5, 6];
    const expected = [1, 3, 5];

    pull_stream(
      Readable(input),
      pull_stream.filterNot(test),
      drain((actual) => {
        assert.deepStrictEqual(actual, expected);
        done();
      })
    );
  });

  it('should work with object tests', (done) => {
    const test = { active: true };
    const input = [
      { name: 'Alice', active: true },
      { name: 'Bob', active: false },
      { name: 'Charlie', active: true },
      { name: 'Dave', active: false }
    ];
    const expected = [
      { name: 'Bob', active: false },
      { name: 'Dave', active: false }
    ];

    pull_stream(
      Readable(input),
      pull_stream.filterNot(test),
      drain((actual) => {
        assert.deepStrictEqual(actual, expected);
        done();
      })
    );
  });
});
