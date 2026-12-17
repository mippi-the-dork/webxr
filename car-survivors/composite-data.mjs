// Data only. Components are authored weapon definitions, not extra inventory slots.
export const composites=[
  {
    "id": "road-hammer",
    "name": "Road Hammer",
    "ingredients": [
      "road-drill",
      "shock-ram",
      "nitro-recycler"
    ],
    "components": [
      "road-drill",
      "shock-ram"
    ],
    "desc": "Stores distance-built impacts and releases a traveling frontal shock front under Nitro.",
    "tier": 1
  },
  {
    "id": "crosswind",
    "name": "Crosswind",
    "ingredients": [
      "tailgun",
      "crossfire",
      "speed"
    ],
    "components": [
      "tailgun",
      "crossfire"
    ],
    "desc": "Paired side volleys pull struck enemies toward a rear corridor, then converge follow-up fire there.",
    "tier": 1
  },
  {
    "id": "kill-switch",
    "name": "Kill Switch",
    "ingredients": [
      "wreck-bomb",
      "arc-chain",
      "luck"
    ],
    "components": [
      "wreck-bomb",
      "arc-chain"
    ],
    "desc": "Marks living targets before a lightning chain prioritizes and detonates the marks it reaches.",
    "tier": 1
  },
  {
    "id": "siege-engine",
    "name": "Siege Engine",
    "ingredients": [
      "gun-nest",
      "demolition",
      "nitro-tank"
    ],
    "components": [
      "gun-nest",
      "demolition"
    ],
    "desc": "Mobile escorts designate targets for artillery; that impact authorizes a limited escort burst.",
    "tier": 2
  },
  {
    "id": "event-horizon",
    "name": "Event Horizon",
    "ingredients": [
      "singularity",
      "mass-extinction",
      "area"
    ],
    "components": [
      "singularity",
      "mass-extinction"
    ],
    "desc": "A moving singularity gathers and marks enemies, then detonates surviving marks inside its collapse.",
    "tier": 2
  },
  {
    "id": "redline",
    "name": "Redline",
    "ingredients": [
      "asphalt-reaper",
      "nitro-wrath",
      "overcharge",
      "nitro-recycler"
    ],
    "components": [
      "asphalt-reaper",
      "nitro-wrath",
      "overcharge"
    ],
    "desc": "Cruise distance, sustained Nitro and a damaging ram unlock a moving frontal discharge in sequence.",
    "tier": 2
  },
  {
    "id": "afterburn",
    "name": "Afterburn",
    "ingredients": [
      "rear-reaper",
      "furnace",
      "black-ice",
      "speed"
    ],
    "components": [
      "rear-reaper",
      "furnace",
      "black-ice"
    ],
    "desc": "Rear volleys ignite freshly laid oil strips; spreading fire subsides into slippery road hazards.",
    "tier": 2
  },
  {
    "id": "final-verdict",
    "name": "Final Verdict",
    "ingredients": [
      "siege-engine",
      "event-horizon",
      "guard"
    ],
    "components": [
      "gun-nest",
      "demolition",
      "singularity",
      "mass-extinction"
    ],
    "desc": "Escorts designate a zone where an anchor gathers and marks enemies, artillery strikes, and marks collapse in staggered bursts.",
    "tier": 3
  }
];
export const compositeById=Object.fromEntries(composites.map(d=>[d.id,d]));
