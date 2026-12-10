// Authored expansion layouts.
export const EXPANSION_LAYOUTS={
  "floodgate": {
    "name": "Floodgate",
    "brief": "Hold a raised gate against attackers crossing mud.",
    "enemies": [
      [
        "b",
        1,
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
        "b2",
        1,
        1,
        4,
        "sentinel"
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
        1
      ],
      [
        1,
        0,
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
        -1
      ],
      [
        0,
        1
      ],
      [
        1,
        1
      ]
    ],
    "objective": [
      "defend",
      [
        [
          -3,
          0
        ]
      ],
      3
    ],
    "radius": 3
  },
  "beacon": {
    "name": "Beacon Hill",
    "brief": "Contest separated elevated beacons.",
    "enemies": [
      [
        "b",
        0,
        -1,
        6,
        "sentinel"
      ],
      [
        "m",
        2,
        -1,
        5,
        "hunter"
      ]
    ],
    "h": [
      [
        0,
        0,
        1
      ],
      [
        1,
        -1,
        2
      ],
      [
        0,
        -1,
        1
      ],
      [
        2,
        -1,
        2
      ]
    ],
    "walls": [
      [
        0,
        1
      ]
    ],
    "mud": [],
    "objective": [
      "capture",
      [
        [
          0,
          0
        ],
        [
          1,
          -1
        ]
      ],
      5
    ],
    "radius": 3
  },
  "pilgrim": {
    "name": "Pilgrim's Road",
    "brief": "Escort around a central ridge.",
    "enemies": [
      [
        "b",
        1,
        -1,
        6,
        "breaker"
      ],
      [
        "m",
        2,
        0,
        5,
        "hunter"
      ]
    ],
    "h": [
      [
        0,
        0,
        2
      ],
      [
        0,
        -1,
        2
      ],
      [
        1,
        0,
        1
      ]
    ],
    "walls": [
      [
        1,
        -2
      ]
    ],
    "mud": [
      [
        0,
        1
      ],
      [
        1,
        1
      ]
    ],
    "objective": [
      "escort",
      [
        [
          3,
          -2
        ]
      ],
      5
    ],
    "radius": 3
  },
  "refuge": {
    "name": "Stone Refuge",
    "brief": "Survive crossfire using shelter and terrain.",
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
        "b2",
        1,
        1,
        5,
        "breaker"
      ]
    ],
    "h": [
      [
        -1,
        0,
        1
      ],
      [
        1,
        0,
        1
      ]
    ],
    "walls": [
      [
        0,
        0
      ],
      [
        0,
        2
      ]
    ],
    "mud": [],
    "objective": [
      "survive",
      [],
      3
    ],
    "radius": 3
  },
  "sluice": {
    "name": "Old Sluice",
    "brief": "Mud divides the approach to a protected firing lane.",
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
        "b2",
        1,
        1,
        5,
        "sentinel"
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
    "brief": "Split defenders across narrow approaches.",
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
        "b2",
        1,
        1,
        6,
        "breaker"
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
  "basin": {
    "name": "Sunken Basin",
    "brief": "Use steep drops against the patrol.",
    "enemies": [
      [
        "b",
        -1,
        0,
        7,
        "breaker"
      ],
      [
        "m",
        2,
        -1,
        6,
        "hunter"
      ],
      [
        "b2",
        1,
        1,
        6,
        "breaker"
      ]
    ],
    "h": [
      [
        -1,
        0,
        1
      ],
      [
        -2,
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
        2,
        -1,
        2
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
  "crosswind": {
    "name": "Crosswind Pass",
    "brief": "A mobile marksman retreats along opposing ridges.",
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
        "b2",
        1,
        1,
        6,
        "sentinel"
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
  },
  "bastiongate": {
    "name": "Bastion Gate",
    "brief": "Protect the gate against armored assault.",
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
        "hunter"
      ],
      [
        "b2",
        1,
        1,
        6,
        "breaker"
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
        -1,
        1
      ],
      [
        1,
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
        0,
        2
      ]
    ],
    "mud": [],
    "objective": [
      "defend",
      [
        [
          -3,
          1
        ]
      ],
      3
    ],
    "radius": 3
  },
  "crownstones": {
    "name": "Crown Stones",
    "brief": "Control stones across a trench.",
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
        "b2",
        1,
        1,
        6,
        "breaker"
      ]
    ],
    "h": [
      [
        0,
        0,
        -2
      ],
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
        1,
        1,
        1
      ]
    ],
    "walls": [],
    "mud": [],
    "objective": [
      "capture",
      [
        [
          0,
          -1
        ],
        [
          1,
          1
        ]
      ],
      6
    ],
    "radius": 3
  },
  "longroad": {
    "name": "Long Road",
    "brief": "Escort through a larger winding battlefield.",
    "enemies": [
      [
        "b",
        1,
        -1,
        7,
        "breaker"
      ],
      [
        "m",
        3,
        -1,
        6,
        "hunter"
      ],
      [
        "b2",
        2,
        1,
        6,
        "sentinel"
      ]
    ],
    "h": [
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
        3,
        -1,
        2
      ]
    ],
    "walls": [
      [
        0,
        -1
      ],
      [
        1,
        -2
      ]
    ],
    "mud": [
      [
        0,
        1
      ],
      [
        1,
        1
      ]
    ],
    "objective": [
      "escort",
      [
        [
          4,
          -2
        ]
      ],
      5
    ],
    "radius": 4
  },
  "nightwatch": {
    "name": "Night Watch",
    "brief": "Survive four phases against mobile attackers.",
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
        "b2",
        1,
        1,
        6,
        "breaker"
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
        1
      ],
      [
        2,
        -1,
        2
      ]
    ],
    "walls": [
      [
        0,
        1
      ]
    ],
    "mud": [],
    "objective": [
      "survive",
      [],
      4
    ],
    "radius": 3
  },
  "highcourt": {
    "name": "High Court",
    "brief": "Climb the court or force defenders downhill.",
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
        -1,
        6,
        "hunter"
      ],
      [
        "me",
        1,
        1,
        6,
        null
      ]
    ],
    "h": [
      [
        0,
        -1,
        2
      ],
      [
        0,
        0,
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
        2
      ]
    ],
    "walls": [
      [
        1,
        0
      ]
    ],
    "mud": [],
    "objective": null,
    "radius": 3
  },
  "shatterfield": {
    "name": "Shatterfield",
    "brief": "Opposing ledges expose both sides to displacement.",
    "enemies": [
      [
        "b",
        -1,
        0,
        8,
        "breaker"
      ],
      [
        "m",
        2,
        -1,
        6,
        "hunter"
      ],
      [
        "as",
        1,
        1,
        7,
        null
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
        1,
        1
      ],
      [
        2,
        -1,
        2
      ]
    ],
    "walls": [
      [
        0,
        -2
      ]
    ],
    "mud": [],
    "objective": null,
    "radius": 3
  },
  "ironbridge": {
    "name": "Iron Bridge",
    "brief": "Fight across a raised bridge with flooded flanks.",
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
        3,
        -1,
        6,
        "hunter"
      ],
      [
        "b2",
        2,
        1,
        8,
        "breaker"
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
        3,
        -1,
        2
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
  "stormcourt": {
    "name": "Storm Court",
    "brief": "Break separated defenses and deny high ground.",
    "enemies": [
      [
        "b",
        0,
        -1,
        8,
        "breaker"
      ],
      [
        "m",
        3,
        -1,
        6,
        "oracle"
      ],
      [
        "sh",
        2,
        1,
        7,
        null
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
        3,
        -1,
        2
      ],
      [
        2,
        1,
        2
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
        0,
        2
      ]
    ],
    "mud": [],
    "objective": null,
    "radius": 4
  },
  "marshal": {
    "name": "Iron Marshal",
    "brief": "A shield commander and aggressive escorts defend a plateau.",
    "enemies": [
      [
        "b",
        0,
        0,
        9,
        "warden"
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
        0,
        -1,
        6,
        null
      ]
    ],
    "h": [
      [
        0,
        0,
        1
      ],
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
      ]
    ],
    "walls": [
      [
        1,
        0
      ],
      [
        0,
        2
      ]
    ],
    "mud": [],
    "objective": null,
    "radius": 3
  },
  "tempest": {
    "name": "Tempest Regent",
    "brief": "A high-ground oracle is protected by a mobile frontline.",
    "enemies": [
      [
        "b",
        0,
        -1,
        9,
        "breaker"
      ],
      [
        "m",
        3,
        -1,
        6,
        "oracle"
      ],
      [
        "sh",
        1,
        1,
        7,
        null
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
        3,
        -1,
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
        0,
        0
      ],
      [
        2,
        0
      ]
    ],
    "mud": [],
    "objective": null,
    "radius": 4
  },
  "colossus": {
    "name": "Rift Colossus",
    "brief": "A titan holds a ridge while a second breaker threatens the flank.",
    "enemies": [
      [
        "b",
        -1,
        0,
        9,
        "titan"
      ],
      [
        "m",
        3,
        -1,
        6,
        "oracle"
      ],
      [
        "as",
        1,
        1,
        7,
        null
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
        2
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
        1,
        1
      ],
      [
        3,
        -1,
        2
      ]
    ],
    "walls": [
      [
        0,
        -2
      ],
      [
        2,
        0
      ]
    ],
    "mud": [],
    "objective": null,
    "radius": 4
  },
  "citadelgate": {
    "name": "Citadel Gate",
    "brief": "Contest a fortified entrance.",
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
        3,
        -1,
        6,
        "hunter"
      ],
      [
        "b2",
        2,
        1,
        8,
        "breaker"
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
        3,
        -1,
        2
      ],
      [
        2,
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
    "objective": [
      "capture",
      [
        [
          0,
          -1
        ],
        [
          2,
          0
        ]
      ],
      6
    ],
    "radius": 4
  },
  "headhunter": {
    "name": "Headhunter",
    "brief": "Eliminate the exposed Mender before the deadline.",
    "objective": [
      "assassinate",
      [],
      4,
      "me"
    ],
    "enemies": [
      [
        "b",
        0,
        -1,
        6,
        "breaker"
      ],
      [
        "me",
        2,
        -1,
        6,
        null
      ],
      [
        "b2",
        1,
        1,
        5,
        "sentinel"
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
      ]
    ],
    "walls": [
      [
        0,
        0
      ]
    ],
    "mud": [],
    "radius": 3
  },
  "oraclehunt": {
    "name": "Oracle Hunt",
    "brief": "Eliminate the high-ground Oracle within five rounds.",
    "objective": [
      "assassinate",
      [],
      5,
      "m"
    ],
    "enemies": [
      [
        "b",
        0,
        -1,
        8,
        "breaker"
      ],
      [
        "m",
        3,
        -1,
        6,
        "oracle"
      ],
      [
        "sh",
        1,
        1,
        7,
        null
      ]
    ],
    "h": [
      [
        0,
        -1,
        1
      ],
      [
        3,
        -1,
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
        0,
        0
      ]
    ],
    "mud": [],
    "radius": 4
  },
  "extraction": {
    "name": "Extraction",
    "brief": "Bring every surviving hero into the marked exit region.",
    "objective": [
      "rallypoint",
      [
        [
          2,
          -1
        ],
        [
          2,
          0
        ],
        [
          3,
          -1
        ]
      ],
      5
    ],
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
        1,
        -2,
        5,
        "hunter"
      ],
      [
        "as",
        0,
        2,
        7,
        null
      ]
    ],
    "h": [
      [
        0,
        0,
        1
      ],
      [
        1,
        0,
        1
      ]
    ],
    "walls": [
      [
        0,
        1
      ]
    ],
    "mud": [],
    "radius": 3
  },
  "lastbridge": {
    "name": "Last Bridge",
    "brief": "Move the surviving squad across a raised bridge to safety.",
    "objective": [
      "rallypoint",
      [
        [
          3,
          -1
        ],
        [
          3,
          0
        ],
        [
          4,
          -1
        ]
      ],
      6
    ],
    "enemies": [
      [
        "b",
        0,
        -1,
        8,
        "breaker"
      ],
      [
        "m",
        2,
        -2,
        6,
        "hunter"
      ],
      [
        "as",
        1,
        2,
        7,
        null
      ]
    ],
    "h": [
      [
        0,
        0,
        1
      ],
      [
        1,
        0,
        1
      ],
      [
        2,
        0,
        1
      ]
    ],
    "walls": [
      [
        0,
        1
      ]
    ],
    "mud": [
      [
        1,
        -1
      ]
    ],
    "radius": 4
  },
  "dualward": {
    "name": "Dual Ward",
    "brief": "Occupy both marked sites for two consecutive enemy phases.",
    "objective": [
      "dominion",
      [
        [
          0,
          -1
        ],
        [
          1,
          0
        ]
      ],
      5
    ],
    "enemies": [
      [
        "b",
        1,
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
        0,
        1
      ],
      [
        2,
        -1,
        2
      ]
    ],
    "walls": [
      [
        0,
        1
      ]
    ],
    "mud": [],
    "radius": 3
  },
  "triad": {
    "name": "Triad",
    "brief": "Occupy all three marked sites simultaneously for two phases.",
    "objective": [
      "dominion",
      [
        [
          0,
          -1
        ],
        [
          0,
          0
        ],
        [
          0,
          1
        ]
      ],
      6
    ],
    "enemies": [
      [
        "b",
        1,
        -1,
        7,
        "breaker"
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
        6,
        null
      ]
    ],
    "h": [
      [
        0,
        -1,
        1
      ],
      [
        0,
        0,
        1
      ],
      [
        0,
        1,
        1
      ]
    ],
    "walls": [
      [
        1,
        0
      ]
    ],
    "mud": [],
    "radius": 3
  }
};
