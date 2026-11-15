// The tiny code under test that every fixture imports. Not a test file.
function add(a, b) {
  return a + b;
}

function greet(name) {
  return 'Hello, ' + name;
}

function parse(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  return text.split(',');
}

class Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }

  toString() {
    return '(' + this.x + ', ' + this.y + ')';
  }
}

module.exports = { add, greet, parse, Point };
