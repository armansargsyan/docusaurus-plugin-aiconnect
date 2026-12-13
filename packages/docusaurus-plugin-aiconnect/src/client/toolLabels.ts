// What the chat shows while the visitor's AI uses a tool, in each language the AI Connect modules ship.
import type { Locale } from '@tensorpass/aiconnect-react';
import { GET_PAGE, SEARCH_DOCS } from './docsTools.js';

const LABELS: Record<Locale, Record<string, string>> = {
  en: { [SEARCH_DOCS]: 'Searching the docs', [GET_PAGE]: 'Reading a page' },
  fr: { [SEARCH_DOCS]: 'Recherche dans la documentation', [GET_PAGE]: 'Lecture d’une page' },
  he: { [SEARCH_DOCS]: 'מחפש בתיעוד', [GET_PAGE]: 'קורא עמוד' },
  ar: { [SEARCH_DOCS]: 'البحث في التوثيق', [GET_PAGE]: 'قراءة صفحة' },
  zh: { [SEARCH_DOCS]: '正在搜索文档', [GET_PAGE]: '正在阅读页面' },
};

export function toolLabelsFor(locale: Locale): Record<string, string> {
  return LABELS[locale];
}
