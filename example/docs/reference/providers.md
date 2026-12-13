---
title: "Supported AI accounts and providers"
sidebar_position: 15
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

AI Wallet holds the accounts and translates one chat format to each provider's API, so your code is the same for every account.

| Account | How the visitor connects it | Paid from |
| --- | --- | --- |
| ChatGPT plan | Sign in, then approve a code on OpenAI's page | Plan |
| Claude plan | Sign in on claude.ai | Plan |
| Gemini plan | Google sign in | Plan |
| Grok | Sign in, then approve a code on xAI's page | Plan |
| Muse (Meta) | Sign in, then approve a code | Plan |
| GLM (Z.ai) | Sign in and approve on Z.ai | Plan |
| Qwen | Sign in, then approve a code | Plan |
| MiniMax | Sign in, then approve a code | Plan |
| Kimi | Sign in, then approve a code | Plan |
| OpenRouter | Sign in on openrouter.ai | Credits |
| CodeBuddy | Sign in and approve on codebuddy.ai | Plan |
| MiMo (Xiaomi) | Authorize on the MiMo platform | Plan |
| Nous Portal | Sign in, then approve a code | Credits |
| TensorPass plan | Sign in with Google, GitHub or an email code | Monthly plan from TensorPass |
| API keys | DeepSeek, OpenAI, Gemini, Anthropic, Mistral, Perplexity, NVIDIA | The key's account |

The [providers page](https://tensorpass.app/docs/providers) gives each account's default model, its model list and how its sign in finishes. A missing provider can be proposed with the [connector form](https://tensorpass.app/connectors/propose).

AI Wallet runs in desktop Chrome, Edge, Brave and Opera from the [Chrome Web Store](https://chromewebstore.google.com/detail/ai-wallet/gkmgamdkmlidbjfmheeghkcjdofdafge), and in desktop Firefox from [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/ai-wallet/). Since 2 December 2026, Safari on an iPhone or an iPad runs it through the [TensorPass app](https://apps.apple.com/app/tensorpass/id6840627315), whose own browser gives its pages `window.aiwallet` too. On 10 December 2026, the App Store offers Mac users the app's iPad build 0.2.0, marked Designed for iPad and Not verified for macOS, on macOS 27.2 or later with an Apple M1 chip or later. Whether its Safari extension runs in Safari on a Mac has not been verified, and the app built for the Mac is not on the App Store yet. In Safari on a Mac, the install button reads "Add to Safari". On an iPhone, the wallet comes with the TensorPass app. The connect window takes the device from `client.walletRoute`. In Safari, the window shows the TensorPass app, and on an iPad presenting as a Mac the app's own browser as a second choice, since Firefox on an iPad sends the same user agent. In Chrome, Firefox or Edge, it shows how to open the page in Safari (iOS 17 and later, through `x-safari-https://`) or in the app's own browser (through `https://tensorpass.app/open?url=` and the page's address). A question the visitor sent before connecting rides in the fragment of the Safari link (`#aiconnect-draft=`), which stays in the browser, and comes back in Safari's question box as a draft for the visitor to send. The app link carries the page's address alone, since the tensorpass.app page that opens when the app is missing would receive the question in its query. The hand over leaves the question behind on a page whose address already has a fragment, and when its encoded form passes 4,096 bytes. In Safari, on a Mac as on an iPhone, a line under the button tells a visitor who already added the wallet to click AI Wallet in Safari's toolbar and choose Always Allow on Every Website among Safari's own options, since Safari runs an extension only on the sites the visitor allowed. On Android, Chrome, Samsung Internet, Edge, Opera, Brave and the other Chromium browsers offer Use TensorPass, which calls `client.handOverToApp()`: the page makes a session of its tab and an ECDH P-256 key pair with WebCrypto and opens the TensorPass app through an intent address, or its [Google Play listing](https://play.google.com/store/apps/details?id=app.tensorpass.aiwallet), public since 7 December 2026, when the app is missing. Back in the browser, the page reaches the app on the phone's loopback (ports 47760 to 47769) over a WebSocket whose frames are numbered and sealed with AES-GCM, and the SDK uses the wallet the app answers with as it uses `window.aiwallet`, with `host: 'local'`, again after a reload while the app keeps the session. Chrome asks the visitor once whether the site may access other apps and services on the device. After Block, `client.localAccess` reads `denied` from the Permissions API's `loopback-network` (Chrome 145 and later), the step tells the visitor where to allow the site again (More, Site controls, Permissions, Apps on device), `handOverToApp` keeps the visitor on the page, and `client.onLocalAccessChange` brings Use TensorPass back once the site is allowed. Before Chrome asked, the step says to tap Allow. A module's TensorPass credit stays on such a page. Inside the app's own browser, whose wallet returns `host: 'app'`, the credit is left out. In Firefox for Android, the visitor adds the wallet from Firefox Add-ons. In a web view inside another app, the connect window links to the AI Wallet page.
