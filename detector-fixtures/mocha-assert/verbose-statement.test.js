// Fixture for the full study. Style: mocha-assert. Intended: Verbose Statement: one test with more than 13 statements.
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets every person in a list', function () {
    const names = [];
    names.push('Ann');
    names.push('Bob');
    names.push('Cid');
    names.push('Dee');
    names.push('Eve');
    names.push('Fay');
    names.push('Gus');
    names.push('Hal');
    names.push('Ivy');
    names.push('Jon');
    names.push('Kim');
    const text = names.map(greet).join('; ');
    assert.strictEqual(text, 'Hello, Ann; Hello, Bob; Hello, Cid; Hello, Dee; Hello, Eve; Hello, Fay; Hello, Gus; Hello, Hal; Hello, Ivy; Hello, Jon; Hello, Kim', 'all greetings');
  });
});
