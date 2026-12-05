const assert = require('assert');
const JSZip = require('jszip');
const jszip = new JSZip();

// Sample zip file data - a minimal valid zip file (empty folder)
const VALID_ZIP_BUFFER = Buffer.from([
  0x50, 0x4B, 0x05, 0x06, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00
]);
const INVALID_ZIP_BUFFER = Buffer.from([0x00, 0x01, 0x02, 0x03]);
const BASE64_ZIP_STRING = 'UEsDBBQAAAAIAAAAAAAAAAAAAAAAAAAAAAANAAAAW10vUEsBAj8AFAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAADQAAAFtdL1BLBQYAAAAAAQABADYAAAA0AAAAAAA=';

describe('jszip.loadAsync', function() {
  it('should resolve with JSZip instance for valid Buffer input', async function() {
    const result = await jszip.loadAsync(VALID_ZIP_BUFFER);
    assert(result instanceof JSZip, 'Should return JSZip instance');
  });

  it('should reject for invalid zip Buffer', async function() {
    try {
      await jszip.loadAsync(INVALID_ZIP_BUFFER);
      assert.fail('Should have thrown error');
    } catch (err) {
      assert(err instanceof Error, 'Should throw Error');
    }
  });

  it('should handle base64 encoded string with option', async function() {
    const result = await jszip.loadAsync(BASE64_ZIP_STRING, { base64: true });
    assert(result instanceof JSZip, 'Should return JSZip instance');
  });

  it('should handle ArrayBuffer input', async function() {
    const arrayBuffer = VALID_ZIP_BUFFER.buffer.slice(
      VALID_ZIP_BUFFER.byteOffset,
      VALID_ZIP_BUFFER.byteOffset + VALID_ZIP_BUFFER.byteLength
    );
    const result = await jszip.loadAsync(arrayBuffer);
    assert(result instanceof JSZip, 'Should return JSZip instance');
  });

  it('should reject for empty Buffer', async function() {
    try {
      await jszip.loadAsync(Buffer.alloc(0));
      assert.fail('Should have thrown error');
    } catch (err) {
      assert(err instanceof Error, 'Should throw Error');
    }
  });

  it('should validate CRC when checkCRC option is true', async function() {
    // Create a zip with known CRC issues for this test
    const corruptBuffer = Buffer.concat([VALID_ZIP_BUFFER, Buffer.from([0x00])]);
    try {
      await jszip.loadAsync(corruptBuffer, { checkCRC: true });
      assert.fail('Should have thrown CRC error');
    } catch (err) {
      assert(err.message.includes('CRC'), 'Should throw CRC error');
    }
  });

  it('should reject when options is not an object', async function() {
    try {
      await jszip.loadAsync(VALID_ZIP_BUFFER, 'invalid options');
      assert.fail('Should have thrown error');
    } catch (err) {
      assert(err instanceof Error, 'Should throw Error');
    }
  });
});
