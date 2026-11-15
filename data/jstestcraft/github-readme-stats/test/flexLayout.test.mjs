const assert = require('assert');
const generateSVGTransforms = require('/UT/dataset/github-readme-stats/src/common/utils.js');

describe('generateSVGTransforms', () => {
  
  it('should return an array of transformed <g> elements with default direction', () => {
    const input = {
      items: ['item1', 'item2', 'item3'],
      gap: 10,
      direction: 'row',
      sizes: [5, 5, 5]
    };
    const output = generateSVGTransforms(input);
    assert.deepStrictEqual(output, [
      '<g transform="translate(0, 0)">item1</g>',
      '<g transform="translate(15, 0)">item2</g>',
      '<g transform="translate(30, 0)">item3</g>'
    ]);
  });

  it('should return an array of transformed <g> elements with direction "column"', () => {
    const input = {
      items: ['item1', 'item2', 'item3'],
      gap: 10,
      direction: 'column',
      sizes: [5, 5, 5]
    };
    const output = generateSVGTransforms(input);
    assert.deepStrictEqual(output, [
      '<g transform="translate(0, 0)">item1</g>',
      '<g transform="translate(0, 15)">item2</g>',
      '<g transform="translate(0, 30)">item3</g>'
    ]);
  });

  it('should filter out falsy items', () => {
    const input = {
      items: ['item1', '', 'item3', null, 'item5'],
      gap: 10,
      direction: 'row',
      sizes: [5, 5, 5, 5, 5]
    };
    const output = generateSVGTransforms(input);
    assert.deepStrictEqual(output, [
      '<g transform="translate(0, 0)">item1</g>',
      '<g transform="translate(15, 0)">item3</g>',
      '<g transform="translate(30, 0)">item5</g>'
    ]);
  });

  it('should handle missing sizes by using default 0', () => {
    const input = {
      items: ['item1', 'item2'],
      gap: 10,
      direction: 'row',
      sizes: []
    };
    const output = generateSVGTransforms(input);
    assert.deepStrictEqual(output, [
      '<g transform="translate(0, 0)">item1</g>',
      '<g transform="translate(10, 0)">item2</g>'
    ]);
  });

  it('should handle undefined sizes by using default 0', () => {
    const input = {
      items: ['item1', 'item2'],
      gap: 10,
      direction: 'row'
      // sizes is undefined
    };
    const output = generateSVGTransforms(input);
    assert.deepStrictEqual(output, [
      '<g transform="translate(0, 0)">item1</g>',
      '<g transform="translate(10, 0)">item2</g>'
    ]);
  });

  it('should handle empty items array', () => {
    const input = {
      items: [],
      gap: 10,
      direction: 'row',
      sizes: []
    };
    const output = generateSVGTransforms(input);
    assert.deepStrictEqual(output, []);
  });

  it('should handle gap as zero', () => {
    const input = {
      items: ['item1', 'item2'],
      gap: 0,
      direction: 'row',
      sizes: [5, 5]
    };
    const output = generateSVGTransforms(input);
    assert.deepStrictEqual(output, [
      '<g transform="translate(0, 0)">item1</g>',
      '<g transform="translate(5, 0)">item2</g>'
    ]);
  });

  it('should handle negative sizes', () => {
    const input = {
      items: ['item1', 'item2'],
      gap: 10,
      direction: 'row',
      sizes: [-5, -5]
    };
    const output = generateSVGTransforms(input);
    assert.deepStrictEqual(output, [
      '<g transform="translate(0, 0)">item1</g>',
      '<g transform="translate(5, 0)">item2</g>'
    ]);
  });

  it('should handle very large numbers for sizes', () => {
    const input = {
      items: ['item1', 'item2'],
      gap: 10,
      direction: 'row',
      sizes: [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]
    };
    const output = generateSVGTransforms(input);
    assert.deepStrictEqual(output, [
      '<g transform="translate(0, 0)">item1</g>',
      `<g transform="translate(${Number.MAX_SAFE_INTEGER + 10}, 0)">item2</g>`
    ]);
  });

  it('should handle NaN values in sizes', () => {
    const input = {
      items: ['item1', 'item2'],
      gap: 10,
      direction: 'row',
      sizes: [NaN, 5]
    };
    const output = generateSVGTransforms(input);
    assert.deepStrictEqual(output, [
      '<g transform="translate(0, 0)">item1</g>',
      '<g transform="translate(10, 0)">item2</g>'
    ]);
  });

  it('should handle Infinity values in sizes', () => {
    const input = {
      items: ['item1', 'item2'],
      gap: 10,
      direction: 'row',
      sizes: [Infinity, 5]
    };
    const output = generateSVGTransforms(input);
    assert.deepStrictEqual(output, [
      '<g transform="translate(0, 0)">item1</g>',
      '<g transform="translate(Infinity, 0)">item2</g>'
    ]);
  });

});