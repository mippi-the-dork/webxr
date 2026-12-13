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
    "desc": "Distance-powered frontal strikes and Nitro electrical arcs",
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
    "desc": "Rear fire and alternating broadside volleys",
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
    "desc": "Marks targets and chains lightning through enemy groups",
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
    "desc": "Deployable guns and delayed artillery impacts",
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
    "desc": "Pulls enemies together and marks them for explosive destruction",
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
    "desc": "Distance, Nitro and speed-powered attacks in one assembly",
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
    "desc": "Rearward volleys with burning trails and traction-reducing lubricant",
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
    "desc": "Four coordinated attack systems combine territorial control and chain destruction",
    "tier": 3
  }
];
export const compositeById=Object.fromEntries(composites.map(d=>[d.id,d]));
