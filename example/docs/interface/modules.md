---
title: "Interface modules"
sidebar_position: 12
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

The interface modules are ready made AI interfaces that connect to the visitor's wallet and to your MCP tools.

| Form | React | Web Component |
| --- | --- | --- |
| A chat docked in a side panel at the page's edge | `AiChatPanel` | `<aiconnect-chat variant="panel">` |
| A floating button that opens a chat popup | `AiChatPopup` | `<aiconnect-chat variant="popup">` |
| A chat inline in the page | `AiChatInline` | `<aiconnect-chat variant="inline">` |
| A full page AI mode | `AiChatPage` | `<aiconnect-chat variant="page">` |
| A search bar that answers | `AiSearch` | `<aiconnect-search>` |

Each module streams the answer and shows each tool call while it runs. A web address in the answer becomes a link labelled with its host and path, and the guards check it as they check every link. The header names the account and the model that answer. Since 0.1.11, a fenced code block in an answer is drawn as a monospaced block with its language and a Copy code button, and it scrolls sideways inside the module. A Stop button ends an answer early, and the install and connect steps appear until the visitor's AI is connected. A question asked before the connection stays on screen and goes out once the wallet connects the site.

On a screen up to 640 pixels wide, the side panel and the popup take the whole screen. While they are open there, the page behind them holds its scroll and its position, so a swipe on the module leaves the page in place, and the module sits on the part of the screen the keyboard leaves visible. On a touch screen, opening a module focuses the module itself, and the keyboard opens when the visitor taps the question box. On a wider screen, the page beside the panel and the popup stays usable. The full page mode holds the page's scroll on every screen. A site needs no scroll lock of its own around them.

While a module takes the whole screen, Back on an Android phone closes it and leaves the visitor on the page, with the conversation kept for the next opening. The module holds a [`CloseWatcher`](https://developer.mozilla.org/docs/Web/API/CloseWatcher), which also takes Escape, so a `<dialog>` your page opens over the module closes first. Safari has no `CloseWatcher`, so on an iPhone Back still leaves the page, and the module answers Escape itself.

| Prop | What it sets |
| --- | --- |
| `system` | The instructions the visitor's model gets before the first question. |
| `mcp` or `tools` | Where your tools come from: your MCP server's address, or any object with `listTools` and `callTool`. |
| `title`, `intro`, `placeholder` | Your words for the header, the empty conversation and the question box. |
| `suggestions` | Questions shown in an empty conversation, sent with one click. |
| `toolLabels` | A plain name per tool, shown while it runs. |
| `guards` | Your values for the guards: internal names, allowed hosts, the safe answer. |
| `toolImages` | On unless `false`: the images your tools return reach a model that reads them. The Web Components take `tool-images="false"`. See [Images in tool results](../guides/mcp-tools.md#images-in-tool-results). |
| `renderToolResults` | Your own cards for a turn's tool results. Its second argument holds every file the visitor added so far. |
| `credit` | The TensorPass mark and the line "AI features powered by TensorPass" under the question box, in the page's language, linked to TensorPass with your host as the source. `{ href }` points the link at your own page. Inside the TensorPass app, where the visitor already is, it is left out. |
| `footer` | Your own line under the question box, such as a privacy note, drawn before the credit. Nothing is drawn without it. |
| `attachments` | Images, PDFs and text files the visitor drops, pastes or attaches, and dictation. `{}` takes every kind. |
| `analytics` | A name for the module's actions in your click analytics. |

The [modules guide](https://tensorpass.app/docs/modules) documents each form and its opening options.

## The conversation follows the visitor

Every chat keeps its conversation for the rest of the tab's visit. On a site where each link loads a new page, such as a WordPress site, the chat of the next page takes the conversation back where the visitor left it.

1. The chat keeps the conversation in the tab's `sessionStorage` each time an answer ends and as the page goes. An answer still streaming when the visitor leaves is kept as stopped. The record holds the questions, the answers and what your tools returned, so every script of your origin can read it while the tab keeps it.
2. The key is `aiconnect:chat:<variant>:<hash>`, with the module's form (`inline`, `panel`, `popup` or `page`, and `hook` for `useAiChat`) and a hash of the chat's `system`, both read once as the chat starts. The chat of the next page finds its conversation when it has the same form and the same instructions. Two chats of one page with different forms, or with different instructions, each keep their own. A second chat of a page with the same form and the same instructions keeps none, and the console reports it. The search bar keeps none.
3. The next page takes the conversation back once the visitor's AI is connected, under that page's own `system`. A side panel or a popup the visitor left open opens again on a wider screen, and `onOpenChange` gets `{ restored: true }`, as the `aiconnect-toggle` event's `detail` does, so your analytics can tell it from an opening by the visitor. On a phone, where it would cover the new page, it stays closed until the visitor opens it.
4. The record names the web account that answered, or the wallet. A page whose visitor is connected through another account forgets the conversation and sends that account none of it.
5. The files the visitor attached are kept as their name and size, without their data, and so are the images your tools returned. A failed answer is left out, and an answer the guards blocked is kept as your safe answer. Past one million characters, the oldest exchanges give way.
6. The conversation is forgotten when the visitor presses New chat, and when a page that was connected during the visit loses the connection: the visitor signs out of a web account or disconnects your site in the wallet. A page that has not connected yet keeps it and takes it back once it connects. A page that loads while the wallet is locked answers `disconnected` until the visitor unlocks it, and an Android phone answers `noWallet` until the TensorPass app answers the page. The browser keeps `sessionStorage` on disk with the tab, so a tab reopened with Ctrl+Shift+T or Cmd+Shift+T, and a browser that restores its last session, take the conversation back.
`useAiChat` returns `restored`, true once the page took a conversation back. A turn whose answer failed carries `failed: true`.
