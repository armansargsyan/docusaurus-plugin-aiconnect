// The Docusaurus plugin: validates the site's options, hands them to the browser and adds the Ask AI theme.
import { fileURLToPath } from 'node:url';
import type { LoadContext, Plugin } from '@docusaurus/types';
import type { PluginOptions } from './options.js';

export const PLUGIN_NAME = 'docusaurus-plugin-aiconnect';

/** What the theme reads from the plugin's global data in the browser. */
export interface ClientData {
  system: string;
}

export default function pluginAiConnect(_context: LoadContext, options: PluginOptions): Plugin<undefined> {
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
