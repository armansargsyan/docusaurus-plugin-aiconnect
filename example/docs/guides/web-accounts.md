---
title: "Visitors without AI Wallet: web accounts"
sidebar_position: 7
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

In a browser without the extension, on a computer or a phone, the connect window and the modules keep the install step and add two sign ins under it. The visitor signs in to OpenRouter, offered on every site and paid from the visitor's OpenRouter credits, or to the TensorPass plan, offered when the site passes its site key. The chat then runs the same conversation loop, tools and guards as with the wallet, so `useAiChat`, the modules and `AiConnect.fetch` need no other change.

```ts
const client = new AiConnect({ siteKey: process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY });
```

A site key is public: it names the site on TensorPass's sign in page and works on `https://<domain>` and on `http://localhost` for development, with no proof of the domain. The command line opens TensorPass's sign in in your browser, which comes back to the command on your computer once you approve, then creates the key and prints where it goes for your project:

```bash
npx @tensorpass/aiconnect site-key shop.example
```

The Web Components take it as `data-site-key` on their script tag or `site-key` on the element, and the WordPress plugin as its TensorPass site key setting, under Settings, AI Connect. Coding agents get the key from TensorPass's account MCP server at https://plan.tensorpass.app/mcp.

Each sign in opens in a popup from the visitor's click, with PKCE and a checked state, and comes back to the site's return page. Give the client a page that does nothing else, so the popup never loads the whole site:

```ts
const client = new AiConnect({ siteKey, signInCallback: '/aiconnect/callback' });
```

That page runs `finishSignIn()` on load. It hands the answer to the page that opened the popup, by `postMessage` to that page's origin, by a BroadcastChannel named after the sign in's state and by a storage event, so it still arrives when a sign in page with a Cross-Origin-Opener-Policy, such as Google's, has cut the popup from its opener. It then closes the popup, or shows one line saying the visitor can close it. In a framework, the page is a route whose client code calls `finishSignIn()` from `@tensorpass/aiconnect`, or from `@tensorpass/aiconnect/callback`, which brings nothing else. A site without a framework serves `dist/aiconnect-callback.js` of the npm package `@tensorpass/aiconnect-elements`, a script of 3 KB, from a static page:

```html
<!doctype html>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>Signing in</title>
<script src="/aiconnect-callback.js" defer></script>
```

The Web Components take the page as `data-sign-in-callback` on their script tag or `sign-in-callback` on the element. Without a return page, the sign in comes back to the page itself, which finishes it as it loads. Where the browser blocks the popup, the tab itself goes to the sign in and the return page sends it back to the page it left. The credential, an OpenRouter key or a TensorPass token of 15 minutes with its refresh token, is kept in the site's `localStorage` for its origin, and `client.signOut()` removes it. A TensorPass sign out revokes its token. OpenRouter deletes a key only from the visitor's own account, so the SDK asks for a key labelled with the site's host that expires after 30 days, and after a sign out the `noWallet` state carries `activeKey`, the key's page on OpenRouter, which the connect window links to. Every script of the site's pages can read it there, which the wallet's accounts are kept from. A TensorPass token only answers chats, from the site's origin. Plan accounts such as ChatGPT, Claude, Gemini and Grok stay in the extension: on 15 November 2026 each of them refused a web page at its sign in or its chat.

`client.webAccounts` lists the accounts the site offers, `client.signIn(account)` starts a sign in from a click, and the connection state goes through `signingIn` to `connected`, with `account` naming the web account, or back to `noWallet` with `signInFailure`. When the visitor closes the popup, the page leaves its waiting step as it regains focus, and still takes the answer if one comes. A TensorPass account without a plan gets the plans in the chat, read with `client.planAccess()`, and its question is answered once the plan is active. A connected OpenRouter account asks OpenRouter's public model catalog (`/api/v1/models/{author}/{slug}/endpoints`) what its model reads, and its state carries `reads` from the answer: `image` when the model's `input_modalities` list `image`, and `pdf` when they list `file`. The modules then keep the visitor's images from a model that reads text only, as they do with the wallet. A TensorPass account sends no `reads`, so the modules treat it as reading images and PDFs as their text. The [web accounts page](https://tensorpass.app/docs/providers/web-accounts) covers the details.
