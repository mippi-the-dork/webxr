// Authored expansion layouts.
export const EXPANSION_LAYOUTS={
"miresovereign":{"name":"Mire Sovereign","brief":"A mud-armored guardian holds a narrow approach with ranged support.","radius":3,"enemies":[["b",0,-1,8,"miresovereign"],["m",2,-1,5,"hunter"],["b2",1,1,5,"sentinel"]],"h":[[0,-1,1],[1,1,1],[0,0,-1],[1,0,-1]],"walls":[[0,-2]],"mud":[[0,0],[1,0],[0,1],[1,-1]],"objective":null},
"drownedcolossus":{"name":"Drowned Colossus","brief":"A displacement specialist guards a broken causeway above the mire. A Shade approaches from the far bank.","radius":4,"enemies":[["b",0,-1,9,"drownedcolossus"],["m",2,-1,5,"hunter"],["as",3,0,5,null]],"h":[[0,-1,1],[0,0,-2],[1,0,-1],[1,1,1],[2,-1,1]],"walls":[[0,-2]],"mud":[[0,0],[1,0],[0,1],[1,-1]],"objective":null},
"fallenarchitect":{"name":"Fallen Architect","brief":"An elevated guardian and Earthbinder defend fractured ancient foundations.","radius":3,"enemies":[["b",0,-1,8,"fallenarchitect"],["sh",2,-1,5,null],["m",1,1,5,"hunter"]],"h":[[0,-1,1],[2,-1,2],[1,1,1],[0,0,-1]],"walls":[[1,0],[0,-2]],"mud":[],"objective":null},
"oathkeeper":{"name":"Oathkeeper","brief":"A guardian draws protection from a Mender behind ancient walls.","radius":4,"enemies":[["b",0,-1,9,"oathkeeper"],["me",1,-2,6,null],["b2",1,1,7,"breaker"]],"h":[[0,-1,1],[1,-2,1],[1,1,1],[0,0,-1]],"walls":[[1,-1],[0,-2]],"mud":[],"objective":null},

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
  },
  "rustwarden": {
    "name": "Rust Warden",
    "brief": "Shield formation across muddy approaches",
    "radius": 3,
    "enemies": [
      [
        "b",
        0,
        -1,
        8,
        "rustwarden"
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
      ]
    ],
    "mud": [
      [
        0,
        1
      ],
      [
        1,
        -1
      ]
    ],
    "objective": null
  },
  "glassoracle": {
    "name": "Glass Oracle",
    "brief": "Elevated marksman protected by an Earthbinder",
    "radius": 3,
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
        "glassoracle"
      ],
      [
        "sh",
        1,
        1,
        6,
        null
      ]
    ],
    "h": [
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
    "objective": null
  },
  "gravelord": {
    "name": "Gravel Lord",
    "brief": "Displacement specialist on a broken ledge",
    "radius": 3,
    "enemies": [
      [
        "b",
        -1,
        0,
        9,
        "gravelord"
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
        6,
        null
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
    "objective": null
  },
  "siegekeeper": {
    "name": "Siege Keeper",
    "brief": "Defender supported by a healer",
    "radius": 4,
    "enemies": [
      [
        "b",
        0,
        0,
        9,
        "siegekeeper"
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
        8,
        "breaker"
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
        1,
        0
      ]
    ],
    "mud": [],
    "objective": null
  },
  "thunderhand": {
    "name": "Thunder Hand",
    "brief": "Terrain controller and mobile ranged formation",
    "radius": 4,
    "enemies": [
      [
        "bo",
        1,
        -1,
        7,
        "thunderhand"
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
        0,
        0,
        -1
      ]
    ],
    "walls": [
      [
        0,
        1
      ]
    ],
    "mud": [],
    "objective": null
  },
  "riftwarden": {
    "name": "Rift Warden",
    "brief": "Armored commander across a deep ravine",
    "radius": 4,
    "enemies": [
      [
        "b",
        -1,
        0,
        9,
        "riftwarden"
      ],
      [
        "sh",
        2,
        -1,
        7,
        null
      ],
      [
        "b2",
        1,
        1,
        9,
        "breaker"
      ]
    ],
    "h": [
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
    "objective": null
  },
  "obsidian": {
    "name": "Obsidian King",
    "brief": "Titan with healer and ranged support",
    "radius": 4,
    "enemies": [
      [
        "b",
        0,
        -1,
        9,
        "obsidian"
      ],
      [
        "me",
        2,
        -1,
        6,
        null
      ],
      [
        "m",
        2,
        1,
        6,
        "oracle"
      ]
    ],
    "h": [
      [
        0,
        -1,
        2
      ],
      [
        2,
        -1,
        1
      ],
      [
        2,
        1,
        2
      ],
      [
        0,
        0,
        -2
      ]
    ],
    "walls": [
      [
        1,
        0
      ]
    ],
    "mud": [],
    "objective": null
  },
  "ashqueen": {
    "name": "Ash Queen",
    "brief": "Oracle supported by a Shade and shield defender",
    "radius": 4,
    "enemies": [
      [
        "m",
        3,
        -1,
        6,
        "ashqueen"
      ],
      [
        "as",
        0,
        -1,
        7,
        null
      ],
      [
        "b",
        1,
        1,
        9,
        "warden"
      ]
    ],
    "h": [
      [
        3,
        -1,
        2
      ],
      [
        0,
        -1,
        1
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
      ],
      [
        0,
        0
      ]
    ],
    "mud": [],
    "objective": null
  },
  "worldbreaker": {
    "name": "Worldbreaker",
    "brief": "Titan and Earthbinder across a fractured plateau",
    "radius": 4,
    "enemies": [
      [
        "b",
        -1,
        0,
        9,
        "worldbreaker"
      ],
      [
        "sh",
        2,
        -1,
        7,
        null
      ],
      [
        "bo",
        2,
        1,
        7,
        null
      ]
    ],
    "h": [
      [
        -1,
        0,
        2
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
        0,
        -2
      ]
    ],
    "mud": [],
    "objective": null
  },
  "ashmarshal": {
    "name": "Ash Marshal",
    "brief": "Armored formation with healing support",
    "radius": 4,
    "enemies": [
      [
        "b",
        0,
        -1,
        9,
        "ashmarshal"
      ],
      [
        "me",
        2,
        -1,
        6,
        null
      ],
      [
        "pk",
        1,
        1,
        8,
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
        0
      ]
    ],
    "mud": [],
    "objective": null
  },
  "voidoracle": {
    "name": "Void Oracle",
    "brief": "Long-range threat across a split ridge",
    "radius": 4,
    "enemies": [
      [
        "m",
        3,
        -1,
        6,
        "voidoracle"
      ],
      [
        "sh",
        0,
        -1,
        7,
        null
      ],
      [
        "sb",
        1,
        1,
        6,
        null
      ]
    ],
    "h": [
      [
        3,
        -1,
        2
      ],
      [
        0,
        -1,
        1
      ],
      [
        0,
        0,
        -2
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
    "objective": null
  },
  "lasttitan": {
    "name": "The Last Titan",
    "brief": "Twin displacement threats on a narrow ridge",
    "radius": 4,
    "enemies": [
      [
        "b",
        -1,
        0,
        9,
        "lasttitan"
      ],
      [
        "b2",
        1,
        1,
        9,
        "breaker"
      ],
      [
        "sg",
        3,
        -1,
        9,
        null
      ]
    ],
    "h": [
      [
        -1,
        0,
        2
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
        1,
        1,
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
    "objective": null
  },
  "ashford": {
    "name": "Ash Ford",
    "brief": "Cross flooded ground against a mobile patrol",
    "radius": 3,
    "enemies": [
      [
        "b",
        0,
        -1,
        5,
        "breaker"
      ],
      [
        "m",
        2,
        -1,
        4,
        "hunter"
      ]
    ],
    "h": [
      [
        1,
        0,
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
      ]
    ],
    "objective": null
  },
  "stonealley": {
    "name": "Stone Alley",
    "brief": "Flank defenders through staggered walls",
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
        "m",
        2,
        -1,
        5,
        "hunter"
      ],
      [
        "pk",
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
        2,
        -1,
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
    "objective": null
  },
  "amberridge": {
    "name": "Amber Ridge",
    "brief": "Contest a raised lane against a skirmisher",
    "radius": 3,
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
        "skirmisher"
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
      ]
    ],
    "walls": [
      [
        0,
        1
      ]
    ],
    "mud": [],
    "objective": null
  },
  "brokenwell": {
    "name": "Broken Well",
    "brief": "Use a central depression to separate enemies",
    "radius": 3,
    "enemies": [
      [
        "b",
        0,
        -1,
        6,
        "breaker"
      ],
      [
        "sh",
        2,
        -1,
        6,
        null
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
        2,
        -1,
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
    "objective": null
  },
  "saltmarsh": {
    "name": "Salt Marsh",
    "brief": "Muddy flanks slow the approach",
    "radius": 4,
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
        3,
        -1,
        6,
        "hunter"
      ],
      [
        "sb",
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
        3,
        -1,
        2
      ]
    ],
    "walls": [
      [
        0,
        0
      ]
    ],
    "mud": [
      [
        0,
        1
      ],
      [
        1,
        0
      ],
      [
        1,
        -1
      ]
    ],
    "objective": null
  },
  "hollowcourt": {
    "name": "Hollow Court",
    "brief": "Break an elevated support formation",
    "radius": 4,
    "enemies": [
      [
        "b",
        0,
        -1,
        8,
        "warden"
      ],
      [
        "me",
        2,
        -1,
        6,
        null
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
        0,
        -1,
        2
      ],
      [
        2,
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
      ]
    ],
    "mud": [],
    "objective": null
  },
  "blackstairs": {
    "name": "Black Stairs",
    "brief": "Navigate alternating height bands",
    "radius": 4,
    "enemies": [
      [
        "sh",
        0,
        -1,
        7,
        null
      ],
      [
        "m",
        3,
        -1,
        6,
        "hunter"
      ],
      [
        "b",
        1,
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
        2,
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
        2
      ]
    ],
    "walls": [
      [
        0,
        0
      ]
    ],
    "mud": [],
    "objective": null
  },
  "emberpass": {
    "name": "Ember Pass",
    "brief": "Mobile enemies exploit open approach lanes",
    "radius": 4,
    "enemies": [
      [
        "as",
        0,
        -1,
        7,
        null
      ],
      [
        "m",
        3,
        -1,
        6,
        "skirmisher"
      ],
      [
        "b",
        1,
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
        1
      ]
    ],
    "mud": [],
    "objective": null
  },
  "moonbridge": {
    "name": "Moon Bridge",
    "brief": "Cross a narrow ridge while denying enemy high ground",
    "radius": 4,
    "enemies": [
      [
        "b",
        0,
        0,
        8,
        "sentinel"
      ],
      [
        "sh",
        3,
        -1,
        7,
        null
      ],
      [
        "as",
        2,
        1,
        7,
        null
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
        0,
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
    "objective": null
  },
  "deepvault": {
    "name": "Deep Vault",
    "brief": "Defeat healers and heavy defenders across a basin",
    "radius": 4,
    "enemies": [
      [
        "b",
        0,
        -1,
        9,
        "warden"
      ],
      [
        "me",
        2,
        -1,
        6,
        null
      ],
      [
        "sg",
        1,
        1,
        9,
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
        -2
      ],
      [
        1,
        0,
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
        0,
        2
      ]
    ],
    "mud": [],
    "objective": null
  },
  "spirewalk": {
    "name": "Spire Walk",
    "brief": "Open routes between elevated enemy positions",
    "radius": 4,
    "enemies": [
      [
        "sh",
        0,
        -1,
        7,
        null
      ],
      [
        "m",
        3,
        -1,
        6,
        "oracle"
      ],
      [
        "bo",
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
      ],
      [
        1,
        0,
        -1
      ]
    ],
    "walls": [
      [
        0,
        0
      ]
    ],
    "mud": [],
    "objective": null
  },
  "faultcourt": {
    "name": "Fault Court",
    "brief": "Manage displacement and terrain attacks",
    "radius": 4,
    "enemies": [
      [
        "b",
        -1,
        0,
        9,
        "breaker"
      ],
      [
        "sh",
        2,
        -1,
        7,
        null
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
    "objective": null
  },
  "goldgate": {
    "name": "Gold Gate",
    "brief": "Defend a gate against a mixed assault",
    "radius": 3,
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
      ]
    ],
    "walls": [
      [
        0,
        0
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
    ]
  },
  "watchstones": {
    "name": "Watch Stones",
    "brief": "Secure two high-ground sites",
    "radius": 3,
    "enemies": [
      [
        "b",
        1,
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
    ]
  },
  "eastroad": {
    "name": "East Road",
    "brief": "Escort around a fortified ridge",
    "radius": 4,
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
        3,
        -1,
        6,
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
        1,
        0,
        2
      ],
      [
        3,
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
    ]
  },
  "dawnwatch": {
    "name": "Dawn Watch",
    "brief": "Survive a mobile assault for four phases",
    "radius": 4,
    "enemies": [
      [
        "as",
        0,
        -1,
        7,
        null
      ],
      [
        "m",
        3,
        -1,
        6,
        "skirmisher"
      ],
      [
        "b",
        1,
        1,
        7,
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
        3,
        -1,
        2
      ]
    ],
    "walls": [
      [
        0,
        0
      ]
    ],
    "mud": [],
    "objective": [
      "survive",
      [],
      4
    ]
  },
  "runehunt": {
    "name": "Rune Hunt",
    "brief": "Eliminate the enemy terrain controller",
    "radius": 4,
    "enemies": [
      [
        "b",
        0,
        -1,
        8,
        "breaker"
      ],
      [
        "sh",
        3,
        -1,
        7,
        null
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
        3,
        -1,
        2
      ]
    ],
    "walls": [
      [
        0,
        0
      ]
    ],
    "mud": [],
    "objective": [
      "assassinate",
      [],
      5,
      "sh"
    ]
  },
  "westexit": {
    "name": "West Exit",
    "brief": "Extract the entire surviving squad",
    "radius": 4,
    "enemies": [
      [
        "b",
        0,
        -1,
        8,
        "breaker"
      ],
      [
        "as",
        1,
        1,
        7,
        null
      ],
      [
        "m",
        3,
        -2,
        6,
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
    "mud": [],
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
    ]
  },
  "foundation": {
    "name": "Foundation Ruins",
    "brief": "Lower the marked foundations before the deadline.",
    "radius": 3,
    "enemies": [
      [
        "b",
        0,
        -1,
        5,
        "breaker"
      ],
      [
        "m",
        2,
        -1,
        4,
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
        2,
        0
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "demolish",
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
      5,
      0
    ]
  },
  "stoneworks": {
    "name": "Stoneworks",
    "brief": "Lower the marked foundations before the deadline.",
    "radius": 3,
    "enemies": [
      [
        "m",
        1,
        -1,
        4,
        "hunter"
      ],
      [
        "pk",
        2,
        -1,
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
        1,
        0,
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
        2,
        0
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "demolish",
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
      5,
      0
    ]
  },
  "sunkenaltar": {
    "name": "Sunken Altar",
    "brief": "Lower the marked foundations before the deadline.",
    "radius": 3,
    "enemies": [
      [
        "pk",
        0,
        -1,
        6,
        null
      ],
      [
        "sb",
        2,
        -1,
        5,
        null
      ]
    ],
    "h": [
      [
        1,
        -1,
        0
      ],
      [
        1,
        0,
        0
      ],
      [
        1,
        1,
        1
      ]
    ],
    "walls": [
      [
        2,
        0
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "demolish",
      [
        [
          1,
          -1
        ],
        [
          1,
          0
        ]
      ],
      5,
      -1
    ]
  },
  "faultmonument": {
    "name": "Fault Monument",
    "brief": "Lower the marked foundations before the deadline.",
    "radius": 4,
    "enemies": [
      [
        "sb",
        0,
        -1,
        5,
        null
      ],
      [
        "bo",
        1,
        -1,
        6,
        null
      ],
      [
        "me",
        1,
        1,
        5,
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
        2,
        -1,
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
        2
      ]
    ],
    "mud": [
      [
        3,
        -1
      ]
    ],
    "objective": [
      "demolish",
      [
        [
          0,
          0
        ],
        [
          2,
          -1
        ]
      ],
      5,
      0
    ]
  },
  "brokenobelisk": {
    "name": "Broken Obelisk",
    "brief": "Lower the marked foundations before the deadline.",
    "radius": 4,
    "enemies": [
      [
        "bo",
        0,
        -1,
        6,
        null
      ],
      [
        "sg",
        1,
        -1,
        7,
        null
      ],
      [
        "me",
        1,
        1,
        5,
        null
      ]
    ],
    "h": [
      [
        1,
        0,
        1
      ],
      [
        2,
        -1,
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
        2
      ]
    ],
    "mud": [
      [
        3,
        -1
      ]
    ],
    "objective": [
      "demolish",
      [
        [
          1,
          0
        ],
        [
          2,
          -1
        ]
      ],
      5,
      0
    ]
  },
  "riftfoundation": {
    "name": "Rift Foundation",
    "brief": "Lower the marked foundations before the deadline.",
    "radius": 4,
    "enemies": [
      [
        "sg",
        1,
        -1,
        7,
        null
      ],
      [
        "b",
        2,
        -1,
        5,
        "breaker"
      ],
      [
        "me",
        1,
        1,
        5,
        null
      ]
    ],
    "h": [
      [
        0,
        -1,
        0
      ],
      [
        2,
        0,
        0
      ],
      [
        0,
        2,
        1
      ]
    ],
    "walls": [
      [
        3,
        -1
      ]
    ],
    "mud": [],
    "objective": [
      "demolish",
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
      5,
      -1
    ]
  },
  "earthenwall": {
    "name": "Earthen Wall",
    "brief": "Raise the marked earthworks before the deadline.",
    "radius": 3,
    "enemies": [
      [
        "b",
        0,
        -1,
        5,
        "breaker"
      ],
      [
        "m",
        2,
        -1,
        4,
        "hunter"
      ]
    ],
    "h": [
      [
        0,
        0,
        0
      ],
      [
        1,
        -1,
        0
      ],
      [
        1,
        1,
        1
      ]
    ],
    "walls": [
      [
        2,
        0
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "construct",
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
      5,
      1
    ]
  },
  "raisedroad": {
    "name": "Raised Road",
    "brief": "Raise the marked earthworks before the deadline.",
    "radius": 3,
    "enemies": [
      [
        "m",
        1,
        -1,
        4,
        "hunter"
      ],
      [
        "pk",
        2,
        -1,
        6,
        null
      ]
    ],
    "h": [
      [
        0,
        -1,
        0
      ],
      [
        1,
        0,
        0
      ],
      [
        1,
        1,
        1
      ]
    ],
    "walls": [
      [
        2,
        0
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "construct",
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
      5,
      1
    ]
  },
  "hillfort": {
    "name": "Hill Fort",
    "brief": "Raise the marked earthworks before the deadline.",
    "radius": 3,
    "enemies": [
      [
        "pk",
        0,
        -1,
        6,
        null
      ],
      [
        "sb",
        2,
        -1,
        5,
        null
      ]
    ],
    "h": [
      [
        1,
        -1,
        1
      ],
      [
        1,
        0,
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
        2,
        0
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "construct",
      [
        [
          1,
          -1
        ],
        [
          1,
          0
        ]
      ],
      5,
      2
    ]
  },
  "stonecauseway": {
    "name": "Stone Causeway",
    "brief": "Raise the marked earthworks before the deadline.",
    "radius": 4,
    "enemies": [
      [
        "sb",
        0,
        -1,
        5,
        null
      ],
      [
        "bo",
        1,
        -1,
        6,
        null
      ],
      [
        "me",
        1,
        1,
        5,
        null
      ]
    ],
    "h": [
      [
        0,
        0,
        0
      ],
      [
        2,
        -1,
        0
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
        2
      ]
    ],
    "mud": [
      [
        3,
        -1
      ]
    ],
    "objective": [
      "construct",
      [
        [
          0,
          0
        ],
        [
          2,
          -1
        ]
      ],
      5,
      1
    ]
  },
  "watchplatform": {
    "name": "Watch Platform",
    "brief": "Raise the marked earthworks before the deadline.",
    "radius": 4,
    "enemies": [
      [
        "bo",
        0,
        -1,
        6,
        null
      ],
      [
        "sg",
        1,
        -1,
        7,
        null
      ],
      [
        "me",
        1,
        1,
        5,
        null
      ]
    ],
    "h": [
      [
        1,
        0,
        1
      ],
      [
        2,
        -1,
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
        2
      ]
    ],
    "mud": [
      [
        3,
        -1
      ]
    ],
    "objective": [
      "construct",
      [
        [
          1,
          0
        ],
        [
          2,
          -1
        ]
      ],
      5,
      2
    ]
  },
  "riftbridge": {
    "name": "Rift Bridge",
    "brief": "Raise the marked earthworks before the deadline.",
    "radius": 4,
    "enemies": [
      [
        "sg",
        1,
        -1,
        7,
        null
      ],
      [
        "b",
        2,
        -1,
        5,
        "breaker"
      ],
      [
        "me",
        1,
        1,
        5,
        null
      ]
    ],
    "h": [
      [
        0,
        -1,
        0
      ],
      [
        2,
        0,
        0
      ],
      [
        0,
        2,
        1
      ]
    ],
    "walls": [
      [
        3,
        -1
      ]
    ],
    "mud": [],
    "objective": [
      "construct",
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
      5,
      1
    ]
  },
  "lostcourier": {
    "name": "Lost Courier",
    "brief": "Defeat the enemy squad and deliver the living Geomancer to the exit.",
    "radius": 3,
    "enemies": [
      [
        "b",
        0,
        -1,
        5,
        "breaker"
      ],
      [
        "m",
        1,
        -1,
        4,
        "hunter"
      ]
    ],
    "h": [
      [
        2,
        -1,
        0
      ],
      [
        1,
        1,
        1
      ]
    ],
    "walls": [
      [
        2,
        0
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "rescue",
      [
        [
          2,
          -1
        ]
      ],
      7,
      null
    ]
  },
  "shelterroad": {
    "name": "Shelter Road",
    "brief": "Defeat the enemy squad and deliver the living Geomancer to the exit.",
    "radius": 3,
    "enemies": [
      [
        "m",
        0,
        -1,
        4,
        "hunter"
      ],
      [
        "pk",
        1,
        -1,
        6,
        null
      ]
    ],
    "h": [
      [
        2,
        0,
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
        1,
        1
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "rescue",
      [
        [
          2,
          0
        ]
      ],
      7,
      null
    ]
  },
  "guardedexit": {
    "name": "Guarded Exit",
    "brief": "Defeat the enemy squad and deliver the living Geomancer to the exit.",
    "radius": 3,
    "enemies": [
      [
        "pk",
        0,
        -1,
        6,
        null
      ],
      [
        "sb",
        1,
        -1,
        5,
        null
      ]
    ],
    "h": [
      [
        3,
        -1,
        2
      ],
      [
        2,
        -1,
        1
      ]
    ],
    "walls": [
      [
        1,
        1
      ]
    ],
    "mud": [
      [
        2,
        0
      ]
    ],
    "objective": [
      "rescue",
      [
        [
          3,
          -1
        ]
      ],
      7,
      null
    ]
  },
  "longescape": {
    "name": "Long Escape",
    "brief": "Defeat the enemy squad and deliver the living Geomancer to the exit.",
    "radius": 4,
    "enemies": [
      [
        "sb",
        0,
        -1,
        5,
        null
      ],
      [
        "bo",
        1,
        -1,
        6,
        null
      ],
      [
        "me",
        2,
        -1,
        5,
        null
      ]
    ],
    "h": [
      [
        3,
        -1,
        0
      ],
      [
        1,
        1,
        1
      ]
    ],
    "walls": [
      [
        2,
        0
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "rescue",
      [
        [
          3,
          -1
        ]
      ],
      7,
      null
    ]
  },
  "lastrefuge": {
    "name": "Last Refuge",
    "brief": "Defeat the enemy squad and deliver the living Geomancer to the exit.",
    "radius": 4,
    "enemies": [
      [
        "bo",
        0,
        -1,
        6,
        null
      ],
      [
        "sg",
        1,
        -1,
        7,
        null
      ],
      [
        "me",
        2,
        -1,
        5,
        null
      ]
    ],
    "h": [
      [
        3,
        0,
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
        2,
        0
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "rescue",
      [
        [
          3,
          0
        ]
      ],
      7,
      null
    ]
  },
  "farhaven": {
    "name": "Far Haven",
    "brief": "Defeat the enemy squad and deliver the living Geomancer to the exit.",
    "radius": 4,
    "enemies": [
      [
        "sg",
        0,
        -1,
        7,
        null
      ],
      [
        "b",
        1,
        -1,
        5,
        "breaker"
      ],
      [
        "me",
        2,
        -1,
        5,
        null
      ]
    ],
    "h": [
      [
        4,
        -2,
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
        2,
        0
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "rescue",
      [
        [
          4,
          -2
        ]
      ],
      7,
      null
    ]
  },
  "waystones": {
    "name": "Waystones",
    "brief": "Occupy each marked site at the end of an enemy phase; visits persist.",
    "radius": 3,
    "enemies": [
      [
        "b",
        0,
        -1,
        5,
        "breaker"
      ],
      [
        "m",
        2,
        -1,
        4,
        "hunter"
      ]
    ],
    "h": [
      [
        -1,
        -1,
        0
      ],
      [
        0,
        0,
        0
      ],
      [
        1,
        -1,
        0
      ],
      [
        1,
        1,
        1
      ]
    ],
    "walls": [
      [
        2,
        0
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "patrol",
      [
        [
          -1,
          -1
        ],
        [
          0,
          0
        ],
        [
          1,
          -1
        ]
      ],
      5,
      null
    ]
  },
  "ridgepatrol": {
    "name": "Ridge Patrol",
    "brief": "Occupy each marked site at the end of an enemy phase; visits persist.",
    "radius": 3,
    "enemies": [
      [
        "m",
        1,
        -1,
        4,
        "hunter"
      ],
      [
        "pk",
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
        1,
        0,
        1
      ],
      [
        2,
        -1,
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
        2
      ]
    ],
    "mud": [
      [
        3,
        -1
      ]
    ],
    "objective": [
      "patrol",
      [
        [
          0,
          -1
        ],
        [
          1,
          0
        ],
        [
          2,
          -1
        ]
      ],
      5,
      null
    ]
  },
  "threepaths": {
    "name": "Three Paths",
    "brief": "Occupy each marked site at the end of an enemy phase; visits persist.",
    "radius": 3,
    "enemies": [
      [
        "pk",
        0,
        -1,
        6,
        null
      ],
      [
        "sb",
        1,
        -1,
        5,
        null
      ]
    ],
    "h": [
      [
        -1,
        -1,
        2
      ],
      [
        0,
        1,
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
        2,
        0
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "patrol",
      [
        [
          -1,
          -1
        ],
        [
          0,
          1
        ],
        [
          2,
          -1
        ]
      ],
      5,
      null
    ]
  },
  "outerwatch": {
    "name": "Outer Watch",
    "brief": "Occupy each marked site at the end of an enemy phase; visits persist.",
    "radius": 4,
    "enemies": [
      [
        "sb",
        0,
        -1,
        5,
        null
      ],
      [
        "bo",
        1,
        -1,
        6,
        null
      ],
      [
        "me",
        2,
        -1,
        5,
        null
      ]
    ],
    "h": [
      [
        0,
        -2,
        0
      ],
      [
        1,
        0,
        0
      ],
      [
        3,
        -1,
        0
      ],
      [
        1,
        1,
        1
      ]
    ],
    "walls": [
      [
        2,
        0
      ]
    ],
    "mud": [
      [
        0,
        2
      ]
    ],
    "objective": [
      "patrol",
      [
        [
          0,
          -2
        ],
        [
          1,
          0
        ],
        [
          3,
          -1
        ]
      ],
      5,
      null
    ]
  },
  "farstones": {
    "name": "Far Stones",
    "brief": "Occupy each marked site at the end of an enemy phase; visits persist.",
    "radius": 4,
    "enemies": [
      [
        "bo",
        0,
        -1,
        6,
        null
      ],
      [
        "sg",
        1,
        -1,
        7,
        null
      ],
      [
        "me",
        2,
        -1,
        5,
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
        2,
        0,
        1
      ],
      [
        3,
        -2,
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
        2
      ]
    ],
    "mud": [
      [
        3,
        -1
      ]
    ],
    "objective": [
      "patrol",
      [
        [
          0,
          0
        ],
        [
          2,
          0
        ],
        [
          3,
          -2
        ]
      ],
      5,
      null
    ]
  },
  "riftpatrol": {
    "name": "Rift Patrol",
    "brief": "Occupy each marked site at the end of an enemy phase; visits persist.",
    "radius": 4,
    "enemies": [
      [
        "sg",
        1,
        -1,
        7,
        null
      ],
      [
        "b",
        1,
        1,
        5,
        "breaker"
      ],
      [
        "me",
        2,
        0,
        5,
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
        2,
        -1,
        2
      ],
      [
        3,
        0,
        2
      ],
      [
        0,
        2,
        1
      ]
    ],
    "walls": [
      [
        3,
        -1
      ]
    ],
    "mud": [],
    "objective": [
      "patrol",
      [
        [
          0,
          -1
        ],
        [
          2,
          -1
        ],
        [
          3,
          0
        ]
      ],
      5,
      null
    ]
  }
};
