# docusaurus-plugin-aiconnect

Ask AI for any Docusaurus site, answered by your visitors' own AI accounts through [AI Connect](https://github.com/tensorpass/aiconnect).

## Known limitations

- The chat is added through the `Root` theme component. If your site already has its own `src/theme/Root`,
  it replaces the plugin's and the chat does not appear.
- The plugin supports a single instance, registered without an `id`.
