---
title: "Web Components quickstart for sites without React"
sidebar_position: 6
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

With the Web Components, one script tag adds every module to a page, and no build step is needed. This suits WordPress pages, static sites and server rendered templates.

```html
<script src="/aiconnect-elements.js" defer></script>

<aiconnect-chat variant="popup" mcp="/api/mcp" credit
  system="You recommend books from this site's catalog. Always search the catalog first."
  tool-labels='{"search_books": "Searching the catalog"}'></aiconnect-chat>

<aiconnect-search mcp="/api/mcp"
  system="You answer questions about this bookshop's catalog."
  suggestions='["A calm book for tonight", "Something funny"]'></aiconnect-search>
```

The script is `dist/aiconnect-elements.js` of the npm package `@tensorpass/aiconnect-elements`. Load it from jsDelivr as in [Add it to your site](./add-to-your-site.md), or host the file with your site's files. Version 0.1.21 weighs 937 KB on jsDelivr, about 267 KB with gzip. A page with a tight script budget can load `aiconnect-loader.js` first. This file, under 10 KB and about 4 KB with gzip, draws the chat's button and loads the full script when the visitor points at the button or presses it. The [Web Components guide](https://tensorpass.app/docs/modules/web-components) lists every attribute.

A page built with plain JavaScript and a bundler can use `AiConnect` and `runConversation` without React. The [JavaScript quickstart](https://tensorpass.app/docs/quickstart/javascript) shows how to build the connect button and the chat yourself.
