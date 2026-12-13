import { describe, expect, it, vi } from 'vitest';
import type { LoadContext, PluginContentLoadedActions } from '@docusaurus/types';
import pluginAiConnect, { PLUGIN_NAME } from './index.js';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DEFAULT_SYSTEM, type PluginOptions } from './options.js';

const context = { baseUrl: '/docs-site/' } as LoadContext;
const OPTIONS: PluginOptions = {
  id: 'default',
  system: DEFAULT_SYSTEM,
  variant: 'panel',
  colors: 'site',
  suggestions: ['How do I start?'],
};
const plugin = (id = 'default') => pluginAiConnect(context, { ...OPTIONS, id });

describe('pluginAiConnect', () => {
  it('serves its theme from the theme folder beside the plugin', () => {
    const themePath = plugin().getThemePath?.();
    expect(themePath).toMatch(/[/\\]theme$/);
  });

  it('hands the prompt, the index address and the chat options to the browser', async () => {
    const setGlobalData = vi.fn();
    const actions = { setGlobalData } as unknown as PluginContentLoadedActions;
    await plugin().contentLoaded?.({ content: undefined, actions });
    expect(setGlobalData).toHaveBeenCalledWith({
      system: DEFAULT_SYSTEM,
      indexUrl: expect.stringMatching(/^\/docs-site\/ask-ai-index\.json\?v=[0-9a-z]+$/) as unknown,
      ui: { variant: 'panel', colors: 'site', suggestions: ['How do I start?'] },
    });
  });

  it('loads the stylesheet that the build copies beside the plugin', () => {
    const modules = plugin().getClientModules?.() ?? [];
    expect(modules).toHaveLength(1);
    expect(modules[0]).toMatch(/[/\\]styles\.css$/);
    // In the sources the stylesheet sits beside index.ts, as it does beside index.js once built.
    expect(existsSync(fileURLToPath(new URL('./styles.css', import.meta.url)))).toBe(true);
  });

  it('refuses a custom id, which the theme could not read', () => {
    expect(() => plugin('ask')).toThrow(new RegExp(`${PLUGIN_NAME} supports one instance`));
  });
});
