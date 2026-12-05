// Fixture for the full study. Style: chai. Intended: Verbose Statement: one test with more than 13 statements.
const { expect } = require('chai');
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
    expect(text, 'all greetings').to.equal('Hello, Ann; Hello, Bob; Hello, Cid; Hello, Dee; Hello, Eve; Hello, Fay; Hello, Gus; Hello, Hal; Hello, Ivy; Hello, Jon; Hello, Kim');
  });
});
