import { describe, expect, it } from 'vitest';
import { MIN_SPLIT_LENGTH, splitText } from './splitText.js';

const line = (letter: string) => letter.repeat(15);

describe('splitText', () => {
  it('leaves a text within the limit whole', () => {
    expect(splitText('one\ntwo', 40)).toEqual(['one\ntwo']);
  });

  it('cuts at line breaks, keeping each piece within the limit', () => {
    const pieces = splitText([line('a'), line('b'), line('c'), line('d')].join('\n'), 40);
    expect(pieces).toEqual([`${line('a')}\n${line('b')}`, `${line('c')}\n${line('d')}`]);
    expect(pieces.every((piece) => piece.length <= 40)).toBe(true);
  });

  it('cuts a single line longer than the limit', () => {
    const pieces = splitText('x'.repeat(100), 40);
    expect(pieces.join('')).toBe('x'.repeat(100));
    expect(pieces.every((piece) => piece.length <= 40)).toBe(true);
  });

  it('closes a code fence it cuts and opens it again in the next piece', () => {
    const text = ['Intro', '```', line('a'), line('b'), line('c'), line('d'), '```', 'After'].join('\n');
    const pieces = splitText(text, 40);
    expect(pieces.length).toBeGreaterThan(1);
    for (const piece of pieces) {
      expect(piece.length).toBeLessThanOrEqual(40);
      expect((piece.match(/^```$/gm) ?? []).length % 2).toBe(0);
    }
    expect(pieces.join('\n')).toContain(line('d'));
  });

  it('tracks a longer fence around code that contains fences of its own', () => {
    const text = ['````', '```js', line('a'), '```', line('b'), line('c'), line('d'), '````', 'After'].join('\n');
    const pieces = splitText(text, 40);
    expect(pieces.length).toBeGreaterThan(1);
    for (const piece of pieces) {
      expect(piece.length).toBeLessThanOrEqual(40);
    }
    // Every piece that is cut inside the outer block is closed and reopened with the outer, longer fence.
    expect(pieces.slice(0, -1).every((piece) => piece.endsWith('\n````'))).toBe(true);
    expect(pieces.slice(1).every((piece) => piece.startsWith('````'))).toBe(true);
  });

  it('returns nothing for blank text and never an empty piece', () => {
    expect(splitText('', 40)).toEqual([]);
    expect(splitText('  \n ', 40)).toEqual([]);
    expect(splitText(`${line('a')}\n\n\n\n${line('b')}\n${line('c')}`, 40).every((piece) => piece !== '')).toBe(true);
  });

  it('refuses a limit too small to hold a fence', () => {
    expect(() => splitText('text', MIN_SPLIT_LENGTH - 1)).toThrow(RangeError);
  });
});
