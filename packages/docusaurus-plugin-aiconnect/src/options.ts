// The plugin's options: what a site may set in docusaurus.config, their defaults and their validation. An
// option the plugin does not know fails the build, so a typo does not go unnoticed.
import { Joi } from '@docusaurus/utils-validation';
import type { OptionValidationContext } from '@docusaurus/types';

export type ChatVariant = 'popup' | 'panel';
export type ChatColors = 'site' | 'aiconnect';

/** What the chat shows: everything here reaches the browser. */
export interface ChatUi {
  /** popup: a window over the corner of the page. panel: a full-height panel along the side. */
  variant: ChatVariant;
  /** site: the chat takes the site's primary colour and fonts. aiconnect: AI Connect's own look. */
  colors: ChatColors;
  /** Questions offered before the visitor types one. */
  suggestions: string[];
  title?: string;
  intro?: string;
  placeholder?: string;
  launcherLabel?: string;
}

export interface PluginOptions extends ChatUi {
  /** Plugin instance id, added by Docusaurus. */
  id: string;
  /** Instructions given to the visitor's AI before every conversation. */
  system: string;
}

export type Options = Partial<PluginOptions>;

/** What the chat is for. How to use the search tools is added to every prompt, this one or the site's own. */
export const DEFAULT_SYSTEM = 'You answer questions about this documentation site, briefly and precisely.';

/** More than this crowds the chat's first screen. */
export const MAX_SUGGESTIONS = 4;

// Docusaurus validates without conversion, so a blank text is refused rather than trimmed.
const text = () => Joi.string().pattern(/\S/);

const schema = Joi.object<PluginOptions>({
  system: text().default(DEFAULT_SYSTEM),
  variant: Joi.string().valid('popup', 'panel').default('popup'),
  colors: Joi.string().valid('site', 'aiconnect').default('site'),
  suggestions: Joi.array().items(text().max(120)).max(MAX_SUGGESTIONS).default([]),
  title: text().max(60),
  intro: text().max(300),
  placeholder: text().max(80),
  launcherLabel: text().max(40),
});

export function validateOptions({ validate, options }: OptionValidationContext<Options, PluginOptions>): PluginOptions {
  return validate(schema, options);
}

/** The options that reach the browser: an allow-list, so an option for the build never lands in the page. */
const CHAT_UI_KEYS = ['variant', 'colors', 'suggestions', 'title', 'intro', 'placeholder', 'launcherLabel'] as const;

// Fails to compile when ChatUi gains a field the list above leaves out.
type UnlistedChatUiKey = Exclude<keyof ChatUi, (typeof CHAT_UI_KEYS)[number]>;
export const _listsEveryChatUiKey: [UnlistedChatUiKey] extends [never] ? true : never = true;

/** The options the browser needs to draw the chat, without the plugin's own; unset texts are left out. */
export function chatUiOf(options: PluginOptions): ChatUi {
  const set = CHAT_UI_KEYS.filter((key) => options[key] !== undefined).map((key) => [key, options[key]]);
  return Object.fromEntries(set) as ChatUi;
}
