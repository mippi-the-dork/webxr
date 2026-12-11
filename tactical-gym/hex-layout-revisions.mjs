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
