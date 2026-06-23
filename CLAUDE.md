# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

An [n8n community node package](https://docs.n8n.io/integrations/community-nodes/). It started from `n8n-nodes-starter` and is being repurposed into a **LinkedIn** node. The build tooling is `@n8n/node-cli` (invoked as `n8n-node`), which bundles n8n itself for local development — n8n does not need to be installed globally.

Requires Node.js v22+.

## Commands

```bash
npm run dev          # Start n8n with this package's nodes loaded + hot reload
npm run build        # n8n-node build → outputs to dist/ (this is what gets published)
npm run build:watch  # tsc --watch (type-only watch, no n8n bundling)
npm run lint         # n8n-node lint — enforces n8n node conventions, not just generic ESLint
npm run lint:fix     # auto-fix lint issues
npm run release      # n8n-node release (publishing; leave to the user)
```

There is no test runner configured. The n8n-specific linter (`npm run lint`) is the main correctness gate — it checks node structure, naming, and `INodeTypeDescription` conventions, so run it after changing any node or credential file.

## Architecture

Each node lives in `nodes/<NodeName>/` and is registered in `package.json` under the `n8n` key (both `nodes` and `credentials` arrays point at compiled `dist/...js` paths). Credentials live in `credentials/`. The `n8n` block in `package.json` is the source of truth for what actually ships — editing a node file is not enough; it must be listed there.

### The LinkedIn node (`nodes/LinkedIn/`)

This is a **programmatic-style** node (it implements `execute()` directly), not the declarative/low-code style the README example used. Structure:

- `LinkedIn.node.ts` — the `INodeType` class: description, properties, `methods.loadOptions` (dynamic dropdowns), and the imperative `execute()` loop.
- `PostDescription.ts` — exports `postOperations` and `postFields` (`INodeProperties[]`), spread into the node's `properties`. Keep UI/parameter definitions here, separate from execution logic.
- `GenericFunctions.ts` — `linkedInApiRequest()` wraps all HTTP calls; it picks the credential type from the `authentication` parameter, sets the `LinkedIn-Version` header, and routes URLs (`/v2` paths hit the legacy base; everything else is prefixed with `/rest`). All API errors are rethrown as `NodeApiError`.
- `__schema__/v1.0.0/post/create.json` — JSON Schema describing the operation's output shape (used by n8n for type hints).

Key LinkedIn-specific behaviors baked into `execute()`:
- **Two auth modes** — `standard` (`linkedInOAuth2Api`) and `communityManagement` (`linkedInCommunityManagementOAuth2Api`), selected by the `authentication` property and consumed in `linkedInApiRequest`.
- **Author URN** — posts are authored as `urn:li:person:{id}` or `urn:li:organization:{id}`; the person URN is resolved via the `getPersonUrn` loadOptions method (`/v2/userinfo` for non-legacy, `/v2/me` for legacy creds).
- **"Little text" escaping** — post `commentary` must escape `\|{}()[]<>@~_#*` per LinkedIn's text format spec.
- **Image/article uploads** are a multi-step flow: `POST /images?action=initializeUpload` → upload the binary buffer to the returned `uploadUrl` (call `linkedInApiRequest` with `binary=true`, which bypasses URL prefixing and JSON encoding) → reference the returned image URN in the post body.

## Important: incomplete migration state

The starter's original nodes have been deleted from disk (GithubIssues, Example) but **`package.json` still registers them** and still lists the old `GithubIssuesApi` / `GithubIssuesOAuth2Api` credentials. The LinkedIn node references `linkedInOAuth2Api` and `linkedInCommunityManagementOAuth2Api` credentials that **do not exist yet** in `credentials/`. Before the package will build/run cleanly, the `n8n` block in `package.json` must be updated to point at the LinkedIn node and the two LinkedIn credential files must be created in `credentials/`.
