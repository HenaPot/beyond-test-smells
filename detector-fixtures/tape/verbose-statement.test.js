// Fixture for the full study. Style: tape. Intended: Verbose Statement: one test with more than 13 statements.
const test = require('tape');
const { add, greet, parse, Point } = require('../sut');

test('greets every person in a list', function (t) {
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
  t.equal(text, 'Hello, Ann; Hello, Bob; Hello, Cid; Hello, Dee; Hello, Eve; Hello, Fay; Hello, Gus; Hello, Hal; Hello, Ivy; Hello, Jon; Hello, Kim', 'all greetings');
  t.end();
});
