// The plugin's options: what a site may set in docusaurus.config, their defaults and their validation.
import { Joi } from '@docusaurus/utils-validation';
import type { OptionValidationContext } from '@docusaurus/types';

export interface PluginOptions {
  /** Plugin instance id, added by Docusaurus. */
  id: string;
  /** Instructions given to the visitor's AI before every conversation. */
  system: string;
}

export type Options = Partial<PluginOptions>;

/** What the chat is for. How to use the search tools is added to every prompt, this one or the site's own. */
export const DEFAULT_SYSTEM = 'You answer questions about this documentation site, briefly and precisely.';

const schema = Joi.object<PluginOptions>({
  // Docusaurus validates without conversion, so a blank prompt is refused rather than trimmed.
  system: Joi.string().pattern(/\S/).default(DEFAULT_SYSTEM),
});

export function validateOptions({ validate, options }: OptionValidationContext<Options, PluginOptions>): PluginOptions {
  return validate(schema, options);
}
