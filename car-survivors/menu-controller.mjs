/* Main menu redesign controller for Wreckoning.
 * Uses existing icons, logos, vehicle preview images, and live 3D convoy backdrop.
 * Leaves all in-game HUD untouched.
 */

import { createArcZone } from './menu-arc.mjs';
import { icon, iconSquare } from './hud.mjs';
import { attachTooltip } from './tooltips.mjs';
import { vehicles, garage, isUnlocked, isEligible, buyVehicle, requirement, buy, refund, cost, garageBonus, garageGate, slotCounts, resetWreckoning } from './profile.mjs';
import { stages, modes, available, stageById, modeById } from './stages.mjs';
import { allWeapons as weapons } from './weapons.mjs';
import { baseStats, equipment } from './stats.mjs';
import { handlingValues } from './handling.mjs';
import { ignitionTraits, traits } from './traits.mjs';
import { recipes } from './recipes.mjs';
import { journalRecipeView, journalWeaponView, journalEquipmentView } from './journal.mjs';
import { weaponPool } from './weapon-unlocks.mjs';
import { categories as unlockCategories, unlockRows, boardSummary, renderUnlockBoard } from './unlock-board.mjs';
import { renderEnemyGuide } from './enemy-guide.mjs';

const BACK_ICON_SVG = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"><path d="M19 12H5M11 19l-7-7 7-7"/></svg>';

const LOGO_MAP = {
  backfire: 'Backfire',
  'brain-freeze': 'Brainfreeze',
  'dumpster-fire': 'Dumpsterfire',
  flatline: 'Flatline',
  'alien-hover-vehicle': 'Foofighter',
  'last-call': 'Lastcall',
  'junkyard-war-rig': 'Maximumfury',
  outlaw: 'Outlaw',
  overkill: 'Overkill',
  roadkill: 'Roadkill',
  undertaker: 'Undertaker',
  wrecker: 'Wrecker',
  jackpot: 'Jackpot',
  detention: 'Detention',
  'hell-rider': 'Theghost',
  'fast-food': 'Pepto',
  buzzkill: 'Buzzkill',
  'short-circuit': 'Shortcircuit',
  'hot-water': 'Hotwater',
  'delivery-doom': 'Prime',
};

function vehicleLogoPath(vehicleId) {
  return LOGO_MAP[vehicleId] || 'Backfire';
}

// Caches for performance
const iconCache = new Map();
const imageCache = new Set();

const getIcon = (id) => {
  if (!iconCache.has(id)) {
    iconCache.set(id, icon(id));
  }
  return iconCache.get(id).cloneNode(true);
};

const preloadImage = (src) => {
  if (!src || imageCache.has(src)) return;
  imageCache.add(src);
  const img = new Image();
  img.src = src;
};

const preloadVehicle = (v) => {
  if (!v) return;
  preloadImage(`images/Profile_Vehicle_Logos/${vehicleLogoPath(v.id)}.png`);
  preloadImage(`images/Profile_Preview_Images/wreckoning-${v.id}.png`);
};

function makeBackButton(titleText, onClick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'wk-btn-back wk-dock-back chamfer-sm';
  btn.title = titleText;
  btn.setAttribute('aria-label', titleText);
  btn.innerHTML = `${BACK_ICON_SVG}<span>ESC</span>`;
  btn.addEventListener('click', onClick);
  return btn;
}

function makeConfirmButton(label, onClick, disabled = false) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'wk-btn-confirm wk-dock-confirm chamfer-sm';
  btn.textContent = label;
  btn.disabled = disabled;
  btn.addEventListener('click', onClick);
  return btn;
}

function makeConsole(title, { count = '', sub = '' } = {}) {
  const panel = document.createElement('div');
  panel.className = 'menu-console dossier-panel chamfer-md';

  const head = document.createElement('div');
  head.className = 'menu-console-head';

  const titleWrap = document.createElement('div');
  titleWrap.className = 'menu-console-title';
  const dot = document.createElement('span');
  dot.className = 'menu-console-dot';
  const h2 = document.createElement('h2');
  h2.textContent = title;
  titleWrap.append(dot, h2);
  if (count) {
    const c = document.createElement('span');
    c.className = 'menu-console-count';
    c.textContent = count;
    titleWrap.append(c);
  }
  head.append(titleWrap);

  if (sub) {
    const s = document.createElement('span');
    s.className = 'menu-console-sub';
    s.textContent = sub;
    head.append(s);
  }

  const body = document.createElement('div');
  body.className = 'menu-console-body';
  panel.append(head, body);
  return { panel, body, head };
}

let cachedAverages = null;
let cachedAveragesProfile = null;

function computeStatAveragesCached(profile, gb) {
  if (cachedAverages && cachedAveragesProfile === profile) {
    return cachedAverages;
  }
  cachedAverages = computeStatAverages(profile, gb);
  cachedAveragesProfile = profile;
  return cachedAverages;
}
function buildSummaryBarsForVehicle(profile, vv) {
  const gb = garageBonus(profile);

  // Compute averages across all vehicles for each stat
  const averages = computeStatAveragesCached(profile, gb);

  // Compute deviation from average for each stat for this vehicle
  const deviations = [];
  for (const def of STAT_DEFS) {
    let val = 0;
    try {
      val = def.compute(profile, vv, gb);
      if (typeof val !== 'number' || isNaN(val)) val = 0;
    } catch (e) {
      val = 0;
    }
    const avg = averages[def.id] || 0;
    let deviation;
    if (avg === 0) {
      deviation = val === 0 ? 0 : Math.abs(val);
    } else {
      deviation = Math.abs(val - avg) / Math.abs(avg);
    }
    deviations.push({ id: def.id, short: def.short, icon: def.icon, val, deviation });
  }

  // Sort by deviation descending, take top 4
  deviations.sort((a, b) => b.deviation - a.deviation);
  const top4 = deviations.slice(0, 4);

  return top4.map(d => {
    const above = d.val > (averages[d.id] || 0);
    return {
      label: d.short,
      icon: d.icon,
      val: typeof d.val === 'number' ? d.val.toFixed(1) : String(d.val),
      pct: Math.min(100, Math.max(8, Math.round(d.deviation * 100))),
      above,
    };
  });
}

function computeStatAverages(profile, gb) {
  const averages = {};
  for (const def of STAT_DEFS) {
    let sum = 0;
    let count = 0;
    for (const rv of vehicles) {
      try {
        const val = def.compute(profile, rv, gb);
        if (typeof val === 'number' && !isNaN(val)) {
          sum += val;
          count++;
        }
      } catch (e) {
        // Skip this vehicle for this stat
      }
    }
    averages[def.id] = count > 0 ? sum / count : 0;
  }
  return averages;
}

function buildStatsCells(profile, vv) {
  const gb = garageBonus(profile);
  const hv = handlingValues(vv, gb);
  const it = ignitionTraits(vv.id);
  const tr = traits(vv.id);
  const garageStatIds = new Set([
    'firepower', 'armor', 'hp', 'recovery', 'cooldown', 'area', 'velocity', 'duration',
    'amount', 'speed', 'magnet', 'luck', 'growth', 'greed', 'threat', 'revival', 'reroll',
    'skip', 'banish', 'density', 'acceleration', 'braking', 'turning', 'grip', 'nitroCapacity',
    'nitroEfficiency', 'nitroRecharge', 'boostPower', 'shutdownDelay', 'crankDuration',
    'weaponSlots', 'equipmentSlots',
  ]);
  const cells = [
    { id: 'hp', short: 'HP', icon: 'health', val: Math.round((baseStats.hp || 100) + (vv.bonus.hp || 0) + (gb.hp || 0)) },
    { id: 'armor', short: 'Armor', icon: 'armor', val: Math.round((vv.bonus.armor || 0) + (gb.armor || 0)) },
    { id: 'recovery', short: 'Regen', icon: 'regen', val: ((baseStats.recovery || 0) + (vv.bonus.recovery || 0) + (gb.recovery || 0)).toFixed(2) },
    { id: 'acceleration', short: 'Accel', icon: 'acceleration', val: (hv.acceleration + (gb.acceleration || 0)).toFixed(1) },
    { id: 'topSpeed', short: 'Speed', icon: 'velocity', val: (hv.topSpeed + (gb.speed || 0)).toFixed(1) },
    { id: 'braking', short: 'Brake', icon: 'brakes', val: (hv.braking + (gb.braking || 0)).toFixed(1) },
    { id: 'turning', short: 'Turn', icon: 'steering', val: (hv.turning * (180 / Math.PI) + (gb.turning || 0) * (180 / Math.PI)).toFixed(0) + '°' },
    { id: 'grip', short: 'Grip', icon: 'tires', val: ((hv.grip || 0) + (gb.grip || 0)).toFixed(2) },
    { id: 'mass', short: 'Mass', icon: 'weight', val: (tr.mass || 0).toFixed(2) + '×' },
    { id: 'nitroCapacity', short: 'Nitro', icon: 'nitro-tank', val: ((tr.nitroCapacity || 0) + (gb.nitroCapacity || 0)).toFixed(0) },
    { id: 'nitroEfficiency', short: 'N.Eff', icon: 'nitro-valve', val: ((tr.nitroEfficiency || 0) + (gb.nitroEfficiency || 0)).toFixed(2) },
    { id: 'nitroRecharge', short: 'N.Reg', icon: 'nitro-pump', val: ((tr.nitroRecharge || 0) + (gb.nitroRecharge || 0)).toFixed(2) },
    { id: 'boostPower', short: 'Boost', icon: 'boost-injector', val: (gb.boostPower || 0).toFixed(2) },
    { id: 'shutdownDelay', short: 'Idle', icon: 'starter-motor', val: ((it.shutdownDelay || 0) + (gb.shutdownDelay || 0)).toFixed(1) },
    { id: 'crankDuration', short: 'Crank', icon: 'starter-motor', val: ((it.crankDuration || 0) + (gb.crankDuration || 0)).toFixed(2) },
    { id: 'firepower', short: 'Power', icon: 'gun', val: (gb.firepower || 0).toFixed(2) },
    { id: 'cooldown', short: 'CD', icon: 'reload', val: (gb.cooldown || 0).toFixed(2) },
    { id: 'amount', short: 'Amt', icon: 'amount', val: (gb.amount || 0).toFixed(0) },
    { id: 'velocity', short: 'Vel', icon: 'velocity', val: (gb.velocity || 0).toFixed(2) },
    { id: 'duration', short: 'Dur', icon: 'duration', val: (gb.duration || 0).toFixed(2) },
    { id: 'area', short: 'Area', icon: 'area', val: (gb.area || 0).toFixed(2) },
    { id: 'ramPower', short: 'Ram', icon: 'ram-bumper', val: (gb.ramPower || 0).toFixed(2) },
    { id: 'impactResistance', short: 'ImpRes', icon: 'impact-cage', val: (gb.impactResistance || 0).toFixed(2) },
    { id: 'magnet', short: 'Mag', icon: 'magnet', val: (gb.magnet || 0).toFixed(2) },
    { id: 'luck', short: 'Luck', icon: 'luck', val: (gb.luck || 0).toFixed(2) },
    { id: 'growth', short: 'XP', icon: 'growth', val: (gb.growth || 0).toFixed(2) },
    { id: 'greed', short: 'Scrap', icon: 'greed', val: (gb.greed || 0).toFixed(2) },
    { id: 'threat', short: 'Threat', icon: 'threat', val: (gb.threat || 0).toFixed(2) },
    { id: 'density', short: 'Dens', icon: 'density', val: (gb.density || 0).toFixed(0) },
    { id: 'revival', short: 'Lives', icon: 'revival', val: (gb.revival || 0).toFixed(0) },
    { id: 'reroll', short: 'Reroll', icon: 'reroll', val: (gb.reroll || 0).toFixed(0) },
    { id: 'skip', short: 'Skip', icon: 'skip', val: (gb.skip || 0).toFixed(0) },
    { id: 'banish', short: 'Banish', icon: 'banish', val: (gb.banish || 0).toFixed(0) },
    { id: 'weaponSlots', short: 'W.Slot', icon: 'weaponSlots', val: slotCounts(profile).weaponSlots },
    { id: 'equipmentSlots', short: 'E.Slot', icon: 'equipmentSlots', val: slotCounts(profile).equipmentSlots },
    { id: 'size', short: 'Size', icon: 'size', val: (vv.size || 0).toFixed(1) + '×' },
  ];

  const gkMap = {
    hp: 'hp', armor: 'armor', recovery: 'recovery', acceleration: 'acceleration',
    topSpeed: 'speed', braking: 'braking', turning: 'turning', grip: 'grip',
    nitroCapacity: 'nitroCapacity', nitroEfficiency: 'nitroEfficiency', nitroRecharge: 'nitroRecharge',
    boostPower: 'boostPower', shutdownDelay: 'shutdownDelay', crankDuration: 'crankDuration',
    firepower: 'firepower', cooldown: 'cooldown', amount: 'amount', velocity: 'velocity',
    duration: 'duration', area: 'area', ramPower: 'ramPower', impactResistance: 'impactResistance',
    magnet: 'magnet', luck: 'luck', growth: 'growth', greed: 'greed', threat: 'threat',
    density: 'density', revival: 'revival', reroll: 'reroll', skip: 'skip', banish: 'banish',
    weaponSlots: 'weaponSlots', equipmentSlots: 'equipmentSlots',
  };

  return cells.map((cell) => {
    const gk = gkMap[cell.id];
    const hasBonus =
      garageStatIds.has(cell.id) &&
      gk &&
      ((gb[gk] || 0) !== 0 || cell.id === 'weaponSlots' || cell.id === 'equipmentSlots');
    const el = document.createElement('div');
    el.className = 'wk-stat-cell' + (hasBonus ? ' garage' : '');
    const lbl = document.createElement('span');
    lbl.className = 'wk-stat-label';
    lbl.textContent = cell.short;
    const sp = document.createElement('span');
    sp.textContent = String(cell.val);
    const icoWrap = iconSquare(cell.icon);
    el.append(icoWrap, lbl, sp);
    const desc = STAT_DESC[cell.id] || '';
    attachTooltip(icoWrap, {
      title: cell.short,
      sections: [
        { text: desc },
      ],
    }, { touch: true });
    return el;
  });
}

/* ============================================================================
   Per-screen body renderers (called by render() on entry, and by arc onChange
   for within-screen navigation so the arc zone DOM is never destroyed).
   ============================================================================ */

function renderGarageBody(body, profile, cat, api, showConfirmModal) {
  body.replaceChildren();
  const gb = garageBonus(profile);
  const order = { available: 0, locked: 1, owned: 2 };
  const allEntries = [];
  for (const v of vehicles) {
    const owned = isUnlocked(profile, v);
    const eligible = isEligible(profile, v);
    allEntries.push({ t: 'vehicle', cat: 'vehicle', name: v.name, state: owned ? 'owned' : eligible ? 'available' : 'locked', v, owned, eligible });
  }
  for (const g of garage) {
    const n = profile.ranks[g.id] || 0;
    const own = n >= g.max;
    const gate = garageGate(profile, g);
    const elig = gate ? gate.met : true;
    allEntries.push({ t: 'garage', cat: g.slot ? 'slot' : 'stat', name: g.name, state: own ? 'owned' : elig ? 'available' : 'locked', g, n, gate, own });
  }
  allEntries.sort((a, b) => order[a.state] - order[b.state] || a.name.localeCompare(b.name));
  const filtered = cat.id === 'all' ? allEntries : allEntries.filter((e) => e.cat === cat.id);

  const grid = document.createElement('div');
  grid.className = 'wk-garage-grid';
  for (const e of filtered) {
    const el = document.createElement('div');
    el.className = 'garage-item' + (e.t === 'vehicle' ? ' vehicle-item' : '');
    if (e.t === 'vehicle') {
      const { v, owned, eligible } = e;
      el.classList.toggle('maxed', owned);
      el.classList.toggle('locked', !owned && !eligible);
      const vhead = document.createElement('div');
      vhead.className = 'garage-item-head';
      const name = document.createElement('strong');
      name.textContent = v.name;
      const vIconWrap = iconSquare(v.id);
      vhead.append(vIconWrap, name);
      const wdef = weapons.find((w) => w.id === v.weapon);
      attachTooltip(vIconWrap, {
        title: v.name,
        sections: [
          { text: v.desc || 'No description available.' },
          { label: 'Starting Weapon', text: wdef ? wdef.name : 'None' },
          { label: 'Status', text: owned ? 'Owned' : eligible ? 'Available for purchase' : 'Locked' },
          { label: 'Price', text: eligible && v.price ? `${v.price?.toLocaleString()} Scrap` : 'Not available' },
        ],
      });
      const d = document.createElement('small');
      d.textContent = owned ? 'Owned' : eligible ? (wdef ? wdef.name : 'Weapon') : requirement(v);
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = owned ? 'OWNED' : eligible ? `${v.price?.toLocaleString()} SCRAP` : 'LOCKED';
      b.disabled = owned || !eligible || (!owned && profile.scrap < v.price);
      const btnDesc = owned
        ? 'This vehicle is already owned.'
        : eligible && profile.scrap >= v.price
          ? 'Click to purchase this vehicle.'
        : eligible
          ? 'Not enough Scrap to purchase.'
          : 'Locked — complete requirements to unlock.';
      attachTooltip(b, {
        title: v.name,
        sections: [
          { text: btnDesc },
          { label: 'Starting Weapon', text: wdef ? wdef.name : 'None' },
        ],
      }, { touch: true });
      b.addEventListener('click', () => {
        if (!owned) {
          showConfirmModal({
            title: `Purchase ${v.name}`,
            message: `Spend ${v.price?.toLocaleString()} Scrap to add ${v.name} to your Garage?`,
            confirmLabel: 'Purchase',
            onConfirm: () => {
              if (!buyVehicle(profile, v.id)) return;
              profile.selected = v.id;
              api.ui('purchase');
              api.persist();
              renderGarageBody(body, profile, cat, api, showConfirmModal);
            },
          });
          return;
        }
        profile.selected = v.id;
        api.ui('vehicle_select');
        api.persist();
        renderGarageBody(body, profile, cat, api, showConfirmModal);
      });
      el.append(vhead, d, b);
    } else {
      const { g, n, gate, own } = e;
      const isDis = profile.disabled.includes(g.id);
      el.classList.toggle('maxed', own);
      el.classList.toggle('disabled', n > 0 && isDis);
      el.classList.toggle('locked', !own && gate && !gate.met);
      const top = document.createElement('div');
      top.className = 'garage-item-top';
      const ghead = document.createElement('div');
      ghead.className = 'garage-item-head';
      const name = document.createElement('strong');
      name.textContent = g.slot ? g.name : `${g.name} ${n}/${g.max}`;
      const gIconWrap = iconSquare(g.id);
      ghead.append(gIconWrap, name);
      attachTooltip(gIconWrap, {
        title: g.name,
        sections: [
          { label: 'Type', text: g.slot ? `${g.slot.charAt(0).toUpperCase() + g.slot.slice(1)} Slot` : 'Stat Upgrade' },
          { label: 'Rank', text: `${n}/${g.max}` },
          { label: 'Cost', text: gate && !gate.met ? 'Requirement not met' : `${cost(g, n).toLocaleString()} Scrap` },
          { label: 'Status', text: own ? 'Owned' : gate && !gate.met ? 'Locked' : 'Available' },
        ],
      }, { touch: true });
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'garage-toggle';
      toggle.textContent = isDis ? 'OFF' : 'ON';
      toggle.disabled = !n;
      attachTooltip(toggle, {
        title: isDis ? 'Disabled' : 'Enabled',
        sections: [
          { text: isDis ? 'This upgrade is disabled and will not apply to your next run.' : 'This upgrade is enabled and applies to your next run.' },
          { label: 'Click to toggle', text: isDis ? 'Enable' : 'Disable' },
        ],
      }, { touch: true });
      toggle.addEventListener('click', () => {
        profile.disabled = isDis ? profile.disabled.filter((x) => x !== g.id) : [...profile.disabled, g.id];
        api.ui(isDis ? 'toggle_on' : 'toggle_off');
        api.persist();
        renderGarageBody(body, profile, cat, api, showConfirmModal);
      });
      top.append(ghead, toggle);
      let pips = null;
      if (!g.slot && g.max > 1) {
        pips = document.createElement('div');
        pips.className = 'wk-rank-pips';
        for (let i = 0; i < g.max; i++) {
          const pip = document.createElement('span');
          pip.className = 'wk-rank-pip' + (i < n ? ' is-filled' : '');
          pips.append(pip);
        }
      }
      const d = document.createElement('small');
      if (g.slot) {
        d.textContent = `+1 ${g.slot === 'weapon' ? 'Weapon' : 'Equipment'} slot${own ? ' · Owned' : ''}`;
      } else {
        const totalVal = Number((g.delta * n).toFixed(3));
        d.textContent = `${g.delta > 0 ? '+' : ''}${g.delta}/rank${n > 0 ? ` · ${totalVal > 0 ? '+' : ''}${totalVal} total` : ''}`;
      }
      const b = document.createElement('button');
      b.type = 'button';
      if (n >= g.max) b.textContent = 'MAX';
      else if (gate && !gate.met) b.textContent = 'LOCKED';
      else b.append(iconSquare('scrap'), document.createTextNode(' ' + cost(g, n).toLocaleString()));
      b.disabled = n >= g.max || profile.scrap < cost(g, n) || (gate && !gate.met);
      const btnDesc = n >= g.max
        ? 'This upgrade is at maximum rank.'
        : gate && !gate.met
          ? 'Requirement not met. Complete prerequisite to unlock.'
          : profile.scrap < cost(g, n)
            ? 'Not enough Scrap to purchase.'
            : 'Click to purchase this upgrade.';
      attachTooltip(b, {
        title: g.name,
        sections: [
          { text: btnDesc },
          { label: 'Rank', text: `${n}/${g.max}` },
          { label: 'Cost', text: `${cost(g, n).toLocaleString()} Scrap` },
        ],
      }, { touch: true });
      b.addEventListener('click', () => {
        if (buy(profile, g.id)) {
          api.ui('purchase');
          api.persist();
          renderGarageBody(body, profile, cat, api, showConfirmModal);
        } else api.ui('invalid');
      });
      if (pips) el.append(top, pips, d, b);
      else el.append(top, d, b);
    }
    grid.append(el);
  }
  body.append(grid);
}

function renderUnlocksBody(body, profile, unlockFilter, api) {
  body.replaceChildren();
  const rows = unlockRows(profile);
  const totals = boardSummary(rows);

  const statusPills = document.createElement('div');
  statusPills.className = 'wk-seg-pills';
  for (const [id, label] of [
    ['all', 'All'],
    ['ready', 'Ready'],
    ['locked', 'Locked'],
    ['complete', 'Done'],
  ]) {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'wk-seg-pill chamfer-sm' + (unlockFilter.status === id ? ' is-active' : '');
    pill.textContent = label;
    const pillDesc = {
      all: 'Show all unlocks regardless of status.',
      ready: 'Show only unlocks available to purchase.',
      locked: 'Show only unlocks not yet available.',
      complete: 'Show only owned/completed unlocks.',
    }[id];
    attachTooltip(pill, {
      title: label,
      sections: [{ text: pillDesc }],
    }, { touch: true });
    pill.addEventListener('click', () => {
      unlockFilter.status = id;
      api.ui('tab_change');
      renderUnlocksBody(body, profile, unlockFilter, api);
    });
    statusPills.append(pill);
  }

  const hostWrap = document.createElement('div');
  hostWrap.className = 'wk-unlock-host';
  const host = document.createElement('div');
  renderUnlockBoard(host, profile, unlockFilter, () => renderUnlocksBody(body, profile, unlockFilter, api));
  hostWrap.append(host);
  body.append(statusPills, hostWrap);
}

function renderJournalBody(body, profile, jTab) {
  body.replaceChildren();
  const grid = document.createElement('div');
  grid.className = 'wk-journal-grid';

  if (jTab === 'recipes') {
    for (const r of recipes) {
      const v = journalRecipeView(profile, r);
      const row = document.createElement('div');
      row.className = 'journal-row journal-recipe-row ' + (v.unlocked ? 'unlocked' : 'locked');
      const nameLine = document.createElement('div');
      nameLine.className = 'journal-recipe-line';
      nameLine.append(iconSquare(v.result.icon), document.createTextNode(v.result.name));
      row.append(nameLine);
      if (v.result.desc) {
        const desc = document.createElement('div');
        desc.className = 'journal-desc';
        desc.textContent = v.result.desc;
        row.append(desc);
      }
      const recipeLine = document.createElement('div');
      recipeLine.className = 'journal-recipe-line';
      const recipeLabel = document.createElement('div');
      recipeLabel.className = 'journal-recipe';
      const rLabel = document.createElement('span');
      rLabel.className = 'journal-label';
      rLabel.textContent = 'Recipe ';
      recipeLabel.append(rLabel);
      v.ingredients.forEach((ing, ingIdx) => {
        const part = document.createElement('span');
        part.className = 'journal-formula-part';
        part.title = ing.available ? `${ing.name} (Rank ${ing.rank})` : 'Locked';
        part.append(iconSquare(ing.icon));
        recipeLabel.append(part);
        if (ingIdx < v.ingredients.length - 1) {
          const plus = document.createElement('span');
          plus.className = 'journal-formula-plus';
          plus.textContent = '+';
          recipeLabel.append(plus);
        }
      });
      recipeLine.append(recipeLabel);
      row.append(recipeLine);
      grid.append(row);
    }
  } else if (jTab === 'weapons') {
    const poolInfo = document.createElement('p');
    poolInfo.className = 'journal-note';
    poolInfo.textContent = `${weaponPool(profile).length} base weapons in pool · ${profile.discovered.length} discovered · ${profile.advanced.length} unlocked`;
    grid.append(poolInfo);
    for (const w of weapons) {
      const v = journalWeaponView(profile, w);
      const row = document.createElement('div');
      row.className = 'journal-row journal-icon-row journal-weapon-row ' + (v.unlocked ? 'unlocked' : 'locked');
      const name = document.createElement('strong');
      name.textContent = v.name;
      const vIconWrap = iconSquare(v.icon);
      row.append(vIconWrap, name);
      attachTooltip(vIconWrap, {
        title: v.name,
        sections: [
          { text: v.desc || 'No description available.' },
          { label: 'Behavior', text: `Behavior: ${v.behavior}` },
          { label: 'Rank', text: `Max ${v.maxRank} · Overclock +${v.overclockRanks} at Lv ${v.overclockLevel}` },
        ],
      }, { touch: true });
      if (v.desc) {
        const desc = document.createElement('span');
        desc.className = 'journal-desc-inline';
        desc.textContent = v.desc;
        row.append(desc);
      }
      const rank = document.createElement('small');
      rank.className = 'journal-rank';
      rank.textContent = `Max rank ${v.maxRank} · Overclock +${v.overclockRanks} at Lv ${v.overclockLevel}`;
      row.append(rank);

      const details = document.createElement('details');
        details.className = 'wk-prereq-details';
        const summary = document.createElement('summary');
        summary.textContent = `▸ Compatible Equipment (${v.modifiers.length})`;
        details.addEventListener('toggle', () => {
          summary.textContent = `${details.open ? '▾' : '▸'} Compatible Equipment (${v.modifiers.length})`;
        });
        details.append(summary);
        const iconWrap = document.createElement('div');
        iconWrap.className = 'wk-prereq-icons';
        v.modifiers.forEach((m) => iconWrap.append(iconSquare(m.icon)));
        details.append(iconWrap);
        row.append(details);
      grid.append(row);
    }
  } else if (jTab === 'equipment') {
    for (const e of equipment) {
      const v = journalEquipmentView(profile, e);
      const row = document.createElement('div');
      row.className = 'journal-row journal-icon-row journal-equipment-row ' + (v.unlocked ? 'unlocked' : 'locked');
      const name = document.createElement('strong');
      name.textContent = v.name;
      const desc = document.createElement('span');
      desc.className = 'journal-desc-inline';
      desc.textContent = v.desc;
      const rank = document.createElement('small');
      rank.className = 'journal-rank';
      rank.textContent = `Max rank ${v.maxRank}`;
      row.append(name, desc, rank);
      const eIconWrap = iconSquare(v.icon);
      row.insertBefore(eIconWrap, name);
      attachTooltip(eIconWrap, {
        title: v.name,
        sections: [
          { text: v.desc || 'No description available.' },
          { label: 'Max Rank', text: String(v.maxRank) },
          { label: 'Prerequisites', text: v.prerequisites?.length > 0 ? v.prerequisites.map((p) => p.name || p.id).join(', ') : 'Requires an unlocked compatible weapon' },
        ],
      }, { touch: true });
      if (v.requirement) {
        const details = document.createElement('details');
        details.className = 'wk-prereq-details';
        const summary = document.createElement('summary');
        const count = v.prerequisites.length;
        summary.textContent = count > 0
          ? `▸ Compatible Weapons (${count})`
          : '▸ Requires an unlocked compatible weapon';
        details.addEventListener('toggle', () => {
          if (count > 0) {
            summary.textContent = `${details.open ? '▾' : '▸'} Compatible Weapons (${count})`;
          }
        });
        details.append(summary);
        if (count > 0) {
          const iconWrap = document.createElement('div');
          iconWrap.className = 'wk-prereq-icons';
          v.prerequisites.forEach((pr) => {
            const prIconWrap = iconSquare(pr.icon);
            iconWrap.append(prIconWrap);
            attachTooltip(prIconWrap, {
              title: pr.name || pr.id,
              sections: [
                { label: 'Weapon', text: pr.name || pr.id },
              ],
            }, { touch: true });
          });
          details.append(iconWrap);
        }
        row.append(details);
      }
      grid.append(row);
    }
  } else if (jTab === 'vehicles') {
    for (const v of vehicles) {
      const owned = isUnlocked(profile, v);
      const w = weapons.find((x) => x.id === v.weapon);
      const p = document.createElement('div');
      p.className = 'journal-row journal-icon-row' + (owned ? ' unlocked' : ' locked');
      if (!owned) {
        p.append(iconSquare('lock'));
        const q = document.createElement('span');
        q.textContent = '???';
        q.className = 'journal-name';
        p.append(q);
      } else {
        const t = document.createElement('span');
        t.textContent = v.name;
        t.className = 'journal-name';
        const vIconWrap = iconSquare(v.id);
        p.append(vIconWrap, t);
        attachTooltip(vIconWrap, {
          title: v.name,
          sections: [
            { text: v.desc || 'No description available.' },
            { label: 'Starting Weapon', text: (weapons.find((x) => x.id === v.weapon)?.name) || 'None' },
          ],
        }, { touch: true });
      }
      grid.append(p);
      if (w) {
        const wIconWrap = iconSquare(w.id);
        p.append(wIconWrap);
        attachTooltip(wIconWrap, {
          title: w.name,
          sections: [
            { text: w.desc || 'No description available.' },
            { label: 'Behavior', text: `Behavior: ${w.behavior}` },
          ],
        }, { touch: true });
      }
      grid.append(p);
    }
  } else if (jTab === 'stages') {
    const orderedStages = [...stages].sort((a, b) => STAGE_ORDER.indexOf(a.id) - STAGE_ORDER.indexOf(b.id));
    for (const st of orderedStages) {
      for (const m of modes) {
        const hist = profile.history.filter((h) => h.stage === st.id && h.mode === m.id);
        const completed = hist.some((h) => h.victory);
        const bestWrecks = Math.max(0, ...hist.map((h) => h.kills || 0));
        const bestScrap = Math.max(0, ...hist.map((h) => h.scrap || 0));
        const p = document.createElement('div');
        p.className = 'journal-row journal-stage-row ' + (completed ? 'completed' : '');
        const l1 = document.createElement('div');
        l1.className = 'journal-row-journal-icon-row';
        l1.style.display = 'flex';
        l1.style.alignItems = 'center';
        l1.style.gap = '6px';
        const stIconWrap = iconSquare(st.id === 'gridlock' ? 'stage-gridlock' : st.id);
        l1.append(stIconWrap, document.createTextNode(st.name));
        attachTooltip(stIconWrap, {
          title: st.name,
          sections: [
            { text: st.desc || 'No description available.' },
            { label: 'Duration', text: `${Math.round(st.duration / 60)} minutes` },
            { label: 'Pressure', text: `${st.pressure}×` },
          ],
        }, { touch: true });
        const l2 = document.createElement('div');
        l2.style.display = 'flex';
        l2.style.alignItems = 'center';
        l2.style.gap = '6px';
        const mIconWrap = iconSquare(m.id);
        l2.append(mIconWrap, document.createTextNode(m.name));
        attachTooltip(mIconWrap, {
          title: m.name,
          sections: [
            { text: m.endless ? 'No time limit. Run until defeated.' : `Stage clock runs at ${m.clock}× speed.` },
            { label: 'Speed', text: m.speed > 1 ? `${m.speed}× vehicle speed` : 'Normal speed' },
            { label: 'Threat', text: m.threat > 0 ? `${Math.round(m.threat * 100)}% higher enemy HP/speed` : 'Normal threat' },
            { label: 'Slots', text: m.slots === 1 ? 'One weapon slot' : `${m.slots} weapon slots` },
          ],
        }, { touch: true });
        const stats = document.createElement('small');
        stats.className = 'journal-stage-stats';
        stats.textContent = `${completed ? 'COMPLETED' : 'Not completed'} • Best wrecks: ${bestWrecks.toLocaleString()} • Best scrap: ${bestScrap.toLocaleString()}`;
        p.append(l1, l2, stats);
        grid.append(p);
      }
    }
  } else if (jTab === 'history') {
    if (!profile.history.length) {
      const p = document.createElement('p');
      p.textContent = 'No completed runs yet.';
      grid.append(p);
    }
    for (const run of profile.history) {
      const p = document.createElement('div');
      p.className = 'journal-row history-row';
      const vName = vehicles.find((v) => v.id === run.vehicle)?.name || run.vehicle;
      const tStr = `${Math.floor(run.time / 60)}:${String(run.time % 60).padStart(2, '0')}`;
      p.innerHTML = `<strong>${vName}</strong><span>${tStr}</span><span>${run.kills.toLocaleString()} wrecks</span><span>+${run.scrap.toLocaleString()} Scrap</span>${run.victory ? '<span class="victory-tag">VICTORY</span>' : ''}`;
      grid.append(p);
    }
  }

  body.append(grid);
}

function renderHelpBody(body, cat) {
  body.replaceChildren();
  if (cat.id === 'basics') {
    const grid = document.createElement('div');
    grid.className = 'wk-htp-grid';
    for (const [num, heading, desc] of [
      ['01', 'Drive', 'WASD or arrows to steer. On touch or mouse, press and hold a point on the road to steer toward it. Vehicles accelerate, brake and turn over time.'],
      ['02', 'Boost', 'Hold Shift or the Nitro button while steering. Nitro drains during boost and recovers when you stop boosting.'],
      ['03', 'Wreck & Collect', 'Weapons fire automatically. Drive near dropped XP to attract it. Avoid enemy contact, explosive warnings and road hazards.'],
      ['04', 'Build & Evolve', 'Choose upgrades when you level up. Max out any one ingredient in an evolution recipe to unlock it at settlement. In a later run, max every ingredient and collect a salvage crate after 5 minutes.'],
      ['05', 'Return to Garage', 'Earn Scrap from runs, spend it on finite Garage upgrades, and unlock vehicles and stages.'],
    ]) {
      const card = document.createElement('article');
      card.className = 'wk-htp-card chamfer-sm';
      card.innerHTML = `<span class="wk-htp-num">${num}</span><h3>${heading}</h3><p>${desc}</p>`;
      grid.append(card);
    }
    const actions = document.createElement('div');
    actions.className = 'wk-htp-actions';
    actions.style.marginTop = '12px';
    const practice = document.createElement('button');
    practice.type = 'button';
    practice.className = 'wk-btn-confirm chamfer-sm';
    practice.textContent = 'Start Training Circuit';
    practice.addEventListener('click', () => {
      if (api.hasActiveRun()) {
        showConfirmModal({
          title: 'Start Training Circuit?',
          message: 'Your current active run will be settled and ended.',
          confirmLabel: 'Start Training',
          onConfirm: () => api.startTraining(),
        });
        return;
      }
      api.startTraining();
    });
    actions.append(practice);
    body.append(grid, actions);
  } else if (cat.id === 'combat') {
    const grid = document.createElement('div');
    grid.className = 'wk-htp-grid';
    for (const [num, heading, desc] of [
      ['01', 'Overclocking', 'Base weapons cap at Rank 8. Reaching Level 25 unlocks Overclock, pushing weapons even further for late-stage pressure.'],
      ['02', 'Unlocking Evolutions', 'Max out any single ingredient in a recipe during a run to unlock that evolution at settlement. Check Journal → Evolutions to plan builds.'],
      ['03', 'Triggering Evolutions', 'In a later run, max every ingredient in an unlocked recipe and pick up an evolution-capable salvage crate (drops after 5 minutes).'],
      ['04', 'Status Combos', 'Oil & fire spread slick damage zones, cold chills and shatters frozen targets, and shock chains between nearby traffic.'],
      ['05', 'Telegraphs & Bosses', 'Red lanes mark committed charges. Amber/purple rings warn of bombs, mortars, or Nitro-jamming pulses. Dodging beats tanking.'],
      ['06', 'XP & Salvage Crates', 'Stay close to dropped XP orbs to magnet them in. Purple elite crates can carry evolutions; gold crates carry upgrades & Scrap.'],
    ]) {
      const card = document.createElement('article');
      card.className = 'wk-htp-card chamfer-sm';
      card.innerHTML = `<span class="wk-htp-num">${num}</span><h3>${heading}</h3><p>${desc}</p>`;
      grid.append(card);
    }
    body.append(grid);
  } else if (cat.id === 'enemies') {
    const wrap = document.createElement('div');
    wrap.className = 'wk-htp-enemies';
    const guide = renderEnemyGuide();
    guide.open = true;
    wrap.append(guide);
    body.append(wrap);
  }
}

function renderOptionsBody(body, cat, api, confirmResetPending) {
  body.replaceChildren();
  const profile = api.getProfile();
  if (cat.id === 'audio') {
    const settings = api.getAudioSettings();
    const stack = document.createElement('div');
    stack.className = 'wk-options-stack';

    const makeSlider = (key, label) => {
      const row = document.createElement('div');
      row.className = 'wk-opt-slider-row chamfer-sm';
      const lbl = document.createElement('label');
      lbl.textContent = label;
      const input = document.createElement('input');
      input.type = 'range';
      input.min = '0';
      input.max = '100';
      input.step = '1';
      input.value = String(Math.round((settings[key] ?? 0.5) * 100));
      const val = document.createElement('span');
      val.className = 'wk-opt-val';
      val.textContent = `${input.value}%`;
      const sliderDesc = {
        master: 'Overall volume of all audio.',
        engine: 'Engine rumble, acceleration, and vehicle audio.',
        effects: 'Weapon fire, explosions, impacts, and collision sounds.',
        music: 'Background stage music.',
        environment: 'Wind, rain, road surface, and ambient traffic noise.',
        interface: 'Menu clicks, confirm/cancel, and UI feedback.',
        voice: 'Computer voice announcements and callouts.',
      }[key];
      attachTooltip(lbl, {
        title: label,
        sections: [{ text: sliderDesc }],
      }, { touch: true });
      input.addEventListener('input', () => {
        val.textContent = `${input.value}%`;
        const next = { ...api.getAudioSettings(), [key]: Number(input.value) / 100 };
        api.setAudioSettings(next);
      });
      row.append(lbl, input, val);
      return row;
    };

    stack.append(makeSlider('master', 'Master Volume'));
    const grid = document.createElement('div');
    grid.className = 'wk-opt-grid';
    for (const [k, l] of [
      ['engine', 'Engine'],
      ['effects', 'Effects'],
      ['music', 'Music'],
      ['environment', 'Environment'],
      ['interface', 'Interface'],
      ['voice', 'Computer Voice'],
    ]) {
      grid.append(makeSlider(k, l));
    }
    stack.append(grid);

    const makeToggle = (key, label, desc) => {
      const isOn = Boolean(api.getAudioSettings()[key]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wk-opt-toggle chamfer-sm' + (isOn ? ' is-on' : '');
      btn.innerHTML = `<div><strong>${label}</strong><small>${desc}</small></div><span class="wk-switch-pill">${isOn ? 'ON' : 'OFF'}</span>`;
      btn.addEventListener('click', () => {
        const cur = Boolean(api.getAudioSettings()[key]);
        api.setAudioSettings({ ...api.getAudioSettings(), [key]: !cur });
        api.ui(!cur ? 'toggle_on' : 'toggle_off');
        renderOptionsBody(body, cat, api);
      });
      return btn;
    };

    const toggles = document.createElement('div');
    toggles.className = 'wk-opt-grid';
    toggles.append(
      makeToggle('announcements', 'Onboard Announcements', 'Voice callouts for evolutions and warnings.'),
      makeToggle('muted', 'Mute All', 'Silence all game audio output.'),
    );
    stack.append(toggles);

    const previewBar = document.createElement('div');
    previewBar.className = 'wk-opt-preview-bar chamfer-sm';
    const pills = document.createElement('div');
    pills.className = 'wk-seg-pills';
    for (const [val, txt] of [
      ['engine', 'Engine'],
      ['effects', 'FX'],
      ['environment', 'Env'],
      ['interface', 'UI'],
      ['voice', 'Voice'],
      ['music', 'Music'],
    ]) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'wk-seg-pill chamfer-sm' + (previewCat === val ? ' is-active' : '');
      pill.textContent = txt;
      pill.addEventListener('click', () => {
        previewCat = val;
        for (const p of pills.children) p.classList.remove('is-active');
        pill.classList.add('is-active');
      });
      pills.append(pill);
    }
    const pRight = document.createElement('div');
    pRight.style.display = 'flex';
    pRight.style.alignItems = 'center';
    pRight.style.gap = '10px';
    const status = document.createElement('span');
    status.className = 'wk-opt-preview-status';
    const eq = document.createElement('span');
    eq.className = 'wk-eq';
    eq.hidden = true;
    eq.innerHTML = '<i></i><i></i><i></i><i></i>';
    let eqTimer = null;
    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'wk-btn-confirm chamfer-sm';
    playBtn.textContent = 'Play Preview';
    playBtn.addEventListener('click', async () => {
      const result = await api.previewAudio(previewCat);
      clearTimeout(eqTimer);
      if (result === 'loading') {
        eq.hidden = true;
        status.textContent = 'Loading — click again.';
      } else if (result === 'muted' || result === 'unavailable') {
        eq.hidden = true;
        status.textContent = 'Muted / unavailable.';
      } else {
        eq.hidden = false;
        status.textContent = 'Playing…';
        eqTimer = setTimeout(() => { eq.hidden = true; status.textContent = ''; }, 2800);
      }
    });
    pRight.append(eq, status, playBtn);
    previewBar.append(pills, pRight);
    stack.append(previewBar);

    body.append(stack);
  } else if (cat.id === 'controls') {
    const keybindDesc = {
      'Steer / Drive': 'WASD or Arrow Keys to steer, accelerate, and brake.',
      'Mouse / Touch Steer': 'Click and hold on the road to steer toward that point.',
      'Nitro Boost': 'Hold Shift to activate nitro boost for a burst of speed.',
      'Pause / Resume': 'Press Esc to pause or resume the current run.',
      'Menu Navigate': 'Use W / S or the scroll wheel to navigate menus.',
      'Menu Confirm / Back': 'Press Enter to confirm, Esc to go back.',
      'Perf Diagnostics': 'Press F3 to open the performance diagnostics overlay.',
    };

    const grid = document.createElement('div');
    grid.className = 'wk-opt-grid';
    for (const [action, keys] of [
      ['Steer / Drive', 'WASD or Arrow Keys'],
      ['Mouse / Touch Steer', 'Click & Hold Road'],
      ['Nitro Boost', 'Shift'],
      ['Pause / Resume', 'Esc'],
      ['Menu Navigate', 'W / S  or  Wheel'],
      ['Menu Confirm / Back', 'Enter  /  Esc'],
      ['Perf Diagnostics', 'F3'],
    ]) {
      const card = document.createElement('div');
      card.className = 'wk-keybind-card chamfer-sm';
      card.innerHTML = `<span>${action}</span><kbd>${keys}</kbd>`;
      attachTooltip(card, {
        title: action,
        sections: [{ text: keybindDesc[action] }],
      }, { touch: true });
      grid.append(card);
    }
    body.append(grid);
  } else {
    const stack = document.createElement('div');
    stack.className = 'wk-options-stack';

    const tutCard = document.createElement('div');
    tutCard.className = 'wk-htp-card chamfer-sm';
    tutCard.innerHTML = '<h3>Tutorial Prompts</h3><p>Re-enable guided in-run callouts for steering, Nitro boost, and XP collection.</p>';
    const tutRow = document.createElement('div');
    tutRow.className = 'wk-htp-actions';
    tutRow.style.marginTop = '12px';
    const replay = document.createElement('button');
    replay.type = 'button';
    replay.className = 'wk-btn-back chamfer-sm';
    replay.textContent = 'Enable Tutorial Prompts';
    replay.addEventListener('click', () => {
      api.enableTutorial();
      replay.textContent = '✓ Tutorial Prompts Enabled';
    });
    tutRow.append(replay);
    tutCard.append(tutRow);
    stack.append(tutCard);

    const camCard = document.createElement('div');
    camCard.className = 'wk-htp-card chamfer-sm';
    camCard.innerHTML = '<h3>Camera Mode</h3><p>Experimental third-person follow camera that orbits behind your vehicle like a racing-game chase cam.</p>';
    const camRow = document.createElement('div');
    camRow.className = 'wk-htp-actions';
    camRow.style.marginTop = '12px';
    const camBtn = document.createElement('button');
    camBtn.type = 'button';
    camBtn.className = 'wk-opt-toggle chamfer-sm' + (profile.cameraMode === 'follow' ? ' is-on' : '');
    camBtn.innerHTML = `<div><strong>Follow Camera</strong><small>Third-person chase cam (experimental)</small></div><span class="wk-switch-pill">${profile.cameraMode === 'follow' ? 'ON' : 'OFF'}</span>`;
    camBtn.addEventListener('click', () => {
      profile.cameraMode = profile.cameraMode === 'follow' ? 'fixed' : 'follow';
      api.persist();
      camBtn.className = 'wk-opt-toggle chamfer-sm' + (profile.cameraMode === 'follow' ? ' is-on' : '');
      camBtn.querySelector('.wk-switch-pill').textContent = profile.cameraMode === 'follow' ? 'ON' : 'OFF';
      renderOptionsBody(body, cat, api);
    });
    camRow.append(camBtn);
    camCard.append(camRow);
    stack.append(camCard);

    const makeCamSlider = (key, label, min, max, defaultVal) => {
      const row = document.createElement('div');
      row.className = 'wk-opt-slider-row chamfer-sm';
      row.style.marginTop = '10px';
      const lbl = document.createElement('label');
      lbl.textContent = label;
      const input = document.createElement('input');
      input.type = 'range';
      input.min = '0';
      input.max = '100';
      input.step = '1';
      const pct = Math.round(((profile[key] ?? defaultVal) - min) / (max - min) * 100);
      input.value = String(pct);
      const val = document.createElement('span');
      val.className = 'wk-opt-val';
      val.textContent = String(Math.round((profile[key] ?? defaultVal) * 10) / 10);
      input.addEventListener('input', () => {
        const pct = Number(input.value);
        const v = min + (pct / 100) * (max - min);
        profile[key] = Math.round(v * 10) / 10;
        val.textContent = String(profile[key]);
        api.persist();
      });
      row.append(lbl, input, val);
      return row;
    };

    stack.append(
      makeCamSlider('cameraDistance', 'Follow Distance', 4, 40, 13),
      makeCamSlider('cameraHeight', 'Camera Height (Pitch)', 2, 20, 8),
      makeCamSlider('cameraRotLag', 'Rotational Lag', 1, 30, 10),
      makeCamSlider('cameraLinLag', 'Linear Lag', 1, 30, 10),
    );

    const danger = document.createElement('div');
    danger.className = 'wk-htp-card is-danger chamfer-sm';
    danger.innerHTML = '<h3>Reset All Progress</h3><p>Start as a new player. Permanently removes Scrap, purchases, unlocks, records, tutorial progress and audio preferences. Any active run is discarded.</p>';
    const row = document.createElement('div');
    row.className = 'wk-htp-actions';
    row.style.marginTop = '14px';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'wk-btn-back chamfer-sm';
    resetBtn.style.borderColor = '#dc2626';
    resetBtn.style.color = '#fca5a5';
    resetBtn.textContent = confirmResetPending ? 'Click Again to Confirm Reset' : 'Reset All Progress';
    resetBtn.addEventListener('click', () => {
      if (!confirmResetPending) {
        confirmResetPending = true;
        renderOptionsBody(body, cat, api);
        return;
      }
      if (!resetWreckoning(localStorage)) {
        document.querySelector('#save-status').textContent = 'Reset failed: local storage unavailable.';
        return;
      }
      location.reload();
    });
    row.append(resetBtn);
    if (confirmResetPending) {
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'wk-btn-back chamfer-sm';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.addEventListener('click', () => {
        confirmResetPending = false;
        renderOptionsBody(body, cat, api);
      });
      row.append(cancelBtn);
    }
    danger.append(row);
    stack.append(danger);

    body.append(stack);
  }
}

const GARAGE_CATS = [
  { id: 'all', name: 'All Items', accent: '#e8a849' },
  { id: 'stat', name: 'Stat Upgrades', accent: '#38bdf8' },
  { id: 'vehicle', name: 'Vehicles', accent: '#f97316' },
  { id: 'slot', name: 'Slots', accent: '#c084fc' },
];

const JOURNAL_CATS = [
  { id: 'recipes', name: 'Evolutions', accent: '#e8a849', sub: 'Max out any one ingredient in a run to unlock an evolution at settlement.' },
  { id: 'weapons', name: 'Weapons', accent: '#ef4444', sub: 'Base weapons, overclock caps, and compatible modifiers.' },
  { id: 'equipment', name: 'Equipment', accent: '#38bdf8', sub: 'Equipment unlocks once a compatible weapon is unlocked.' },
  { id: 'vehicles', name: 'Vehicles', accent: '#f97316', sub: 'Unlocked and discovered rigs with their starting weapons.' },
  { id: 'stages', name: 'Stages', accent: '#84cc16', sub: 'Stage and mode combinations with your best completion stats.' },
  { id: 'history', name: 'History', accent: '#c084fc', sub: 'Recent run logs, wrecks, scrap earned, and victories.' },
];

const HTP_CATS = [
  { id: 'basics', name: 'Basics', accent: '#e8a849', sub: 'Core highway combat & progression loop.' },
  { id: 'combat', name: 'Combat & Evolutions', accent: '#38bdf8', sub: 'Overclocking, evolutions, statuses & telegraphs.' },
  { id: 'enemies', name: 'Enemy Field Guide', accent: '#ef4444', sub: 'Hostile traffic archetypes & threat notes.' },
];

const OPTIONS_CATS = [
  { id: 'audio', name: 'Audio', accent: '#e8a849', sub: 'Mix levels, voice announcements, and live preview.' },
  { id: 'controls', name: 'Controls', accent: '#c084fc', sub: 'Keyboard, mouse, and touch steering reference.' },
  { id: 'save', name: 'Save Data', accent: '#f87171', sub: 'Manage tutorial prompts and local progression.' },
];

// Per-vehicle stat definitions used for computing averages and "most different from average" summary bars.
// Each entry: id, short label, icon id, and a compute function returning the raw numeric value.
const STAT_DESC = {
  hp: 'Maximum vehicle health. Wrecks at 0.',
  armor: 'Reduces incoming damage. Armor absorbs hits before HP.',
  recovery: 'HP regenerated per second while not taking damage.',
  acceleration: 'How quickly the vehicle reaches top speed.',
  topSpeed: 'Maximum forward velocity.',
  braking: 'Deceleration rate when not accelerating.',
  turning: 'Maximum steering angle per second (degrees). Higher = sharper corners.',
  grip: 'Traction limit. Lower = more drift and slide.',
  mass: 'Affects ramming force and collision momentum. Heavier = harder hits.',
  nitroCapacity: 'Total boost fuel capacity.',
  nitroEfficiency: 'Boost fuel consumed per second while boosting.',
  nitroRecharge: 'Boost fuel recovered per second when not boosting.',
  boostPower: 'Additional thrust while nitro is active.',
  shutdownDelay: 'Seconds before the engine cuts off after stopping.',
  crankDuration: 'Seconds to crank the engine back on after stalling.',
  firepower: 'Weapon damage multiplier.',
  cooldown: 'Weapon cooldown reduction (lower = faster fire).',
  amount: 'Number of projectiles per shot.',
  velocity: 'Projectile travel speed.',
  duration: 'Effect duration in seconds.',
  area: 'Weapon blast radius.',
  ramPower: 'Damage dealt when ramming enemies.',
  impactResistance: 'Reduces damage taken from collisions.',
  magnet: 'Radius at which XP and scrap are auto-collected.',
  luck: 'Chance for bonus drops from wrecked enemies.',
  growth: 'XP gain multiplier from all sources.',
  greed: 'Scrap gain multiplier from all sources.',
  threat: 'Enemy aggression and spawn rate multiplier.',
  density: 'Number of enemies spawned per wave.',
  revival: 'Extra lives. Respawn once per life on wreck.',
  reroll: 'Number of upgrade re-rolls per level-up.',
  skip: 'Number of upgrade options you can skip per level-up.',
  banish: 'Number of unwanted upgrades you can banish per run.',
  weaponSlots: 'Number of weapon slots equipped.',
  equipmentSlots: 'Number of equipment slots equipped.',
  size: 'Vehicle hitbox size multiplier. Larger = easier to hit.',
};
const STAT_DEFS = [
  { id: 'hp', short: 'HP', icon: 'health', compute: (p, v, g) => Math.round((baseStats.hp || 100) + (v.bonus.hp || 0) + (g.hp || 0)) },
  { id: 'armor', short: 'Armor', icon: 'armor', compute: (p, v, g) => Math.round((v.bonus.armor || 0) + (g.armor || 0)) },
  { id: 'recovery', short: 'Regen', icon: 'regen', compute: (p, v, g) => parseFloat(((baseStats.recovery || 0) + (v.bonus.recovery || 0) + (g.recovery || 0)).toFixed(2)) },
  { id: 'acceleration', short: 'Accel', icon: 'acceleration', compute: (p, v, g) => parseFloat((handlingValues(v, g).acceleration + (g.acceleration || 0)).toFixed(1)) },
  { id: 'topSpeed', short: 'Speed', icon: 'velocity', compute: (p, v, g) => parseFloat((handlingValues(v, g).topSpeed + (g.speed || 0)).toFixed(1)) },
  { id: 'braking', short: 'Brake', icon: 'brakes', compute: (p, v, g) => parseFloat((handlingValues(v, g).braking + (g.braking || 0)).toFixed(1)) },
  { id: 'turning', short: 'Turn', icon: 'steering', compute: (p, v, g) => parseFloat((handlingValues(v, g).turning * (180 / Math.PI) + (g.turning || 0) * (180 / Math.PI)).toFixed(0)) },
  { id: 'grip', short: 'Grip', icon: 'tires', compute: (p, v, g) => parseFloat(((handlingValues(v, g).grip || 0) + (g.grip || 0)).toFixed(2)) },
  { id: 'mass', short: 'Mass', icon: 'weight', compute: (p, v, g) => parseFloat((traits(v.id).mass || 0).toFixed(2)) },
  { id: 'nitroCapacity', short: 'Nitro', icon: 'nitro-tank', compute: (p, v, g) => Math.max(10, 100 + (traits(v.id).nitroCapacity || 0) + (g.nitroCapacity || 0)) },
  { id: 'nitroEfficiency', short: 'N.Eff', icon: 'nitro-valve', compute: (p, v, g) => parseFloat(((traits(v.id).nitroEfficiency || 0) + (g.nitroEfficiency || 0)).toFixed(2)) },
  { id: 'nitroRecharge', short: 'N.Reg', icon: 'nitro-pump', compute: (p, v, g) => parseFloat(((traits(v.id).nitroRecharge || 0) + (g.nitroRecharge || 0)).toFixed(2)) },
  { id: 'boostPower', short: 'Boost', icon: 'boost-injector', compute: (p, v, g) => parseFloat((g.boostPower || 0).toFixed(2)) },
  { id: 'shutdownDelay', short: 'Idle', icon: 'starter-motor', compute: (p, v, g) => parseFloat(((ignitionTraits(v.id).shutdownDelay || 0) + (g.shutdownDelay || 0)).toFixed(1)) },
  { id: 'crankDuration', short: 'Crank', icon: 'starter-motor', compute: (p, v, g) => parseFloat(((ignitionTraits(v.id).crankDuration || 0) + (g.crankDuration || 0)).toFixed(2)) },
  { id: 'firepower', short: 'Power', icon: 'gun', compute: (p, v, g) => parseFloat((g.firepower || 0).toFixed(2)) },
  { id: 'cooldown', short: 'CD', icon: 'reload', compute: (p, v, g) => parseFloat((g.cooldown || 0).toFixed(2)) },
  { id: 'amount', short: 'Amt', icon: 'amount', compute: (p, v, g) => parseFloat((g.amount || 0).toFixed(0)) },
  { id: 'velocity', short: 'Vel', icon: 'velocity', compute: (p, v, g) => parseFloat((g.velocity || 0).toFixed(2)) },
  { id: 'duration', short: 'Dur', icon: 'duration', compute: (p, v, g) => parseFloat((g.duration || 0).toFixed(2)) },
  { id: 'area', short: 'Area', icon: 'area', compute: (p, v, g) => parseFloat((g.area || 0).toFixed(2)) },
  { id: 'ramPower', short: 'Ram', icon: 'ram-bumper', compute: (p, v, g) => parseFloat((g.ramPower || 0).toFixed(2)) },
  { id: 'impactResistance', short: 'ImpRes', icon: 'impact-cage', compute: (p, v, g) => parseFloat((g.impactResistance || 0).toFixed(2)) },
  { id: 'magnet', short: 'Mag', icon: 'magnet', compute: (p, v, g) => parseFloat((g.magnet || 0).toFixed(2)) },
  { id: 'luck', short: 'Luck', icon: 'luck', compute: (p, v, g) => parseFloat((g.luck || 0).toFixed(2)) },
  { id: 'growth', short: 'XP', icon: 'growth', compute: (p, v, g) => parseFloat((g.growth || 0).toFixed(2)) },
  { id: 'greed', short: 'Scrap', icon: 'greed', compute: (p, v, g) => parseFloat((g.greed || 0).toFixed(2)) },
  { id: 'threat', short: 'Threat', icon: 'threat', compute: (p, v, g) => parseFloat((g.threat || 0).toFixed(2)) },
  { id: 'density', short: 'Dens', icon: 'density', compute: (p, v, g) => parseFloat((g.density || 0).toFixed(0)) },
  { id: 'revival', short: 'Lives', icon: 'revival', compute: (p, v, g) => parseFloat((g.revival || 0).toFixed(0)) },
  { id: 'reroll', short: 'Reroll', icon: 'reroll', compute: (p, v, g) => parseFloat((g.reroll || 0).toFixed(0)) },
  { id: 'skip', short: 'Skip', icon: 'skip', compute: (p, v, g) => parseFloat((g.skip || 0).toFixed(0)) },
  { id: 'banish', short: 'Banish', icon: 'banish', compute: (p, v, g) => parseFloat((g.banish || 0).toFixed(0)) },
];

let previewCat = 'engine';

const STAGE_ORDER = ['training', 'dead-end', 'scrap-city', 'terminal', 'gridlock', 'final'];

export function createMenuController(api) {
  let homeIdx = 0;
  let lastHasResume = false;
  let garageCatIdx = 1; // Default to Stat Upgrades (less overwhelming than All Items)
  let htpCatIdx = 0;
  let optionsCatIdx = 0;
  let showAllStats = false;
  let confirmResetPending = false;
  let activeArc = null;
  let activeConfirm = null;
  let activeBack = null;
  let tildeHoldStart = 0;
  let tildeIndicator = null;
  let tildeInterval = null;
  let paintDebounce = null;
  function ensureTildeIndicator() {
    if (!tildeIndicator) {
      tildeIndicator = document.createElement('div');
      tildeIndicator.className = 'tilde-hold-indicator';
      tildeIndicator.style.position = 'fixed';
      tildeIndicator.style.top = '50%';
      tildeIndicator.style.left = '50%';
      tildeIndicator.style.transform = 'translate(-50%, -50%)';
      tildeIndicator.style.zIndex = '9999';
      tildeIndicator.style.padding = '16px 24px';
      tildeIndicator.style.background = 'rgba(8, 9, 11, 0.95)';
      tildeIndicator.style.border = '2px solid var(--wk-amber)';
      tildeIndicator.style.borderRadius = '8px';
      tildeIndicator.style.color = 'var(--wk-bone)';
      tildeIndicator.style.fontFamily = 'var(--wk-font-mono)';
      tildeIndicator.style.fontSize = '14px';
      tildeIndicator.style.letterSpacing = '0.2em';
      tildeIndicator.style.textTransform = 'uppercase';
      tildeIndicator.style.textAlign = 'center';
      tildeIndicator.style.display = 'none';
      document.body.appendChild(tildeIndicator);
    }
    return tildeIndicator;
  }

  const titleEl = document.getElementById('title');
  const wordmarkH1 = titleEl.querySelector('.title-brand h1');
  const headingEl = document.getElementById('menu-screen-heading');
  const subEl = document.getElementById('menu-screen-sub');
  const topRightEl = document.getElementById('menu-topbar-right');
  const dockLeftEl = document.getElementById('menu-dock-left');
  const contentEl = document.getElementById('menu-content');

  function setHeader({ heading = null, sub = '', isSub = false, isSplash = false }) {
    titleEl.classList.toggle('is-subscreen', isSub);
    titleEl.classList.toggle('is-title-splash', isSplash);
    titleEl.querySelector('.title-card')?.classList.toggle('home-screen', !isSub);
    if (heading) {
      wordmarkH1.hidden = true;
      headingEl.hidden = false;
      headingEl.textContent = heading;
    } else {
      wordmarkH1.hidden = false;
      headingEl.hidden = true;
    }
    subEl.textContent = sub;
  }

  function showConfirmModal({ title, message, confirmLabel = 'Confirm', danger = false, onConfirm }) {
    document.querySelector('.wk-confirm-backdrop')?.remove();
    const backdrop = document.createElement('div');
    backdrop.className = 'wk-confirm-backdrop';
    const dialog = document.createElement('div');
    dialog.className = 'wk-confirm-dialog' + (danger ? ' is-danger' : '');
    dialog.setAttribute('role', 'alertdialog');
    dialog.setAttribute('aria-modal', 'true');
    const h3 = document.createElement('h3');
    h3.textContent = title;
    const p = document.createElement('p');
    p.textContent = message;
    const actions = document.createElement('div');
    actions.className = 'wk-confirm-actions';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'wk-btn-back chamfer-sm';
    cancel.textContent = 'Cancel';
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'wk-btn-confirm wk-confirm-go chamfer-sm';
    go.textContent = confirmLabel;
    const close = () => {
      window.removeEventListener('keydown', onKey);
      backdrop.remove();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); close(); onConfirm(); }
    };
    cancel.addEventListener('click', close);
    go.addEventListener('click', () => { close(); onConfirm(); });
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
    window.addEventListener('keydown', onKey);
    actions.append(cancel, go);
    dialog.append(h3, p, actions);
    backdrop.append(dialog);
    document.body.append(backdrop);
    go.focus();
  }

  function render() {
    const profile = api.getProfile();
    const tab = api.getTab();
    const hasResume = api.hasActiveRun();
    const unlockFilter = api.getUnlockFilter();

    topRightEl.replaceChildren();
    dockLeftEl.replaceChildren();
    contentEl.replaceChildren();
    activeArc = null;
    activeConfirm = null;
    activeBack = null;

    const canAffordGarage = garage.some((u) => {
      const gate = garageGate(profile, u);
      return (profile.ranks[u.id] || 0) < u.max && profile.scrap >= cost(u, profile.ranks[u.id] || 0) && (!gate || gate.met);
    });
    const hasReadyUnlock = vehicles.some((v) => !isUnlocked(profile, v) && isEligible(profile, v) && v.price > 0 && profile.scrap >= v.price);

    // ==================== TITLE / PRESS ANY BUTTON ====================
    if (tab === 'title') {
      setHeader({ heading: null, sub: '', isSub: false, isSplash: true });

      const exitLink = document.createElement('a');
      exitLink.href = '../';
      exitLink.className = 'wk-chip wk-exit-link dossier-panel chamfer-sm';
      exitLink.textContent = '‹ Playground';
      topRightEl.append(exitLink);

      const splash = document.createElement('div');
      splash.className = 'wk-title-screen';
      splash.setAttribute('role', 'button');
      splash.setAttribute('tabindex', '0');
      splash.setAttribute('aria-label', 'Press any button to start');
      splash.innerHTML = `
        <img class="wk-title-wordmark" src="Wreckoning_Logo.svg" alt="Wreckoning">
        <div class="wk-title-prompt dossier-panel chamfer-sm">Press Any Button to Start</div>
      `;
      const enterMenu = () => {
        api.ui('confirm');
        api.setTab('home');
      };
      splash.addEventListener('click', enterMenu);
      activeConfirm = enterMenu;
      contentEl.append(splash);
      return;
    }

    // ==================== HOME / MAIN MENU ====================
    if (tab === 'home') {
      setHeader({
        heading: 'MAIN MENU',
        sub: 'WRECKONING // SURVIVE WAVES IN VEHICULAR COMBAT',
        isSub: false,
        isSplash: false,
      });

      const scrapChip = document.createElement('div');
      scrapChip.className = 'wk-chip wk-scrap-chip dossier-panel chamfer-sm';
      const scrapVal = document.createElement('strong');
      scrapVal.textContent = profile.scrap.toLocaleString();
      scrapChip.append(iconSquare('scrap'), scrapVal);
      topRightEl.append(scrapChip);

      const homeItems = [
        ...(hasResume ? [{ id: 'resume', name: 'Resume Run', cta: 'Resume Run', accent: '#22c55e', badge: 'ACTIVE' }] : []),
        { id: 'play', name: hasResume ? 'New Run' : 'Start Run', cta: hasResume ? 'New Run' : 'Start Run', accent: '#e8a849' },
        { id: 'garage', name: 'Garage', cta: 'Open Garage', accent: '#f97316', dot: canAffordGarage },
        { id: 'unlocks', name: 'Unlocks', cta: 'Open Unlocks', accent: '#22c55e', dot: hasReadyUnlock },
        { id: 'journal', name: 'Journal', cta: 'Open Journal', accent: '#38bdf8' },
        { id: 'help', name: 'How to Play', cta: 'How to Play', accent: '#a78bfa' },
        { id: 'options', name: 'Options', cta: 'Open Options', accent: '#98948d' },
      ];
      if (hasResume !== lastHasResume) {
        homeIdx = 0;
        lastHasResume = hasResume;
      }
      if (homeIdx >= homeItems.length) homeIdx = 0;

      const triggerHomeItem = (idx) => {
        const chosen = homeItems[idx];
        if (!chosen) return;
        if (chosen.id === 'resume') {
          api.resumeRun();
        } else if (chosen.id === 'play') {
          api.ui('tab_change');
          api.setTab('vehicles');
        } else {
          api.ui('tab_change');
          api.setTab(chosen.id);
        }
      };

      const confirmBtn = makeConfirmButton(homeItems[homeIdx]?.cta || 'Select', () => triggerHomeItem(homeIdx));
      activeConfirm = () => triggerHomeItem(homeIdx);

      activeArc = createArcZone({
        id: 'wk-home-arc',
        items: homeItems,
        activeIdx: homeIdx,
        onChange: (idx) => {
          homeIdx = idx;
          api.ui('tab_change');
          confirmBtn.textContent = homeItems[idx]?.cta || 'Select';
        },
        onConfirm: (idx) => triggerHomeItem(idx),
      });
      contentEl.append(activeArc.element);

      const backToTitle = () => {
        api.ui('tab_change');
        api.setTab('title');
      };
      activeBack = backToTitle;
      dockLeftEl.append(makeBackButton('Back to Title Screen [ESC]', backToTitle), confirmBtn);

      const armedRig = vehicles.find((v) => v.id === profile.selected) || vehicles[0];
      const armedStage = stageById(profile.stage);
      const hint = document.createElement('div');
      hint.className = 'menu-home-hint dossier-panel chamfer-sm';
      hint.innerHTML = `<span>RIG <strong>${armedRig.name.toUpperCase()}</strong></span><span>STAGE <strong>${armedStage.name.toUpperCase()}</strong></span><span><strong>${profile.runs}</strong> RUNS</span><span><strong>${profile.wins}</strong> WINS</span><span>BEST <strong>${Math.floor(profile.best / 60)}:${String(profile.best % 60).padStart(2, '0')}</strong></span>`;
      contentEl.append(hint);
      return;
    }

    // Back handler shared by sub-screens
    const backToHome = () => {
      api.ui('tab_change');
      api.setTab('home');
    };

    // ==================== VEHICLE SELECT (also handles legacy 'play' tab) ====================
    if (tab === 'vehicles' || tab === 'play') {
      const sortedVehicles = [...vehicles].sort(
        (a, b) =>
          (Number(isUnlocked(profile, b)) * 2 + Number(isEligible(profile, b))) -
          (Number(isUnlocked(profile, a)) * 2 + Number(isEligible(profile, a))),
      );
      let selIdx = Math.max(0, sortedVehicles.findIndex((v) => v.id === profile.selected));
      const vv = sortedVehicles[selIdx] || vehicles[0];

      setHeader({
        heading: 'VEHICLE SELECT',
        sub: `${vehicles.filter((v) => isUnlocked(profile, v)).length}/${vehicles.length} RIGS OWNED // SCROLL OR W/S`,
        isSub: true,
      });

      const scrapChip = document.createElement('div');
      scrapChip.className = 'wk-chip wk-scrap-chip dossier-panel chamfer-sm';
      const scrapVal = document.createElement('strong');
      scrapVal.textContent = profile.scrap.toLocaleString();
      scrapChip.append(iconSquare('scrap'), scrapVal);
      topRightEl.append(scrapChip);

      const hero = document.createElement('div');
      hero.className = 'wk-play-hero';
      const logoImg = document.createElement('img');
      logoImg.className = 'vehicle-logo';
      const previewImg = document.createElement('img');
      previewImg.className = 'play-vehicle-img';
      const quoteEl = document.createElement('div');
      quoteEl.className = 'wk-play-quote';
      hero.append(logoImg, previewImg, quoteEl);
      contentEl.append(hero);

      const weaponCard = document.createElement('div');
      weaponCard.className = 'wk-play-weapon-card dossier-panel chamfer-sm';
      const wMeta = document.createElement('div');
      wMeta.className = 'wk-play-weapon-meta';
      const wLabel = document.createElement('span');
      wLabel.textContent = 'Starting Weapon';
      const wStatus = document.createElement('span');
      wStatus.className = 'arc-badge';
      wMeta.append(wLabel, wStatus);
      const wHead = document.createElement('div');
      wHead.className = 'wk-play-weapon-head';
      const wDesc = document.createElement('div');
      wDesc.className = 'wk-play-weapon-desc';
      weaponCard.append(wMeta, wHead, wDesc);
      contentEl.append(weaponCard);

      const bottomDock = document.createElement('div');
      bottomDock.className = 'wk-play-bottom-dock dossier-panel chamfer-md' + (showAllStats ? ' is-expanded' : '');
      const bHead = document.createElement('div');
      bHead.className = 'wk-play-bottom-head';
      const bTitle = document.createElement('span');
      const statsToggle = document.createElement('button');
      statsToggle.type = 'button';
      statsToggle.className = 'wk-btn-back wk-dock-toggle-btn chamfer-sm';
      bHead.append(bTitle, statsToggle);
      const statsHost = document.createElement('div');
      statsHost.style.flex = '1 1 auto';
      statsHost.style.minHeight = '0';
      statsHost.style.display = 'flex';
      bottomDock.append(bHead, statsHost);
      contentEl.append(bottomDock);

      const confirmBtn = makeConfirmButton('Select Vehicle', () => selectOrBuy());

      const paintVehicle = (idx) => {
        clearTimeout(paintDebounce);
        paintDebounce = setTimeout(() => {
          const v = sortedVehicles[idx] || vehicles[0];
          const owned = isUnlocked(profile, v);
          const eligible = isEligible(profile, v);
          const affordable = eligible && !owned && profile.scrap >= v.price;
          const ww = weapons.find((w) => w.id === v.weapon);

          logoImg.src = `images/Profile_Vehicle_Logos/${vehicleLogoPath(v.id)}.png`;
          logoImg.alt = v.name;
          previewImg.src = `images/Profile_Preview_Images/wreckoning-${v.id}.png`;
          previewImg.alt = v.name;
          quoteEl.textContent = v.desc || '';

          const vehTooltip = {
            title: v.name,
            sections: [
              { text: v.desc || 'No description available.' },
              { label: 'Starting Weapon', text: ww ? `${ww.name} — ${ww.desc}` : 'None' },
              { label: 'Status', text: owned ? 'Owned' : isEligible(profile, v) ? 'Available for purchase' : 'Locked' },
            ],
          };
          attachTooltip(logoImg, vehTooltip, { touch: true });
          attachTooltip(previewImg, vehTooltip, { touch: true });

          wStatus.textContent = owned ? 'OWNED' : eligible ? `${v.price?.toLocaleString()} SCRAP` : 'LOCKED';
          wHead.replaceChildren();
          if (ww) {
            const wIconWrap = iconSquare(ww.id);
            wHead.append(wIconWrap, document.createTextNode(ww.name));
            attachTooltip(wIconWrap, {
              title: ww.name,
              sections: [
                { text: ww.desc || 'No description available.' },
                { label: 'Behavior', text: `Behavior: ${ww.behavior}` },
                { label: 'Rank', text: `Max ${ww.max} · Overclock +${ww.max > 6 ? (ww.max - 6) : 0} at Lv ${ww.overclockLevel ?? 25}` },
              ],
            }, { touch: true });
          }
          wDesc.textContent = owned ? (ww?.desc || v.desc || '') : eligible ? `Ready to purchase · ${v.price?.toLocaleString()} Scrap` : requirement(v);

          confirmBtn.disabled = !owned && !affordable;
          confirmBtn.textContent = owned
            ? 'Select Vehicle'
            : affordable
              ? `Buy · ${v.price?.toLocaleString()} Scrap`
              : eligible
                ? `Need ${(v.price - profile.scrap).toLocaleString()} Scrap`
                : 'Locked';

          bottomDock.classList.toggle('is-expanded', showAllStats);
          bTitle.textContent = showAllStats
            ? `${v.name.toUpperCase()} — ALL 36 STATS`
            : `${v.name.toUpperCase()} — PERFORMANCE SUMMARY`;
          statsToggle.textContent = showAllStats ? 'SUMMARY VIEW' : 'ALL 36 STATS';

          statsHost.replaceChildren();
          if (showAllStats) {
            const grid = document.createElement('div');
            grid.className = 'wk-stats-grid';
            grid.append(...buildStatsCells(profile, v));
            statsHost.append(grid);
          } else {
            const bars = document.createElement('div');
            bars.className = 'wk-summary-bars';
            const barItems = buildSummaryBarsForVehicle(profile, v);
            for (const item of barItems) {
              const card = document.createElement('div');
              card.className = 'wk-sum-stat chamfer-sm';
              const head = document.createElement('div');
              head.className = 'wk-sum-head';
              const lbl = document.createElement('span');
              lbl.className = 'wk-sum-label';
              lbl.append(getIcon(item.icon), document.createTextNode(item.label));
              const val = document.createElement('span');
              val.className = 'wk-sum-val';
              val.textContent = item.val;
              head.append(lbl, val);
              const track = document.createElement('div');
              track.className = 'wk-sum-track';
              const fill = document.createElement('div');
              fill.className = 'wk-sum-fill ' + (item.above ? 'above' : 'below');
              fill.style.width = `${item.pct}%`;
              track.append(fill);
              card.append(head, track);
              bars.append(card);

              const statDef = STAT_DEFS.find((d) => d.id === item.label.toLowerCase().replace(/\s/g, ''));
              if (statDef) {
                const gb = garageBonus(profile);
                const averages = computeStatAveragesCached(profile, gb);
                const statVal = statDef.compute(profile, v, gb);
                const avg = averages[statDef.id] ?? statVal;
                const pctDiff = avg === 0 ? (statVal === 0 ? 0 : Math.abs(statVal)) : Math.abs(statVal - avg) / Math.abs(avg) * 100;
                attachTooltip(getIcon(item.icon), {
                  title: item.label,
                  sections: [
                    { label: 'Value', text: statVal.toFixed(1) },
                    { label: 'Fleet Average', text: avg.toFixed(1) },
                    { label: 'Difference', text: `${(statVal > avg ? '+' : '')}${pctDiff.toFixed(0)}% vs average` },
                    { label: 'Above Average', text: statVal > avg ? 'Yes' : 'No' },
                  ],
                }, { touch: true });
              }
            }
            statsHost.append(bars);
          }
        }, 150);
      };

      statsToggle.addEventListener('click', () => {
        showAllStats = !showAllStats;
        paintVehicle(selIdx);
      });

      const selectOrBuy = () => {
        const v = sortedVehicles[selIdx];
        if (!v) return;
        const owned = isUnlocked(profile, v);
        const eligible = isEligible(profile, v);
        if (!owned) {
          if (!eligible || profile.scrap < v.price) {
            api.ui('invalid');
            return;
          }
          showConfirmModal({
            title: `Purchase ${v.name}`,
            message: `Spend ${v.price?.toLocaleString()} Scrap to add ${v.name} to your Garage?`,
            confirmLabel: 'Purchase',
            onConfirm: () => {
              if (!buyVehicle(profile, v.id)) return;
              profile.selected = v.id;
              api.ui('purchase');
              api.persist();
              api.setTab('stages');
            },
          });
          return;
        }
        profile.selected = v.id;
        api.ui('confirm');
        api.persist();
        api.setTab('stages');
      };

      const arcItems = sortedVehicles.map((v) => {
        const owned = isUnlocked(profile, v);
        const eligible = isEligible(profile, v);
        return {
          id: v.id,
          name: v.name,
          disabled: !owned && !eligible,
          accent: owned ? '#e8a849' : eligible ? '#22c55e' : '#98948d',
          badge: !owned ? (eligible ? 'BUY' : 'LOCKED') : null,
        };
      });

      activeArc = createArcZone({
        id: 'wk-vehicle-arc',
        items: arcItems,
        activeIdx: selIdx,
        onChange: (idx) => {
          selIdx = idx;
          api.ui('tab_change');
          const v = sortedVehicles[idx];
          if (v && isUnlocked(profile, v)) {
            profile.selected = v.id;
            api.persist();
          }
          
          // Preload images for ±3 surrounding vehicles
          const start = Math.max(0, idx - 3);
          const end = Math.min(sortedVehicles.length - 1, idx + 3);
          for (let i = start; i <= end; i++) {
            preloadVehicle(sortedVehicles[i]);
          }
          
          paintVehicle(idx);
        },
        onConfirm: () => selectOrBuy(),
      });
      contentEl.append(activeArc.element);
      paintVehicle(selIdx);

      // Preload neighbors of initial selection
      const start = Math.max(0, selIdx - 3);
      const end = Math.min(sortedVehicles.length - 1, selIdx + 3);
      for (let i = start; i <= end; i++) {
        preloadVehicle(sortedVehicles[i]);
      }

      activeBack = backToHome;
      activeConfirm = selectOrBuy;
      dockLeftEl.append(
        makeBackButton('Back to Main Menu [ESC]', backToHome),
        confirmBtn,
      );
      return;
    }

    // ==================== STAGE & MODE SELECT ====================
    if (tab === 'stages') {
      const orderedStages = [...stages].sort((a, b) => STAGE_ORDER.indexOf(a.id) - STAGE_ORDER.indexOf(b.id));
      let stageIdx = Math.max(0, orderedStages.findIndex((s) => s.id === profile.stage));
      const curRig = vehicles.find((v) => v.id === profile.selected) || vehicles[0];

      setHeader({
        heading: 'STAGE SELECT',
        sub: `RIG: ${curRig.name.toUpperCase()} // ${orderedStages.length} STAGES`,
        isSub: true,
      });

      const stageHero = document.createElement('div');
      stageHero.className = 'wk-stage-hero';
      const sEye = document.createElement('div');
      sEye.className = 'wk-stage-eyebrow';
      const sName = document.createElement('h2');
      sName.className = 'wk-stage-hero-title';
      const sRule = document.createElement('div');
      sRule.className = 'wk-stage-hero-rule';
      const sDesc = document.createElement('p');
      sDesc.className = 'wk-stage-hero-desc';
      const sPills = document.createElement('div');
      sPills.className = 'wk-stage-pills';
      const sBar = document.createElement('div');
      sBar.className = 'wk-pressure-bar';
      const sBarLabel = document.createElement('small');
      const sBarTrack = document.createElement('div');
      sBarTrack.className = 'wk-pressure-track';
      const sBarFill = document.createElement('div');
      sBarFill.className = 'wk-pressure-fill';
      sBarTrack.append(sBarFill);
      sBar.append(sBarLabel, sBarTrack);
      stageHero.append(sEye, sName, sRule, sDesc, sPills, sBar);
      contentEl.append(stageHero);

      const bottomDock = document.createElement('div');
      bottomDock.className = 'wk-play-bottom-dock dossier-panel chamfer-md';
      const bHead = document.createElement('div');
      bHead.className = 'wk-play-bottom-head';
      const bTitle = document.createElement('span');
      bTitle.textContent = `SELECT RUN MODE (${modes.length} OPTIONS)`;
      const bSub = document.createElement('em');
      bSub.textContent = stageById(profile.stage).name + ' · ' + modeById(profile.mode).name;
      bHead.append(bTitle, bSub);
      const modesGrid = document.createElement('div');
      modesGrid.className = 'wk-modes-grid';
      bottomDock.append(bHead, modesGrid);
      contentEl.append(bottomDock);

      const paintModes = () => {
        modesGrid.replaceChildren();
        for (const m of modes) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'wk-mode-btn chamfer-sm';
          btn.disabled = !available(profile, m);
          btn.setAttribute('aria-pressed', String(profile.mode === m.id));
          const st = document.createElement('strong');
          const mIconWrap = iconSquare(m.id);
          st.append(mIconWrap, document.createTextNode(m.name));
          attachTooltip(mIconWrap, {
            title: m.name,
            sections: [
              { text: m.endless ? 'No time limit. Run until defeated.' : `Stage clock runs at ${m.clock}× speed.` },
              { label: 'Speed', text: m.speed > 1 ? `${m.speed}× vehicle speed` : 'Normal speed' },
              { label: 'Threat', text: m.threat > 0 ? `${Math.round(m.threat * 100)}% higher enemy HP/speed` : 'Normal threat' },
              { label: 'Slots', text: m.slots === 1 ? 'One weapon slot' : `${m.slots} weapon slots` },
            ],
          }, { touch: true });
          const sm = document.createElement('small');
          sm.textContent = m.endless
            ? 'No time limit'
            : m.clock === 2
              ? '2× stage clock'
              : m.speed > 1
                ? '1.5× vehicle speed'
                : m.threat
                  ? 'Higher Threat'
                  : m.slots === 1
                    ? 'One weapon slot'
                    : 'Normal rules';
          btn.append(st, sm);
          btn.addEventListener('click', () => {
            profile.mode = m.id;
            api.ui('confirm');
            api.persist();
            bSub.textContent = stageById(profile.stage).name + ' · ' + modeById(profile.mode).name;
            paintModes();
          });
          modesGrid.append(btn);
        }
      };

      const paintStage = (idx) => {
        const st = orderedStages[idx] || orderedStages[0];
        const unlocked = available(profile, st);
        const preqName = idx > 0 ? orderedStages[idx - 1]?.name : null;
        sEye.textContent = unlocked ? `SECTOR 0${idx + 1} // ACTIVE` : `SECTOR 0${idx + 1} // LOCKED`;
        sName.textContent = st.name;
        sDesc.textContent = unlocked
          ? st.desc
          : preqName
            ? `Win 1 run on ${preqName} to unlock this sector.`
            : 'Locked.';
        attachTooltip(sName, {
          title: st.name,
          sections: [
            { text: st.desc || 'No description available.' },
            { label: 'Duration', text: `${Math.round(st.duration / 60)} minutes` },
            { label: 'Pressure', text: `${st.pressure}×` },
          ],
        }, { touch: true });
        attachTooltip(sDesc, {
          title: st.name,
          sections: [
            { text: st.desc || 'No description available.' },
            { label: 'Duration', text: `${Math.round(st.duration / 60)} minutes` },
            { label: 'Pressure', text: `${st.pressure}×` },
          ],
        }, { touch: true });
        sPills.replaceChildren();
        const durPill = document.createElement('span');
        durPill.className = 'wk-stage-pill chamfer-sm';
        durPill.textContent = `${Math.round(st.duration / 60)} MIN DURATION`;
        attachTooltip(durPill, {
          title: 'Duration',
          sections: [
            { text: 'How long the circuit lasts before a win is possible (unless playing Endless mode).' },
          ],
        }, { touch: true });
        const presPill = document.createElement('span');
        presPill.className = 'wk-stage-pill chamfer-sm';
        presPill.textContent = `PRESSURE ${st.pressure}×`;
        attachTooltip(presPill, {
          title: 'Pressure',
          sections: [
            { text: 'Enemy spawn rate and aggression multiplier. Higher pressure = more enemies, faster, tougher.' },
          ],
        }, { touch: true });
        const statusPill = document.createElement('span');
        statusPill.className = 'wk-stage-pill chamfer-sm' + (unlocked ? '' : ' is-locked');
        statusPill.textContent = unlocked ? 'READY TO DEPLOY' : 'LOCKED';
        attachTooltip(statusPill, {
          title: unlocked ? 'Ready to Deploy' : 'Locked',
          sections: [
            { text: unlocked ? 'This stage is available to play.' : preqName ? `Win 1 run on ${preqName} to unlock this sector.` : 'Locked.' },
          ],
        }, { touch: true });
        sPills.append(durPill, presPill, statusPill);
        attachTooltip(sBarLabel, {
          title: 'Threat Index',
          sections: [
            { text: 'Composite threat level based on stage pressure. Higher = more dangerous enemies spawn more frequently.' },
            { label: 'Pressure', text: `${st.pressure}×` },
          ],
        }, { touch: true });
        sBarLabel.textContent = `THREAT INDEX — ${Math.round((st.pressure / 1.8) * 100)}%`;
        sBarFill.style.width = `${Math.min(100, Math.round((st.pressure / 1.8) * 100))}%`;
        bSub.textContent = st.name + ' · ' + modeById(profile.mode).name;
      };

      const launch = () => {
        const st = orderedStages[stageIdx];
        if (st && !available(profile, st)) {
          api.ui('invalid');
          return;
        }
        if (api.hasActiveRun()) {
          showConfirmModal({
            title: 'Start New Run?',
            message: 'Your active run will be settled and ended to launch this circuit.',
            confirmLabel: 'Launch Run',
            onConfirm: () => api.launchRun(),
          });
          return;
        }
        api.launchRun();
      };

      activeArc = createArcZone({
        id: 'wk-stage-arc',
        items: orderedStages.map((s) => ({
          id: s.id,
          name: s.name,
          disabled: !available(profile, s),
          badge: available(profile, s) ? null : 'LOCKED',
        })),
        activeIdx: stageIdx,
        onChange: (idx) => {
          stageIdx = idx;
          const st = orderedStages[idx];
          if (st && available(profile, st)) {
            profile.stage = st.id;
            api.persist();
          }
          paintStage(idx);
        },
        onConfirm: () => launch(),
      });
      contentEl.append(activeArc.element);
      paintStage(stageIdx);
      paintModes();

      activeBack = () => {
        api.ui('tab_change');
        api.setTab('vehicles');
      };
      activeConfirm = launch;
      dockLeftEl.append(
        makeBackButton('Back to Vehicle Select [ESC]', activeBack),
        makeConfirmButton('Start Run', launch),
      );
      return;
    }

    // ==================== GARAGE ====================
    if (tab === 'garage') {
      setHeader({ heading: 'GARAGE', sub: 'SCRAP YARD SHOP // UPGRADES & RIGS', isSub: true });

      const scrapChip = document.createElement('div');
      scrapChip.className = 'wk-chip wk-scrap-chip dossier-panel chamfer-sm';
      const scrapVal = document.createElement('strong');
      scrapVal.textContent = profile.scrap.toLocaleString();
      scrapChip.append(iconSquare('scrap'), scrapVal);
      const refundBtn = document.createElement('button');
      refundBtn.type = 'button';
      refundBtn.className = 'wk-btn-back wk-chip-btn chamfer-sm';
      refundBtn.textContent = 'Refund All';
      refundBtn.addEventListener('click', () => {
        showConfirmModal({
          title: 'Refund All Upgrades',
          message: 'Refund all purchased Garage stat upgrades and return their Scrap to your balance?',
          confirmLabel: 'Refund All',
          danger: true,
          onConfirm: () => {
            refund(profile);
            api.ui('refund');
            api.persist();
            render();
          },
        });
      });
      topRightEl.append(scrapChip, refundBtn);

      const cat = GARAGE_CATS[garageCatIdx] || GARAGE_CATS[0];

      const order = { available: 0, locked: 1, owned: 2 };
      const allEntries = [];
      for (const v of vehicles) {
        const owned = isUnlocked(profile, v);
        const eligible = isEligible(profile, v);
        allEntries.push({ t: 'vehicle', cat: 'vehicle', name: v.name, state: owned ? 'owned' : eligible ? 'available' : 'locked', v, owned, eligible });
      }
      for (const g of garage) {
        const n = profile.ranks[g.id] || 0;
        const own = n >= g.max;
        const gate = garageGate(profile, g);
        const elig = gate ? gate.met : true;
        allEntries.push({ t: 'garage', cat: g.slot ? 'slot' : 'stat', name: g.name, state: own ? 'owned' : elig ? 'available' : 'locked', g, n, gate, own });
      }
      allEntries.sort((a, b) => order[a.state] - order[b.state] || a.name.localeCompare(b.name));
      const filtered = cat.id === 'all' ? allEntries : allEntries.filter((e) => e.cat === cat.id);

      const { panel, body, head } = makeConsole(cat.name, {
        count: `(${filtered.length} ITEMS)`,
        sub: 'Owned stat upgrades can be toggled ON / OFF',
      });
      const gTitle = head.querySelector('h2');
      renderGarageBody(body, profile, cat, api, showConfirmModal);
      contentEl.append(panel);

      const catAffordable = (catId) =>
        allEntries.some((e) => {
          if (catId !== 'all' && e.cat !== catId) return false;
          if (e.t === 'vehicle') return !e.owned && e.eligible && profile.scrap >= e.v.price;
          return !e.own && (!e.gate || e.gate.met) && profile.scrap >= cost(e.g, e.n);
        });

      activeArc = createArcZone({
        id: 'wk-garage-arc',
        items: GARAGE_CATS.map((c) => ({ ...c, dot: catAffordable(c.id) })),
        activeIdx: garageCatIdx,
        onChange: (idx) => {
          garageCatIdx = idx;
          api.ui('tab_change');
          const newCat = GARAGE_CATS[garageCatIdx] || GARAGE_CATS[0];
          gTitle.textContent = newCat.name;
          body.replaceChildren();
          renderGarageBody(body, profile, newCat, api, showConfirmModal);
        },
        accentColor: cat.accent,
      });
      contentEl.append(activeArc.element);

      activeBack = backToHome;
      dockLeftEl.append(makeBackButton('Back to Main Menu [ESC]', backToHome));
      return;
    }

    // ==================== UNLOCKS ====================
    if (tab === 'unlocks') {
      setHeader({ heading: 'UNLOCKS', sub: 'PROGRESS ARCHIVE // MILESTONES & REWARDS', isSub: true });

      const rows = unlockRows(profile);
      const totals = boardSummary(rows);
      for (const [label, value, cls] of [
        ['Completed', `${totals.complete}/${totals.total}`, 'is-green'],
        ['Ready to Buy', `${totals.ready}`, 'is-amber'],
        ['Incomplete', `${totals.locked}`, 'is-red'],
      ]) {
        const chip = document.createElement('div');
        chip.className = 'wk-chip-col dossier-panel chamfer-sm';
        chip.innerHTML = `<small>${label}</small><strong class="${cls}">${value}</strong>`;
        topRightEl.append(chip);
      }

      const catIdx = Math.max(0, unlockCategories.findIndex((c) => c[0] === unlockFilter.category));
      const activeCat = unlockCategories[catIdx] || unlockCategories[0];
      const { panel, body, head } = makeConsole(activeCat[1]);

      const uTitle = head.querySelector('h2');

      renderUnlocksBody(body, profile, unlockFilter, api);
      contentEl.append(panel);

      activeArc = createArcZone({
        id: 'wk-unlocks-arc',
        items: unlockCategories.map(([id, name]) => ({ id, name })),
        activeIdx: catIdx,
        onChange: (idx) => {
          unlockFilter.category = unlockCategories[idx][0];
          uTitle.textContent = unlockCategories[idx][1];
          renderUnlocksBody(body, profile, unlockFilter, api);
        },
      });
      contentEl.append(activeArc.element);

      activeBack = backToHome;
      dockLeftEl.append(makeBackButton('Back to Main Menu [ESC]', backToHome));
      return;
    }

    // ==================== JOURNAL ====================
    if (tab === 'journal') {
      setHeader({ heading: 'JOURNAL', sub: 'FIELD ARCHIVE // RECIPES, ARSENAL & RUN LOGS', isSub: true });

      for (const [lbl, val, cls] of [
        ['Runs', profile.runs.toLocaleString(), ''],
        ['Wins', profile.wins.toLocaleString(), 'is-green'],
        ['Best', `${Math.floor(profile.best / 60)}:${String(profile.best % 60).padStart(2, '0')}`, ''],
        ['Wrecks', profile.kills.toLocaleString(), 'is-amber'],
        ['Earned Scrap', profile.earned.toLocaleString(), 'is-amber'],
      ]) {
        const chip = document.createElement('div');
        chip.className = 'wk-chip-col dossier-panel chamfer-sm';
        chip.innerHTML = `<small>${lbl}</small><strong class="${cls}">${val}</strong>`;
        topRightEl.append(chip);
      }

      const jTab = api.getJournalTab();
      const catIdx = Math.max(0, JOURNAL_CATS.findIndex((c) => c.id === jTab));
      const cat = JOURNAL_CATS[catIdx] || JOURNAL_CATS[0];
      const { panel, body, head } = makeConsole(cat.name, { sub: cat.sub });
      renderJournalBody(body, profile, jTab);
      contentEl.append(panel);

      const jTitle = head.querySelector('h2');

      activeArc = createArcZone({
        id: 'wk-journal-arc',
        items: JOURNAL_CATS,
        activeIdx: catIdx,
        onChange: (idx) => {
          api.ui('tab_change');
          api.setJournalTab(JOURNAL_CATS[idx].id);
          jTitle.textContent = JOURNAL_CATS[idx].name;
          body.replaceChildren();
          renderJournalBody(body, profile, JOURNAL_CATS[idx].id);
        },
        accentColor: cat.accent,
      });
      contentEl.append(activeArc.element);

      activeBack = backToHome;
      dockLeftEl.append(makeBackButton('Back to Main Menu [ESC]', backToHome));
      return;
    }

    // ==================== HOW TO PLAY ====================
    if (tab === 'help') {
      setHeader({ heading: 'HOW TO PLAY', sub: 'FIELD MANUAL // CONTROLS & ENEMY INTEL', isSub: true });

      const cat = HTP_CATS[htpCatIdx] || HTP_CATS[0];
      const { panel, body, head } = makeConsole(cat.name, { sub: cat.sub });
      const hTitle = head.querySelector('h2');
      renderHelpBody(body, cat);
      contentEl.append(panel);

      activeArc = createArcZone({
        id: 'wk-htp-arc',
        items: HTP_CATS,
        activeIdx: htpCatIdx,
        onChange: (idx) => {
          htpCatIdx = idx;
          confirmResetPending = false;
          hTitle.textContent = HTP_CATS[htpCatIdx].name;
          body.replaceChildren();
          renderHelpBody(body, HTP_CATS[htpCatIdx]);
        },
        accentColor: cat.accent,
      });
      contentEl.append(activeArc.element);

      activeBack = backToHome;
      dockLeftEl.append(makeBackButton('Back to Main Menu [ESC]', backToHome));
      return;
    }

    // ==================== OPTIONS ====================
    if (tab === 'options') {
      setHeader({ heading: 'OPTIONS', sub: 'SYSTEM CONFIG // AUDIO, CONTROLS & SAVE', isSub: true });

      const cat = OPTIONS_CATS[optionsCatIdx] || OPTIONS_CATS[0];
      if (cat.id === 'audio') {
        const restoreBtn = document.createElement('button');
        restoreBtn.type = 'button';
        restoreBtn.className = 'wk-btn-back wk-chip-btn chamfer-sm';
        restoreBtn.textContent = 'Restore Defaults';
        restoreBtn.addEventListener('click', () => {
          api.resetAudio();
          api.ui('confirm');
          renderOptionsBody(body, cat, api);
        });
        topRightEl.append(restoreBtn);
      }

      const { panel, body, head } = makeConsole(cat.name, { sub: cat.sub });
      const oTitle = head.querySelector('h2');
      renderOptionsBody(body, cat, api);
      contentEl.append(panel);

      activeArc = createArcZone({
        id: 'wk-options-arc',
        items: OPTIONS_CATS,
        activeIdx: optionsCatIdx,
        onChange: (idx) => {
          optionsCatIdx = idx;
          confirmResetPending = false;
          api.stopAudioPreview?.();
          oTitle.textContent = OPTIONS_CATS[optionsCatIdx].name;
          body.replaceChildren();
          renderOptionsBody(body, OPTIONS_CATS[optionsCatIdx], api, confirmResetPending);
        },
        accentColor: cat.accent,
      });
      contentEl.append(activeArc.element);

      activeBack = () => {
        api.stopAudioPreview?.();
        backToHome();
      };
      dockLeftEl.append(makeBackButton('Back to Main Menu [ESC]', activeBack));
    }
  }

  function handleKeyDown(e) {
    if (!api.isAtTitle()) return;
    if (api.isModalOpen()) return;
    if (api.getTab() === 'title') {
      if (['Shift', 'Control', 'Alt', 'Meta', 'F3', 'F4', '`'].includes(e.key)) return;
      e.preventDefault();
      api.ui('confirm');
      api.setTab('home');
      return;
    }
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || e.target?.isContentEditable) {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    const k = e.key.toLowerCase();
    if (k === 'arrowdown' || k === 's') {
      if (activeArc) {
        e.preventDefault();
        activeArc.step(1);
      }
    } else if (k === 'arrowup' || k === 'w') {
      if (activeArc) {
        e.preventDefault();
        activeArc.step(-1);
      }
    } else if (k === 'enter') {
      if (activeConfirm) {
        e.preventDefault();
        activeConfirm();
      }
    } else if (k === 'escape') {
      if (activeBack) {
        e.preventDefault();
        activeBack();
      }
    } else if (k === '`') {
      if (tildeHoldStart > 0) return; // already holding
      tildeHoldStart = performance.now();
      const indicator = ensureTildeIndicator();
      indicator.style.display = 'block';
      tildeInterval = setInterval(() => {
        const held = performance.now() - tildeHoldStart;
        const seconds = Math.ceil(held / 1000);
        indicator.textContent = `HOLD TILDE FOR CHEAT MENU (${seconds}s)`;
        if (held >= 10000) {
          clearInterval(tildeInterval);
          tildeInterval = null;
          tildeHoldStart = 0;
          indicator.style.display = 'none';
          if (api.isAtTitle()) {
            api.qa.meta(api.getProfile(), () => {
              api.qa.run(api.getSim(), () => {});
            });
          }
        }
      }, 50);
    }
  }

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', (e) => {
    if (e.key === '`' && tildeHoldStart > 0) {
      clearInterval(tildeInterval);
      tildeInterval = null;
      const held = performance.now() - tildeHoldStart;
      tildeHoldStart = 0;
      const indicator = document.querySelector('.tilde-hold-indicator');
      if (indicator) indicator.style.display = 'none';
      if (held >= 10000 && api.isAtTitle()) {
        api.qa.run(api.getSim(), () => {});
      }
    }
  });
  return { render };
}