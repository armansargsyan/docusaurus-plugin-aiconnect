import { describe, expect, it } from 'vitest';
import { normalizePluginOptions } from '@docusaurus/utils-validation';
import { DEFAULT_SYSTEM, validateOptions, type Options } from './options.js';

const validate = (options: Options) => validateOptions({ validate: normalizePluginOptions, options });

describe('validateOptions', () => {
  it('fills the defaults when no option is given', () => {
    expect(validate({})).toEqual({ id: 'default', system: DEFAULT_SYSTEM });
  });

  it('keeps a custom system prompt as written', () => {
    expect(validate({ system: 'Answer about Acme.' }).system).toBe('Answer about Acme.');
  });

  it('rejects a blank system prompt', () => {
    expect(() => validate({ system: '   ' })).toThrow(/system/);
  });
});
