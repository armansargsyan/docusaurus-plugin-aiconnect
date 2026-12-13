---
title: "Coding agents"
sidebar_position: 11
custom_edit_url: "https://github.com/tensorpass/aiconnect/blob/87cf48898ed4935c4781b8d8deddea3ca0003a9b/README.md"
---

## Skills for coding agents

The `integrations/claude-code/skills` folder holds five [Agent Skills](https://agentskills.io/specification) for Claude Code, Cursor, Codex, Gemini CLI and any agent that reads skills:

| Skill | Use it to |
| --- | --- |
| `aiconnect-integrate` | Add AI Connect to a React, Next.js or JavaScript site, from the provider and the site key to the chat |
| `aiconnect-mcp-tools` | Turn a site's server, API or OpenAPI file into MCP tools a model uses well, and check them with a script |
| `aiconnect-rag-chatbot` | Build a chatbot that answers from the site's own pages: a search index, the MCP server and the chat |
| `aiconnect-hardening` | Guard a chat against prompt injection and leaks, and pen test it in English, French, Hebrew, Arabic and Chinese |
| `aiconnect-auth` | Harden the site's login before its MCP server serves signed in or staff tools, and migrate live users |

Install them from this repository or from https://tensorpass.app, which serves the same skills:

```bash
npx skills add tensorpass/aiconnect
npx skills add https://tensorpass.app
```

## Claude Code plugin

This repository is also the `tensorpass` plugin marketplace for Claude Code. Its `aiconnect` plugin, in `integrations/claude-code`, installs the five skills with two MCP servers: the AI Connect docs at `https://tensorpass.app/mcp`, and the TensorPass account at `https://plan.tensorpass.app/mcp`, which creates the site key once you sign in from `/mcp`. In Claude Code, run:

```
/plugin marketplace add tensorpass/aiconnect
/plugin install aiconnect@tensorpass
```

From a shell, `claude plugin marketplace add tensorpass/aiconnect` and `claude plugin install aiconnect@tensorpass` do the same. Then ask Claude Code to add an AI chat to your site.
