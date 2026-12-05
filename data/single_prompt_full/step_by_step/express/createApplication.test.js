const assert = require('assert');
const EventEmitter = require('events');
const express = require('express');

describe('express()', function() {
  it('should return a function', function() {
    const app = express();
    assert.strictEqual(typeof app, 'function');
  });

  it('should have handle method', function() {
    const app = express();
    assert.strictEqual(typeof app.handle, 'function');
  });

  it('should inherit from EventEmitter', function() {
    const app = express();
    assert.strictEqual(app instanceof EventEmitter, true);
    assert.strictEqual(typeof app.on, 'function');
    assert.strictEqual(typeof app.emit, 'function');
  });

  it('should have request and response prototypes', function() {
    const app = express();
    assert(app.request, 'should have request prototype');
    assert(app.response, 'should have response prototype');
    assert.strictEqual(app.request.app, app);
    assert.strictEqual(app.response.app, app);
  });

  it('request and response prototypes should be separate instances', function() {
    const app1 = express();
    const app2 = express();
    assert.notStrictEqual(app1.request, app2.request);
    assert.notStrictEqual(app1.response, app2.response);
  });

  it('should be initialized properly', function() {
    const app = express();
    assert.strictEqual(app.enabled('x-powered-by'), true);
    assert(Array.isArray(app.settings.etag.fn), 'should have etag functions');
    assert.strictEqual(typeof app.settings.env, 'string');
  });

  it('should maintain separate settings per app', function() {
    const app1 = express();
    const app2 = express();
    app1.disable('x-powered-by');
    assert.strictEqual(app1.enabled('x-powered-by'), false);
    assert.strictEqual(app2.enabled('x-powered-by'), true);
  });
});
