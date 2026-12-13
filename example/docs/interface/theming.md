---
title: "Theming with the --aic-* tokens"
sidebar_position: 13
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

The colours, the font, the radii and the sizes of the connect window and the modules come from CSS custom properties named `--aic-*`. Set the ones you want in a stylesheet loaded after `@tensorpass/aiconnect-react/styles.css`:

```css
:root {
  --aic-font: var(--font-montserrat), sans-serif;
  --aic-ink: #2f2b22;
  --aic-surface: #ffffff;
  --aic-border: #e2ddd1;
  --aic-accent: #6f6754;
  --aic-accent-ink: #ffffff;
}
```

Every token has a light and a dark value, and the modules follow your site's theme. The [theming guide](https://tensorpass.app/docs/guides/theming) lists each token with its default.
