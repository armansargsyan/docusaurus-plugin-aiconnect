import { describe, expect, it } from 'vitest';
import { sdkLocaleOf } from './locale.js';

describe('sdkLocaleOf', () => {
  it('keeps a language the SDK ships', () => {
    expect(sdkLocaleOf('fr')).toBe('fr');
  });

  it('reads the language from a regional or script tag', () => {
    expect(sdkLocaleOf('fr-CA')).toBe('fr');
    expect(sdkLocaleOf('zh-Hans')).toBe('zh');
    expect(sdkLocaleOf('HE')).toBe('he');
  });

  it('falls back to English for a language the SDK does not ship', () => {
    expect(sdkLocaleOf('de')).toBe('en');
    expect(sdkLocaleOf('')).toBe('en');
  });
});
