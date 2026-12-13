---
title: "Languages and failures"
sidebar_position: 14
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

## Languages and right to left

The connect window and the modules are available in English, French, Hebrew, Arabic and Chinese. The provider's `locale` sets the language. Hebrew and Arabic lay the modules out right to left, and the side panel and the popup move to the left edge.

## Failures the visitor reads

Every failure a site shows the visitor says what happened and what to do, in the page's language. The wallet sets a code on each failure it sends a page, and the SDK sets one on each failure of a web account: `WalletRequestError.code`, one of `WALLET_FAILURE_CODES` from `@tensorpass/aiconnect`, such as `plan_inactive`, `account_signed_out`, `account_limit`, `site_daily_limit`, `wallet_locked` or `wallet_stopped`. The modules and `useAiChat().error` word the code with the name of the wallet the visitor uses: AI Wallet with the extension, TensorPass in the app's browser and in a browser the app answers on the same phone. `failureText(error, { account, host, messages })` from `@tensorpass/aiconnect-react` gives the same words to an interface of your own, and the provider's `failureMessages` replaces the built in words of each code. The error's `message` is written for the developer and stays out of the visitor's view. `useAiChat().failure` is the last answer's failure, an `AnswerFailure` whose `cause` holds the error the answer failed with, as `Error.cause` does, so your logs read its `message`, such as `The answer ended without any text, with the finish reason stop`, and its `stack`. A failure without a code, from a wallet older than the codes, is read from its status: 429 as the account's limit, 5xx as the provider out of service, anything else as a general line.
