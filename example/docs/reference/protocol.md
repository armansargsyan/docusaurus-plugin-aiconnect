---
title: "Protocol and comparison"
sidebar_position: 17
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

## The wallet protocol

The wallet protocol defines the `window.aiwallet` object a wallet places in each page. Another wallet or SDK can implement it from the specification. It covers discovery through the `aiwallet:announce` and `aiwallet:request` events, the four methods, the events a chat streams, the errors with their statuses and the link notices sent when the visitor changes a site's account. The [wallet protocol page](https://tensorpass.app/docs/protocol/wallet-provider) is the specification.

## AI Connect compared with calling a provider API directly

| Question | Your own provider API key | AI Connect with AI Wallet |
| --- | --- | --- |
| Who pays for each answer | Your site | The visitor's plan, credits or key |
| Where the provider key lives | On your server | In the visitor's encrypted wallet |
| Rate limits | One key shared by every visitor | Each visitor's own limits |
| Model choice | Your code picks it | The visitor picks it in the wallet |
| Visitors who can use the feature | Every visitor | Visitors with AI Wallet or the TensorPass app and an AI account, or with an OpenRouter account or a TensorPass plan they sign in to on the page |
| Your tools | Called from your server | Served over MCP, called from the page |
