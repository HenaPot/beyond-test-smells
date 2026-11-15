const assert = require('assert');
const path = require('path');
const sinon = require('sinon');
const proxyquire = require('proxyquire');

// Mocking the external dependencies
const get = sinon.stub();
const healthcheck = sinon.stub();

const koaHealthMWFactory = proxyquire('/UT/dataset/mindjs/packages/platform-koa/src/middleware/index.js', {
  'lodash/get': get,
  './healthcheck': healthcheck
});

describe('koaHealthMWFactory', () => {

  afterEach(() => {
    sinon.restore();
  });

  it('should use default routePath when not provided in healthConfig', () => {
    const healthConfig = {};
    get.withArgs(healthConfig, 'routePath', '/ping').returns('/ping');
    get.withArgs(healthConfig, 'customData').returns(undefined);
    get.withArgs(healthConfig, 'healthCheckToken', process.env.APP_HEALTH_CHECK_TOKEN).returns(process.env.APP_HEALTH_CHECK_TOKEN);
    
    koaHealthMWFactory(healthConfig);

    assert(get.calledWith(healthConfig, 'routePath', '/ping'));
    assert(healthcheck.calledWith({ path: '/ping', custom: undefined }, process.env.APP_HEALTH_CHECK_TOKEN));
  });

  it('should use provided routePath from healthConfig', () => {
    const healthConfig = { routePath: '/health' };
    get.withArgs(healthConfig, 'routePath', '/ping').returns('/health');
    
    koaHealthMWFactory(healthConfig);

    assert(get.calledWith(healthConfig, 'routePath', '/ping'));
    assert(healthcheck.calledWithMatch({ path: '/health' }));
  });

  it('should use default healthCheckToken when not provided in healthConfig', () => {
    const healthConfig = {};
    get.withArgs(healthConfig, 'healthCheckToken', process.env.APP_HEALTH_CHECK_TOKEN).returns(process.env.APP_HEALTH_CHECK_TOKEN);
    
    koaHealthMWFactory(healthConfig);

    assert(get.calledWith(healthConfig, 'healthCheckToken', process.env.APP_HEALTH_CHECK_TOKEN));
    assert(healthcheck.calledWith(sinon.match.any, process.env.APP_HEALTH_CHECK_TOKEN));
  });

  it('should use provided healthCheckToken from healthConfig', () => {
    const healthConfig = { healthCheckToken: 'customToken' };
    get.withArgs(healthConfig, 'healthCheckToken', process.env.APP_HEALTH_CHECK_TOKEN).returns('customToken');
    
    koaHealthMWFactory(healthConfig);

    assert(get.calledWith(healthConfig, 'healthCheckToken', process.env.APP_HEALTH_CHECK_TOKEN));
    assert(healthcheck.calledWith(sinon.match.any, 'customToken'));
  });

  it('should handle custom report data in healthConfig', () => {
    const customData = { info: 'custom' };
    const healthConfig = { customData };
    get.withArgs(healthConfig, 'customData').returns(customData);
    
    koaHealthMWFactory(healthConfig);

    assert(get.calledWith(healthConfig, 'customData'));
    assert(healthcheck.calledWithMatch({ custom: customData }));
  });

  it('should handle undefined healthConfig gracefully', () => {
    koaHealthMWFactory(undefined);

    assert(get.calledWith(undefined, 'routePath', '/ping'));
    assert(get.calledWith(undefined, 'customData'));
    assert(get.calledWith(undefined, 'healthCheckToken', process.env.APP_HEALTH_CHECK_TOKEN));
  });

  it('handles null routePath gracefully', () => {
    const healthConfig = { routePath: null };
    get.withArgs(healthConfig, 'routePath', '/ping').returns('/ping');
    
    koaHealthMWFactory(healthConfig);

    assert(get.calledWith(healthConfig, 'routePath', '/ping'));
    assert(healthcheck.calledWithMatch({ path: '/ping' }));
  });

  it('handles extremely large customData', () => {
    const largeData = new Array(1000000).fill('a').join('');
    const healthConfig = { customData: largeData };
    get.withArgs(healthConfig, 'customData').returns(largeData);
    
    koaHealthMWFactory(healthConfig);

    assert(healthcheck.calledWithMatch({ custom: largeData }));
  });

});