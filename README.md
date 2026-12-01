# Akeem Group Ltd

Premium responsive React website for the planned Akeem Group Ltd holding company. German, English, French and Spanish editorial content, three selectable hero stories, a situation-based partnership explorer, interactive principles, a four-stage collaboration journey, a future roadmap, a technology focus area with a detail dialog, an Aid Projects section, and seven FAQs.

The guided enquiry has three stages: topic, business story and contact information. Explorer and hero actions preselect the relevant topic. Users review and explicitly submit to the public backend; values reset only after a 201 response (receipt, not email delivery).

## Public backend integration

- Contact: `/#contact`, JSON POST to `/public/websites/akeem-group/contact`. Company context is included in `message`; no undocumented fields, recipient address or websiteId are sent.
- Separate careers listing: `/careers?page=1`, with navbar/footer links, pagination and loading/empty/error states.
- Details and application: `/careers/:jobId`, using the actual UUID. CV uploads use FormData (PDF/DOCX, maximum 5 MiB). Missing/closed jobs show an unavailable state.
- Vercel rewrites preserve direct links and refreshes. Other static hosts must rewrite `/careers` and `/careers/*` to `/index.html`.
- German remains the default; English, French and Spanish interface translations and language persistence are supported. Backend job text is displayed as provided.

Public build-time environment variables (rebuild after changing):

```dotenv
VITE_API_URL=https://api.akeem-group.com/api
VITE_CAPTCHA_ENABLED=true
VITE_TURNSTILE_SITE_KEY=<public Cloudflare Turnstile site key>
```

The public Turnstile key has not been supplied. Forms remain disabled with an explanation until configured. Allow frontend domains in Turnstile; actions are `contact` and `apply`. Tokens are discarded after each attempt and on expiration. Set CAPTCHA to false only where the backend explicitly has CAPTCHA disabled. Never put CAPTCHA secrets, admin tokens, SMTP, S3 or database credentials here.

Read-only verification on 2026-12-01: live jobs response was `{data:[],total:0,page:1,limit:20}`; missing job detail returned 404. No successful live job detail could be verified because no job was published. Field names and Published status were cross-checked against the adjacent backend controller, model and DTOs; successful detail rendering is covered with mocks. Publish a job and recheck its real UUID to complete live detail verification. CORS allows `https://akeem-group.com`; additional frontend origins (including local/preview origins) must be added to backend `CORS_ORIGINS` if needed. No live submissions were made.

`scripts/public-integration-qa.cjs` intercepts every API request, including all POSTs. Run against Vite on port 5174 with `VITE_CAPTCHA_ENABLED=false` for mock-only tests. It checks pagination, detail/unavailable states, retry, four-language responsive layout, CV validation, multipart encoding, contact payload fields, failure preservation, successful reset and duplicate prevention. For the missing-key check, also serve the production build on port 4174. Production configuration remains CAPTCHA-enabled. Older enquiry-copy tests describe the previous preview-only flow.

Motion includes a reading progress indicator, section reveals, chapter transitions, a pointer-responsive hero and a decorative orbit. Reduced-motion preferences are respected.

## Run

```sh
npm install
npm run dev
```

Production build: `npm run build`. Preview: `npm run preview`.

## Deploy to Vercel

Import the repository with its root as the Root Directory, not `studio/`. `vercel.json` configures Vite, `npm ci`, `npm run build` and output `dist`. The tracked `.env.production` supplies the public Sanity project ID and production dataset; no API secret is required. Vercel environment variables can override these values.

After deployment, add the exact HTTPS website origin under Sanity project settings â†’ API â†’ CORS origins, with credentials disabled. Custom domains and preview origins each need their own permission. Until allowed, the website falls back to the original welfare text. The editing Studio is a separate deployment; deploying the root does not host the client dashboard. Published content and photos appear on website reload without rebuilding.

## Welfare content dashboard

Welfare projects now support Sanity content, cover photos, galleries, location, status and DE/EN/FR/ES translations. See [studio/README.md](studio/README.md) for account connection and publishing instructions. Copy `.env.example` to `.env.local` and supply your public Sanity project ID and dataset; existing content stays visible until configured. The separate `studio/` app provides the editing dashboard. No account is connected by default. `studio/seed.ndjson` contains the existing website text for optional import, not an export from Contentful.

Browser verification: with the dev server on port 5173 and Microsoft Edge installed, run `node scripts/qa.cjs`. It checks hero chapters, language switching, the explorer's context handoff, enquiry stages and preserved values, review/edit, principles, process steps, roadmap, technology details, FAQs, dialogs, mobile navigation, image loading, runtime errors and overflow at 1440, 390 and 360 pixels. Screenshots are saved under `scripts/` and ignored by Git.

## Content and launch

Base translations and planned portfolio entries are in `src/main.jsx`; expanded content and interactive sections are in `src/Experience.jsx`. Styling is in `src/style.css` and `src/experience.css`. The supplied references inform the gold accents and wordmark, without implying ownership of Williams Ventures. No businesses are represented as confirmed holdings. The founder section uses a founding vision rather than an invented biography. Strategic copy describes intentions and should be reviewed by the client before publication.

Before launch: confirm company incorporation status, founder name/photo/biography, actual portfolio and permission to use brand assets. Supply business address, responsible person, contact email and legal/privacy copy. Configure the public Turnstile site key for the integrated enquiry and application forms. Languages: DE/EN/FR/ES. The initial geographic focus is Cyprus. Supply approved photos of the well-building and childrenâ€™s aid projects; no project photographs have been invented or substituted. Google Fonts and illustrative Unsplash photographs are loaded externally; replace with licensed local assets and client photographs as appropriate.

Additional verification: `node scripts/languages-qa.cjs` checks all four languages at 1440, 768, 390 and 360 pixels, including Cyprus copy, portfolio removal, aid-project navigation, enquiry completion, detail dialogs and overflow. French and Spanish content is in `src/locales.jsx` and `src/experience-locales.jsx`; aid-project content is in `src/AidProjects.jsx`.

