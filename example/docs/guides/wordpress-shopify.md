---
title: "WordPress and Shopify"
sidebar_position: 9
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

The WordPress plugin in `integrations/wordpress` adds the chat as a block and a shortcode, and serves the site's published posts and pages as an MCP server, so the visitor's model searches the site before it answers. It needs WordPress 6.5 or later with PHP 8.1. The plugin is not in the WordPress plugin directory yet; `integrations/wordpress/scripts/package.sh` builds its zip. See the [WordPress quickstart](https://tensorpass.app/docs/quickstart/wordpress).

On Shopify, AI Connect comes as an app with a theme app extension: the merchant switches on the chat in the theme editor, and the app serves the store's catalog as an MCP server on the store's own domain. The app is not on the Shopify App Store yet. See the [Shopify quickstart](https://tensorpass.app/docs/quickstart/shopify).
