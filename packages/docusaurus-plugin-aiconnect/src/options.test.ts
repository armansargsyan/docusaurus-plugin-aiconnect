import { describe, expect, it } from 'vitest';
import { normalizePluginOptions } from '@docusaurus/utils-validation';
import { chatUiOf, DEFAULT_SYSTEM, MAX_SUGGESTIONS, validateOptions, type Options } from './options.js';

const validate = (options: Options) => validateOptions({ validate: normalizePluginOptions, options });

describe('validateOptions', () => {
  it('fills the defaults when no option is given', () => {
    expect(validate({})).toEqual({
      id: 'default',
      system: DEFAULT_SYSTEM,
      variant: 'popup',
      colors: 'site',
      suggestions: [],
    });
  });

  it('keeps every option a site sets', () => {
    const options = {
      system: 'Answer about Acme.',
      variant: 'panel',
      colors: 'aiconnect',
      suggestions: ['How do I install it?'],
      title: 'Ask Acme',
      intro: 'Questions about Acme',
      placeholder: 'Ask about Acme',
      launcherLabel: 'Ask AI',
    } as const;
    expect(validate({ ...options, suggestions: [...options.suggestions] })).toEqual({ id: 'default', ...options });
  });

  it.each([
    ['a blank system prompt', { system: '   ' }, /system/],
    ['an unknown variant', { variant: 'sidebar' }, /variant/],
    ['an unknown colour scheme', { colors: 'blue' }, /colors/],
    ['too many suggestions', { suggestions: Array.from({ length: MAX_SUGGESTIONS + 1 }, () => 'Q?') }, /suggestions/],
    ['a blank suggestion', { suggestions: [' '] }, /suggestions/],
    ['an option the plugin does not know', { sytem: 'typo' }, /sytem/],
  ])('rejects %s', (_name, options, message) => {
    expect(() => validate(options as Options)).toThrow(message);
  });
});

describe('chatUiOf', () => {
  it('passes the browser only what the chat draws, without unset texts', () => {
    expect(chatUiOf(validate({ title: 'Ask Acme' }))).toEqual({
      variant: 'popup',
      colors: 'site',
      suggestions: [],
      title: 'Ask Acme',
    });
  });
});
