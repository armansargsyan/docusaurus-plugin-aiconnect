---
title: "Packages and installation"
sidebar_position: 4
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

## Packages

The SDK is four packages under the `@tensorpass` scope, plus a demo, an example, a WordPress plugin and a Claude Code plugin.

| Package | What it gives your site |
| --- | --- |
| `@tensorpass/aiconnect` | `AiConnect`, the connection to the visitor's AI through the wallet. `AiConnect.fetch` and `sdkOptions`, which let the AI SDK you already use answer through the wallet. `runConversation`, the loop that runs your tools. `McpToolSource`, your tools read from your MCP server. The guards that run on every conversation. |
| `@tensorpass/aiconnect-react` | `AiConnectProvider`, the connect window, `useAiConnect`, `useAiChat`, and the interface modules `AiChatPanel`, `AiChatPopup`, `AiChatInline`, `AiChatPage` and `AiSearch`. Since 0.1.16, `@tensorpass/aiconnect-react/parts` gives the parts the modules draw a conversation with, such as the question box, a turn's answer and its tool calls, to a host that draws a conversation in its own pages with no `AiConnect` client. |
| `@tensorpass/aiconnect-elements` | The interface modules as Web Components, `<aiconnect-chat>` and `<aiconnect-search>`, in one script for sites without React, and a loader under 10 KB, about 4 KB with gzip, that loads that script when the visitor reaches for the chat. |
| `@tensorpass/aiconnect-design` | The `--aic-*` CSS tokens in light and dark, the TensorPass mark, the providers' marks and the key card colours shared by the wallet and the website. |
| `apps/demo` | A bookshop playground on port 4605, with every module at `?module=panel`, `popup`, `inline`, `page` or `search`, and the Web Components at `/elements.html`. |
| `examples/web-components` | A plain HTML page with a chat and a bookshop MCP server. It opens in StackBlitz. |
| `integrations/wordpress` | The WordPress plugin: the chat as a block and a shortcode, and the site's posts served as an MCP server. |
| `integrations/claude-code` | The Claude Code plugin: the five skills in its `skills` folder and the two TensorPass MCP servers. |

## Install AI Connect

Install the core SDK and the React components from npm:

```bash
npm install @tensorpass/aiconnect @tensorpass/aiconnect-react
```

`@tensorpass/aiconnect-react` depends on `@tensorpass/aiconnect-design`, so you do not install the tokens yourself. React 19 or later is needed for the React package.

To try a page, you need one account connected in AI Wallet, either in a desktop Chrome, Edge, Brave, Opera or Firefox, or on an iPhone or an iPad with the TensorPass app, in Safari or in the app's own browser. AI Wallet is on the [Chrome Web Store](https://chromewebstore.google.com/detail/ai-wallet/gkmgamdkmlidbjfmheeghkcjdofdafge) and on [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/ai-wallet/), the TensorPass app is on the [App Store](https://apps.apple.com/app/tensorpass/id6840627315), and the [AI Wallet page](https://tensorpass.app/wallet) names the store for each browser.
