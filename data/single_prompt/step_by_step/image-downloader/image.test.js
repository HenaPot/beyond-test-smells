const assert = require('assert');
const path = require('path');
const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('image-downloader', () => {
  let imageDownloader;
  let requestStub;

  beforeEach(() => {
    requestStub = sinon.stub().resolves('download-result');
    
    imageDownloader = proxyquire('image-downloader', {
      './request': requestStub
    });
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('image()', () => {
    it('should reject when url is missing', async () => {
      await assert.rejects(
        imageDownloader.image({ dest: '/tmp' }),
        { message: 'The options.url is required' }
      );
    });

    it('should reject when dest is missing', async () => {
      await assert.rejects(
        imageDownloader.image({ url: 'http://test.com/image.jpg' }),
        { message: 'The options.dest is required' }
      );
    });

    it('should append filename from URL when dest is directory', async () => {
      const result = await imageDownloader.image({
        url: 'http://test.com/images/photo.jpg',
        dest: '/downloads'
      });

      assert.strictEqual(requestStub.calledOnce, true);
      const options = requestStub.firstCall.args[0];
      assert.strictEqual(options.dest, path.resolve('/downloads/photo.jpg'));
    });

    it('should use dest as-is when it has extension', async () => {
      const result = await imageDownloader.image({
        url: 'http://test.com/images/photo.jpg',
        dest: '/downloads/custom.jpg'
      });

      const options = requestStub.firstCall.args[0];
      assert.strictEqual(options.dest, path.resolve('/downloads/custom.jpg'));
    });

    it('should decode URL-encoded filenames', async () => {
      const result = await imageDownloader.image({
        url: 'http://test.com/images/photo%20with%20spaces.jpg',
        dest: '/downloads'
      });

      const options = requestStub.firstCall.args[0];
      assert.strictEqual(options.dest, path.resolve('/downloads/photo with spaces.jpg'));
    });

    it('should convert relative dest paths to absolute', async () => {
      const result = await imageDownloader.image({
        url: 'http://test.com/image.jpg',
        dest: 'downloads/custom.jpg'
      });

      const options = requestStub.firstCall.args[0];
      assert(path.isAbsolute(options.dest));
      assert(options.dest.endsWith('downloads/custom.jpg'));
    });

    it('should preserve absolute dest paths', async () => {
      const absPath = path.resolve('/absolute/path/image.jpg');
      const result = await imageDownloader.image({
        url: 'http://test.com/image.jpg',
        dest: absPath
      });

      const options = requestStub.firstCall.args[0];
      assert.strictEqual(options.dest, absPath);
    });

    it('should skip filename extraction when extractFilename=false', async () => {
      const result = await imageDownloader.image({
        url: 'http://test.com/image.jpg',
        dest: '/downloads',
        extractFilename: false
      });

      const options = requestStub.firstCall.args[0];
      assert.strictEqual(options.dest, path.resolve('/downloads'));
    });

    it('should return whatever request() returns', async () => {
      requestStub.resolves('test-result');
      const result = await imageDownloader.image({
        url: 'http://test.com/image.jpg',
        dest: '/downloads'
      });

      assert.strictEqual(result, 'test-result');
    });
  });
});
