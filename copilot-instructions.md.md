# CLAUDE.md — CoC Hero Equipment Upgrade Planner

You are autonomously building a **Clash of Clans Hero Equipment Upgrade Planner** web app. This file is your complete brief. Read it fully before writing a single line of code. Do all research, data extraction, and decision-making yourself.

---

## YOUR MISSION

Build a mobile-first web app where CoC players:
1. Select their Town Hall level
2. Choose which hero equipment they want to upgrade
3. Get a priority-ranked upgrade queue showing which piece to upgrade first and exactly how much ore (Shiny, Glowy, Starry) each step costs

No backend. No login. Pure static files. Deploys to Vercel/Netlify/GitHub Pages.

---

## STEP 1 — RESEARCH BEFORE YOU CODE

Before writing any code, you must gather all game data yourself. Use your web fetch / search tools to pull the following. Do not guess or hallucinate numbers — fetch the actual data.

### 1A. Ore cost tables

Fetch this page and extract the complete ore cost per level for both common and epic equipment:
```
https://clashdaddy.com/clash-of-clans-hero-equipment-upgrade-cost-chart
```
You need: level number, shiny ore cost, glowy ore cost, starry ore cost (epic only), blacksmith level required, TH required. Extract into structured data.

### 1B. Complete equipment list + stats

Fetch this wiki page for the full list of all hero equipment pieces:
```
https://clashofclans.fandom.com/wiki/Hero_Equipment
```
For each equipment piece extract: name, which hero it belongs to, rarity (common/epic), max level, TH it unlocks at.

Also fetch this for upgrade cost confirmation:
```
https://clashofclans.fandom.com/wiki/Ore_Calculations
```

### 1C. Meta tier rankings

Fetch this guide to understand which equipment is S/A/B tier in the current meta:
```
https://blueprintcoc.com/blogs/clash-of-clans-guides/best-hero-equipment-upgrade-guide
```
Assign each equipment piece a meta_tier of S, A, or B based on this guide.

### 1D. TH unlock gates

Fetch to confirm exactly which equipment unlocks at which TH and Blacksmith level:
```
https://clashofclans.fandom.com/wiki/Blacksmith
```

### 1E. Attack style → equipment mapping

Based on what you've read, map each equipment piece to which attack styles it's used in:
- queen_charge
- ground (e.g. GoWiPe, Yeti smash)
- lalog (LavaLoon)
- hybrid
- air (e.g. Electro Dragon, Dragon Rider)

Use the Blueprint CoC guide and your general knowledge of CoC meta to assign these.

---

## STEP 2 — CHECK ASSETS

List all files in the `./assets/` directory. These are icon images the user has already downloaded from the Supercell Fankit. Match each equipment piece from your research to an asset file. If an asset filename is ambiguous, make your best guess at the match. If truly no match exists, use a colored placeholder div with the equipment's initials — never a broken img tag.

---

## STEP 3 — DECIDE YOUR TECH STACK

Choose the simplest stack that delivers a great mobile UI:
- Vanilla HTML/CSS/JS with no build step = fastest to ship, easiest to deploy
- React via CDN (no build step) = if you need component state management
- Do NOT use Next.js, Vite, webpack, or anything requiring a build pipeline unless you have a strong reason — this must deploy as static files

Pick one and commit. Document your choice in README.md with your reasoning.

---

## STEP 4 — FILE STRUCTURE

Create this exact structure:

```
/
├── CLAUDE.md              ← this file (do not modify)
├── index.html             ← main app entry
├── app.js                 ← all application logic
├── style.css              ← all styles
├── data/
│   ├── equipment.json     ← every equipment piece with full ore costs
│   ├── meta_tiers.json    ← S/A/B tier definitions + multipliers
│   └── th_unlocks.json    ← max levels per TH for common + epic
├── assets/                ← already exists, do not touch contents
└── README.md              ← setup + deploy instructions
```

---

## STEP 5 — DATA FILES TO CREATE

### equipment.json schema (one entry per equipment piece):
```json
{
  "id": "snake_case_name",
  "name": "Display Name",
  "hero": "Hero Name",
  "rarity": "common" | "epic",
  "meta_tier": "S" | "A" | "B",
  "attack_styles": ["queen_charge", "ground", "lalog", "hybrid", "air"],
  "icon": "./assets/FILENAME_YOU_FOUND_IN_STEP2.png",
  "th_unlock": 8,
  "max_level": 18,
  "costs": [
    { "level": 1, "shiny": 0, "glowy": 0, "starry": 0 },
    { "level": 2, "shiny": 120, "glowy": 0, "starry": 0 }
    // ... continue for every level up to max_level
  ]
}
```

Include EVERY equipment piece you found in your research. Do not skip any.

### meta_tiers.json:
```json
{
  "S": { "label": "S-tier", "multiplier": 1.3, "color": "#639922" },
  "A": { "label": "A-tier", "multiplier": 1.1, "color": "#185FA5" },
  "B": { "label": "B-tier", "multiplier": 1.0, "color": "#888780" }
}
```

### th_unlocks.json — fill in from your research:
```json
{
  "8":  { "blacksmith": 1, "common_max": 9,  "epic_max": 12 },
  "9":  { "blacksmith": X, "common_max": X,  "epic_max": X  },
  ...continue for TH8 through TH18...
}
```

---

## STEP 6 — CORE ALGORITHMS TO IMPLEMENT

Implement these exact functions. The efficiency score is the heart of the app.

### Ore cost for a level range:
```js
function getOreCostRange(equipment, fromLevel, toLevel) {
  return equipment.costs
    .filter(c => c.level > fromLevel && c.level <= toLevel)
    .reduce((acc, c) => ({
      shiny: acc.shiny + c.shiny,
      glowy: acc.glowy + c.glowy,
      starry: acc.starry + c.starry
    }), { shiny: 0, glowy: 0, starry: 0 });
}
```

### Next power spike:
```js
// Power spikes are the levels where Glowy/Starry ore is required
// Common: 9, 12, 15, 18
// Epic: 9, 12, 15, 18, 21, 24, 27
function getNextSpike(equipment, currentLevel, thLevel) {
  const spikes = equipment.rarity === 'epic'
    ? [9, 12, 15, 18, 21, 24, 27]
    : [9, 12, 15, 18];
  const maxAtTH = thUnlocks[String(thLevel)][equipment.rarity === 'epic' ? 'epic_max' : 'common_max'];
  return spikes.find(s => s > currentLevel && s <= maxAtTH) || maxAtTH;
}
```

### Efficiency score:
```js
// Higher score = upgrade this first
// Normalisation: 1 Glowy ≈ 10 Shiny scarcity, 1 Starry ≈ 50 Shiny scarcity
function efficiencyScore(equipment, fromLevel, toLevel) {
  const cost = getOreCostRange(equipment, fromLevel, toLevel);
  const normalizedCost = cost.shiny + (cost.glowy * 10) + (cost.starry * 50);
  if (normalizedCost === 0) return 0;

  const hitsSpike = [9, 12, 15, 18, 21, 24, 27].includes(toLevel) ? 1.5 : 1.0;
  const metaMultiplier = metaTiers[equipment.meta_tier]?.multiplier || 1.0;

  return (hitsSpike * metaMultiplier * 1000) / normalizedCost;
}
```

### Queue generator:
```js
function generateUpgradeQueue(allEquipment, currentLevels, thLevel, attackStyle) {
  return allEquipment
    .filter(eq => eq.th_unlock <= parseInt(thLevel))
    .filter(eq => !attackStyle || attackStyle === 'all' || eq.attack_styles.includes(attackStyle))
    .map(eq => {
      const curLevel = currentLevels[eq.id] || 1;
      const maxAtTH = thUnlocks[String(thLevel)][eq.rarity === 'epic' ? 'epic_max' : 'common_max'];
      if (curLevel >= maxAtTH) return null;

      const targetLevel = getNextSpike(eq, curLevel, parseInt(thLevel));
      const cost = getOreCostRange(eq, curLevel, targetLevel);
      const score = efficiencyScore(eq, curLevel, targetLevel);

      return { equipment: eq, fromLevel: curLevel, toLevel: targetLevel, cost, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
}
```

### URL state (shareable plans):
```js
function encodeStateToURL(state) {
  const payload = btoa(JSON.stringify({
    th: state.thLevel,
    style: state.attackStyle,
    levels: state.currentLevels,
    selected: state.selectedIds
  }));
  return `${location.origin}${location.pathname}?plan=${payload}`;
}

function decodeStateFromURL() {
  const plan = new URLSearchParams(location.search).get('plan');
  if (!plan) return null;
  try { return JSON.parse(atob(plan)); } catch { return null; }
}
```

---

## STEP 7 — UI SPECIFICATION

### Visual design direction
- **Dark gaming theme** — not pitch black, use #1a1a2e as page background
- **Card background**: #252540
- **Accent color**: #F0A500 (amber/gold — matches CoC ore aesthetic)
- **Text primary**: #FFFFFF
- **Text muted**: #8888AA
- **Border radius**: 12px cards, 20px+ buttons, 8px pills
- **Mobile-first**: 390px base width, max-width 480px centered on desktop

### Ore color coding (use consistently everywhere):
- Shiny Ore: #F0A500 (amber)
- Glowy Ore: #4CAF50 (green)
- Starry Ore: #9C27B0 (purple)

### Rarity color coding:
- Epic: #7F77DD (purple)
- Common: #888780 (gray)

### Screen 1 — Setup
```
[ CoC Equipment Planner ]
[ Your Town Hall         ]
[ TH8 TH9 TH10 TH11 ... TH18 ] ← scrollable row, selected = amber glow
[ Attack Style          ]
[ All | Queen Charge | Ground | LaLo | Hybrid | Air ] ← pills
[ Your Equipment        ]
[ 2-col grid of equipment cards ]
  Each card:
  - Equipment icon (img from assets, or initials fallback)
  - Name (13px bold white)
  - Hero name (11px muted)
  - Tier badge top-right (S=green, A=blue, B=gray)
  - Tap opens level editor modal
  - If locked at current TH: 40% opacity + lock icon + "TH{X}+"
[ Generate My Plan → ]  ← sticky bottom, full width amber button
```

### Screen 2 — Upgrade Queue
```
[ ← Back ]  [ Your Upgrade Plan ]
[ TH14 · Queen Charge ]  ← muted subtitle

[ Rank 1 ]
[ icon ] Healer Puppet          [ S ] [ Common ]
         Archer Queen
         [====|----|----|----]  ← progress bar, ticks at spikes
         Lv 8 → Lv 9
         [ 1,800 shiny ] [ 200 glowy ]

[ Rank 2 ]
... repeat ...

────────────────────
TOTAL ORE NEEDED
[ 15,060 shiny ] [ 900 glowy ] [ 20 starry ]

[ 🔗 Share Plan ]  ← copies URL to clipboard, shows "Copied!" toast
```

### Screen 3 — Level Editor (modal overlay)
```
[ dim overlay ]
[ ────────────────── ]
[ icon + Name        ]
[      Lv  9         ]
[  −        +        ]
[ Max at TH14: 18    ]
[ ✦ Power spike!     ] ← green badge, shown only when on a spike level
[ ──────────────────]
[      Done          ]
```

### Progress bar spec
- Track: dark gray (#333355)
- Fill: amber (#F0A500) for completed levels
- Spike tick marks: white vertical lines at spike levels, labeled with the level number below
- Current level position: bright white dot on the bar
- Width proportional to level / max_level

---

## STEP 8 — STATE MANAGEMENT

Use a single global state object. Persist to localStorage on every change.

```js
const STATE = {
  thLevel: 14,           // selected TH
  attackStyle: 'all',    // selected attack style filter
  selectedIds: [],       // equipment IDs the player wants to upgrade
  currentLevels: {},     // { equipment_id: current_level }
  view: 'setup'          // 'setup' | 'queue'
};
```

On page load:
1. Try to decode state from URL param `?plan=...`
2. Fall back to localStorage
3. Fall back to defaults above

---

## STEP 9 — QUALITY CHECKS (run these before finishing)

- [ ] Every equipment piece has costs for every level from 1 to its max_level
- [ ] No broken image tags — all icons either load from assets or show initials fallback
- [ ] TH gating works: TH12 user cannot see epic equipment above level 18
- [ ] Queue sorts correctly: higher efficiency score = appears first
- [ ] Share URL round-trips: encode → copy → paste in new tab → decodes correct state
- [ ] localStorage persists: refresh keeps all selections
- [ ] Dark mode works: prefers-color-scheme: dark respected
- [ ] Mobile layout: no horizontal scroll on 390px viewport
- [ ] Supercell disclaimer visible in footer on all screens
- [ ] Total ore count at bottom of queue is mathematically correct

---

## STEP 10 — LEGAL

Add this footer to every screen:
> "This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy: www.supercell.com/fan-content-policy."

---

## STEP 11 — FINISH

After all files are created and checks pass:

1. Print the full file tree
2. Run a local server: `npx serve .`
3. Print deploy command: `npx vercel --prod`
4. Print a one-paragraph summary of any data you couldn't fetch (e.g. wiki blocked) and what assumptions you made

---

## WHAT NOT TO BUILD

Do not build these — they are v2 features:
- Player tag / CoC API integration
- Ore income calculator (days to max)
- Multi-account support  
- Any backend, server, or database
- User authentication

---

## IF A WEBSITE BLOCKS YOU

If the fandom wiki or any site blocks your fetch:

For ore costs, use this known-good data source instead:
```
https://clashdaddy.com/clash-of-clans-hero-equipment-upgrade-cost-chart
```

For equipment list, try:
```
https://www.statscell.com
```
or search for "clash of clans hero equipment list 2025 all pieces" and use the most complete result.

If you genuinely cannot fetch a piece of data, make a clearly documented assumption and add a TODO comment in the relevant data file. Do not silently guess.
