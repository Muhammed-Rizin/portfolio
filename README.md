# Muhammed Rizin Azeez

A static-first engineering portfolio for Muhammed Rizin Azeez, a full-stack engineer and project lead based in Kannur, Kerala. The homepage connects career milestones, coding activity and nine professional case studies through an interactive Systems Atlas. [Visit the portfolio](https://rizin.si/)

## Run locally

Use Node.js 24 LTS and npm with the checked-in lockfile.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. The public portfolio runs without environment variables. To include the assistant, configure it before starting the server.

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
| `npm run test:chatbot` | Exercise the production chat route locally after a build, with inference disabled.             |
| `npm run build`        | Build the portfolio for production.                                                            |
| `npm start`            | Serve a completed production build locally.                                                    |

Install the Prettier extension (`esbenp.prettier-vscode`) to use the workspace’s format-on-save settings.

## Application

- Next.js App Router, React, strict TypeScript, Tailwind CSS 4 and feature-specific CSS. The public routes prerender their content during the build.
- Both themes use locally hosted Instrument Sans and the same SVG identity in the hero, contact area and résumé viewer. The Atlas keeps its dark canvas in either theme.
- The hero renders its signal field as server-generated SVG. Desktop wheel smoothing uses Lenis on the GSAP ticker. ScrollTrigger coordinates section entrances, Journey playback and Atlas connections. [Motion guidelines](PORTFOLIO_MOTION_GUIDELINES.md)
- Selected work opens with three featured projects. Use All to browse the complete catalog or filter by sector. Share a case study with `/#case-<project-id>`. Each case links its documented technologies to the Atlas.
- Engineering Journey supports chapter selection, nested branches and connections between chapters. Use the arrow keys to move along the rail, or swipe it on touchscreens. Visitors who prefer reduced motion can select chapters manually.
- The Atlas opens on React and shares project records, official local icons and documented technology relationships with Selected work. Only KIAL Cargo and KSEB PM E-Drive expose public live-project links. On phones the Atlas becomes a technology filter with links to individual case studies.
- The static homepage uses dated activity snapshots. Ask Rizin refreshes public GitHub and LeetCode data on demand with daily revalidation. Failed lookups use dated local data and retry after a short cache interval.
- The independent résumé viewer loads React-PDF and its worker on demand. Both original Letter pages render continuously with selectable text. The toolbar provides local zoom, fit-to-width, portfolio navigation and the approved Google Drive download. [View résumé](https://rizin.si/resume)

## Content and assets

`src/lib/content/` contains the typed portfolio snapshot, milestones, projects, credentials, activity and résumé settings. The async `getPublishedPortfolio()` boundary is the integration point for a future published-content provider. Section components consume the snapshot through props.

The Independent Lab component and records are retained for later publication. The practice section groups GitHub and LeetCode activity with credentials and issuer verification links. The footer uses the configured social profiles. Instagram and X appear when their optional profile fields are populated.

Store approved project media in `public/projects/`, technology and issuer artwork in `public/icons/`, and the portfolio mark in `public/brand/`. App Router metadata files supply favicons and social artwork. When replacing the résumé, update the same-origin PDF and the matching Drive links together. [Asset notices](THIRD_PARTY_NOTICES.txt)

## Ask Rizin

The Signal Guide launcher suggests topics based on the current section and loads the chat on first open. Selecting a question sends it through the existing Ask Rizin endpoint. The server matches English and Malayalam questions against reviewed static facts in `src/lib/ask-rizin/facts.ts` and the published portfolio. The knowledge covers nine SRV projects, historical résumé metrics, independent work including Sulaiman, and learning versus production experience. Source updates are editorial changes in Git. No runtime Notion connection is required. Structured lists and navigation targets come from application records. The model can only supply display text. Profile links and factual lookups work without credentials. Eligible project questions use Cloudflare Workers AI with a 30-second deadline. If generation stops after text has appeared, the visitor can select the portfolio answer. Conversation history lives in tab memory.

Copy the empty keys from `.env.example` into `.env.local`. Set `ASK_RIZIN_ENABLED=true` and `ASK_RIZIN_MODEL=@cf/ibm-granite/granite-4.0-h-micro`. For generation, add `CF_ACCOUNT_ID` and a scoped Workers AI token as `CF_AI_TOKEN`. Restart the local server after changing settings. Keep the Cloudflare account on its free allocation.

The App Router POST handler in `src/app/api/ask-rizin/` validates same-origin JSON requests and caps the request body at 8 KiB. It accepts a question of up to 500 characters and up to six previous user questions. In `src/lib/ask-rizin/`, retrieval matches published entries, the provider supplies eligible answer text, and the response stream carries text and trusted source metadata as separate events. The knowledge layer pairs published source IDs with portfolio links and local artwork. Model output is rendered as plain text, paragraphs or lists.

The client in `src/components/ask-rizin/` includes a topic browser, a question composer and a streaming transcript. Closing the panel stops generation and keeps the conversation in memory. New conversation clears it. The panel supports ten questions per conversation, keyboard dismissal and reduced motion.

Run `npm run build` followed by `npm run test:chatbot` to exercise request validation, project follow-ups, source links, mocked provider streams and fallback after a provider interruption against the local production handler.

## Deployment

In Vercel project settings, configure those variables for Preview first and store the token as a Secret. Use distinct credentials for Production after review. Rebuild after changing the flag because the homepage is prerendered. With the flag unset, the launcher is hidden and the API returns 404.

In Firewall → Rules, verify the active rate limit for the exact request path `/api/ask-rizin`: five requests per IP per 60-second fixed window, returning 429 on excess requests. After an approved preview deployment, verify a sixth request is limited, then review grounded answers, source links, stop/fallback behavior and model latency before enabling production.

Vercel deploys pushes to `main` to the production domain. Review feature branches in Preview before merging. Production serves a canonical sitemap, robots metadata and Person structured data. Preview builds discourage indexing.

Phase 2 can replace the local content provider with a Firebase published-snapshot adapter. The private editor, authentication and publishing workflow belong to that separate implementation.
