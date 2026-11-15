const assert = require('assert');
const sinon = require('sinon');
const pathIsAbsolute = require('path').isAbsolute;
const send = require('send');
const sendfile = require('sendfile');
const { sendFile } = require('/UT/dataset/express/lib/response.js');

describe('sendFile', function() {
  let req, res, next, app, mockSend, mockSendfile;

  beforeEach(function() {
    req = { next: sinon.spy() };
    next = sinon.spy();
    res = {
      req: req,
      app: {
        enabled: sinon.stub().returns(true)
      }
    };
    mockSend = sinon.stub(send);
    mockSendfile = sinon.stub(sendfile);
  });

  afterEach(function() {
    sinon.restore();
  });

  it('should throw TypeError if path is missing', function() {
    assert.throws(() => sendFile.call(res, undefined, {}, next), TypeError, 'path argument is required to res.sendFile');
  });

  it('should throw TypeError if path is not a string', function() {
    assert.throws(() => sendFile.call(res, 123, {}, next), TypeError, 'path must be a string to res.sendFile');
  });

  it('should throw TypeError if path is relative and no root is specified', function() {
    sinon.stub(pathIsAbsolute).returns(false);
    assert.throws(() => sendFile.call(res, 'relative/path', {}, next), TypeError, 'path must be absolute or specify root to res.sendFile');
  });

  it('should support function as second argument', function() {
    const done = sinon.spy();
    sinon.stub(pathIsAbsolute).returns(true);
    sendFile.call(res, '/absolute/path', done);
    assert.ok(done.notCalled);
  });

  it('should set etag option based on app configuration', function() {
    sinon.stub(pathIsAbsolute).returns(true);
    sendFile.call(res, '/absolute/path', {}, next);
    assert.ok(mockSend.calledWith(req, encodeURI('/absolute/path'), { etag: true }));
  });

  it('should call callback with error if sendfile encounters error', function() {
    const done = sinon.spy();
    sinon.stub(pathIsAbsolute).returns(true);
    sendFile.call(res, '/absolute/path', {}, done);
    mockSendfile.yield(new Error('fail'));
    assert.ok(done.calledWith(sinon.match.instanceOf(Error)));
  });

  it('should call next if sendfile error is EISDIR', function() {
    sinon.stub(pathIsAbsolute).returns(true);
    sendFile.call(res, '/absolute/path', {}, next);
    mockSendfile.yield({ code: 'EISDIR' });
    assert.ok(next.called);
  });

  it('should call next with error if sendfile encounters non-write error', function() {
    sinon.stub(pathIsAbsolute).returns(true);
    sendFile.call(res, '/absolute/path', {}, next);
    mockSendfile.yield({ code: 'ENOENT' });
    assert.ok(next.calledWith({ code: 'ENOENT' }));
  });

  it('should not call next if sendfile error is write or ECONNABORTED', function() {
    sinon.stub(pathIsAbsolute).returns(true);
    sendFile.call(res, '/absolute/path', {}, next);
    mockSendfile.yield({ code: 'ECONNABORTED', syscall: 'write' });
    assert.ok(next.notCalled);
  });

  // Additional edge case tests
  it('should handle null options gracefully', function() {
    sinon.stub(pathIsAbsolute).returns(true);
    sendFile.call(res, '/absolute/path', null, next);
    assert.ok(mockSend.calledWith(req, encodeURI('/absolute/path'), { etag: true }));
  });

  it('should handle undefined options gracefully', function() {
    sinon.stub(pathIsAbsolute).returns(true);
    sendFile.call(res, '/absolute/path', undefined, next);
    assert.ok(mockSend.calledWith(req, encodeURI('/absolute/path'), { etag: true }));
  });
});