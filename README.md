# n8n-nodes-lfrank-linkedin-fixed

This is an n8n community node. It lets you create **LinkedIn** posts from your n8n workflows.

It is a **fixed/updated fork of the built-in n8n LinkedIn node**. The official node had drifted against the current LinkedIn API and n8n's community-node standards; this package brings it back to a working, lintable, publishable state:

- Targets the current **LinkedIn Versioned REST API** (`/rest`, `LinkedIn-Version` header).
- Uses the modern, non-deprecated n8n request helpers (`httpRequestWithAuthentication`).
- Posts as a **person** or an **organization**, with text, article, or image media.
- Two authentication modes: **Standard** and **Community Management**.

> [!NOTE]
> LinkedIn's API does **not** support scraping profiles or extracting leads. This node only publishes content.

[Installation](#installation)
[Operations](#operations)
[Credentials](#credentials)
[Compatibility](#compatibility)
[Usage](#usage)
[Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

In short: in n8n go to **Settings → Community Nodes → Install**, and enter the package name:

```
n8n-nodes-lfrank-linkedin-fixed
```

## Operations

**Post**

- **Create** – Publish a post on behalf of a person or an organization. Supported media categories:
  - **None** – text-only post.
  - **Article** – share a URL with an optional title, description, and thumbnail image.
  - **Image** – upload an image from a binary field, with an optional title.

## Credentials

You need a LinkedIn app on the [LinkedIn Developer Portal](https://www.linkedin.com/developers/apps) with OAuth 2.0 configured. Add the redirect/callback URL shown by n8n when you create the credential.

This node supports two credential types — pick the one that matches your LinkedIn app's products and permissions:

| Credential | When to use | Key scopes |
| --- | --- | --- |
| **LinkedIn OAuth2 API** (Standard) | Posting as a member (and optionally an organization) with a standard app | `w_member_social`, optionally `w_organization_social`, plus profile/email scopes |
| **LinkedIn Community Management OAuth2 API** | Apps approved for the Community Management API | `w_member_social`, `w_organization_social`, `r_basicprofile` |

> [!NOTE]
> Standard LinkedIn apps issue access tokens valid for ~60 days and do **not** return a refresh token, so you'll need to reconnect the credential when it expires. Automatic token refresh requires [Marketing Developer Platform](https://learn.microsoft.com/en-us/linkedin/marketing/) access from LinkedIn.

## Compatibility

- Requires **Node.js 22+** and a recent version of n8n that supports community nodes.
- Built and linted with `@n8n/node-cli` and the `@n8n/eslint-plugin-community-nodes` ruleset.

## Usage

1. Add the **LinkedIn** node to your workflow.
2. Choose an **Authentication** method and connect the matching credential.
3. Set **Post As** to *Person* (pick yourself from the list, which resolves your URN automatically) or *Organization* (enter the organization URN).
4. Enter your post **Text**, choose a **Media Category**, and fill in any additional fields (title, article URL, image binary field, visibility, …).

For an introduction to n8n itself, see the [Try it out](https://docs.n8n.io/try-it-out/) guide.

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [LinkedIn Marketing API documentation](https://learn.microsoft.com/en-us/linkedin/marketing/)
- [LinkedIn "little text" / commentary format](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/little-text-format)

## Development

```bash
npm install --ignore-scripts   # see note below
npm run dev      # run a local n8n with this node loaded (hot reload)
npm run build    # compile to dist/
npm run lint     # check against n8n community-node rules
npm run release  # bump version, tag, push → GitHub Actions publishes to npm
```

> [!NOTE]
> Use `--ignore-scripts` on install if a transitive native dependency (`isolated-vm`) fails to compile in your environment. It is only needed by the full n8n runtime, not to build this node.

Releases are published to npm automatically by [`.github/workflows/publish.yml`](.github/workflows/publish.yml) on every version tag, using npm **Trusted Publishing (OIDC)** with a provenance attestation.

## License

[MIT](LICENSE.md)
