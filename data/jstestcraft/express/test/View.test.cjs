const assert = require('assert');
const path = require('path');
const proxyquire = require('proxyquire');

const View = proxyquire('/UT/dataset/express/lib/view.js', {
  // Mock module loading for engines
  'some_engine': { __express: () => {} },
  'another_engine': { __express: 'not_a_function' }
});

describe('View', () => {
  it('should initialize correctly with default engine and extension', () => {
    const options = {
      defaultEngine: 'some_engine',
      engines: {}
    };
    const view = new View('template', options);

    assert.strictEqual(view.defaultEngine, 'some_engine');
    assert.strictEqual(view.ext, '.some_engine');
    assert.strictEqual(view.name, 'template');
  });

  it('should throw error if no default engine and no extension provided', () => {
    const options = { engines: {} };
    assert.throws(() => {
      new View('template', options);
    }, /No default engine was specified and no extension was provided\./);
  });

  it('should set extension from default engine when not provided', () => {
    const options = {
      defaultEngine: 'some_engine',
      engines: {}
    };
    const view = new View('template', options);

    assert.strictEqual(view.ext, '.some_engine');
  });

  it('should load engine if not already loaded', () => {
    const options = {
      defaultEngine: 'some_engine',
      engines: {}
    };
    const view = new View('template', options);

    assert.strictEqual(typeof options.engines['.some_engine'], 'function');
  });

  it('should throw error if engine module does not provide a view engine', () => {
    const options = {
      defaultEngine: 'another_engine',
      engines: {}
    };
    assert.throws(() => {
      new View('template', options);
    }, /Module "another_engine" does not provide a view engine\./);
  });

  it('should set the path by looking up the file name', () => {
    const options = {
      defaultEngine: 'some_engine',
      engines: { '.some_engine': () => {} },
      root: '/views'
    };
    const view = new View('template.some_engine', options);

    assert.strictEqual(view.path, view.lookup('template.some_engine'));
  });

  it('should handle null and undefined values in options', () => {
    const options = {
      defaultEngine: null,
      engines: undefined
    };
    assert.throws(() => {
      new View('template', options);
    }, /No default engine was specified and no extension was provided\./);
  });
  
  it('should correctly handle an empty string name', () => {
    const options = {
      defaultEngine: 'some_engine',
      engines: {}
    };
    assert.doesNotThrow(() => {
      new View('', options);
    });
  });

  it('should require an extension if no default engine is provided', () => {
    const options = { engines: {} };
    assert.throws(() => {
      new View('template', options);
    }, /No default engine was specified and no extension was provided\./);
  });
});