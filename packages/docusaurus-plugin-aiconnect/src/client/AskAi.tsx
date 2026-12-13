// The chat itself, loaded on demand in the browser: one AI Connect client for the page and the module the site
// chose, with the documentation tools, in the site's language and light or dark mode.
import { AiConnect } from '@tensorpass/aiconnect';
import type { ToolSource } from '@tensorpass/aiconnect';
import { AiChatPanel, AiChatPopup, AiConnectProvider } from '@tensorpass/aiconnect-react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import '@tensorpass/aiconnect-react/styles.css';
import { useMemo, type CSSProperties } from 'react';
import type { ClientData } from '../index.js';
import { accentInkFor } from './accentInk.js';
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

/** The site's primary colour, as Infima sets it for the current mode. */
function sitePrimaryColor(): string {
  return getComputedStyle(document.documentElement).getPropertyValue('--ifm-color-primary');
}

export default function AskAi({ system, indexUrl, ui }: ClientData) {
  const { i18n } = useDocusaurusContext();
  const locale = sdkLocaleOf(i18n.currentLocale);
  const colorMode = useSiteColorMode();
  const { variant, colors, ...text } = ui;
  const Module = variant === 'panel' ? AiChatPanel : AiChatPopup;
  const className =
    colors === 'site' ? 'aiconnect-docusaurus aiconnect-docusaurus--site-colors' : 'aiconnect-docusaurus';
  // Read again on each mode change, which is when Infima switches its primary colour, and not on every render.
  const style = useMemo(() => {
    const ink = colors === 'site' ? accentInkFor(sitePrimaryColor()) : null;
    return ink ? ({ '--aic-accent-ink': ink } as CSSProperties) : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- colorMode is the trigger, read through the DOM
  }, [colors, colorMode]);
  return (
    <div className={className} data-aic-theme={colorMode} style={style}>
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
