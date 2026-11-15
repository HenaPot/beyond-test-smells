const assert = require('assert');
const path = require('path');
const sinon = require('sinon');
const { URL } = require('url');
const { image } = require('/UT/dataset/image-downloader/index.js');

describe('image downloader', () => {
  let requestStub;

  beforeEach(() => {
    requestStub = sinon.stub().resolves();
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should reject if options.url is missing', async () => {
    await assert.rejects(() => image({ dest: '/some/path' }), {
      message: 'The options.url is required'
    });
  });

  it('should reject if options.dest is missing', async () => {
    await assert.rejects(() => image({ url: 'http://example.com/image.jpg' }), {
      message: 'The options.dest is required'
    });
  });

  it('should use the basename from the URL if extractFilename is true and dest has no extension', async () => {
    const options = {
      url: 'http://example.com/image.jpg',
      dest: '/some/path'
    };

    const expectedDest = path.join(options.dest, 'image.jpg');
    requestStub.resolves();

    sinon.replace(global, 'request', requestStub);
    
    await image(options);

    assert.strictEqual(options.dest, expectedDest);
    assert(requestStub.calledOnce);
  });

  it('should resolve absolute path for options.dest', async () => {
    const options = {
      url: 'http://example.com/image.jpg',
      dest: 'relative/path'
    };

    const expectedDest = path.resolve(__dirname, options.dest);
    requestStub.resolves();

    sinon.replace(global, 'request', requestStub);

    await image(options);

    assert.strictEqual(options.dest, expectedDest);
    assert(requestStub.calledOnce);
  });

  it('should not change dest if extractFilename is false', async () => {
    const options = {
      url: 'http://example.com/image.jpg',
      dest: '/some/path',
      extractFilename: false
    };

    requestStub.resolves();
    
    sinon.replace(global, 'request', requestStub);

    await image(options);

    assert.strictEqual(options.dest, path.resolve(__dirname, options.dest));
    assert(requestStub.calledOnce);
  });

  it('should handle URLs with encoded characters', async () => {
    const options = {
      url: 'http://example.com/%E2%9C%93.jpg',
      dest: '/some/path'
    };

    const expectedDest = path.join(options.dest, '✓.jpg');
    requestStub.resolves();

    sinon.replace(global, 'request', requestStub);

    await image(options);

    assert.strictEqual(options.dest, expectedDest);
    assert(requestStub.calledOnce);
  });

  it('should call request with correct options', async () => {
    const options = {
      url: 'http://example.com/image.jpg',
      dest: '/some/path/image.jpg'
    };

    requestStub.resolves();

    sinon.replace(global, 'request', requestStub);

    await image(options);

    assert(requestStub.calledOnceWithExactly(options));
  });
});