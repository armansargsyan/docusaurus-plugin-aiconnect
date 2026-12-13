// The chat itself, loaded on demand in the browser: one AI Connect client for the page and the popup module.
import { AiConnect } from '@tensorpass/aiconnect';
import { AiChatPopup, AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';

const client = new AiConnect();

export default function AskAi({ system }: { system: string }) {
  return (
    <AiConnectProvider client={client} locale="en">
      <AiChatPopup system={system} />
    </AiConnectProvider>
  );
}
