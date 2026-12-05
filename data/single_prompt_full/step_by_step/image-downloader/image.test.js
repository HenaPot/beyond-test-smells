const assert = require('assert');
const { describe, it, beforeEach, afterEach } = require('mocha');
const path = require('path');
const URL = require('url').URL;
const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('image_downloader.image', () => {
  let requestStub;
  let imageDownloader;
  let pathStubs;

  beforeEach(() => {
    // Stub the request function
    requestStub = sinon.stub().resolves({});

    // Create stubs for path methods
    pathStubs = {
      extname: sinon.stub(path, 'extname'),
      basename: sinon.stub(path, 'basename'),
      join: sinon.stub(path, 'join'),
      resolve: sinon.stub(path, 'resolve'),
      isAbsolute: sinon.stub(path, 'isAbsolute')
    };

    // Mock the URL class
    global.URL = class MockURL {
      constructor(url) {
        this.url = url;
        this.pathname = url.split('?')[0].split('/').pop();
      }
    };

    // Load the module with stubbed dependencies
    imageDownloader = proxyquire('image-downloader', {
      './request': requestStub
    });
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should reject when options.url is missing', async () => {
    try {
      await imageDownloader.image({ dest: '/tmp' });
      assert.fail('Should have thrown error');
    } catch (err) {
      assert.strictEqual(err.message, 'The options.url is required');
    }
  });

  it('should reject when options.dest is missing', async () => {
    try {
      await imageDownloader.image({ url: 'http://example.com/image.jpg' });
      assert.fail('Should have thrown error');
    } catch (err) {
      assert.strictEqual(err.message, 'The options.dest is required');
    }
  });

  it('should extract filename when dest is directory and extractFilename=true', async () => {
    pathStubs.extname.returns(''); // Simulate directory path
    pathStubs.basename.returns('image.jpg');
    pathStubs.join.returns('/tmp/downloads/image.jpg');

    await imageDownloader.image({
      url: 'http://example.com/image.jpg',
      dest: '/tmp/downloads'
    });

    assert.ok(pathStubs.basename.called);
    assert.ok(pathStubs.join.calledWith('/tmp/downloads', 'image.jpg'));
    assert.ok(requestStub.calledWithMatch({ dest: '/tmp/downloads/image.jpg' }));
  });

  it('should not extract filename when dest has extension', async () => {
    pathStubs.extname.returns('.jpg'); // Simulate file path

    await imageDownloader.image({
      url: 'http://example.com/image.jpg',
      dest: '/tmp/downloads/myimage.jpg'
    });

    assert.ok(!pathStubs.basename.called);
    assert.ok(requestStub.calledWithMatch({ dest: '/tmp/downloads/myimage.jpg' }));
  });

  it('should handle URLs with encoded characters in filename', async () => {
    pathStubs.extname.returns('');
    pathStubs.basename.returns('image%20with%20spaces.jpg');
    pathStubs.join.returns('/tmp/downloads/image with spaces.jpg');

    await imageDownloader.image({
      url: 'http://example.com/image%20with%20spaces.jpg',
      dest: '/tmp/downloads'
    });

    assert.ok(pathStubs.join.calledWith('/tmp/downloads', 'image with spaces.jpg'));
  });

  it('should convert relative dest path to absolute', async () => {
    pathStubs.extname.returns('.jpg');
    pathStubs.isAbsolute.returns(false);
    pathStubs.resolve.returns('/absolute/path/to/image.jpg');

    await imageDownloader.image({
      url: 'http://example.com/image.jpg',
      dest: 'relative/path/image.jpg'
    });

    assert.ok(pathStubs.resolve.called);
    assert.ok(requestStub.calledWithMatch({ dest: '/absolute/path/to/image.jpg' }));
  });

  it('should leave absolute dest path unchanged', async () => {
    pathStubs.extname.returns('.jpg');
    pathStubs.isAbsolute.returns(true);

    await imageDownloader.image({
      url: 'http://example.com/image.jpg',
      dest: '/absolute/path/image.jpg'
    });

    assert.ok(!pathStubs.resolve.called);
    assert.ok(requestStub.calledWithMatch({ dest: '/absolute/path/image.jpg' }));
  });

  it('should pass all options to request when extractFilename=false', async () => {
    pathStubs.extname.returns('');

    const options = {
      url: 'http://example.com/image.jpg',
      dest: '/tmp/downloads',
      extractFilename: false,
      headers: { 'User-Agent': 'test' }
    };

    await imageDownloader.image(options);

    assert.ok(!pathStubs.basename.called);
    assert.ok(requestStub.calledWithMatch(options));
  });
});
