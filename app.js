const STORAGE_KEY = "coc-equipment-planner-state-v1";
const ATTACK_STYLES = [
  { id: "all", label: "All" },
  { id: "queen_charge", label: "Queen Charge" },
  { id: "ground", label: "Ground" },
  { id: "lalog", label: "LaLo" },
  { id: "hybrid", label: "Hybrid" },
  { id: "air", label: "Air" }
];
const PRESETS = [
  { id: "custom", label: "Custom" },
  { id: "returning_player", label: "Returning Player" },
  { id: "war_focus", label: "War Focus" },
  { id: "farming_stability", label: "Farming Stability" }
];
const SPIKES = { common: [9, 12, 15, 18], epic: [9, 12, 15, 18, 21, 24, 27] };
const COSTS = {
  common: [
    { level: 1, shiny: 0, glowy: 0, starry: 0 },
    { level: 2, shiny: 120, glowy: 0, starry: 0 },
    { level: 3, shiny: 240, glowy: 20, starry: 0 },
    { level: 4, shiny: 400, glowy: 0, starry: 0 },
    { level: 5, shiny: 600, glowy: 0, starry: 0 },
    { level: 6, shiny: 840, glowy: 100, starry: 0 },
    { level: 7, shiny: 1120, glowy: 0, starry: 0 },
    { level: 8, shiny: 1440, glowy: 0, starry: 0 },
    { level: 9, shiny: 1800, glowy: 200, starry: 0 },
    { level: 10, shiny: 1900, glowy: 0, starry: 0 },
    { level: 11, shiny: 2000, glowy: 0, starry: 0 },
    { level: 12, shiny: 2100, glowy: 400, starry: 0 },
    { level: 13, shiny: 2200, glowy: 0, starry: 0 },
    { level: 14, shiny: 2300, glowy: 0, starry: 0 },
    { level: 15, shiny: 2400, glowy: 600, starry: 0 },
    { level: 16, shiny: 2500, glowy: 0, starry: 0 },
    { level: 17, shiny: 2600, glowy: 0, starry: 0 },
    { level: 18, shiny: 2700, glowy: 600, starry: 0 }
  ],
  epic: [
    { level: 1, shiny: 0, glowy: 0, starry: 0 },
    { level: 2, shiny: 120, glowy: 0, starry: 0 },
    { level: 3, shiny: 240, glowy: 20, starry: 0 },
    { level: 4, shiny: 400, glowy: 0, starry: 0 },
    { level: 5, shiny: 600, glowy: 0, starry: 0 },
    { level: 6, shiny: 840, glowy: 100, starry: 0 },
    { level: 7, shiny: 1120, glowy: 0, starry: 0 },
    { level: 8, shiny: 1440, glowy: 0, starry: 0 },
    { level: 9, shiny: 1800, glowy: 200, starry: 10 },
    { level: 10, shiny: 1900, glowy: 0, starry: 0 },
    { level: 11, shiny: 2000, glowy: 0, starry: 0 },
    { level: 12, shiny: 2100, glowy: 400, starry: 20 },
    { level: 13, shiny: 2200, glowy: 0, starry: 0 },
    { level: 14, shiny: 2300, glowy: 0, starry: 0 },
    { level: 15, shiny: 2400, glowy: 600, starry: 30 },
    { level: 16, shiny: 2500, glowy: 0, starry: 0 },
    { level: 17, shiny: 2600, glowy: 0, starry: 0 },
    { level: 18, shiny: 2700, glowy: 600, starry: 50 },
    { level: 19, shiny: 2800, glowy: 0, starry: 0 },
    { level: 20, shiny: 2900, glowy: 0, starry: 0 },
    { level: 21, shiny: 3000, glowy: 600, starry: 100 },
    { level: 22, shiny: 3100, glowy: 0, starry: 0 },
    { level: 23, shiny: 3200, glowy: 0, starry: 0 },
    { level: 24, shiny: 3300, glowy: 600, starry: 120 },
    { level: 25, shiny: 3400, glowy: 0, starry: 0 },
    { level: 26, shiny: 3500, glowy: 0, starry: 0 },
    { level: 27, shiny: 3600, glowy: 600, starry: 150 }
  ]
};

const app = document.getElementById("app");
let equipment = [];
let metaTiers = {};
let thUnlocks = {};
let modalEquipmentId = null;
let STATE = {
  thLevel: 14,
  attackStyle: "all",
  heroFilter: "all",
  tierFilter: "all",
  preset: "custom",
  oreBudget: { shiny: 0, glowy: 0, starry: 0 },
  affordabilityMode: false,
  onboardingDone: false,
  selectedIds: [],
  currentLevels: {},
  view: "setup",
  pickerExpanded: false
};

function getOreCostRange(item, fromLevel, toLevel) {
  return item.costs
    .filter((c) => c.level > fromLevel && c.level <= toLevel)
    .reduce(
      (acc, c) => ({
        shiny: acc.shiny + c.shiny,
        glowy: acc.glowy + c.glowy,
        starry: acc.starry + c.starry
      }),
      { shiny: 0, glowy: 0, starry: 0 }
    );
}

function getNextSpike(item, currentLevel, thLevel) {
  const spikes = item.rarity === "epic" ? SPIKES.epic : SPIKES.common;
  const maxAtTH = thUnlocks[String(thLevel)][item.rarity === "epic" ? "epic_max" : "common_max"];
  return spikes.find((s) => s > currentLevel && s <= maxAtTH) || maxAtTH;
}

function efficiencyScore(item, fromLevel, toLevel) {
  const cost = getOreCostRange(item, fromLevel, toLevel);
  const normalized = cost.shiny + cost.glowy * 10 + cost.starry * 50;
  if (normalized === 0) return 0;
  const hitsSpike = [...SPIKES.common, ...SPIKES.epic].includes(toLevel) ? 1.5 : 1;
  const metaMultiplier = metaTiers[item.meta_tier]?.multiplier || 1;
  return (hitsSpike * metaMultiplier * 1000) / normalized;
}

function getConfidence(item, attackStyle) {
  if (item.meta_tier === "S") return "Safe";
  if (attackStyle !== "all" && !item.attack_styles.includes(attackStyle)) return "Situational";
  return item.meta_tier === "A" ? "Safe" : "Situational";
}

function generateUpgradeQueue(allEquipment, currentLevels, thLevel, attackStyle, heroFilter, tierFilter, options = {}) {
  const budget = options.budget || { shiny: 0, glowy: 0, starry: 0 };
  const affordabilityMode = Boolean(options.affordabilityMode);
  return allEquipment
    .filter((eq) => eq.th_unlock <= Number(thLevel))
    .filter((eq) => !attackStyle || attackStyle === "all" || eq.attack_styles.includes(attackStyle))
    .filter((eq) => heroFilter === "all" || eq.hero === heroFilter)
    .filter((eq) => tierFilter === "all" || eq.meta_tier === tierFilter)
    .filter((eq) => STATE.selectedIds.includes(eq.id))
    .map((eq) => {
      const curLevel = currentLevels[eq.id] || 1;
      const maxAtTH = thUnlocks[String(thLevel)][eq.rarity === "epic" ? "epic_max" : "common_max"];
      if (curLevel >= maxAtTH) return null;
      const targetLevel = getNextSpike(eq, curLevel, Number(thLevel));
      const cost = getOreCostRange(eq, curLevel, targetLevel);
      const score = efficiencyScore(eq, curLevel, targetLevel);
      const shortage = {
        shiny: Math.max(0, cost.shiny - budget.shiny),
        glowy: Math.max(0, cost.glowy - budget.glowy),
        starry: Math.max(0, cost.starry - budget.starry)
      };
      const affordable = shortage.shiny === 0 && shortage.glowy === 0 && shortage.starry === 0;
      const shortageScore = shortage.shiny + shortage.glowy * 10 + shortage.starry * 50;
      return {
        equipment: eq,
        fromLevel: curLevel,
        toLevel: targetLevel,
        cost,
        score,
        affordable,
        shortage,
        shortageScore,
        confidence: getConfidence(eq, attackStyle)
      };
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (!affordabilityMode) return b.score - a.score;
      if (a.affordable !== b.affordable) return a.affordable ? -1 : 1;
      if (!a.affordable && !b.affordable && a.shortageScore !== b.shortageScore) {
        return a.shortageScore - b.shortageScore;
      }
      return b.score - a.score;
    });
}

function encodeStateToURL(state) {
  const payload = btoa(
    JSON.stringify({
      th: state.thLevel,
      style: state.attackStyle,
      hero: state.heroFilter,
      tier: state.tierFilter,
      preset: state.preset,
      budget: state.oreBudget,
      aff: state.affordabilityMode,
      levels: state.currentLevels,
      selected: state.selectedIds
    })
  );
  return `${location.origin}${location.pathname}?plan=${payload}`;
}

function decodeStateFromURL() {
  const plan = new URLSearchParams(location.search).get("plan");
  if (!plan) return null;
  try {
    const decoded = JSON.parse(atob(plan));
    return {
      thLevel: Number(decoded.th) || 14,
      attackStyle: decoded.style || "all",
      heroFilter: decoded.hero || "all",
      tierFilter: decoded.tier || "all",
      preset: decoded.preset || "custom",
      oreBudget: decoded.budget || { shiny: 0, glowy: 0, starry: 0 },
      affordabilityMode: Boolean(decoded.aff),
      currentLevels: decoded.levels || {},
      selectedIds: decoded.selected || [],
      view: "queue"
    };
  } catch {
    return null;
  }
}

function iconHTML(item) {
  const initials = item.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
  if (!item.icon) return `<div class="fallback-icon">${initials}</div>`;
  return `<img src="${item.icon}" alt="${item.name}" onerror="this.outerHTML='<div class=\\'fallback-icon\\'>${initials}</div>'">`;
}

function clampLevels() {
  for (const item of equipment) {
    const maxAtTH = thUnlocks[String(STATE.thLevel)][item.rarity === "epic" ? "epic_max" : "common_max"];
    STATE.currentLevels[item.id] = Math.min(STATE.currentLevels[item.id] || 1, maxAtTH);
  }
}

function normalizeBudget(budget) {
  const safe = budget || {};
  return {
    shiny: Math.max(0, Number(safe.shiny) || 0),
    glowy: Math.max(0, Number(safe.glowy) || 0),
    starry: Math.max(0, Number(safe.starry) || 0)
  };
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE));
}

function trackEvent(eventName, eventData = {}) {
  if (typeof gtag === "undefined") return;
  gtag("event", eventName, eventData);
}

function setState(patch) {
  STATE = { ...STATE, ...patch };
  STATE.oreBudget = normalizeBudget(STATE.oreBudget);
  clampLevels();
  persist();
  render();
}

function isLocked(item) {
  return item.th_unlock > STATE.thLevel;
}

function footerNote() {
  return `<p class="footer-note">This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy: www.supercell.com/fan-content-policy.</p>`;
}

function getHeroOptions() {
  const heroes = [...new Set(equipment.map((item) => item.hero))].sort((a, b) => a.localeCompare(b));
  return [{ id: "all", label: "All" }, ...heroes.map((hero) => ({ id: hero, label: hero }))];
}

function applyPreset(presetId) {
  const preset = PRESETS.find((p) => p.id === presetId)?.id || "custom";
  const patch = { preset };
  if (preset === "returning_player") {
    patch.attackStyle = "all";
    patch.heroFilter = "all";
    patch.tierFilter = "S";
    patch.affordabilityMode = true;
  } else if (preset === "war_focus") {
    patch.attackStyle = "hybrid";
    patch.heroFilter = "all";
    patch.tierFilter = "S";
    patch.affordabilityMode = false;
  } else if (preset === "farming_stability") {
    patch.attackStyle = "all";
    patch.heroFilter = "all";
    patch.tierFilter = "A";
    patch.affordabilityMode = true;
  }
  setState(patch);
}

function passesFilters(item) {
  const stylePass = STATE.attackStyle === "all" || item.attack_styles.includes(STATE.attackStyle);
  const heroPass = STATE.heroFilter === "all" || item.hero === STATE.heroFilter;
  const tierPass = STATE.tierFilter === "all" || item.meta_tier === STATE.tierFilter;
  return stylePass && heroPass && tierPass;
}

function renderSetup() {
  const thButtons = Array.from({ length: 11 }, (_, i) => i + 8)
    .map((th) => {
      const icon = `./assets/Townhall/Building_HV_Town_Hall_level_${th}.png`;
      return `<button class="th-tile ${STATE.thLevel === th ? "active" : ""}" data-th="${th}">
        <img src="${icon}" alt="Town Hall ${th}">
        <div>TH${th}</div>
      </button>`;
    })
    .join("");

  const styleButtons = ATTACK_STYLES.map(
    (s) => `<button class="chip ${STATE.attackStyle === s.id ? "active" : ""}" data-style="${s.id}">${s.label}</button>`
  ).join("");

  const heroButtons = getHeroOptions()
    .map(
      (h) =>
        `<button class="chip ${STATE.heroFilter === h.id ? "active" : ""}" data-hero-filter="${h.id}">${h.label}</button>`
    )
    .join("");

  const tierButtons = ["all", "S", "A", "B"]
    .map((tier) => `<button class="chip ${STATE.tierFilter === tier ? "active" : ""}" data-tier-filter="${tier}">${tier === "all" ? "All" : tier}</button>`)
    .join("");
  const presetButtons = PRESETS.map(
    (p) => `<button class="chip ${STATE.preset === p.id ? "active" : ""}" data-preset="${p.id}">${p.label}</button>`
  ).join("");

  const cards = equipment
    .filter((item) => passesFilters(item))
    .map((item) => {
      const locked = isLocked(item);
      const selected = STATE.selectedIds.includes(item.id);
      const current = STATE.currentLevels[item.id] || 1;
      return `<article class="card ${locked ? "locked" : ""}" data-eid="${item.id}">
        <span class="tier-badge tier-${item.meta_tier}">${item.meta_tier}</span>
        <div class="icon-wrap">${iconHTML(item)}</div>
        <div class="equip-name">${item.name}</div>
        <div class="hero-name">${item.hero}</div>
        <div class="meta-line">Lv ${current} · ${item.rarity}</div>
        <div class="meta-line">${selected ? "Selected" : "Tap to select"}</div>
        ${locked ? `<div class="meta-line">Locked · TH${item.th_unlock}+</div>` : ""}
      </article>`;
    })
    .join("");

  app.innerHTML = `
    <header class="header">
      <h1 class="title">CoC Equipment Planner</h1>
      <p class="subtitle">Plan your upgrades</p>
    </header>
    ${
      !STATE.onboardingDone
        ? `<section class="queue-item">
            <h2 class="section-title" style="margin-top:0">Quick Start</h2>
            <p class="subtitle">1) Select TH  2) Set ore budget  3) Pick equipment  4) Generate plan.</p>
            <button class="btn btn-secondary" id="dismiss-onboarding">Got it</button>
          </section>`
        : ""
    }
    <h2 class="section-title">Planner Preset</h2>
    <div class="row-scroll">${presetButtons}</div>
    <h2 class="section-title">Your Town Hall</h2>
    <div class="row-scroll">${thButtons}</div>
    <h2 class="section-title">Attack Style</h2>
    <div class="row-scroll">${styleButtons}</div>
    <h2 class="section-title">Ore Budget</h2>
    <section class="queue-item">
      <div class="budget-grid">
        <label>Shiny <input class="budget-input" type="number" min="0" value="${STATE.oreBudget.shiny}" data-budget="shiny"></label>
        <label>Glowy <input class="budget-input" type="number" min="0" value="${STATE.oreBudget.glowy}" data-budget="glowy"></label>
        <label>Starry <input class="budget-input" type="number" min="0" value="${STATE.oreBudget.starry}" data-budget="starry"></label>
      </div>
      <div style="margin-top:8px">
        <button class="chip ${STATE.affordabilityMode ? "active" : ""}" id="affordability-toggle">Affordable-first queue</button>
      </div>
    </section>
    <h2 class="section-title">Filter by Hero</h2>
    <div class="row-scroll">${heroButtons}</div>
    <h2 class="section-title">Filter by Tier</h2>
    <div class="row-scroll">${tierButtons}</div>
    <div style="margin:20px 0; text-align:center">
      <ins class="adsbygoogle" data-ad-client="ca-pub-xxxxxxxx" data-ad-slot="1234567890" data-ad-format="auto" data-full-width-responsive="true"></ins>
      <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
    </div>
    <h2 class="section-title">Your Equipment</h2>
    <section class="equipment-grid">${cards}</section>
    ${footerNote()}
    <div class="sticky-cta">
      <button class="btn btn-primary" id="generate-btn">Generate My Plan →</button>
    </div>
  `;
}

function orePills(cost) {
  return `<div class="ore-pills">
    <span class="pill shiny">${cost.shiny.toLocaleString()} shiny</span>
    <span class="pill glowy">${cost.glowy.toLocaleString()} glowy</span>
    ${cost.starry > 0 ? `<span class="pill starry">${cost.starry.toLocaleString()} starry</span>` : ""}
  </div>`;
}

function progress(item, currentLevel) {
  const max = item.max_level;
  const p = Math.max(0, Math.min(100, (currentLevel / max) * 100));
  const spikes = (item.rarity === "epic" ? SPIKES.epic : SPIKES.common)
    .map((s) => `<span class="tick" style="left:${(s / max) * 100}%"></span>`)
    .join("");
  return `<div class="progress"><div class="progress-fill" style="width:${p}%"></div>${spikes}</div>`;
}

function renderQueue() {
  const queue = generateUpgradeQueue(
    equipment,
    STATE.currentLevels,
    STATE.thLevel,
    STATE.attackStyle,
    STATE.heroFilter,
    STATE.tierFilter,
    { budget: STATE.oreBudget, affordabilityMode: STATE.affordabilityMode }
  );
  const heroButtons = getHeroOptions()
    .map(
      (h) =>
        `<button class="chip ${STATE.heroFilter === h.id ? "active" : ""}" data-hero-filter="${h.id}">${h.label}</button>`
    )
    .join("");
  const tierButtons = ["all", "S", "A", "B"]
    .map((tier) => `<button class="chip ${STATE.tierFilter === tier ? "active" : ""}" data-tier-filter="${tier}">${tier === "all" ? "All" : tier}</button>`)
    .join("");
  const totals = queue.reduce(
    (acc, x) => ({
      shiny: acc.shiny + x.cost.shiny,
      glowy: acc.glowy + x.cost.glowy,
      starry: acc.starry + x.cost.starry
    }),
    { shiny: 0, glowy: 0, starry: 0 }
  );
  const rows = queue
    .map(
      (q, index) => `<article class="queue-item">
        <span class="rank-badge tier-A">Rank ${index + 1}</span>
        <div class="queue-header">
          <div class="icon-wrap">${iconHTML(q.equipment)}</div>
          <div>
            <div class="equip-name">${q.equipment.name}</div>
            <div class="hero-name">${q.equipment.hero}</div>
            ${progress(q.equipment, q.toLevel)}
            <div class="meta-line">Lv ${q.fromLevel} → Lv ${q.toLevel}</div>
          </div>
          <div>
            <span class="rarity-badge" style="background:${q.equipment.rarity === "epic" ? "#7F77DD" : "#888780"}">${q.equipment.rarity}</span>
            <div class="meta-line" style="margin-top:4px">${q.confidence}</div>
          </div>
        </div>
        ${orePills(q.cost)}
        <div class="meta-line">${q.affordable ? "Affordable now" : `Shortage: ${q.shortage.shiny} / ${q.shortage.glowy} / ${q.shortage.starry}`}</div>
      </article>`
    )
    .join("");

  app.innerHTML = `
    <header class="header">
      <div class="actions">
        <button class="btn btn-secondary" id="back-btn">← Back</button>
        <button class="btn btn-secondary" id="share-btn">🔗 Share Plan</button>
      </div>
      <h1 class="title">Your Upgrade Plan</h1>
      <p class="subtitle">TH${STATE.thLevel} · ${ATTACK_STYLES.find((s) => s.id === STATE.attackStyle)?.label}</p>
    </header>
    <h2 class="section-title">Filter by Hero</h2>
    <div class="row-scroll">${heroButtons}</div>
    <h2 class="section-title">Filter by Tier</h2>
    <div class="row-scroll">${tierButtons}</div>
    <section class="queue-item">
      <h2 class="section-title" style="margin-top:0">Current Ore Budget</h2>
      <div class="totals">
        <span class="pill shiny">${STATE.oreBudget.shiny.toLocaleString()} shiny</span>
        <span class="pill glowy">${STATE.oreBudget.glowy.toLocaleString()} glowy</span>
        <span class="pill starry">${STATE.oreBudget.starry.toLocaleString()} starry</span>
      </div>
      <div style="margin-top:8px">
        <button class="chip ${STATE.affordabilityMode ? "active" : ""}" id="affordability-toggle">Affordable-first queue</button>
      </div>
    </section>
    ${rows || `<p class="subtitle">No upgrades available for selected equipment at this TH.</p>`}
    <section class="queue-item">
      <h2 class="section-title" style="margin-top:0">Total Ore Needed</h2>
      <div class="totals">
        <span class="pill shiny">${totals.shiny.toLocaleString()} shiny</span>
        <span class="pill glowy">${totals.glowy.toLocaleString()} glowy</span>
        <span class="pill starry">${totals.starry.toLocaleString()} starry</span>
      </div>
      <h2 class="section-title">Shortage vs Current Budget</h2>
      <div class="totals">
        <span class="pill shiny">${Math.max(0, totals.shiny - STATE.oreBudget.shiny).toLocaleString()} shiny</span>
        <span class="pill glowy">${Math.max(0, totals.glowy - STATE.oreBudget.glowy).toLocaleString()} glowy</span>
        <span class="pill starry">${Math.max(0, totals.starry - STATE.oreBudget.starry).toLocaleString()} starry</span>
      </div>
    </section>
    <div style="margin:20px 0; text-align:center">
      <ins class="adsbygoogle" data-ad-client="ca-pub-xxxxxxxx" data-ad-slot="9876543210" data-ad-format="auto" data-full-width-responsive="true"></ins>
      <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
    </div>
    ${footerNote()}
  `;
}

function renderModal(item) {
  const current = STATE.currentLevels[item.id] || 1;
  const maxAtTH = thUnlocks[String(STATE.thLevel)][item.rarity === "epic" ? "epic_max" : "common_max"];
  const onSpike = (item.rarity === "epic" ? SPIKES.epic : SPIKES.common).includes(current);
  const pickerExpanded = STATE.pickerExpanded || false;
  
  // Generate level list for picker
  let levelsList = "";
  for (let i = 1; i <= maxAtTH; i++) {
    const isCurrent = i === current;
    const isSpike = (item.rarity === "epic" ? SPIKES.epic : SPIKES.common).includes(i);
    levelsList += `<div class="picker-item ${isCurrent ? "active" : ""}" data-level="${i}">
      <span class="picker-level">${i}</span>
      ${isSpike ? '<span class="picker-spike">✦</span>' : ""}
    </div>`;
  }
  
  return `
    <div class="modal-overlay" id="modal-overlay">
      <section class="modal">
        <div class="queue-header">
          <div class="icon-wrap">${iconHTML(item)}</div>
          <div>
            <div class="equip-name">${item.name}</div>
            <div class="hero-name">${item.hero}</div>
          </div>
          <button class="btn btn-secondary" id="close-modal">Close</button>
        </div>
        <div class="level-row">
          <button class="level-btn" id="dec-level">−</button>
          <div class="level-text">Lv ${current}</div>
          <button class="level-btn" id="inc-level">+</button>
          <button class="toggle-picker" id="toggle-picker" title="Toggle picker">${pickerExpanded ? "⌃" : "⌄"}</button>
        </div>
        <div class="meta-line">Max at TH${STATE.thLevel}: ${maxAtTH}</div>
        <div class="spike-container ${onSpike ? "active" : ""}">
          <span class="spike">✦ Power spike!</span>
        </div>
        ${pickerExpanded ? `
          <div class="level-picker" id="level-picker">
            <div class="picker-scroll" id="picker-scroll">
              ${levelsList}
            </div>
          </div>
        ` : ""}
        <button class="btn btn-primary" id="done-modal">Done</button>
      </section>
    </div>
  `;
}

function bindEvents() {
  app.querySelectorAll("[data-th]").forEach((el) =>
    el.addEventListener("click", () => setState({ thLevel: Number(el.dataset.th) }))
  );

  app.querySelectorAll("[data-style]").forEach((el) =>
    el.addEventListener("click", () => setState({ attackStyle: el.dataset.style }))
  );

  app.querySelectorAll("[data-preset]").forEach((el) =>
    el.addEventListener("click", () => applyPreset(el.dataset.preset))
  );

  app.querySelectorAll("[data-hero-filter]").forEach((el) =>
    el.addEventListener("click", () => {
      trackEvent("filter_apply", { filter_type: "hero", value: el.dataset.heroFilter });
      setState({ heroFilter: el.dataset.heroFilter });
    })
  );

  app.querySelectorAll("[data-tier-filter]").forEach((el) =>
    el.addEventListener("click", () => {
      trackEvent("filter_apply", { filter_type: "tier", value: el.dataset.tierFilter });
      setState({ tierFilter: el.dataset.tierFilter });
    })
  );

  app.querySelectorAll("[data-budget]").forEach((el) =>
    el.addEventListener("change", () => {
      const budgetKey = el.dataset.budget;
      trackEvent("budget_set", { ore_type: budgetKey, amount: Number(el.value) || 0 });
      setState({ oreBudget: { ...STATE.oreBudget, [budgetKey]: Number(el.value) || 0 } });
    })
  );

  const affordabilityToggle = app.querySelector("#affordability-toggle");
  if (affordabilityToggle) {
    affordabilityToggle.addEventListener("click", () => {
      trackEvent("affordability_toggle", { enabled: !STATE.affordabilityMode });
      setState({ affordabilityMode: !STATE.affordabilityMode });
    });
  }

  const dismissOnboarding = app.querySelector("#dismiss-onboarding");
  if (dismissOnboarding) dismissOnboarding.addEventListener("click", () => setState({ onboardingDone: true }));

  app.querySelectorAll("[data-eid]").forEach((el) =>
    el.addEventListener("click", () => {
      const item = equipment.find((x) => x.id === el.dataset.eid);
      if (!item || isLocked(item)) return;
      if (!STATE.selectedIds.includes(item.id)) {
        STATE.selectedIds = [...STATE.selectedIds, item.id];
      }
      modalEquipmentId = item.id;
      persist();
      render();
    })
  );

  const generateBtn = app.querySelector("#generate-btn");
  if (generateBtn) {
    generateBtn.addEventListener("click", () => {
      trackEvent("generate_plan", { th_level: STATE.thLevel, attack_style: STATE.attackStyle });
      setState({ view: "queue" });
    });
  }

  const backBtn = app.querySelector("#back-btn");
  if (backBtn) backBtn.addEventListener("click", () => setState({ view: "setup" }));

  const shareBtn = app.querySelector("#share-btn");
  if (shareBtn) {
    shareBtn.addEventListener("click", async () => {
      trackEvent("share_plan", { view: STATE.view });
      const url = encodeStateToURL(STATE);
      await navigator.clipboard.writeText(url);
      shareBtn.textContent = "Copied!";
      setTimeout(() => (shareBtn.textContent = "🔗 Share Plan"), 1200);
    });
  }

  if (modalEquipmentId) {
    const item = equipment.find((x) => x.id === modalEquipmentId);
    if (!item) return;
    const maxAtTH = thUnlocks[String(STATE.thLevel)][item.rarity === "epic" ? "epic_max" : "common_max"];
    const dec = document.getElementById("dec-level");
    const inc = document.getElementById("inc-level");
    const close = document.getElementById("close-modal");
    const done = document.getElementById("done-modal");
    const overlay = document.getElementById("modal-overlay");
    
    // Helper function to update level
    const updateLevel = (delta) => {
      const current = STATE.currentLevels[item.id] || 1;
      STATE.currentLevels[item.id] = Math.max(1, Math.min(maxAtTH, current + delta));
      persist();
      render();
    };
    
    // Hold/press functionality for buttons
    let holdInterval = null;
    const startHold = (delta) => () => {
      updateLevel(delta);
      let holdDelay = 500;
      holdInterval = setTimeout(() => {
        holdInterval = setInterval(() => updateLevel(delta), 80);
      }, holdDelay);
    };
    const stopHold = () => {
      if (holdInterval) {
        clearTimeout(holdInterval);
        clearInterval(holdInterval);
        holdInterval = null;
      }
    };
    
    // Mouse/touch interactions
    dec.addEventListener("mousedown", startHold(-1));
    dec.addEventListener("touchstart", startHold(-1));
    inc.addEventListener("mousedown", startHold(1));
    inc.addEventListener("touchstart", startHold(1));
    
    document.addEventListener("mouseup", stopHold);
    document.addEventListener("touchend", stopHold);
    
    // Scroll/wheel support - attach to modal or buttons
    const handleWheel = (e) => {
      if (document.getElementById("modal-overlay")) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 1 : -1;
        updateLevel(delta);
      }
    };
    
    const modal = overlay.querySelector(".modal");
    if (modal) {
      modal.addEventListener("wheel", handleWheel, { passive: false });
    }
    
    // Picker toggle and scroll handling
    const togglePickerBtn = document.getElementById("toggle-picker");
    if (togglePickerBtn) {
      togglePickerBtn.addEventListener("click", () => {
        STATE.pickerExpanded = !STATE.pickerExpanded;
        render();
        // Scroll to current item when picker opens - use longer delay for DOM update
        if (STATE.pickerExpanded) {
          setTimeout(() => {
            const pickerScroll = document.getElementById("picker-scroll");
            if (pickerScroll) {
              const current = STATE.currentLevels[item.id] || 1;
              const activeItem = pickerScroll.querySelector(`[data-level="${current}"]`);
              if (activeItem) {
                const scrollTop = activeItem.offsetTop - pickerScroll.clientHeight / 2 + activeItem.clientHeight / 2;
                pickerScroll.scrollTop = scrollTop;
              }
            }
          }, 50);
        }
      });
    }
    
    // Picker item clicks
    const pickerItems = app.querySelectorAll(".picker-item");
    pickerItems.forEach((item_) => {
      item_.addEventListener("click", () => {
        const level = parseInt(item_.dataset.level);
        STATE.currentLevels[item.id] = level;
        persist();
        render();
      });
    });
    
    const closeModal = () => {
      if (holdInterval) {
        clearTimeout(holdInterval);
        clearInterval(holdInterval);
      }
      STATE.pickerExpanded = false;
      modalEquipmentId = null;
      render();
    };
    close.addEventListener("click", closeModal);
    done.addEventListener("click", closeModal);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
  }
}

function render() {
  if (STATE.view === "queue") renderQueue();
  else renderSetup();
  if (modalEquipmentId) {
    const item = equipment.find((x) => x.id === modalEquipmentId);
    if (item) app.insertAdjacentHTML("beforeend", renderModal(item));
  }
  bindEvents();
}

function hydrateCosts(items) {
  return items.map((item) => ({
    ...item,
    max_level: item.rarity === "epic" ? 27 : 18,
    costs: Array.isArray(item.costs) && item.costs.length > 0 ? item.costs : COSTS[item.rarity].map((x) => ({ ...x }))
  }));
}

async function init() {
  const [equipRes, tiersRes, unlockRes] = await Promise.all([
    fetch("./data/equipment.json"),
    fetch("./data/meta_tiers.json"),
    fetch("./data/th_unlocks.json")
  ]);
  equipment = hydrateCosts(await equipRes.json());
  metaTiers = await tiersRes.json();
  thUnlocks = await unlockRes.json();

  const urlState = decodeStateFromURL();
  const localState = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  STATE = { ...STATE, ...(localState || {}), ...(urlState || {}) };
  STATE.oreBudget = normalizeBudget(STATE.oreBudget);
  clampLevels();
  render();
}

init();
