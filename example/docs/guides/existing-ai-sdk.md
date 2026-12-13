---
title: "Use the AI SDK you already have"
sidebar_position: 8
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

A site that already calls a model through an AI SDK keeps its code and passes one option. `AiConnect.fetch` passes the SDK's request to the visitor's wallet and returns the answer in the format the SDK expects, as a stream or in one piece. The SDK's requests stay in the browser and go to the wallet. The API key the SDK requires is set to the placeholder `aiwallet`, which the wallet ignores.

```ts
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenAI } from '@google/genai';
import { createOpenAI } from '@ai-sdk/openai';
import { ChatOpenAI } from '@langchain/openai';
import { AiConnect } from '@tensorpass/aiconnect';

const aiconnect = new AiConnect();

// OpenAI SDK: chat completions and the Responses API
const openai = new OpenAI(aiconnect.sdkOptions);

// Anthropic SDK
const anthropic = new Anthropic(aiconnect.sdkOptions);

// Google Gen AI
const gemini = new GoogleGenAI({ apiKey: aiconnect.sdkOptions.apiKey, httpOptions: { fetch: aiconnect.fetch } });

// Vercel AI SDK, with createAnthropic and createGoogleGenerativeAI taking the same two options
const provider = createOpenAI({ apiKey: aiconnect.sdkOptions.apiKey, fetch: aiconnect.fetch });

// LangChain
const model = new ChatOpenAI({
  model: 'gpt-6-luna',
  apiKey: aiconnect.sdkOptions.apiKey,
  configuration: aiconnect.sdkOptions,
});
```

Any account in the wallet can answer any of these protocols. For example, a Claude plan can answer a request from the OpenAI SDK. The model in each answer is the one the visitor picked for your site in the wallet, and the answer reports its name. The [AI SDK guide](https://tensorpass.app/docs/guides/existing-sdks) has a page for each SDK, including LlamaIndex.

The Vercel AI SDK's `openai()` models have their `store` option on by default, and with it they send an earlier answer as an `item_reference` to its id. `AiConnect.fetch` keeps the last 256 answers it gave in memory, for each `AiConnect`, and reads each reference from them. A chat the site saves and restores, for example after a reload, names answers of an earlier page, and the fetch refuses it with a 400. Such a site sets `store: false` once on the model, and the SDK then sends each earlier answer in full:

```ts
import { defaultSettingsMiddleware, wrapLanguageModel } from 'ai';

const model = wrapLanguageModel({
  model: provider('gpt-4o-mini'),
  middleware: defaultSettingsMiddleware({ settings: { providerOptions: { openai: { store: false } } } }),
});
```

One call takes the same setting as `providerOptions: { openai: { store: false } }`.

Each protocol lists the fields of a request it honours and the fields it ignores. The wallet passes on `temperature`, `top_p`, the token limit and the stop sequences. It ignores the fields that change neither the shape nor the content of the answer, such as `model`, `user`, `metadata` and `store`. It also ignores the sampling, reasoning and safety settings its chat format has no place for: `seed`, `frequency_penalty`, `presence_penalty`, `logit_bias`, `reasoning_effort` and `verbosity` in chat completions, `reasoning` and `truncation` on the Responses API, `thinking` and `top_k` for Anthropic, and Gemini's `safetySettings` and its `seed`, `topK`, penalties and `thinkingConfig`. A request with them is answered on the model's own defaults, with the thinking effort the visitor set in the wallet. Any other field, at the top level or inside Gemini's `generationConfig`, gets a 400 that names it. The wallet stores no conversation, so the `conversation` and `previousResponseId` options of the OpenAI provider get that 400. So do `background`, a stored `prompt` on the Responses API, Gemini's `cachedContent`, `top_logprobs` and answers in audio.
