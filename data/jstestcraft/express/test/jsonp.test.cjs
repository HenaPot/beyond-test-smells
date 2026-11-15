const assert = require('assert');
const { jsonp } = require('/UT/dataset/express/lib/response.js');
const sinon = require('sinon');

describe('jsonp', function () {
    let resMock;

    beforeEach(function () {
        resMock = {
            app: {
                get: sinon.stub()
            },
            req: {
                query: {}
            },
            get: sinon.stub(),
            set: sinon.stub(),
            send: sinon.stub()
        };
    });

    it('should set default content-type to application/json if not set', function () {
        resMock.get.withArgs('Content-Type').returns(undefined);
        resMock.app.get.withArgs('jsonp callback name').returns('callback');
        jsonp.call(resMock, {});

        assert(resMock.set.calledWith('X-Content-Type-Options', 'nosniff'));
        assert(resMock.set.calledWith('Content-Type', 'application/json'));
    });

    it('should use the first callback if multiple provided', function () {
        resMock.req.query['callback'] = ['firstCallback', 'secondCallback'];
        resMock.app.get.withArgs('jsonp callback name').returns('callback');
        
        jsonp.call(resMock, {});

        assert(resMock.set.calledWith('Content-Type', 'text/javascript'));
        sinon.assert.match(resMock.send.args[0][0], /firstCallback/);
    });

    it('should sanitize callback name', function () {
        resMock.req.query['callback'] = 'alert(1)';
        resMock.app.get.withArgs('jsonp callback name').returns('callback');
        
        jsonp.call(resMock, {});

        assert(resMock.set.calledWith('Content-Type', 'text/javascript'));
        sinon.assert.match(resMock.send.args[0][0], /alert1/);
    });

    it('should replace unsafe unicode characters in JSONP response', function () {
        resMock.req.query['callback'] = 'cb';
        resMock.app.get.withArgs('jsonp callback name').returns('callback');
        
        jsonp.call(resMock, '\u2028 and \u2029');

        const sentBody = resMock.send.args[0][0];
        assert.ok(sentBody.includes('\\u2028'));
        assert.ok(sentBody.includes('\\u2029'));
    });

    it('should handle undefined body', function () {
        resMock.req.query['callback'] = 'cb';
        resMock.app.get.withArgs('jsonp callback name').returns('callback');
        
        jsonp.call(resMock, undefined);

        const sentBody = resMock.send.args[0][0];
        assert.strictEqual(sentBody, '/**/ typeof cb === \'function\' && cb();');
    });

    it('should not set JSONP headers if callback is not a string or empty', function () {
        resMock.req.query['callback'] = '';
        resMock.app.get.withArgs('jsonp callback name').returns('callback');
        
        jsonp.call(resMock, 'test');

        assert(!resMock.set.calledWith('Content-Type', 'text/javascript'));

        resMock.req.query['callback'] = 123;
        jsonp.call(resMock, 'test');
        
        assert(!resMock.set.calledWith('Content-Type', 'text/javascript'));
    });

    it('should escape unsafe characters if json escape is true', function () {
        resMock.req.query['callback'] = 'cb';
        resMock.app.get.withArgs('jsonp callback name').returns('callback');
        resMock.app.get.withArgs('json escape').returns(true);
        const stringifyStub = sinon.stub().returns('unsafe \u2028 \u2029 json');
        
        jsonp.call({ ...resMock, stringify: stringifyStub });

        const sentBody = resMock.send.args[0][0];
        assert.ok(sentBody.includes('\\u2028'));
        assert.ok(sentBody.includes('\\u2029'));
    });
});