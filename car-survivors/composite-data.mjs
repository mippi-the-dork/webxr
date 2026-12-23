// Data only. Components are authored weapon definitions, not extra inventory slots.
export const composites=[
  {
    "id": "weapon-road-hammer",
    "name": "Road Hammer",
    "ingredients": [
      "weapon-road-drill",
      "weapon-shock-ram",
      "equipment-nitro-recycler"
    ],
    "components": [
      "weapon-road-drill",
      "weapon-shock-ram"
    ],
    "desc": "Stores distance-built impacts and releases a traveling frontal shock front under Nitro.",
    "tier": 1
  },
  {
    "id": "weapon-crosswind",
    "name": "Crosswind",
    "ingredients": [
      "weapon-tailgun",
      "weapon-crossfire",
      "equipment-turbocharger"
    ],
    "components": [
      "weapon-tailgun",
      "weapon-crossfire"
    ],
    "desc": "Paired side volleys pull struck enemies toward a rear corridor, then converge follow-up fire there.",
    "tier": 1
  },
  {
    "id": "weapon-kill-switch",
    "name": "Kill Switch",
    "ingredients": [
      "weapon-wreck-bomb",
      "weapon-arc-chain",
      "equipment-lucky-dice"
    ],
    "components": [
      "weapon-wreck-bomb",
      "weapon-arc-chain"
    ],
    "desc": "Marks living targets before a lightning chain prioritizes and detonates the marks it reaches.",
    "tier": 1
  },
  {
    "id": "weapon-siege-engine",
    "name": "Siege Engine",
    "ingredients": [
      "weapon-gun-nest",
      "weapon-demolition",
      "equipment-auxiliary-nitro-tank"
    ],
    "components": [
      "weapon-gun-nest",
      "weapon-demolition"
    ],
    "desc": "Mobile escorts designate targets for artillery; that impact authorizes a limited escort burst.",
    "tier": 2
  },
  {
    "id": "weapon-event-horizon",
    "name": "Event Horizon",
    "ingredients": [
      "weapon-singularity",
      "weapon-mass-extinction",
      "equipment-blast-amplifier"
    ],
    "components": [
      "weapon-singularity",
      "weapon-mass-extinction"
    ],
    "desc": "A moving singularity gathers and marks enemies, then detonates surviving marks inside its collapse.",
    "tier": 2
  },
  {
    "id": "weapon-redline",
    "name": "Redline",
    "ingredients": [
      "weapon-asphalt-reaper",
      "weapon-nitro-wrath",
      "weapon-overcharge",
      "equipment-nitro-recycler"
    ],
    "components": [
      "weapon-asphalt-reaper",
      "weapon-nitro-wrath",
      "weapon-overcharge"
    ],
    "desc": "Cruise distance, sustained Nitro and a damaging ram unlock a moving frontal discharge in sequence.",
    "tier": 2
  },
  {
    "id": "weapon-afterburn",
    "name": "Afterburn",
    "ingredients": [
      "weapon-rear-reaper",
      "weapon-furnace",
      "weapon-black-ice",
      "equipment-turbocharger"
    ],
    "components": [
      "weapon-rear-reaper",
      "weapon-furnace",
      "weapon-black-ice"
    ],
    "desc": "Rear volleys ignite freshly laid oil strips; spreading fire subsides into slippery road hazards.",
    "tier": 2
  },
  {
    "id": "weapon-final-verdict",
    "name": "Final Verdict",
    "ingredients": [
      "weapon-siege-engine",
      "weapon-event-horizon",
      "equipment-impact-buffer"
    ],
    "components": [
      "weapon-gun-nest",
      "weapon-demolition",
      "weapon-singularity",
      "weapon-mass-extinction"
    ],
    "desc": "Escorts designate a zone where an anchor gathers and marks enemies, artillery strikes, and marks collapse in staggered bursts.",
    "tier": 3
  }
];
export const compositeById=Object.fromEntries(composites.map(d=>[d.id,d]));
