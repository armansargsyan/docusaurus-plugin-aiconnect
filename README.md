# docusaurus-plugin-aiconnect

Ask AI for any Docusaurus site, answered by your visitors' own AI accounts through [AI Connect](https://github.com/tensorpass/aiconnect).

## Options

```ts
// docusaurus.config.ts
plugins: [
  [
    'docusaurus-plugin-aiconnect',
    {
      system: 'You answer questions about Acme, briefly and precisely.',
      suggestions: ['How do I install Acme?', 'How do I deploy?'],
    },
  ],
],
```

Every option is optional. An option the plugin does not know fails the build, so a typo is caught.

| Option          | Default                       | What it does                                                                                       |
| --------------- | ----------------------------- | -------------------------------------------------------------------------------------------------- |
| `system`        | A generic docs-assistant line | What the chat is for. How to search the docs is always added to it.                                |
| `variant`       | `'popup'`                     | `'popup'`: a window over the corner of the page. `'panel'`: a full-height panel along the side.    |
| `colors`        | `'site'`                      | `'site'`: your primary colour and fonts, in light and dark mode. `'aiconnect'`: AI Connect's look. |
| `suggestions`   | `[]`                          | Up to 4 questions offered before the visitor types one.                                            |
| `title`         | The SDK's, translated         | The chat's title.                                                                                  |
| `intro`         | The SDK's, translated         | The line under the title before the first question.                                                |
| `placeholder`   | The SDK's, translated         | The text in the empty question field.                                                              |
| `launcherLabel` | The SDK's, translated         | The label of the button that opens the chat.                                                       |

## Known limitations

- `title`, `intro`, `placeholder`, `launcherLabel` and `suggestions` take one text for every locale of a
  translated site. Leave them unset to get the SDK's own translated texts.
- The chat is added through the `Root` theme component. If your site already has its own `src/theme/Root`,
  it replaces the plugin's and the chat does not appear.
- The plugin supports a single instance, registered without an `id`.
