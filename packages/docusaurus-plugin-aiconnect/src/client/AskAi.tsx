// The chat itself, loaded on demand in the browser: one AI Connect client for the page and the popup module,
// speaking the site's language when the SDK ships it.
import { AiConnect } from '@tensorpass/aiconnect';
import { AiChatPopup, AiConnectProvider } from '@tensorpass/aiconnect-react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import '@tensorpass/aiconnect-react/styles.css';
import { sdkLocaleOf } from './locale.js';

const client = new AiConnect();

export default function AskAi({ system }: { system: string }) {
  const { i18n } = useDocusaurusContext();
  return (
    <AiConnectProvider client={client} locale={sdkLocaleOf(i18n.currentLocale)}>
      <AiChatPopup system={system} />
    </AiConnectProvider>
  );
}
