# CoC Equipment Planner — UI Design Prompt
# Use this in: Google Stitch OR Claude Artifacts / claude.ai

---

## FOR GOOGLE STITCH

Paste this as your prompt in stitch.withgoogle.com:

---

Design a mobile app UI for a Clash of Clans Hero Equipment Upgrade Planner. Dark theme. Gaming aesthetic but clean — not cluttered. 390px wide mobile layout.

**Screen 1 — Setup screen:**
- Header: "Equipment Planner" in bold, small CoC-style subtitle "Plan your upgrades"
- Section: "Your Town Hall" — horizontal scrollable row of numbered tiles TH8 through TH18. Selected tile has a bright amber/gold highlight border and slight glow. Unselected are dark gray.
- Section: "Attack Style" — horizontal pill row: All / Queen Charge / Ground / LaLo / Hybrid / Air. Active pill is amber/gold filled, inactive are outlined.
- Section: "Your Equipment" — 2-column grid of equipment cards. Each card is a dark rounded rectangle (dark gray, not black) with: a 48x48 equipment icon centered at top, equipment name below in white 13px, hero name in muted gray 11px, and a tier badge (S = green, A = blue, B = gray) in top-right corner. Tapping a card opens a level selector. Cards for locked equipment are 40% opacity with a lock icon overlay and "TH14+" label.
- Sticky bottom bar: full-width amber/gold button "Generate My Plan →"

**Screen 2 — Upgrade queue:**
- Back arrow + "Your Upgrade Plan" header + "TH14 · Queen Charge" subtitle in muted text
- List of equipment upgrade rows. Each row:
  - Left: 44x44 rounded equipment icon
  - Middle: equipment name (white, 14px bold), hero name (muted, 11px), progress bar below showing levels 1–18 or 1–27 with bright tick marks at power-spike levels (9, 12, 15, 18 etc.), current fill in amber, unfilled in dark gray
  - Right: vertical stack of ore cost pills — amber pill for Shiny count, green pill for Glowy count, purple pill for Starry count (only shown if >0). Small number, ore icon dot, then amount.
  - "1st" / "2nd" / "3rd" priority badge in top-left corner of each row
- Bottom card: dark elevated card "Total Ore Needed" — three large ore amounts side by side with ore type label below each
- "Share Plan" button: outlined, with a share/link icon

**Screen 3 — Level selector modal (bottom sheet):**
- Semi-transparent dark overlay behind
- White-on-dark bottom sheet: equipment icon + name at top
- Large level display: "Level 9" in big bold type, center
- Row of − and + buttons flanking it, large tap targets (48px)
- Small text "Max at TH14: level 18"
- Power spike indicator: if current level is a spike level, show a small green "Power spike!" badge
- "Done" button full width amber at bottom

**Visual style:**
- Background: #1a1a2e (very dark navy, not pure black)
- Cards: #252540 (dark purple-tinted gray)
- Accent: #F0A500 (amber/gold — feels like CoC ore)
- Text primary: #FFFFFF
- Text muted: #8888AA
- Epic badge: #7F77DD on #EEEDFE (purple)
- Shiny ore: #F0A500
- Glowy ore: #4CAF50
- Starry ore: #9C27B0
- Border radius: 12px for cards, 8px for pills, 24px for buttons
- Font: System default or Inter

---

## FOR CLAUDE ARTIFACTS (claude.ai)

Paste this instead if using Claude's built-in artifact/design feature:

---

Build a complete interactive React component for a Clash of Clans Hero Equipment Upgrade Planner UI. Use Tailwind CSS classes only. Dark gaming theme.

The component should have 3 views managed by state: 'setup', 'queue', and a level-edit modal overlay.

**Color palette (use these exact Tailwind-compatible inline styles or custom classes):**
- Page bg: #1a1a2e
- Card bg: #252540
- Accent/CTA: #F0A500
- Text primary: white
- Text muted: #8888AA
- Epic purple: #7F77DD
- Shiny amber: #F0A500
- Glowy green: #4CAF50
- Starry purple: #9C27B0

**Setup view:**
- TH selector: scrollable row of 11 tiles (TH8–TH18). Each tile shows "TH" + number. Selected = amber border + amber text.
- Attack style: pill row with: All, Queen Charge, Ground, LaLo, Hybrid, Air
- Equipment grid: 2-col grid. Use this sample equipment data array (hardcode 8 items as demo):
```
[
  { id: "healer_puppet", name: "Healer Puppet", hero: "Archer Queen", rarity: "common", tier: "S", icon: "HP", color: "#4CAF50" },
  { id: "magic_mirror", name: "Magic Mirror", hero: "Archer Queen", rarity: "epic", tier: "S", icon: "MM", color: "#7F77DD" },
  { id: "spiky_ball", name: "Spiky Ball", hero: "Barb King", rarity: "common", tier: "S", icon: "SB", color: "#F0A500" },
  { id: "giant_gauntlet", name: "Giant Gauntlet", hero: "Barb King", rarity: "epic", tier: "S", icon: "GG", color: "#7F77DD" },
  { id: "eternal_tome", name: "Eternal Tome", hero: "Grand Warden", rarity: "common", tier: "S", icon: "ET", color: "#4CAF50" },
  { id: "fireball", name: "Fireball", hero: "Grand Warden", rarity: "epic", tier: "S", icon: "FB", color: "#E24B4A" },
  { id: "electro_boots", name: "Electro Boots", hero: "Royal Champion", rarity: "epic", tier: "S", icon: "EB", color: "#7F77DD" },
  { id: "earthquake_boots", name: "Earthquake Boots", hero: "Barb King", rarity: "common", tier: "S", icon: "EQB", color: "#F0A500" }
]
```
Each card: colored circle avatar with initials, name, hero, tier badge, current level shown as "Lv X". Tapping opens the level modal.

**Queue view (after clicking Generate):**
- Sort equipment by tier (S first) then by distance to next spike
- Each row: avatar circle + name + hero + progress bar (0–18 for common, 0–27 for epic, with tick marks at spike levels) + ore cost pills showing random but realistic ore costs
- Total ore summary at bottom
- Share button that alerts "Link copied!" (simulate)
- Back button

**Level modal:**
- Renders as overlay on top of current view (not fixed, use a wrapper div approach)
- Equipment name + avatar
- Big level number with − / + buttons
- Min: current level (can't go below 1), Max: 18 for common, 27 for epic
- Shows "Next power spike: Lv X" below the number
- Done button closes modal

Make it fully interactive — all state changes work. Max width 420px, centered. No external imports beyond React hooks.

---

## WHICH TO USE?

| Tool | Best for | Output |
|------|----------|--------|
| **Google Stitch** | Visual mockup/prototype you can hand off or screenshot | Figma-like design file |
| **Claude Artifacts** | Working interactive prototype you can test immediately | React component you can paste into your project |
| **Claude Code** | Full production build with real data files | Complete deployable app |

**Recommendation for your case:**
Since you're vibecoding and already have Claude Code, use the Claude Code master prompt to build the real app. Use the Claude Artifacts prompt separately to prototype and test the UI feel quickly before committing to the full build. Skip Stitch unless you need to share designs with someone else.
