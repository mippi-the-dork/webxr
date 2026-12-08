# Ice Cream Park artwork replacement

Normal 3D play (including AR) and the workshop 3D preview use imported glTF
2.0 binary models from `models/`. The old forced procedural mode has been
removed. Only a real missing/invalid model triggers a lazy emergency visual;
the separate illustrated 2D view remains available. Gameplay coordinates,
timing, selection, scoring, and animation do not depend on the art.

## Replace an asset

1. Import an existing GLB from models/ into Blender (glTF uses Y-up and
   one board tile = one game unit; Blender converts axes on import).
2. Model in place. Preserve the original pivot, approximate bounds,
   orientation, relative height and scoop stacking seat.
3. Export glTF 2.0 Binary (.glb) over the same filename. Embed textures.
   Use ordinary PBR materials, vertex colors and uncompressed mesh data.
4. Commit the replacement. Increase MODEL_REVISION in asset-models.mjs
   and the matching module URL cache revision in the game and preview.

The catalog is in asset-models.mjs. The Unscooper uses carts/unscooper.glb.
No gameplay code needs editing for a replacement that honors the contracts.
Draco, Meshopt and KTX2 compression are not configured.

## Model contracts

- Carts: one asset for regular, fixed, constructed and preview appearances.
  Preserve the tile-center pivot. The game adds the fixture foundation,
  selection rings, charge state, progress bar, and activation flash.
- Cones: empty cone per carrier type. Preserve body center .39 and rim .675.
  Scoops and Cherry are separate at their original local origins; the game
  stacks and bounces them, and derives ghosts from the same models.
- Props: all tree, statue, bench, fountain, log, pedestal and bird models
  can be replaced individually. Fountain droplets remain animated effects.
- Arches: preserve height and base location. Keep an object named Flag
  (its pivot at the flagpole edge) if the flag should animate. For route
  colors, use a neutral PathAccent mesh or a material named PathAccent;
  the game colors it and Flag by route. Original colored vertices remain
  supported. 
- Bird: preserve Left wing and Right wing nodes (underscore names also
  accepted) and their local axes for animation.
- Terrain: `terrain/kit.glb` is a reusable kit for all board sizes, including
  custom parks. Preserve the following named nodes and their local origins:
  - Tile: neutral white surface; tinted at runtime for grass or beat shade.
  - Base: unit box, scaled to board size.
  - Skirt0, Skirt1, Skirt2: edge dirt blocks, bottom at about -.23.
  - Grass0..2, Lawn0..2, Lot0..2, Obstacle0..2: vegetation/decor variants.
    Lot variants also contain the four corner marks.
  - Path0..2: dirt details; PathTrim: small edge detail along grass.
  The game assembles all pieces as shared instanced meshes, rather than
  baking unique meshes for each board. Service tiles keep independently
  hideable vegetation. Do not bake props or gameplay effects into these files.
- Pebbles: `terrain/pebble-paver.glb`, named PaverSides and PaverTop.
  The top is the only top face; preserve its .124 height above the tile
  origin. Use a neutral, embedded stone texture; the game tints PaverTop
  softly for accepted/rejected results. Do not add grass to the paver.

Interactive grid outlines, arrows, entry circles, shadows, wind lines,
droppings, water droplets, result stamps and other live effects are
game-controlled geometry, not art models.

## Verification

There are 34 loaded-model catalog entries: 32 existing objects, plus the
terrain kit and the pebble paver. All are original low-poly art seeds, not
new hand-authored models. The two terrain GLBs can be regenerated from the
seed source using `node tests/build-terrain-assets.mjs` (requires Node and
@napi-rs/canvas). Do not regenerate over hand-authored replacements.

Browser console: `iceCreamArtStats()` shows imported, loading and failed
slot counts, renderer draw calls, triangles and memory counts. Real device
AR frame times require device testing. 

### Additional creator scenery
The replaceable files `props/shrub.glb`, `props/flowers.glb` and
`props/tallgrass.glb` are static vertex-colored seed models, centered on a
single tile with their bases at ground height. They are blocking scenery,
not carts. The existing automatic lawn vegetation is part of the terrain
kit. The source exporter can regenerate the three new files with
`node tests/build-terrain-assets.mjs --scenery`.
