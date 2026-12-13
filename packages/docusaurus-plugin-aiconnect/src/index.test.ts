import { describe, expect, it, vi } from 'vitest';
import type { LoadContext, PluginContentLoadedActions } from '@docusaurus/types';
import pluginAiConnect, { PLUGIN_NAME } from './index.js';
import { DEFAULT_SYSTEM } from './options.js';

const context = { baseUrl: '/docs-site/' } as LoadContext;
const plugin = (id = 'default') => pluginAiConnect(context, { id, system: DEFAULT_SYSTEM });

describe('pluginAiConnect', () => {
  it('serves its theme from the theme folder beside the plugin', () => {
    const themePath = plugin().getThemePath?.();
    expect(themePath).toMatch(/[/\\]theme$/);
  });

  it('hands the system prompt and the index address to the browser', async () => {
    const setGlobalData = vi.fn();
    const actions = { setGlobalData } as unknown as PluginContentLoadedActions;
    await plugin().contentLoaded?.({ content: undefined, actions });
    expect(setGlobalData).toHaveBeenCalledWith({
      system: DEFAULT_SYSTEM,
      indexUrl: expect.stringMatching(/^\/docs-site\/ask-ai-index\.json\?v=[0-9a-z]+$/) as unknown,
    });
  });

  it('refuses a custom id, which the theme could not read', () => {
    expect(() => plugin('ask')).toThrow(new RegExp(`${PLUGIN_NAME} supports one instance`));
  });
});
