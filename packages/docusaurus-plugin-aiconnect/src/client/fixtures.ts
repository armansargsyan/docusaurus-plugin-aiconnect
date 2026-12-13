// A small index shaped like the one the plugin writes, for the browser side's tests.
import type { DocsIndex } from '../indexer/types.js';

export const SAMPLE_INDEX: DocsIndex = {
  version: 1,
  pages: [
    { url: '/docs/retries', title: 'Retries', breadcrumbs: ['Guides', 'Retries'] },
    { url: '/docs/configuration', title: 'Configuration', breadcrumbs: ['Reference', 'Configuration'] },
    { url: '/blog/launch', title: 'Launch week', breadcrumbs: [] },
  ],
  chunks: [
    { page: 0, anchor: '', heading: '', text: 'Failed requests can be retried automatically.' },
    { page: 0, anchor: 'timeout', heading: 'Timeout', text: 'Pass timeout in milliseconds to give up early.' },
    { page: 1, anchor: '', heading: '', text: 'Every option is read from aiconnect.config.js.' },
    { page: 1, anchor: 'logging', heading: 'Logging', text: 'Set logLevel to debug to see each request.' },
    { page: 2, anchor: '', heading: '', text: 'We shipped retries and a new configuration file this week.' },
  ],
};
