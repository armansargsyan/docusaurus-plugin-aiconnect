// The chat itself, loaded on demand in the browser: one AI Connect client for the page and the module the site
// chose, with the documentation tools, in the site's language and light or dark mode.
import { AiConnect } from '@tensorpass/aiconnect';
import type { ToolSource } from '@tensorpass/aiconnect';
import { AiChatPanel, AiChatPopup, AiConnectProvider } from '@tensorpass/aiconnect-react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import '@tensorpass/aiconnect-react/styles.css';
import type { ClientData } from '../index.js';
import { useSiteColorMode } from './colorMode.js';
import { loadDocsIndex } from './docsIndex.js';
import { createDocsTools, TOOL_GUIDANCE } from './docsTools.js';
import { sdkLocaleOf } from './locale.js';
import { toolLabelsFor } from './toolLabels.js';

const client = new AiConnect();

/** One tool source per index, kept across renders and pages so the index is fetched once. */
const toolsByIndex = new Map<string, ToolSource>();

function toolsFor(indexUrl: string): ToolSource {
  let tools = toolsByIndex.get(indexUrl);
  if (!tools) {
    tools = createDocsTools(() => loadDocsIndex(indexUrl));
    toolsByIndex.set(indexUrl, tools);
  }
  return tools;
}

export default function AskAi({ system, indexUrl, ui }: ClientData) {
  const { i18n } = useDocusaurusContext();
  const locale = sdkLocaleOf(i18n.currentLocale);
  const colorMode = useSiteColorMode();
  const { variant, colors, ...text } = ui;
  const Module = variant === 'panel' ? AiChatPanel : AiChatPopup;
  const className =
    colors === 'site' ? 'aiconnect-docusaurus aiconnect-docusaurus--site-colors' : 'aiconnect-docusaurus';
  return (
    <div className={className} data-aic-theme={colorMode}>
      <AiConnectProvider client={client} locale={locale}>
        <Module
          {...text}
          system={`${system}\n\n${TOOL_GUIDANCE}`}
          tools={toolsFor(indexUrl)}
          toolLabels={toolLabelsFor(locale)}
        />
      </AiConnectProvider>
    </div>
  );
}
