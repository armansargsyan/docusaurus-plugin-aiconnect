import { describe, expect, it } from 'vitest';
import { colorModeOf } from './colorMode.js';

const element = (theme?: string) => ({ dataset: theme === undefined ? {} : { theme } }) as unknown as HTMLElement;

describe('colorModeOf', () => {
  it('reads the mode Docusaurus marks on <html data-theme>', () => {
    expect(colorModeOf(element('dark'))).toBe('dark');
    expect(colorModeOf(element('light'))).toBe('light');
  });

  it('falls back to light on a theme that marks no mode', () => {
    expect(colorModeOf(element())).toBe('light');
  });
});
