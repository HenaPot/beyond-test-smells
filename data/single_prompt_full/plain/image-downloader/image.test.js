const assert = require('assert');
const path = require('path');
const image_downloader = require('image-downloader');
const fs = require('fs');
const { URL } = require('url');

// Mock the request function to avoid actual network requests
const originalRequest = image_downloader.image.request;
let mockRequestCalled = false;
let mockRequestArgs = null;

before(() => {
  image_downloader.image.request = (options) => {
    mockRequestCalled = true;
    mockRequestArgs = options;
    return Promise.resolve();
  };
});

after(() => {
  image_downloader.image.request = originalRequest;
});

describe('image_downloader.image', () => {
  beforeEach(() => {
    mockRequestCalled = false;
    mockRequestArgs = null;
  });

  it('should reject when options.url is missing', async () => {
    try {
      await image_downloader.image({ dest: '/tmp' });
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.strictEqual(err.message, 'The options.url is required');
    }
  });

  it('should reject when options.dest is missing', async () => {
    try {
      await image_downloader.image({ url: 'http://example.com/image.jpg' });
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.strictEqual(err.message, 'The options.dest is required');
    }
  });

  it('should add filename to dest when extractFilename is true and dest has no extension', async () => {
    const url = 'http://example.com/images/photo.jpg';
    const dest = '/tmp/downloads';
    
    await image_downloader.image({ url, dest });
    
    assert(mockRequestCalled);
    assert.strictEqual(
      mockRequestArgs.dest,
      path.join(dest, 'photo.jpg')
    );
  });

  it('should not modify dest when it already has an extension', async () => {
    const url = 'http://example.com/images/photo.jpg';
    const dest = '/tmp/downloads/custom.jpg';
    
    await image_downloader.image({ url, dest });
    
    assert(mockRequestCalled);
    assert.strictEqual(mockRequestArgs.dest, dest);
  });

  it('should handle URL-encoded filenames', async () => {
    const url = 'http://example.com/images/photo%20with%20spaces.jpg';
    const dest = '/tmp/downloads';
    
    await image_downloader.image({ url, dest });
    
    assert(mockRequestCalled);
    assert.strictEqual(
      mockRequestArgs.dest,
      path.join(dest, 'photo with spaces.jpg')
    );
  });

  it('should resolve relative dest paths to absolute paths', async () => {
    const url = 'http://example.com/image.jpg';
    const dest = 'relative/path';
    
    await image_downloader.image({ url, dest });
    
    assert(mockRequestCalled);
    assert.strictEqual(
      mockRequestArgs.dest,
      path.resolve(__dirname, dest, 'image.jpg')
    );
  });

  it('should not modify dest when extractFilename is false', async () => {
    const url = 'http://example.com/image.jpg';
    const dest = '/tmp/downloads';
    
    await image_downloader.image({ url, dest, extractFilename: false });
    
    assert(mockRequestCalled);
    assert.strictEqual(mockRequestArgs.dest, dest);
  });
});
