# Brand Control Center (BCC)

Central platform for managing brand operations — content, settings, whitelabeling, contracts, campaigns, analytics, and integrations for Genuin brands.

---

## Tech Stack

| Layer            | Technology                        |
| ---------------- | --------------------------------- |
| Framework        | Next.js 15, React 18              |
| Language         | TypeScript 5.2                    |
| Styling          | Bootstrap 5, SASS/SCSS            |
| State Management | Zustand                           |
| Forms            | Formik + Yup                      |
| Charts           | ApexCharts                        |
| i18n             | i18next, next-i18next             |
| Animation        | Framer Motion                     |
| Drag & Drop      | @hello-pangea/dnd                 |
| HTTP             | Axios                             |
| Analytics        | RudderStack, LogRocket            |
| Error Tracking   | Sentry                            |
| Notifications    | Novu                              |
| Payments         | Stripe                            |
| Testing          | Vitest, Testing Library           |
| Linting          | ESLint (Airbnb config), Stylelint |
| Formatting       | Prettier                          |
| Git Hooks        | Husky + lint-staged               |

---

## Prerequisites

- Node.js >= 18
- npm >= 9

---

## Setup

```bash
# Install dependencies
npm install

# Copy env file and fill in values
cp .env.local.example .env.local

# Start dev server
npm run dev
```

App runs at `http://localhost:3003`

---

## Environment Variables

Copy `.env.local` and configure for your environment. Key variables:

| Variable                                  | Description                                      |
| ----------------------------------------- | ------------------------------------------------ |
| `NEXT_PUBLIC_API_URL`                     | Backend brands API URL                           |
| `NEXT_PUBLIC_HOST_URL`                    | BCC host URL                                     |
| `NEXT_PUBLIC_CURRENT_ENV`                 | Environment name (`local`, `qa`, `prod`)         |
| `NEXT_PUBLIC_AES_KEY`                     | AES encryption key                               |
| `NEXT_PUBLIC_AES_IV`                      | AES encryption IV                                |
| `NEXT_PUBLIC_SECRET_STRING`               | Auth secret string                               |
| `NEXT_PUBLIC_AUTH_SECRET`                 | Auth token secret                                |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`      | Stripe public key                                |
| `NEXT_PUBLIC_STRIPE_PRICING_TABLE_ID`     | Stripe pricing table ID                          |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`            | Google OAuth client ID                           |
| `NEXT_PUBLIC_GOOGLE_APP_ID`               | Google app ID                                    |
| `NEXT_PUBLIC_DROPBOX_APP_KEY`             | Dropbox integration key                          |
| `NEXT_PUBLIC_RUDDERSTACK_KEY`             | RudderStack write key                            |
| `NEXT_PUBLIC_RUDDERSTACK_URL`             | RudderStack data plane URL                       |
| `NEXT_PUBLIC_SENTRY_DSN`                  | Sentry DSN (leave empty to disable)              |
| `NEXT_PUBLIC_NOVU_APPLICATION_IDENTIFIER` | Novu app identifier                              |
| `NEXT_PUBLIC_MEDIA_URL`                   | Media CDN base URL                               |
| `NEXT_PUBLIC_SDK_URL`                     | Genuin SDK URL                                   |
| `NEXT_PUBLIC_GEN_SDK`                     | Genuin gen SDK URL                               |
| `NEXT_PUBLIC_GENAI_SDK_URL`               | Genuin AI SDK URL                                |
| `NEXT_PUBLIC_PLACEMENT_SDK`               | Placement SDK URL                                |
| `NEXT_PUBLIC_OFFSITE_SDK`                 | Offsite embed SDK URL                            |
| `NEXT_PUBLIC_ADREELS_URL`                 | AdReels login URL                                |
| `NEXT_PUBLIC_ADREELS_API_URL`             | AdReels API URL                                  |
| `NEXT_PUBLIC_ENGAGE_ENGINE_URL`           | Engage engine base URL                           |
| `NEXT_PUBLIC_AGENTS_URL`                  | DS agents API URL                                |
| `NEXT_PUBLIC_MAYA_API_URL`                | Maya API URL                                     |
| `NEXT_PUBLIC_MCP_API_URL`                 | MCP API URL                                      |
| `NEXT_PUBLIC_BRAND_SUBDOMAIN`             | Brand subdomain pattern                          |
| `NEXT_PUBLIC_EMBED_SUPERSET_ID`           | Superset embed dashboard ID                      |
| `NEXT_PUBLIC_PLACEMENT_SUPERSET_ID`       | Superset placement dashboard ID                  |
| `NEXT_PUBLIC_REPORTS_SUPERSET_ID`         | Superset reports dashboard ID                    |
| `NEXT_PUBLIC_CREATIVE_SUPERSET_ID`        | Superset creative dashboard ID                   |
| `NEXT_PUBLIC_SPONSORSHIP_SUPERSET_ID`     | Superset sponsorship dashboard ID                |
| `NEXT_PUBLIC_SUPER_ADMINS`                | Comma-separated super admin emails               |
| `NEXT_PUBLIC_FREE_TRIAL`                  | JSON map of plan IDs to Stripe pricing table IDs |
| `NEXT_PUBLIC_DOC_SIGN_RETURN_URL`         | DocSign redirect URL                             |
| `NEXT_PUBLIC_GEN_SERVICE_AGREEMENT_URL`   | Service agreement document URL                   |
| `NEXT_PUBLIC_WEBSOCKET_URL`               | WebSocket server URL                             |
| `NEXT_PUBLIC_LOG_ROCKET_KEY`              | LogRocket project key                            |

---

## Scripts

| Command                  | Description                        |
| ------------------------ | ---------------------------------- |
| `npm run dev`            | Start dev server                   |
| `npm run build`          | Production build                   |
| `npm start`              | Start production server            |
| `npm run lint`           | Run ESLint                         |
| `npm run lint:scss`      | Run Stylelint on SCSS              |
| `npm run prettier`       | Format all files                   |
| `npm test`               | Run tests (watch mode)             |
| `npm run test:run`       | Run tests once                     |
| `npm run test:coverage`  | Run tests with coverage report     |
| `npm run test:ui`        | Open Vitest UI                     |
| `npm run security-audit` | npm audit + ESLint security plugin |

---

## Architecture

```
brand-control-center/
├── pages/          # Next.js pages and API routes
├── components/     # Shared UI components
├── modules/        # Feature modules (brands, content, settings, etc.)
├── hooks/          # Custom React hooks
├── store/          # Zustand state stores
├── services/       # API service layer (Axios)
├── utils/          # Utility functions
├── styles/         # Global SCSS styles
├── public/         # Static assets
└── locales/        # i18n translation files
```

---

## Storybook

Components documented in Storybook for design system reference and testing.

**Status:** 65 / 65 component stories implemented

| Category          | Count  | Details                                          |
| ----------------- | ------ | ------------------------------------------------ |
| Component Stories | 65     | UI components, forms, features across all phases |
| UI Reference      | 32     | Bootstrap & Forms foundation components          |
| **Total**         | **97** | Full design system coverage                      |

Start storybook: `npm run storybook`

See `stories/STORYBOOK_PLAN.md` for implementation roadmap and details.

---

## Contributing

1. Branch off `qa` for features/fixes
2. PRs merge into `qa`, then promoted to `prod`
3. Pre-commit: Prettier runs automatically via lint-staged
4. Pre-push: `npm run build` runs — fix build errors before pushing
5. Write tests for new features; run `npm run test:run` before opening PR
