const assert = require('assert');
const proxyquire = require('proxyquire').noCallThru();
const sinon = require('sinon');

describe('Test waitsForWrapper function', function () {
    let jasmineMock;
    let waitsForWrapper;

    beforeEach(function () {
        // Create a mock for jasmine.getEnv().currentSpec.waitsFor
        jasmineMock = {
            getEnv: sinon.stub().returns({
                currentSpec: {
                    waitsFor: sinon.spy()
                }
            })
        };

        waitsForWrapper = proxyquire('/UT/dataset/q/spec/lib/jasmine-1.2.0/jasmine.js', {
            'jasmine': jasmineMock
        });
    });

    it('should call jasmine.getEnv().currentSpec.waitsFor with all arguments', function () {
        const latchFunction = () => true;
        const timeoutMessage = "Timeout occurred";
        const timeout = 1000;

        waitsForWrapper(latchFunction, timeoutMessage, timeout);

        assert(jasmineMock.getEnv().calledOnce, 'Expected getEnv to be called once');
        assert(jasmineMock.getEnv().currentSpec.waitsFor.calledOnce, 'Expected waitsFor to be called once');
        assert(jasmineMock.getEnv().currentSpec.waitsFor.calledWithExactly(
            latchFunction,
            timeoutMessage,
            timeout
        ), 'Expected waitsFor to be called with correct arguments');
    });

    it('should handle being called with only latchFunction', function () {
        const latchFunction = () => true;

        waitsForWrapper(latchFunction);

        assert(jasmineMock.getEnv().currentSpec.waitsFor.calledOnce, 'Expected waitsFor to be called once');
        assert(jasmineMock.getEnv().currentSpec.waitsFor.calledWithExactly(
            latchFunction
        ), 'Expected waitsFor to be called with only latchFunction');
    });

    it('should handle being called with latchFunction and timeoutMessage', function () {
        const latchFunction = () => true;
        const timeoutMessage = "Timeout occurred";

        waitsForWrapper(latchFunction, timeoutMessage);

        assert(jasmineMock.getEnv().currentSpec.waitsFor.calledOnce, 'Expected waitsFor to be called once');
        assert(jasmineMock.getEnv().currentSpec.waitsFor.calledWithExactly(
            latchFunction,
            timeoutMessage
        ), 'Expected waitsFor to be called with latchFunction and timeoutMessage');
    });

    it('should handle being called with undefined values', function () {
        waitsForWrapper(undefined, undefined, undefined);

        assert(jasmineMock.getEnv().currentSpec.waitsFor.calledOnce, 'Expected waitsFor to be called once');
        assert(jasmineMock.getEnv().currentSpec.waitsFor.calledWithExactly(
            undefined,
            undefined,
            undefined
        ), 'Expected waitsFor to be called with undefined values');
    });

    it('should throw an error when latchFunction is not a function', function () {
        assert.throws(() => {
            waitsForWrapper(null);
        }, {
            message: 'Expected latchFunction to be a function'
        });
    });
});