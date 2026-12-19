# Third-Party Notices

This file records third-party software and font licences used by Karyvo as of December 19, 2026. Licence identifiers were verified from installed package metadata (`package.json` "license" fields) and official font licence files. This file is informational and is not a substitute for the licence texts distributed with each dependency.

## Runtime / build dependencies

### Frontend (`client/package.json`)

| Package | Version range | Licence |
| --- | --- | --- |
| @dnd-kit/core | ^6.3.1 | MIT |
| @dnd-kit/sortable | ^10.0.0 | MIT |
| @dnd-kit/utilities | ^3.2.2 | MIT |
| @supabase/supabase-js | ^2.120.0 | MIT |
| @tailwindcss/vite | ^4.3.5 | MIT |
| html2pdf.js | ^0.14.0 | MIT |
| lucide-react | ^1.92.0 | ISC |
| pdfjs-dist | ^6.5.438 | Apache-2.0 |
| react | ^19.3.1 | MIT |
| react-dom | ^19.3.1 | MIT |
| tailwindcss | ^4.3.5 | MIT |

Development: @types/react (MIT), @types/react-dom (MIT), @vitejs/plugin-react (MIT), oxlint (MIT), vite (MIT).

### Backend (`server/package.json`)

| Package | Version range | Licence |
| --- | --- | --- |
| cors | ^2.8.6 | MIT |
| dotenv | ^18.0.10 | BSD-2-Clause |
| express | ^5.3.0 | MIT |
| openai | ^7.74.0 | Apache-2.0 |

Development: nodemon (MIT), wrangler (MIT OR Apache-2.0).

### Root (`package.json`)

| Package | Version range | Licence |
| --- | --- | --- |
| html2canvas | ^1.4.1 | MIT |
| jspdf | ^4.2.1 | MIT |

## Fonts

Loaded from Google Fonts in `client/index.html`:

- Instrument Sans — SIL Open Font License 1.1. Copyright 2022 The Instrument Sans Project Authors.
- Newsreader — SIL Open Font License 1.1. Copyright 2020 The Newsreader Project Authors.
- JetBrains Mono — SIL Open Font License 1.1. Copyright 2020 The JetBrains Mono Project Authors.

The font files themselves are not committed to this repository; they are served by Google Fonts.

## Icons and images

- Icon components come from `lucide-react` (ISC) and inline SVG paths in the source.
- The original `favicon.svg`, `icons.svg`, and app UI artwork in `client/public` and `client/src` were authored for Karyvo; no third-party attribution is claimed for them.
- `client/src/assets/react.svg` and `client/src/assets/vite.svg` are unused starter assets originating from Vite/React templates. Remove them if you publish source distributions to avoid confusion; they do not affect the built app.

## AI model / provider

The backend calls Groq through the OpenAI-compatible client (`openai` package, Apache-2.0). No model weights are bundled in this repository. The model currently referenced is `openai/gpt-oss-120b`; its availability and terms are governed by Groq.

## Notes

- Licence ranges above are based on installed metadata at the time of audit, not a legal opinion about every transitive dependency.
- No licence file is included for the Karyvo application itself; see licensing recommendation in the final implementation report.
