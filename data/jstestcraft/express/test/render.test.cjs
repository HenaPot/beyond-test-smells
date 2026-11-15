// Import necessary modules
const assert = require('assert');
const sinon = require('sinon');
const { render } = require('/UT/dataset/express/lib/response.js');

describe('render', function () {
    let req, res, app, sendStub, nextStub;

    beforeEach(function () {
        sendStub = sinon.stub();
        nextStub = sinon.stub();

        app = {
            render: sinon.stub()
        };

        req = {
            app: app,
            next: nextStub
        };

        res = {
            req: req,
            locals: { key: 'value' },
            send: sendStub
        };
    });

    it('should call app.render with the correct parameters', function () {
        const view = 'testView';
        const options = { someOption: 'someValue' };

        app.render.callsFake((v, o, cb) => cb(null, 'rendered string'));

        render.call(res, view, options);

        assert.strictEqual(app.render.callCount, 1);
        assert.deepStrictEqual(app.render.firstCall.args[0], view);
        assert.deepStrictEqual(app.render.firstCall.args[1], { someOption: 'someValue', _locals: res.locals });
    });

    it('should use a provided callback instead of default handler', function (done) {
        const view = 'testView';
        const options = {};
        const expectedString = 'rendered string';

        app.render.callsFake((v, o, cb) => cb(null, expectedString));

        const callback = (err, str) => {
            assert.strictEqual(err, null);
            assert.strictEqual(str, expectedString);
            done();
        };

        render.call(res, view, options, callback);
    });

    it('should default options to an empty object when not provided', function () {
        const view = 'testView';

        app.render.callsFake((v, o, cb) => cb(null, 'rendered string'));

        render.call(res, view);

        assert.deepStrictEqual(app.render.firstCall.args[1], { _locals: res.locals });
    });

    it('should handle callback as second argument', function (done) {
        const view = 'testView';
        const expectedString = 'rendered string';

        app.render.callsFake((v, o, cb) => cb(null, expectedString));

        const callback = (err, str) => {
            assert.strictEqual(err, null);
            assert.strictEqual(str, expectedString);
            done();
        };

        render.call(res, view, callback);
    });

    it('should handle error from app.render and call req.next with error', function () {
        const view = 'testView';
        const error = new Error('render error');

        app.render.callsFake((v, o, cb) => cb(error));

        render.call(res, view);

        assert.strictEqual(nextStub.callCount, 1);
        assert.strictEqual(nextStub.firstCall.args[0], error);
    });

    it('should use the default callback to send the rendered string', function () {
        const view = 'testView';
        const expectedString = 'rendered string';

        app.render.callsFake((v, o, cb) => cb(null, expectedString));

        render.call(res, view);

        assert.strictEqual(sendStub.callCount, 1);
        assert.strictEqual(sendStub.firstCall.args[0], expectedString);
    });

    it('should handle null, undefined, and empty options gracefully', function () {
        const view = 'testView';

        app.render.callsFake((v, o, cb) => cb(null, 'rendered string'));

        render.call(res, view, null);
        assert.deepStrictEqual(app.render.firstCall.args[1], { _locals: res.locals });

        render.call(res, view, undefined);
        assert.deepStrictEqual(app.render.secondCall.args[1], { _locals: res.locals });
    });

    it('should merge res.locals into opts', function () {
        const view = 'testView';
        const options = { anotherOption: 'anotherValue' };

        app.render.callsFake((v, o, cb) => cb(null, 'rendered string'));

        render.call(res, view, options);

        assert.deepStrictEqual(app.render.firstCall.args[1], { anotherOption: 'anotherValue', _locals: res.locals });
    });
});