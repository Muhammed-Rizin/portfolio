# Muhammed Rizin Azeez

A static-first engineering portfolio for Muhammed Rizin Azeez, a full-stack engineer and project lead based in Kannur, Kerala. The homepage connects career milestones, coding activity and eight engineering case studies through an interactive Systems Atlas. [Visit the portfolio](https://rizin.si/)

## Run locally

Use the Node.js version supported by the installed Next.js release and npm with the checked-in lockfile.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Phase 1 runs locally without environment variables.

## Development commands

| Command                | Purpose                                                                                        |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| `npm run dev`          | Start the development server.                                                                  |
| `npm run format`       | Format supported source, configuration and documentation files with Prettier.                  |
| `npm run format:check` | Check formatting without writing changes.                                                      |
| `npm run lint`         | Run ESLint and fail on warnings or errors.                                                     |
| `npm run lint:fix`     | Apply available ESLint fixes.                                                                  |
| `npm run typecheck`    | Generate Next.js route types and run strict TypeScript validation without emitting JavaScript. |
| `npm run check`        | Run formatting, lint and type checks in sequence.                                              |
| `npm run build`        | Build the portfolio for production.                                                            |
| `npm start`            | Serve a completed production build locally.                                                    |

Install the Prettier extension (`esbenp.prettier-vscode`) to use the workspace’s format-on-save settings.

## Application

- Next.js App Router, React, strict TypeScript, Tailwind CSS 4 and feature-specific CSS. The public routes prerender their content during the build.
- A light-first theme, locally bundled Geist and an SVG brand mark shared by the homepage and résumé navigation.
- GSAP and ScrollTrigger animate the engineering stack and milestone route. Motion handles Atlas inspector transitions. Interactive sections respect reduced motion.
- The Atlas opens on React and shares project records, official local icons and documented technology relationships with the work disclosures. Only KIAL Cargo and KSEB PM E-Drive expose public live-project links. On phones the Atlas becomes a technology filter with links to individual case studies.
- GitHub repositories and LeetCode totals are curated snapshots. Update the observation date and counts together when refreshing the dataset.
- The independent résumé viewer loads React-PDF and its worker on demand. Both original Letter pages render continuously with selectable text. The toolbar provides local zoom, fit-to-width, portfolio navigation and the approved Google Drive download. [View résumé](https://rizin.si/resume)

## Content and assets

`src/lib/content/` contains the typed portfolio snapshot, milestones, projects, credentials, activity and résumé settings. The async `getPublishedPortfolio()` boundary is the integration point for a future published-content provider. Section components consume the snapshot through props.

The Independent Lab component and records are retained for later publication. The public footer uses configured social URLs; Instagram and X appear when their optional profile fields are populated.

Store approved project media in `public/projects/`, technology and issuer artwork in `public/icons/`, and the portfolio mark in `public/brand/`. App Router metadata files supply favicons and social artwork. When replacing the résumé, update the same-origin PDF and the matching Drive links together. [Asset notices](THIRD_PARTY_NOTICES.txt)

## Deployment

### Ask Rizin

The homepage loads the chat on first open. The server retrieves public facts from the published portfolio for each question. Profile links and factual lookups work without credentials. Eligible project questions use Cloudflare Workers AI with a 16-second deadline. If generation stops after text has appeared, the visitor can select the portfolio answer. Conversation history lives in tab memory.

Copy the empty keys from `.env.example` into `.env.local`. Set `ASK_RIZIN_ENABLED=true` and `ASK_RIZIN_MODEL=@cf/ibm-granite/granite-4.0-h-micro`. For generation, add `CF_ACCOUNT_ID` and a scoped Workers AI token as `CF_AI_TOKEN`. Restart the local server after changing settings. Keep the Cloudflare account on its free allocation.

After `npm run build`, run `node --test tests/ask-rizin/route.test.mjs` to check request validation, source selection and deterministic fallback against the local build.

In Vercel project settings, configure those variables for Preview first and store the token as a Secret. Use distinct credentials for Production after review. Rebuild after changing the flag because the homepage is prerendered. With the flag unset, the launcher is hidden and the API returns 404.

In Firewall → Rules, verify the active rate limit for the exact request path `/api/ask-rizin`: five requests per IP per 60-second fixed window, returning 429 on excess requests. After an approved preview deployment, verify a sixth request is limited, then review grounded answers, source links, stop/fallback behavior and model latency before enabling production.

Vercel deploys pushes to `main` to the production domain. Validate each logical feature before pushing and verify the corresponding production deployment. Production serves a canonical sitemap, robots metadata and Person structured data. Preview builds discourage indexing.

Phase 2 can replace the local content provider with a Firebase published-snapshot adapter. The private editor, authentication and publishing workflow belong to that separate implementation.
