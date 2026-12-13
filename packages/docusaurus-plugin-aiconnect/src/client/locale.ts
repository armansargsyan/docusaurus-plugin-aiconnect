// Maps the site's Docusaurus locale to a language the AI Connect modules ship, so a translated site gets a
// translated chat. A locale the SDK does not ship falls back to English.
import { builtInMessages, type Locale } from '@tensorpass/aiconnect-react';

export function sdkLocaleOf(siteLocale: string): Locale {
  // Docusaurus locales are BCP 47 tags such as fr, fr-CA or zh-Hans: the language is the first subtag.
  const language = siteLocale.split('-')[0]?.toLowerCase() ?? '';
  // Object.keys, not hasOwn: it runs in every browser the site supports, and ignores inherited names.
  return Object.keys(builtInMessages).includes(language) ? (language as Locale) : 'en';
}
