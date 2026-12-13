// The chat itself, loaded on demand in the browser: one AI Connect client for the page and the popup module,
// with the documentation tools, speaking the site's language when the SDK ships it.
import { AiConnect } from '@tensorpass/aiconnect';
import type { ToolSource } from '@tensorpass/aiconnect';
import { AiChatPopup, AiConnectProvider } from '@tensorpass/aiconnect-react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import '@tensorpass/aiconnect-react/styles.css';
import type { ClientData } from '../index.js';
import { loadDocsIndex } from './docsIndex.js';
import { createDocsTools, TOOL_GUIDANCE } from './docsTools.js';
import { sdkLocaleOf } from './locale.js';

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

export default function AskAi({ system, indexUrl }: ClientData) {
  const { i18n } = useDocusaurusContext();
  return (
    <AiConnectProvider client={client} locale={sdkLocaleOf(i18n.currentLocale)}>
      <AiChatPopup system={`${system}\n\n${TOOL_GUIDANCE}`} tools={toolsFor(indexUrl)} />
    </AiConnectProvider>
  );
}
