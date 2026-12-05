const assert = require('assert');
const express = require('express');
const EventEmitter = require('events');

describe('express()', function() {
  it('should return a function (the app)', function() {
    const app = express();
    assert.strictEqual(typeof app, 'function');
  });

  it('should have handle method', function() {
    const app = express();
    assert.strictEqual(typeof app.handle, 'function');
  });

  it('should mixin EventEmitter methods', function() {
    const app = express();
    assert.strictEqual(typeof app.on, 'function');
    assert.strictEqual(typeof app.emit, 'function');
  });

  it('should have request and response prototypes', function() {
    const app = express();
    assert.ok(app.request);
    assert.ok(app.response);
    assert.strictEqual(app.request.app, app);
    assert.strictEqual(app.response.app, app);
  });

  it('should have init method', function() {
    const app = express();
    assert.strictEqual(typeof app.init, 'function');
  });

  it('should maintain prototype chain for request/response', function() {
    const app = express();
    assert.ok(app.request instanceof Object);
    assert.ok(app.response instanceof Object);
  });

  it('should be callable as a request handler', function() {
    const app = express();
    let called = false;
    
    // Mock request handler
    app.handle = function(req, res, next) {
      called = true;
    };
    
    // Call as middleware would
    app({}, {}, () => {});
    assert.strictEqual(called, true);
  });

  it('should inherit from EventEmitter', function() {
    const app = express();
    assert.ok(app instanceof EventEmitter);
  });
});
