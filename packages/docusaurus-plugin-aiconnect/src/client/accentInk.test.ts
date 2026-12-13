import { describe, expect, it } from 'vitest';
import { accentInkFor, forTests, rgbOf } from './accentInk.js';

describe('rgbOf', () => {
  it.each([
    ['#2e8555', [46, 133, 85]],
    ['#fc0', [255, 204, 0]],
    ['#ffcc0080', [255, 204, 0]],
    [' RGB(37, 194, 160) ', [37, 194, 160]],
    ['rgba(1 2 3 / 50%)', [1, 2, 3]],
  ])('reads %s', (color, rgb) => {
    expect(rgbOf(color)).toEqual(rgb);
  });

  it('gives null on a colour it cannot read', () => {
    expect(rgbOf('color-mix(in srgb, red, blue)')).toBeNull();
    expect(rgbOf('')).toBeNull();
  });
});

describe('accentInkFor', () => {
  it.each([
    ['#2e8555', '#ffffff'], // Docusaurus' default green, light mode
    ['#25c2a0', '#0b0d12'], // its dark-mode green
    ['#ffcc00', '#0b0d12'], // a yellow brand
    ['#1a237e', '#ffffff'], // a navy brand
  ])('picks readable text on %s', (primary, ink) => {
    expect(accentInkFor(primary)).toBe(ink);
  });

  it('leaves the stylesheet in charge when the colour cannot be read', () => {
    expect(accentInkFor('var(--x)')).toBeNull();
  });
});

it('keeps the dark ink luminance in step with the dark ink colour', () => {
  const rgb = rgbOf(forTests.DARK_INK);
  expect(rgb).not.toBeNull();
  expect(forTests.luminanceOf(rgb ?? [0, 0, 0])).toBeCloseTo(forTests.DARK_INK_LUMINANCE, 4);
});
