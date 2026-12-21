// ============================================================================
// WRECKONING — CENTRAL GAMEPLAY TUNING
// ============================================================================
// Edit values here and reload the game to see changes immediately.
// Keep this file dependency-free so any module can import it safely.

// ----------------------------------------------------------------------------
// 1. REAR PURSUIT & CATCH-UP BUFF (enemies behind the player)
// ----------------------------------------------------------------------------
export const REAR_PURSUIT = {
  /** Seconds it takes for the rear-pursuit speed buff to ramp up to max. */
  rampSeconds: 3.90625,
  /** Seconds it takes for the rear-pursuit speed buff to fall off. */
  decaySeconds: 1.40625,
  /** Max speed multiplier relative to player top speed (1.005 = 100.5%). */
  speedMultiplier: 1.005,
};

// ----------------------------------------------------------------------------
// 2. BASELINE DRIVING & HANDLING (multiplied by chassis family & upgrades)
// ----------------------------------------------------------------------------
export const DRIVING = {
  /** Baseline acceleration (units/s^2). */
  baseAcceleration: 18,
  /** Baseline braking deceleration (units/s^2). */
  baseBraking: 34,
  /** Baseline turning rate (rad/s). */
  baseTurning: 3.8,
  /** Baseline top speed (units/s) before vehicle/garage bonuses. */
  baseTopSpeed: 12,
};

// ----------------------------------------------------------------------------
// 3. SPECIALIST & BOSS ENEMY STATS
// ----------------------------------------------------------------------------
export const SPECIALIST_ENEMIES = {
  armored: {
    name: 'Ironclad',
    hp: 22.5,
    speed: 4.0375,
    contact: 40,
    xp: 5,
    size: 1.45,
    armor: 0.35,
    ramResistance: 0.55,
    color: 0x79866b,
    family: 'tank',
  },
  charger: {
    name: 'Redline',
    hp: 7.5,
    speed: 8.5,
    contact: 32,
    xp: 3,
    size: 0.95,
    color: 0xe4673c,
    family: 'racer',
    ability: 'charge',
  },
  repairer: {
    name: 'Pit Crew',
    hp: 10,
    speed: 5.84375,
    contact: 16,
    xp: 5,
    size: 1.1,
    color: 0x68c5a0,
    family: 'van',
    ability: 'repair',
  },
  jammer: {
    name: 'Blackout',
    hp: 12.5,
    speed: 5.3125,
    contact: 20,
    xp: 5,
    size: 1.15,
    color: 0xc5a0e0,
    family: 'van',
    ability: 'jam',
  },
  bomber: {
    name: 'Powder Keg',
    hp: 6.25,
    speed: 6.375,
    contact: 24,
    xp: 4,
    size: 1.05,
    color: 0xf2c256,
    family: 'truck',
    ability: 'bomb',
  },
  warden: {
    name: 'Road Warden',
    hp: 20,
    levelScale: true,
    speed: 5.3125,
    contact: 52,
    xp: 22,
    size: 1.9,
    crate: true,
    color: 0x758ba9,
    family: 'tank',
    armor: 0.2,
    ramResistance: 0.35,
    ability: 'bomb',
  },
  overlord: {
    name: 'Overlord',
    hp: 27.5,
    levelScale: true,
    speed: 5.84375,
    contact: 60,
    xp: 30,
    size: 2.2,
    crate: true,
    color: 0xdf4b78,
    family: 'monster',
    ability: 'charge',
  },
};

// ----------------------------------------------------------------------------
// 4. ENEMY ABILITY TIMERS & RADII
// ----------------------------------------------------------------------------
export const ENEMY_ABILITIES = {
  charge: {
    range: 22,
    windup: 0.65,
    duration: 1.4,
    multiplier: 1.85,
    cooldown: 5,
    recovery: 1.15,
    wallRecovery: 1.65,
    recoverySpeed: 0.45,
  },
  bomb: {
    range: 9,
    windup: 1,
    radius: 5,
    cooldown: 6,
  },
  jam: {
    range: 10,
    windup: 0.85,
    radius: 10,
    cooldown: 5,
  },
  repair: {
    range: 40,
    radius: 9,
    cooldown: 4,
  },
};

// ----------------------------------------------------------------------------
// 5. PACING, SPAWN & DRONE CURVE BOUNDS
// ----------------------------------------------------------------------------
export const PACING = {
  /** Minimum replacement spawn interval (seconds). */
  minReplacementInterval: 0.16,
  /** Maximum enemies spawned in a single batch. */
  maxSpawnBatch: 10,
  /** Maximum extra enemies added to a batch from deficit. */
  maxBatchDeficitBonus: 5,
  /** Drone orbit radius clamp (units). */
  droneOrbitMinRadius: 2.2,
  droneOrbitMaxRadius: 5,
};

// ----------------------------------------------------------------------------
// 6. STAGES & GAME MODES
// ----------------------------------------------------------------------------
export const STAGES = [
  { id: 'dead-end', name: 'Dead End Drive', desc: 'Balanced introductory boulevard', duration: 1800, pressure: 1, weights: [1, 1, 1, 1], palette: [0x29292c, 0x36383e, 0x5c5149], unlock: 'training' },
  { id: 'scrap-city', name: 'Scrap City', desc: 'Heavy convoys, debris fields and intermittent hot zones', duration: 1800, pressure: 1.15, weights: [0.8, 0.6, 2, 1], palette: [0x332b28, 0x3c3839, 0x665044], unlock: 'dead-end' },
  { id: 'terminal', name: 'Terminal Velocity', desc: 'Fast pursuit, boost strips and signal interference', duration: 1800, pressure: 1.2, weights: [0.6, 2, 0.5, 1.8], palette: [0x202a35, 0x303c48, 0x465565], unlock: 'scrap-city' },
  { id: 'gridlock', name: 'Gridlock', desc: 'Dense traffic, oil spills and disrupted Nitro', duration: 1800, pressure: 1.35, weights: [1.5, 1, 1.4, 1.2], palette: [0x29282f, 0x36343d, 0x514b55], unlock: 'terminal' },
  { id: 'training', name: 'Training Circuit', desc: 'Ten-minute practice circuit with boost strips', duration: 600, pressure: 0.65, weights: [2, 0.7, 0.4, 0.5], palette: [0x343438, 0x48474c, 0x655a50], unlock: 0 },
  { id: 'final', name: 'The Gulag', desc: 'Combined specialist waves and hazardous road sectors', duration: 1800, pressure: 1.6, weights: [0.5, 1, 1.8, 2], palette: [0x332426, 0x382e33, 0x62413f], unlock: 'gridlock' },
];

export const MODES = [
  { id: 'normal', name: 'Standard', clock: 1, speed: 1, threat: 0, endless: false, slots: 4, unlock: 0 },
  { id: 'rush', name: 'Accelerated Clock', clock: 2, speed: 1, threat: 0, endless: false, slots: 4, unlock: 180 },
  { id: 'high-speed', name: 'High-Speed', clock: 1, speed: 1.5, threat: 0.15, endless: false, slots: 4, unlock: 300 },
  { id: 'inverted', name: 'Inverted Difficulty', clock: 1, speed: 1, threat: 0.8, endless: false, slots: 4, unlock: 600 },
  { id: 'endless', name: 'Endless', clock: 1, speed: 1, threat: 0, endless: true, slots: 4, unlock: 1800 },
  { id: 'solo', name: 'Single Weapon', clock: 1, speed: 1, threat: 0, endless: false, slots: 1, unlock: 300 },
];

// Permanent inventory progression: every profile starts with 4 weapon and 4
// equipment slots. Each Garage track independently adds one slot per rank
// (up to 8+8) after reaching its achievement gate and paying Scrap.
// Single Weapon mode keeps its rules-level 1 weapon slot regardless of purchases.
export const SLOT_PROGRESSION = {
  base: 4,
  max: 8,
  basePrice: 800,
  weapon: { metric: 'kills', targets: [1000, 4000, 10000, 20000] },
  equipment: { metric: 'achievement:maxLevel', targets: [20, 40, 60, 80] },
};

// ----------------------------------------------------------------------------
// 7. ROAD HAZARDS
// ----------------------------------------------------------------------------
export const HAZARDS = {
  oil: { label: 'Oil Spill', color: 0x51486d, radius: 4.5, slow: 0.65 },
  debris: { label: 'Debris Field', color: 0x9d7650, radius: 3.5, slow: 0.72, damage: 6 },
  heat: { label: 'Hot Zone', color: 0xf19d40, radius: 4.5, damage: 9 },
  jam: { label: 'Signal Interference', color: 0xa78cdb, radius: 5, jam: true },
  boost: { label: 'Boost Strip', color: 0x6ac9a5, radius: 3.5, refill: 12 },
};

// ----------------------------------------------------------------------------
// 8. UPGRADES & OVERCLOCKING
// ----------------------------------------------------------------------------
export const UPGRADE_TUNING = {
  /** HP restored by the Repair Kit upgrade. */
  repairKitHeal: 30,
  /** Fraction of max HP restored when leveling up (0.5 = +50% of max HP). */
  levelUpHealFraction: 0.5,
  /** Seconds of invulnerability granted on level up (each level up resets the timer). */
  levelUpInvulnerability: 1,
  /** Player level required to unlock weapon overclocking (beyond baseMax). */
  overclockLevel: 25,
  /** Extra ranks allowed on a weapon once overclocking is unlocked. */
  overclockExtraRanks: 5,
};
