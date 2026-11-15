const assert = require('assert');
const path = require('path');
const image_downloader = require('image-downloader');
const sinon = require('sinon');
const { URL } = require('url');

// Mock the request function
const request = sinon.stub().resolves({});
image_downloader.image.__setRequest(request);

describe('image_downloader.image', function() {
  beforeEach(function() {
    // Reset the request stub before each test
    request.reset();
  });

  it('should reject when options.url is missing', async function() {
    try {
      await image_downloader.image({ dest: '/tmp' });
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.strictEqual(err.message, 'The options.url is required');
    }
  });

  it('should reject when options.dest is missing', async function() {
    try {
      await image_downloader.image({ url: 'http://example.com/image.jpg' });
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.strictEqual(err.message, 'The options.dest is required');
    }
  });

  it('should handle relative dest paths by making them absolute', async function() {
    const relativePath = 'downloads/images';
    const expectedPath = path.resolve(__dirname, relativePath);
    
    await image_downloader.image({
      url: 'http://example.com/image.jpg',
      dest: relativePath
    });
    
    assert.strictEqual(request.args[0][0].dest, expectedPath);
  });

  it('should extract filename from URL when dest is a directory (extractFilename=true)', async function() {
    const url = 'http://example.com/path/to/image.jpg';
    const destDir = '/tmp/downloads';
    const expectedDest = path.join(destDir, 'image.jpg');
    
    await image_downloader.image({
      url,
      dest: destDir
    });
    
    assert.strictEqual(request.args[0][0].dest, expectedDest);
  });

  it('should not extract filename when extractFilename=false', async function() {
    const url = 'http://example.com/path/to/image.jpg';
    const dest = '/tmp/downloads/image.jpg';
    
    await image_downloader.image({
      url,
      dest,
      extractFilename: false
    });
    
    assert.strictEqual(request.args[0][0].dest, dest);
  });

  it('should decode URI-encoded filenames', async function() {
    const url = 'http://example.com/path/to/image%20with%20spaces.jpg';
    const destDir = '/tmp/downloads';
    const expectedDest = path.join(destDir, 'image with spaces.jpg');
    
    await image_downloader.image({
      url,
      dest: destDir
    });
    
    assert.strictEqual(request.args[0][0].dest, expectedDest);
  });

  it('should not modify dest when it already has an extension', async function() {
    const url = 'http://example.com/path/to/image.jpg';
    const dest = '/tmp/downloads/custom.jpg';
    
    await image_downloader.image({
      url,
      dest
    });
    
    assert.strictEqual(request.args[0][0].dest, dest);
  });
});
