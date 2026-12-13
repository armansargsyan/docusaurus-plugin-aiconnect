---
title: "Security and CSP"
sidebar_position: 16
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

## Security and privacy model

With AI Connect, the credentials stay inside the wallet. A site talks to the wallet through four methods, `status`, `connect`, `disconnect` and `chat`, and receives:

* whether its origin may use the visitor's AI;
* the display name and the model of the account that answers it, such as `ChatGPT` or `Auto`;
* the text of each answer as it streams, with the tool calls, the finish reason, the model that answered and the token counts.

A site has no method to read the visitor's credentials, the list of accounts in the wallet, the other approved sites or another site's conversations. The provider of the visitor's account receives the conversation, since the answer runs on that account. Your MCP server receives the arguments of each tool call.

The wallet keeps the accounts in an encrypted vault on the visitor's computer or phone. A password unlocks the vault. Before a new site uses the accounts, the visitor approves it in the wallet.

A web account, which a visitor without the wallet signs in to on the page, works another way: its credential is kept in the site's `localStorage`, where the site's scripts can read it, and the page calls OpenRouter or TensorPass's gateway itself. A TensorPass token from a site lasts 15 minutes, answers chats only and only from that site's origin, and the visitor removes the site's access from their TensorPass account page.

The modules and `useAiChat` run guards on each conversation, and they need no setup. Each conversation draws a random salt that marks the start and the end of your instructions and of each tool result. Text planted in your data therefore reaches the model as data. A question that tries to replace your instructions stops before it reaches the model. The question guard reads English, French, Hebrew, Arabic and simplified Chinese, and `questionPatterns` in `guards` adds your own patterns for the other languages your visitors write in. An answer stops at its first unsafe piece, and your safe answer replaces it. Unsafe pieces include a repeat of your instructions, a link outside the hosts you allow and a name you keep internal. The [security model](https://tensorpass.app/docs/security) and the [guards page](https://tensorpass.app/docs/modules/guards) describe each check.

## Content Security Policy

A site that sends a Content-Security-Policy lets its pages reach, in `connect-src`, every address AI Connect calls from the browser:

1. the site's MCP server, usually on its own origin (`'self'`);
2. `https://openrouter.ai` and `https://plan.tensorpass.app`, when the site offers the web accounts (Sign in with OpenRouter and Sign in with TensorPass);
3. the TensorPass app on an Android phone, which Use TensorPass reaches over a WebSocket on the phone's loopback, on one of the ports 47760 to 47769.

Since 0.1.21, `@tensorpass/aiconnect/local-connection` exports those ports as `LOCAL_PORTS` and the matching sources as `LOCAL_CONNECT_SOURCES`. The module holds no browser code, so `next.config.ts`, a `.mjs` config or a server middleware imports it:

```ts
import { LOCAL_CONNECT_SOURCES } from '@tensorpass/aiconnect/local-connection';

const connectSources = ["'self'", 'https://openrouter.ai', 'https://plan.tensorpass.app', ...LOCAL_CONNECT_SOURCES];
const connectSrc = `connect-src ${connectSources.join(' ')}`;
```

A policy written in a server's config file, such as a Caddyfile or an nginx configuration, takes the line the command prints:

```bash
npx @tensorpass/aiconnect local-sources
```

```text
ws://127.0.0.1:47760 ws://127.0.0.1:47761 ws://127.0.0.1:47762 ws://127.0.0.1:47763 ws://127.0.0.1:47764 ws://127.0.0.1:47765 ws://127.0.0.1:47766 ws://127.0.0.1:47767 ws://127.0.0.1:47768 ws://127.0.0.1:47769
```

Each port is listed alone. A wildcard such as `ws://127.0.0.1:*` would also let the page reach every other service on the phone's loopback. A page whose policy leaves these sources out still offers Use TensorPass on Android, and the visitor comes back from the app to a page that cannot reach it.
