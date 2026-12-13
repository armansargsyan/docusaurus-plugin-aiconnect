import { describe, expect, it } from 'vitest';
import { splitText } from './splitText.js';

describe('splitText', () => {
  it('leaves a text within the limit whole', () => {
    expect(splitText('one\ntwo', 20)).toEqual(['one\ntwo']);
  });

  it('cuts at line breaks, keeping each piece within the limit', () => {
    const pieces = splitText('aaaa\nbbbb\ncccc\ndddd', 9);
    expect(pieces).toEqual(['aaaa\nbbbb', 'cccc\ndddd']);
    expect(pieces.every((piece) => piece.length <= 9)).toBe(true);
  });

  it('cuts a single line longer than the limit at the limit', () => {
    expect(splitText('x'.repeat(25), 10)).toEqual(['x'.repeat(10), 'x'.repeat(10), 'x'.repeat(5)]);
  });

  it('never returns an empty piece', () => {
    expect(splitText('aaaa\n\n\n\nbbbb', 5)).toEqual(['aaaa', 'bbbb']);
  });
});
