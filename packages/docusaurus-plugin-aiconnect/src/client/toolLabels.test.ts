import { describe, expect, it } from 'vitest';
import { GET_PAGE, SEARCH_DOCS } from './docsTools.js';
import { toolLabelsFor } from './toolLabels.js';

describe('toolLabelsFor', () => {
  it.each(['en', 'fr', 'he', 'ar', 'zh'] as const)('labels both tools in %s', (locale) => {
    const labels = toolLabelsFor(locale);
    expect(Object.keys(labels).sort()).toEqual([GET_PAGE, SEARCH_DOCS].sort());
    expect(Object.values(labels).every((label) => label.trim() !== '')).toBe(true);
  });
});
