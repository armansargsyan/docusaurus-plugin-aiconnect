# Friction log

Problems met while building on AI Connect. Each one is a candidate issue or pull request for
[tensorpass/aiconnect](https://github.com/tensorpass/aiconnect), once it has a reproduction.

| Date       | Area       | What happened                                                                                                                                                                                                                                           | Repro?                                                                 | Filed |
| ---------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----- |
| 2026-12-13 | React peer | `@tensorpass/aiconnect-react` 0.1.22 needs `react >=19`, while Docusaurus 3 supports React 18 and 19, so sites on React 18 can't install the plugin.                                                                                                    | `npm i @tensorpass/aiconnect-react` in a Docusaurus 3 site on React 18 | No    |
| 2026-12-13 | Testing    | No test wallet ships with the SDK. The end-to-end test had to implement `window.aiwallet` from the compiled sources, including the `<tool-result-…>` markers around tool results. An exported test wallet would let integrators test their tools in CI. | `e2e/fakeWallet.ts` in this repo                                       | No    |
| 2026-12-13 | Locales    | The modules ship 5 locales (en, fr, he, ar, zh); a site in another language gets English chat labels and no way to pass its own messages through `AiConnectProvider`.                                                                                   | Docusaurus site with `i18n.currentLocale: 'de'`                        | No    |
