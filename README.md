# Muhammed Rizin Azeez

A static-first engineering portfolio for Muhammed Rizin Azeez, a full-stack engineer and project lead based in Kannur, Kerala. The homepage connects career milestones, coding activity and eight engineering case studies through an interactive Systems Atlas. [Visit the portfolio](https://rizin.si/)

## Run locally

Use the Node.js version supported by the installed Next.js release and npm with the checked-in lockfile.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Phase 1 runs locally without environment variables.

```sh
npm run lint
npm run build
npx --no-install tsc --noEmit
npm start
```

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

Vercel deploys pushes to `main` to the production domain. Validate each logical feature before pushing and verify the corresponding production deployment. Production serves a canonical sitemap, robots metadata and Person structured data. Preview builds discourage indexing.

Phase 2 can replace the local content provider with a Firebase published-snapshot adapter. The private editor, authentication and publishing workflow belong to that separate implementation.
