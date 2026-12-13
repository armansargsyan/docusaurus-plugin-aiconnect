---
title: "Expose your site's tools over MCP"
sidebar_position: 10
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

Your site serves its tools from an MCP server, and the visitor's model calls them from the page. `McpToolSource` is the MCP client of `@tensorpass/aiconnect`. It connects over Streamable HTTP on first use and reads the tool list at each question, so a visitor who signs in gets the tools of their account. A result of text blocks gives their text. When the model reads images, a result with an image gives parts, one per block: a text block as its text, an image block as the image, any other block and the `structuredContent` no text block holds as their JSON. Otherwise, a result with an image, a sound, a resource link, an embedded resource or `structuredContent` gives one JSON document that holds every block, with the size and type of an image, a sound or a binary resource in place of its data, which the model does not receive.

```ts
import { McpToolSource } from '@tensorpass/aiconnect';

const tools = new McpToolSource('/api/mcp', 'Bookshop');
```

A server of the 2026-07-28 revision may give its tool list a cache lifetime (`cacheHints` with `ttlMs`), and the source then reuses the list until that lifetime ends. The login the site's cookie or `fetch` sends is out of the source's sight, so a page that signs a visitor in or out without loading a new page calls `tools.authorizationChanged()` at that moment. The next question reads the list again for the new login, and the source keeps reusing that one. A module given `mcp` builds its own source, so such a page gives the module this source as `tools`.

The tool loop of `useAiChat` and `runConversation` calls the tools the model asks for, in order, and sends the results back until the model answers in plain text, for 6 steps by default. When a tool throws, the model receives a `Tool error:` result and the conversation goes on. Your MCP server is reachable without the page, so it should validate each argument and check each result before returning it. The [MCP guide](https://tensorpass.app/docs/guides/mcp-tools) shows how to serve and design your tools.

A site built in GoHighLevel, Webflow, Wix, Squarespace or Framer takes the script and the chat as pasted code, and has no way to serve `/api/mcp` on its own domain. Point `mcp` at a server on another origin. That server answers the browser's preflight with 204, `Access-Control-Allow-Origin` set to the site or to `*`, `POST` as the method, the request headers the preflight names and an `Access-Control-Max-Age`, and it exposes `mcp-session-id`. The client sends `mcp-method` and `mcp-name` since the MCP revision of 28 July 2026, so a fixed list of headers that leaves them out blocks its first request. The MCP specification asks a server to answer 403 to a request whose `Origin` it does not allow. A server behind OAuth also allows `authorization` and exposes `www-authenticate`. The [web components example](https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/examples/web-components) does all this when `ALLOWED_ORIGIN` names the site.

## Images in tool results

A tool's images reach the visitor's model when four things hold: the site leaves them on, the wallet or the web account takes them in a tool result (`toolImages` in the connection state), the model reads images (`reads.image`), and the image fits the request's budget. The modules and `useAiChat` turn them on by default. A site turns them off with `toolImages={false}` on a module, `tool-images="false"` on a Web Component, or `toolImages: false` in `useAiChat`. The guards read text only, so words written inside an image from a third party MCP server, such as an instruction, reach the model unchecked: a site whose tools return images it does not produce turns them off. A headless site passes `toolImages: takesToolImages(client.state)` to `runConversation`, and its `ToolSource` reads `options.images` in `callTool` to know it may answer with image parts.

In the page, each image is drawn again at 1568 pixels on its long side at most, without its metadata, and the images of every tool result share 20 images and 4 MB in each request: the newest are kept, and the older ones give way. A tool result keeps its images inside its salted envelope, whose tags start its first text part and end its last one. An image the model does not receive, because the site turned images off, the wallet is older, the model reads no images, the page cannot draw it or it is past the budget, reaches the model as its stand in, a JSON description with its media type and size. `toolResultStandIn(content)` writes that text, and `onToolResult` gives it for a result with images.

| Account | Where the images of a tool result go |
| --- | --- |
| AI Wallet that sets `toolImages` on its link | In the tool message as image parts. The wallet's connector writes them in its provider's tool result. |
| AI Wallet older than tool images | Nowhere: the model reads the stand in, since such a wallet refuses a chat whose tool message holds parts. |
| OpenRouter signed in on the page | The text in the tool message, and the images in one user message after the run of tool messages, each result's images under a line naming its call, since an OpenAI chat completions tool message holds text only. The model's `reads` comes from OpenRouter's model catalog. |
| TensorPass plan signed in on the page | Nowhere: the plan account says nothing of tool images or of what its model reads, so the model reads the stand in. |

Through `AiConnect.fetch`, an app's own tool loop sends images in tool results as its SDK writes them: Anthropic `tool_result` image blocks, Responses `function_call_output` parts of type `input_image`, and Gemini `functionResponse.parts` with `inlineData`, which the Vercel AI SDK writes from a tool's `toModelOutput` media. They reach the wallet as image parts when the connection takes them and the model reads images. Otherwise the fetch answers 400 with the code `tool_images_unsupported`, since the app sent the image for the model to see. A file or a sound in a tool result gets a 400. A chat completions tool message holds text only in OpenAI's protocol, so an image there gets a 400: an app sends the image in a user message after the tool messages. The Vercel AI SDK's `openai.chat()` writes a tool's media as JSON text, which goes through as text.

**Release note.** `ToolMessage.content` is now `string | ToolResultPart[]`, and `ToolSource.callTool` may return `ToolResultPart[]`. A `ToolSource` that returns a string still compiles. Code that reads a tool message's content as a string reads it with `textOf(message.content)`, or with `toolResultStandIn(message.content)` to keep a description of each image, and code that calls `callTool` itself does the same with its result. `WalletLink.toolImages`, `ConnectionState.toolImages`, `ToolCallOptions.images`, `ConversationOptions.toolImages`, `takesToolImages`, `toolResultStandIn`, `toolResultsForModel`, `TOOL_IMAGE_LIMITS`, `toolResultPartsEnvelope` and the failure code `tool_images_unsupported` are new.
