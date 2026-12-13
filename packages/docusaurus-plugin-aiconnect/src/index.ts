// The Docusaurus plugin: validates the site's options, hands them to the browser and adds the Ask AI theme.
import { fileURLToPath } from 'node:url';
import type { LoadContext, Plugin } from '@docusaurus/types';
import type { PluginOptions } from './options.js';

export const PLUGIN_NAME = 'docusaurus-plugin-aiconnect';

/** The id Docusaurus gives a plugin instance registered without one. */
const DEFAULT_PLUGIN_ID = 'default';

/** What the theme reads from the plugin's global data in the browser. */
export interface ClientData {
  system: string;
}

export default function pluginAiConnect(_context: LoadContext, options: PluginOptions): Plugin<undefined> {
  // The theme adds one chat to every page and reads the default instance's data, so a second instance or a
  // custom id would crash every page at runtime. Say so at build time instead.
  if (options.id !== DEFAULT_PLUGIN_ID) {
    throw new Error(
      `${PLUGIN_NAME} supports one instance with the default id; remove the id option ("${options.id}").`,
    );
  }
  return {
    name: PLUGIN_NAME,
    getThemePath() {
      // Compiled theme components sit beside this file in dist/theme.
      return fileURLToPath(new URL('./theme', import.meta.url));
    },
    contentLoaded({ actions }) {
      const data: ClientData = { system: options.system };
      actions.setGlobalData(data);
    },
  };
}

export { validateOptions } from './options.js';
export type { Options, PluginOptions } from './options.js';
