# sundaystroke-site

The sundaystroke.com site for SundayStroke Tracer: landing page, privacy policy, terms of use, support, community and manual tracing. Astro static build, deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

```bash
npm ci
npm run dev
npm run build
```

## Link preview cards

Every page except the redirects needs its own card; the build fails on one without. Two kinds:

- Footage and app screens (pages that sell or teach an app): add the card to `scripts/share-cards/cards.ts`, run `CHROME_PATH=<chrome binary> npm run render:share-cards`, commit the image and `rendered.json`, and list it in `PAGE_IMAGES` (`src/data/seo.ts`) with `shareCard`.
- Text only (legal, help, handicap): add it to `src/data/textCards.ts` and list it with `textCard`. The build draws it.

Sunday issues get their card from the issue file; there is nothing to add. Chat apps cache a preview by its image address, so give a changed card a new file name.

The site is served at `https://sundaystroke.com`. `astro.config.mjs` sets `site` to that origin, and `public/CNAME` contains `sundaystroke.com` (the apex, which is the canonical host). DNS for the apex is four A records to GitHub Pages (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`). `www` is a CNAME to `ivkinlabs.github.io`.

`https://www.sundaystroke.com` still presents the `*.github.io` certificate. GitHub's Pages API lists a certificate request for both names stuck in state `new`, and HTTPS is not enforced. The token available to this repo can read Pages settings and cannot update them. The owner has to finish that in the GitHub UI:

1. Open `ivkinlabs/sundaystroke-site` → Settings → Pages.
2. Under Custom domain, click Remove, then type `sundaystroke.com` again and Save. Leave the CNAME file as the apex.
3. When the certificate check mark appears beside the domain, turn on Enforce HTTPS.
4. Confirm `https://www.sundaystroke.com` presents a certificate whose names include `www.sundaystroke.com`, and that it redirects to `https://sundaystroke.com`. Certificate provisioning can take up to 24 hours. Do not switch the canonical host to `www`: Search Console is the URL-prefix property `https://sundaystroke.com/`.

The privacy policy and terms go live on sundaystroke.com only after the owner approves the exact text.
