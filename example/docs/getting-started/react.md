---
title: "Quickstart with React"
sidebar_position: 5
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

The React quickstart adds an AI chat to your app in two files. Wrap the app in the provider once:

```tsx
// src/main.tsx
import { createRoot } from 'react-dom/client';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import { App } from './App.tsx';

const client = new AiConnect();

createRoot(document.getElementById('root')!).render(
  <AiConnectProvider client={client} locale="en">
    <App />
  </AiConnectProvider>,
);
```

Then render a module where it belongs. In this example, the popup's answers use the tools of your MCP server:

```tsx
// src/App.tsx
import { AiChatPopup } from '@tensorpass/aiconnect-react';

const SYSTEM = 'You recommend books from this site\'s catalog. Always search the catalog before recommending.';

export function App() {
  return (
    <>
      {/* YourSite stands for your site's own components. */}
      <YourSite />
      <AiChatPopup system={SYSTEM} mcp="/api/mcp" suggestions={['A calm book for tonight']} />
    </>
  );
}
```

On a first visit, the visitor clicks the floating button and connects their AI in the popup before asking a question. A visitor without the wallet sees an "Add to Chrome" button, named after their browser, that leads to the AI Wallet page.

For an interface of your own, use `useAiChat`, which holds the conversation and runs the tool loop. This chat shows the connect button until the visitor's AI is connected, then each question with its answer as it streams, and a form to ask the next one:

```tsx
// src/Chat.tsx
import { useState } from 'react';
import type { FormEvent } from 'react';
import { McpToolSource } from '@tensorpass/aiconnect';
import { ConnectButton, useAiChat } from '@tensorpass/aiconnect-react';

const SYSTEM = 'You recommend books from this site\'s catalog. Always search the catalog before recommending.';
const tools = new McpToolSource('/api/mcp');

export function Chat() {
  const { turns, send, stop, busy, error, connected } = useAiChat({ system: SYSTEM, tools });
  const [question, setQuestion] = useState('');

  const ask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void send(question);
    setQuestion('');
  };

  if (!connected) {
    return <ConnectButton />;
  }
  return (
    <section>
      {turns.map((turn, index) => (
        <article key={index}>
          <p><strong>{turn.question}</strong></p>
          <p>{turn.answer}</p>
        </article>
      ))}
      {error ? <p role="alert">{error}</p> : null}
      <form onSubmit={ask}>
        <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a question" />
        {busy ? <button type="button" onClick={stop}>Stop</button> : <button type="submit">Send</button>}
      </form>
    </section>
  );
}
```

The answer is Markdown. Each turn also lists the tool calls in `turn.tools`, for the site's own cards.

The [React quickstart](https://tensorpass.app/docs/quickstart/react) and the [Next.js quickstart](https://tensorpass.app/docs/quickstart/nextjs) cover the connect button, the states and server rendering.
