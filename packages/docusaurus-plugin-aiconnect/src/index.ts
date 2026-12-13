// The Docusaurus plugin: validates the site's options, hands them to the browser, adds the Ask AI theme and,
// after a build, writes the index of the site's pages that the chat searches.
import { fileURLToPath } from 'node:url';
import type { LoadContext, Plugin } from '@docusaurus/types';
import { writeIndex } from './indexer/writeIndex.js';
import { INDEX_FILE_NAME } from './indexer/types.js';
import { chatUiOf, type ChatUi, type PluginOptions } from './options.js';

import { PLUGIN_NAME } from './constants.js';

export { PLUGIN_NAME };

/** The id Docusaurus gives a plugin instance registered without one. */
const DEFAULT_PLUGIN_ID = 'default';

/** What the theme reads from the plugin's global data in the browser. */
export interface ClientData {
  system: string;
  /** Where the browser fetches the index, base URL included. */
  indexUrl: string;
  ui: ChatUi;
}

export default function pluginAiConnect(context: LoadContext, options: PluginOptions): Plugin<undefined> {
  // A new address on every build: a CDN or the browser may cache the index, which would outlive a redeploy.
  const buildId = Date.now().toString(36);
  // The theme adds one chat to every page and reads the default instance's data, so a second instance or a
  // custom id would crash every page at runtime. Say so at build time instead.
  if (options.id !== DEFAULT_PLUGIN_ID) {
    throw new Error(
      `${PLUGIN_NAME} supports one instance with the default id; remove the id option ("${options.id}").`,
    );
  }
  return {
    name: PLUGIN_NAME,
    getClientModules() {
      // The stylesheet that gives the chat the site's colours: tsup copies it beside this file.
      return [fileURLToPath(new URL('./styles.css', import.meta.url))];
    },
    getThemePath() {
      // Compiled theme components sit beside this file in dist/theme.
      return fileURLToPath(new URL('./theme', import.meta.url));
    },
    contentLoaded({ actions }) {
      const data: ClientData = {
        system: options.system,
        indexUrl: `${context.baseUrl}${INDEX_FILE_NAME}?v=${buildId}`,
        ui: chatUiOf(options),
      };
      actions.setGlobalData(data);
    },
    async postBuild({ outDir, routesPaths }) {
      await writeIndex({ outDir, baseUrl: context.baseUrl, routesPaths });
    },
  };
}

export { validateOptions } from './options.js';
export type { ChatColors, ChatUi, ChatVariant, Options, PluginOptions } from './options.js';
export type { DocsIndex, IndexedChunk, IndexedPage } from './indexer/types.js';
