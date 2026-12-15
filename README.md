# Nutervo website

Static website for Nutervo (Nutrition for Life). No build step, no dependencies to install.

**Live (GitHub Pages):** https://nutervoindia.github.io/nutervo/

## Pages
- `index.html` – home (range showcase, bottle habit, FAQ, order form)
- `about.html` – about the brand
- `dealers.html` – dealer, distributor and overseas enquiries
- `404.html` – not-found page

## Folder map
- `assets/` – product photos (`p-*.webp`), pack cutouts (`t-*.png`), logo and symbol files
- `assets/brand/` – the full logo pack (SVG, PNG, PDF, JPG) with its usage rules in `assets/brand/README.md`
- `assets/icons/` – favicon, apple-touch-icon, PWA icons, social profile images
- `vendor/` – GSAP, ScrollTrigger and Lenis (self-hosted, no CDN)
- `styles.css`, `script.js`, `fx.js`, `pages.js` – styling and animation
- `site.webmanifest`, `robots.txt`, `sitemap.xml` – SEO and install metadata
- `docs/` – content plan and competitor analysis (not part of the site)

## Publish on GitHub Pages
1. Upload all files in this folder to the repository root (`nutervoindia/nutervo`), on the `main` branch.
2. In the repo go to **Settings → Pages**, set **Source: Deploy from a branch**, **Branch: main / (root)**, and Save.
3. After a minute the site is live at the link above.

## Custom domain later
Buy a domain, add it in Settings → Pages, then run in PowerShell from this folder:

    .\set-domain.ps1 -Domain https://www.yourdomain.com -From https://nutervoindia.github.io/nutervo

This updates canonical links, hreflang, social tags, structured data, sitemap and robots.

## SEO checklist
- Verify the site in Google Search Console and Bing Webmaster Tools; submit `sitemap.xml`.
- Create a Google Business Profile for Kozhikode (Calicut).
- Test with Google's Rich Results Test.
- Note: on a `github.io/nutervo` link, search engines read `robots.txt` only from the domain root, so rely on Search Console for the sitemap until you have your own domain.

## Before launch
- Fill the [bracketed] facts from `docs/WEBSITE-CONTENT.md` (ingredients, nutrition, FSSAI, prices).
- Pack art shows health claims (immunity, antioxidants); review against food-labelling rules.
- Product images are pack concepts; replace with final photography when ready.

Contact on the site: +91 92495 39290 (call and WhatsApp).