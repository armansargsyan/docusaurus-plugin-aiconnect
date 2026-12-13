---
title: "Frequently asked questions"
sidebar_position: 18
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

## Does my site pay for the AI answers?

Your site is not billed for the answers. Each answer runs on the account the visitor picked in AI Wallet and counts against that account's plan, credits or key.

## Can my site see the visitor's API key or password?

No method of the wallet returns a credential. The keys and sign in tokens stay in the wallet's vault, and the wallet's background sends each one only to the provider it belongs to.

## Which AI accounts can my visitors use?

AI Wallet supports ChatGPT, Claude, Gemini, Grok, Muse, GLM, Qwen, MiniMax, Kimi, OpenRouter, CodeBuddy, MiMo, Nous Portal, TensorPass's own plan, and API keys from DeepSeek, OpenAI, Gemini, Anthropic, Mistral, Perplexity and NVIDIA.

## What does a visitor without AI Wallet see?

The modules show an install step with a button named after the visitor's browser, such as "Add to Chrome", which opens the browser's store listing or the AI Wallet page, or the TensorPass app on a phone, and under it the sign ins of the web accounts: TensorPass when the site passes its site key, and OpenRouter. A question typed before the install or the sign in stays on screen and goes out once the visitor is connected.

## What if a visitor has no AI account at all?

The wallet's first screen offers accounts for newcomers: TensorPass's monthly plan, which needs no other account, and free ChatGPT and Muse accounts the visitor creates while signing in.

## Can I keep my OpenAI SDK, Vercel AI SDK or LangChain code?

Yes. Pass `aiconnect.sdkOptions` or `aiconnect.fetch` to the SDK, and the visitor's account answers its requests. Your tool loop, structured output and error handling stay as they are.

## Do I need an MCP server?

A module needs tools only if your AI feature reads your site's data. Give the module `mcp` with your server's address, or `tools` with any object that has `listTools` and `callTool`.

## Which browsers does AI Wallet support?

Desktop Chrome, Edge, Brave and Opera run the same build from the Chrome Web Store, and desktop Firefox runs its own build from Firefox Add-ons. Safari on an iPhone or an iPad runs it through the [TensorPass app](https://apps.apple.com/app/tensorpass/id6840627315) since 2 December 2026, and the app's own browser runs it too. On Android, the [TensorPass app](https://play.google.com/store/apps/details?id=app.tensorpass.aiwallet) is on Google Play since 7 December 2026, and Chrome and the other Chromium browsers reach its wallet over the local connection. What a visitor without the wallet sees on 10 December 2026, with the web accounts' sign ins under it in every browser:

| Browser | What the visitor sees | Where the wallet comes from |
| --- | --- | --- |
| Chrome, Edge, Brave or Opera on a computer | "Add to Chrome", or the name of the visitor's browser | [Chrome Web Store](https://chromewebstore.google.com/detail/ai-wallet/gkmgamdkmlidbjfmheeghkcjdofdafge) |
| Firefox on a computer | "Add to Firefox" | [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/ai-wallet/) |
| Safari on a Mac | "Add to Safari", which opens https://tensorpass.app/wallet?browser=safari, and a line on Always Allow on Every Website for a visitor who already added the wallet | The App Store's iPad build of the TensorPass app, Designed for iPad and Not verified for macOS; the app built for the Mac is not on the store yet |
| Safari on an iPhone or an iPad | "Get the TensorPass app", and the same Always Allow line. On an iPad presenting as a Mac, "Open in AI Wallet" too, since Firefox on an iPad sends the same user agent and gets this step | [App Store](https://apps.apple.com/app/tensorpass/id6840627315), iOS and iPadOS 27.2 or later |
| Chrome, Firefox, Edge or another browser on an iPhone, and Chrome, Edge or another browser on an iPad | "Open in Safari" and "Open in AI Wallet" on iOS 17 and later, "Open in AI Wallet" alone before, and alone on an iPad presenting as a Mac, the default, whose user agent names no iPadOS version | The TensorPass app |
| Chrome, Samsung Internet, Edge, Opera, Brave or another Chromium browser on Android | "Use TensorPass", which opens the TensorPass app, or its Google Play listing when the app is missing | [Google Play](https://play.google.com/store/apps/details?id=app.tensorpass.aiwallet) |
| Firefox for Android | "Add to Firefox" | [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/ai-wallet/) |
| A web view inside another app | "Install AI Wallet", which opens https://tensorpass.app/wallet | None in the web view |

## Who sees the conversation?

Your page builds the conversation and receives the answers. The visitor's provider runs the model on it. Your MCP server receives the arguments of the tool calls. Other sites the visitor approved see nothing of it.

## Is AI Connect open source?

The SDK in this repository is open source under the Apache License, Version 2.0. AI Wallet and the TensorPass app are proprietary software of TensorPass, in their own repository.

## Are the packages on npm?

Yes. All four packages are available under the `@tensorpass` scope. The install section above shows the commands.
