# CoC Hero Equipment Upgrade Planner

Static, mobile-first web app for planning Clash of Clans hero equipment upgrades by Town Hall, attack style, and ore efficiency.

## Key features

- TH + attack-style + hero + tier filtering
- Shareable plan URL state
- Ore budget inputs (shiny/glowy/starry) with affordability-first queue mode
- Cumulative total ore and shortage-vs-budget summary
- Planner presets for faster setup (Custom, Returning Player, War Focus, Farming Stability)

## Stack choice

This app uses **vanilla HTML/CSS/JS** (no build step) to keep deployment simple and fully static for GitHub Pages, Netlify, or Vercel.

## SEO & Search Discoverability

- SEO metadata (title, description, og:tags, canonical link) included in `index.html`
- JSON-LD structured data for rich snippets
- `robots.txt` and `sitemap.xml` provided for crawler guidance
- Theme color and app icon metadata for browser/device integration

### SEO Checklist

1. Submit `sitemap.xml` to [Google Search Console](https://search.google.com/search-console)
2. Submit `robots.txt` to [Bing Webmaster Tools](https://www.bing.com/webmasters)
3. Monitor Core Web Vitals in Google Search Console
4. Update canonical URL in `index.html` if deploying to a custom domain (currently set to `https://coc-equipment-planner.vercel.app`)

## Analytics & Ads Setup

### Google Analytics 4 (GA4)

1. Create a GA4 property at [Google Analytics](https://analytics.google.com)
2. Copy your **Measurement ID** (format: `G-XXXXXXXXXX`)
3. Replace the placeholder in `index.html` line 48:
   ```html
   window.dataLayer = window.dataLayer || [];
   function gtag(){dataLayer.push(arguments);}
   gtag('js', new Date());
   gtag('config', 'G-YOUR_MEASUREMENT_ID_HERE');
   ```
4. App automatically tracks events:
   - `generate_plan`: User generates an upgrade plan
   - `share_plan`: User shares plan via copy-link
   - `filter_apply`: User applies hero/tier/style filters
   - `budget_set`: User sets ore budget inputs
   - `affordability_toggle`: User enables/disables affordability mode

### Google AdSense

1. Apply for [Google AdSense](https://www.google.com/adsense)
2. Upon approval, copy your **Publisher ID** (format: `ca-pub-xxxxxxxx`)
3. Replace placeholders in `app.js`:
   - Search for `data-ad-client="ca-pub-xxxxxxxx"` and update both slots
   - Ad slots are placed after filters (setup view) and before totals (queue view)
4. Ads display automatically after Google verifies your site (usually 24-48 hrs)

Note: Ads may not render in development or non-approved states. This is normal.

## Deployment

### Option 1: GitHub Pages

```bash
# Initialize repo (if not already)
git init
git add .
git commit -m "Initial commit

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
git remote add origin https://github.com/your-username/coc-planner.git
git branch -M main
git push -u origin main

# Enable Pages in repo settings:
# 1. Go to Settings > Pages
# 2. Set Source to "Deploy from a branch"
# 3. Select "main" branch
# Pages will auto-deploy and be available at https://your-username.github.io/coc-planner
```

### Option 2: Vercel (Recommended)

```bash
npm install -g vercel
vercel --prod
```

Follow the prompts. Vercel will:
- Auto-detect static site
- Deploy instantly
- Generate URL: `your-project.vercel.app`
- Optionally set custom domain in Vercel dashboard

### Option 3: Netlify

Drag & drop the project folder to [Netlify](https://netlify.com) or:

```bash
npm install -g netlify-cli
netlify deploy --prod
```

## Post-Deployment Validation

1. **Verify GA4 integration:**
   - Open DevTools (F12) → Console
   - Look for gtag initialization and no errors
   - Perform an action (generate plan, share) and check GA4 real-time dashboard

2. **Verify AdSense:**
   - Open DevTools → Network tab
   - Look for `pagead2.googlesyndication.com` requests
   - Ads may show as "AdSense on Verification" initially

3. **Verify SEO:**
   - Check page source for meta tags, og:tags, JSON-LD
   - Visit https://search.google.com/test/rich-results to validate structured data
   - Use Lighthouse (DevTools) to check performance and SEO scores

## Custom Domain

To use a custom domain (e.g., `coc-planner.com`):

1. **Vercel**: Add domain in Vercel dashboard → Settings → Domains
2. **GitHub Pages**: Add custom domain in repo Settings > Pages
3. Update canonical URL in `index.html` to match

## Data sources used

1. Ore upgrade cost tables and TH max breakpoints:  
   https://clashdaddy.com/clash-of-clans-hero-equipment-upgrade-cost-chart
2. Equipment list, rarity, unlock TH details, and Blacksmith unlock progression:  
   https://www.clash.ninja/guides/what-is-hero-equipment  
   https://www.clash.ninja/guides/max-levels-for-each-th
3. Meta tier guidance and attack-style usage bias:  
   https://blueprintcoc.com/blogs/clash-of-clans-guides/best-hero-equipment-upgrade-guide

## Notes

- Fandom pages in the original brief were blocked (HTTP 403), so equivalent sources above were used.
- If a local icon is unavailable, the UI renders an initials placeholder instead of a broken image.

## Disclaimer

This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy: www.supercell.com/fan-content-policy.
