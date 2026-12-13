// Maps the site's Docusaurus locale to a language the AI Connect modules ship, so a translated site gets a
// translated chat. A locale the SDK does not ship falls back to English.
import type { Locale } from '@tensorpass/aiconnect-react';

const SDK_LOCALES: readonly Locale[] = ['en', 'fr', 'he', 'ar', 'zh'];

export function sdkLocaleOf(siteLocale: string): Locale {
  // Docusaurus locales are BCP 47 tags such as fr, fr-CA or zh-Hans: the language is the first subtag.
  const language = siteLocale.split('-')[0]?.toLowerCase();
  return SDK_LOCALES.find((locale) => locale === language) ?? 'en';
}
