# Eduard Blbulyan — portfolio

Live at **https://edwardops.com** (`curl edwardops.com` for the terminal card).

Static site + one Cloudflare Pages Function. No build step.

```
public/                 site root (served as-is)
  index.html            the page
  styles.css, script.js styling + interactive terminal
  assets/CV_*.pdf       downloadable CV
  eduard.vcf            "save contact" vCard
  404.html, _headers    Cloudflare Pages extras
functions/_middleware.js  `curl <domain>` → plain-text business card
tests/                  node:test tests for the curl card
.github/workflows/ci.yml  CI: lint, tests, link check, Lighthouse
```

## Preview locally
```bash
npx wrangler pages dev public      # full preview incl. the curl card (http://localhost:8788)
# or just the static page:
cd public && python3 -m http.server 8000
```
Test the card: `curl localhost:8788`

## Checks
```bash
npm install
npm run check        # HTML validation + JS syntax + tests
```
CI (GitHub Actions) runs on every push and PR:
- **Lint & test**: html-validate, `node --check`, curl-card tests
- **Link check**: lychee, internal links/anchors/assets (offline, no flaky external calls)
- **Lighthouse**: performance, accessibility, best practices, SEO must each be ≥ 90

## Deploy (Cloudflare Pages)
1. **DNS → Cloudflare**: add the domain in Cloudflare (Add a site → Free plan), then in
   Namecheap → Domain List → Manage → Nameservers → *Custom DNS* → paste the two Cloudflare nameservers.
   Wait until Cloudflare shows the zone as **Active** (minutes to a few hours).
2. **Push to GitHub**: create a repo and push this folder.
3. **Create the Pages project**: Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git →
   pick the repo. Framework preset: *None*, build command: *(empty)*, output directory: `public`.
   (`functions/` is picked up automatically.)
4. **Custom domain**: Pages project → Custom domains → add `edwardops.com` and `www.edwardops.com`.
   Cloudflare creates the DNS records and HTTPS certificate itself.
5. Optional: Pages project → Metrics → enable **Web Analytics**.

Every `git push` to `main` now redeploys; other branches get preview URLs.

CLI alternative (no GitHub): `npx wrangler pages deploy public --project-name=portfolio`

## Editing
- Text/content: `public/index.html`
- Terminal commands: `COMMANDS` in `public/script.js`
- curl card: `functions/_middleware.js`
- New CV: replace `public/assets/CV_Eduard_Blbulyan.pdf` (keep the filename or update links)
