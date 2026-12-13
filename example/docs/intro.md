---
title: "Introduction"
sidebar_position: 1
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

**Add an AI chat to your website that answers on each visitor's own ChatGPT, Claude or Gemini plan. Your site pays nothing per answer and holds no provider key.**

[Try it live](https://tensorpass.app) · [Open in StackBlitz](https://stackblitz.com/github/tensorpass/aiconnect/tree/main/examples/web-components?file=index.html) · [Docs](https://tensorpass.app/docs) · [AI Wallet for Chrome](https://chromewebstore.google.com/detail/ai-wallet/gkmgamdkmlidbjfmheeghkcjdofdafge) · [AI Wallet for Firefox](https://addons.mozilla.org/en-US/firefox/addon/ai-wallet/) · [TensorPass for iPhone and iPad](https://apps.apple.com/app/tensorpass/id6840627315)

## What AI Connect is

AI Connect is the open source SDK of [TensorPass](https://tensorpass.app) that lets the AI features of a website run on the AI account each visitor already pays for. The visitor holds a ChatGPT, Claude, Gemini, Grok or OpenRouter account, or an API key, in AI Wallet: a browser extension on a computer, and the [TensorPass app](https://apps.apple.com/app/tensorpass/id6840627315) on an iPhone or an iPad, which adds the extension to Safari and has a browser of its own. The wallet sends each request from your site to the provider and signs it with the visitor's own account. The inference costs your site nothing. Your site needs no provider key. The visitor's credentials stay in the wallet.

Version 0.2.0 of the TensorPass app has been on the App Store since 8 December 2026. It runs a person's own agents on the same accounts. The owner chooses the account each agent uses, or Auto for the account with the most usage left. An agent's schedules run only after the owner turns them on in Settings.

The full documentation lives at [tensorpass.app/docs](https://tensorpass.app/docs).

## What AI Connect is for

AI Connect is for sites that want a chat, a search bar that answers, or an AI mode, without paying for every answer their visitors ask. A site that calls a model with its own API key pays for each visitor's tokens, rate limits every visitor on one key and carries the cost of abuse. With AI Connect, each answer counts against the visitor's own plan, credits or key, inside the limits the visitor already has with their provider.

The site keeps its own data and tools. It exposes them as an [MCP server](https://modelcontextprotocol.io), and the visitor's model calls them from the page through the SDK. A catalog search, a booking lookup or a docs search stays on your server, and the model that reads the results is the visitor's.

Visitors without an AI account can pick one in the wallet. The wallet offers TensorPass's own monthly plan, and the free ChatGPT and Muse accounts a visitor creates as they sign in.

## How AI Connect works

A request from your page goes from the SDK to the wallet, then to the provider, and the answer comes back to your page as a stream.

```mermaid
sequenceDiagram
    participant Page as Your page (SDK)
    participant Wallet as AI Wallet (extension or app)
    participant Provider as Visitor's AI provider
    participant MCP as Your MCP server
    Page->>Wallet: connect()
    Wallet-->>Page: approved, answered by "ChatGPT"
    Page->>MCP: listTools()
    Page->>Wallet: chat(messages, tools)
    Wallet->>Provider: request with the visitor's credential
    Provider-->>Wallet: streamed answer and tool calls
    Wallet-->>Page: text and tool calls
    Page->>MCP: callTool(name, args)
    Page->>Wallet: chat(conversation with the tool result)
    Wallet-->>Page: final answer
```

1. AI Wallet places `window.aiwallet` in every page before your scripts run.
2. Your `AiConnect` client looks for the wallet and checks whether the visitor has approved your site. A site the visitor approved on an earlier visit is connected again without a click.
3. On a first visit, your connect button calls `connect()`. The wallet opens its approval window with your site's host and the account that will answer it.
4. The SDK reads your tool definitions from your MCP server and sends the conversation to the wallet through `chat`.
5. The wallet's background calls the provider with the visitor's credential and streams the answer back to your page.
6. When the model asks for a tool, the SDK calls your MCP server from the page, adds the result and asks the model again, until the model answers in plain text.

The [introduction](https://tensorpass.app/docs) describes a whole visit step by step.
