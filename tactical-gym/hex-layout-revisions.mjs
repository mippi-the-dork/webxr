// Targeted encounter revisions; frozen original layouts remain available to existing expeditions.
export const REVISED_LAYOUTS={
  "sluice": {
    "name": "Old Sluice",
    "brief": "A Saboteur slows the muddy approach while a Marksman fires from the raised bank. Raise the Ranger to contest the firing lane.",
    "enemies": [
      [
        "b",
        0,
        -1,
        6,
        "breaker"
      ],
      [
        "m",
        2,
        -1,
        5,
        "hunter"
      ],
      [
        "sb",
        1,
        1,
        5
      ]
    ],
    "h": [
      [
        1,
        -1,
        1
      ],
      [
        2,
        -1,
        2
      ],
      [
        0,
        -1,
        1
      ],
      [
        -1,
        0,
        1
      ],
      [
        -1,
        1,
        1
      ]
    ],
    "walls": [
      [
        0,
        -2
      ]
    ],
    "mud": [
      [
        0,
        0
      ],
      [
        0,
        1
      ],
      [
        1,
        0
      ]
    ],
    "objective": null,
    "radius": 3
  },
  "archway": {
    "name": "Broken Archway",
    "brief": "A Mender sustains the sentinel behind the broken arch. Separate the formation and concentrate damage.",
    "enemies": [
      [
        "b",
        0,
        -1,
        7,
        "sentinel"
      ],
      [
        "m",
        2,
        -1,
        6,
        "hunter"
      ],
      [
        "me",
        1,
        1,
        6
      ]
    ],
    "h": [
      [
        0,
        -1,
        1
      ],
      [
        1,
        1,
        1
      ],
      [
        2,
        -1,
        2
      ],
      [
        -1,
        1,
        1
      ]
    ],
    "walls": [
      [
        0,
        0
      ],
      [
        1,
        0
      ]
    ],
    "mud": [],
    "objective": null,
    "radius": 3
  },
  "crosswind": {
    "name": "Crosswind Pass",
    "brief": "A retreating Marksman and a Pikeman threaten different ranges. Contest the ridge rather than chasing the Marksman directly.",
    "enemies": [
      [
        "b",
        0,
        -1,
        7,
        "breaker"
      ],
      [
        "m",
        2,
        -1,
        6,
        "skirmisher"
      ],
      [
        "pk",
        1,
        1,
        6
      ]
    ],
    "h": [
      [
        0,
        -1,
        1
      ],
      [
        1,
        -1,
        2
      ],
      [
        2,
        -1,
        2
      ],
      [
        1,
        1,
        1
      ],
      [
        -1,
        1,
        1
      ]
    ],
    "walls": [
      [
        0,
        2
      ]
    ],
    "mud": [
      [
        0,
        0
      ]
    ],
    "objective": null,
    "radius": 3
  }
};

// Version 3 retains all version-2 revisions and adds distinct spatial problems.
export const VARIETY_LAYOUTS={
  "basin": {
    "name": "Sunken Basin",
    "brief": "A low central bowl separates two elevated banks. Use the southern ramp or reshape the lip; a Bombardier punishes clustered approaches.",
    "enemies": [
      [
        "b",
        -1,
        0,
        7,
        "breaker"
      ],
      [
        "bo",
        2,
        -1,
        6
      ],
      [
        "b2",
        1,
        2,
        6,
        "breaker"
      ]
    ],
    "h": [
      [
        -2,
        0,
        1
      ],
      [
        -1,
        0,
        1
      ],
      [
        0,
        0,
        -2
      ],
      [
        0,
        1,
        -2
      ],
      [
        1,
        0,
        -1
      ],
      [
        2,
        -1,
        2
      ],
      [
        1,
        2,
        1
      ],
      [
        0,
        2,
        0
      ],
      [
        -1,
        2,
        1
      ]
    ],
    "walls": [
      [
        1,
        -2
      ]
    ],
    "mud": [],
    "objective": null,
    "radius": 3
  },
  "ironbridge": {
    "name": "Iron Bridge",
    "brief": "A Pikeman covers the bridge while a Hunter watches the north bank. Raise a flank out of the depression instead of crowding the narrow crossing.",
    "enemies": [
      [
        "b",
        0,
        0,
        8,
        "sentinel"
      ],
      [
        "m",
        2,
        -3,
        6,
        "hunter"
      ],
      [
        "pk",
        2,
        0,
        8
      ]
    ],
    "h": [
      [
        -1,
        0,
        1
      ],
      [
        0,
        0,
        2
      ],
      [
        1,
        0,
        2
      ],
      [
        2,
        0,
        1
      ],
      [
        2,
        -3,
        2
      ],
      [
        1,
        -2,
        1
      ],
      [
        0,
        -2,
        -1
      ],
      [
        0,
        -1,
        -1
      ],
      [
        0,
        1,
        -1
      ],
      [
        1,
        1,
        -1
      ],
      [
        1,
        -1,
        -1
      ]
    ],
    "walls": [
      [
        2,
        -2
      ]
    ],
    "mud": [
      [
        0,
        -1
      ],
      [
        0,
        1
      ],
      [
        1,
        -1
      ],
      [
        1,
        1
      ]
    ],
    "objective": null,
    "radius": 4
  },
  "highcourt": {
    "name": "High Court",
    "brief": "The Warden and Mender share a terrace while a Hunter watches from the opposite side. Separate the support pair or approach from the lower flank.",
    "enemies": [
      [
        "b",
        0,
        -1,
        8,
        "warden"
      ],
      [
        "m",
        2,
        1,
        6,
        "hunter"
      ],
      [
        "me",
        1,
        -1,
        6
      ]
    ],
    "h": [
      [
        0,
        -1,
        2
      ],
      [
        1,
        -1,
        2
      ],
      [
        0,
        0,
        1
      ],
      [
        -1,
        0,
        1
      ],
      [
        -1,
        -1,
        1
      ],
      [
        2,
        1,
        2
      ],
      [
        1,
        1,
        1
      ]
    ],
    "walls": [
      [
        1,
        0
      ],
      [
        2,
        -2
      ]
    ],
    "mud": [],
    "objective": null,
    "radius": 3
  },
  "stonealley": {
    "name": "Stone Alley",
    "brief": "A Shade threatens the exposed rear while a Pikeman controls the alley. Use the staggered walls to isolate one threat at a time.",
    "radius": 3,
    "enemies": [
      [
        "b",
        0,
        -1,
        6,
        "sentinel"
      ],
      [
        "as",
        0,
        2,
        5
      ],
      [
        "pk",
        2,
        -1,
        7
      ]
    ],
    "h": [
      [
        0,
        -1,
        1
      ],
      [
        2,
        -1,
        1
      ],
      [
        0,
        2,
        0
      ],
      [
        -1,
        1,
        1
      ],
      [
        1,
        -1,
        0
      ]
    ],
    "walls": [
      [
        0,
        0
      ],
      [
        1,
        0
      ],
      [
        -1,
        -1
      ]
    ],
    "mud": [
      [
        0,
        1
      ]
    ],
    "objective": null
  }
};
