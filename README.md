# The world in 1500

[Open the atlas](https://davidfreeborn.github.io/World-in-1500/) · [Compare sizes](https://davidfreeborn.github.io/World-in-1500/#compare)

Explore eight monuments as they may have looked around 1500. Turn a building in the light, look up from the entrance or compare it with another building at the same scale.

[![The Golden Pavilion seen from the pond in the first reconstruction](public/views/kyoto.webp)](https://davidfreeborn.github.io/World-in-1500/#kyoto)

## Exploring the buildings

Open a numbered marker or its illustration to explore a building. The [map](research/regions.md) shows 44 political areas and 25 cultural regions. Turn either layer off to see more of the underlying terrain. Select an area or use **Find a region** to read a short account and follow its source. The shading is approximate.

- **Orbit** turns around the building. Drag to rotate, scroll or pinch to zoom, and double-click a detail to centre it. **Full view** returns to the starting point. **Aerial** shows the site from above.
- **Walk** starts at the entrance. Drag right to look right. W and S move forward and back, A and D move sideways. You can also hold down the arrows on the screen. In Kyoto, **Pond view** takes you across the water.
- **Fly** starts from the current view. Movement stays horizontal even when you look up. E takes you up, Q takes you down and Shift increases your speed. Scroll or pinch to zoom.
- **Surroundings** adds a possible landscape at seven sites and selected [neighbouring buildings](research/settings.md) at four of them. It starts off. The pond in Kyoto and the rock court in Lalibela stay visible. The Jerusalem model shows the shrine alone.
- **About this monument** opens the evidence for that building. **Research and sources** opens the complete guide.

With the viewer in focus, use the arrow keys to look around, + and − to zoom and Home to reset. Pressing W, A, S or D while orbiting switches to flight. **Measure** gives the straight-line distance between two points on the model. Click the points, or use Shift with the arrow keys to position the crosshair and Enter to select.

**Compare sizes** starts with five buildings. Choose **Monuments** to compare any selection from the eight. Drag sideways to rotate them, scroll or pinch to zoom and Shift-drag to pan. The parallel projection keeps the ruler fixed as you turn. **Front** gives true heights, **From above** shows the roofs and **First 5 metres** isolates a strip near each entrance. **Overlay** puts the models on a common centre. On narrow screens both rows use the same scale. Every scale figure measures 1.70 m including headwear. Their clothes draw on regional sources. The figures illustrate a common height and say nothing about average stature.

## The evidence

Each building raises a different question about the year 1500. The notes link to the measurements, illustrations and historical accounts behind the reconstructions.

| Monument | Approximate model height | A question the evidence leaves open |
| --- | ---: | --- |
| [El Castillo, Chichén Itzá](research/chichen.md) | 31 m with crest | How much stucco survived on the upper temple and terraces? |
| [Tower of Pisa](research/pisa.md) | 56 m | How far had the tower tilted before the first recorded plumb-line measurement? |
| [Great Pyramid, Giza](research/giza.md) | 138 m | How much stone disappeared between 1500 and the nineteenth-century survey? |
| [Qutb Minar, Delhi](research/delhi.md) | 76 m | What was the shape of the lost cupola? |
| [Golden Pavilion, Kyoto](research/kyoto.md) | 14 m | Where did the top chamber stand, and how much of the building was gilded? |
| [Biete Giyorgis, Lalibela](research/lalibela.md) | 13 m | How many nested crosses were visible on the roof? |
| [Dome of the Rock, Jerusalem](research/jerusalem.md) | 39.4 m including finial | How much of the exterior mosaic survived? |
| [Haʻamonga ʻa Maui, Tongatapu](research/tonga.md) | 4.5 m | How much have the uprights moved since construction? |

At El Castillo, change **Possible finish** to compare different amounts of surviving plaster. The roofline stands about 30 m above the ground. The model allows just under another metre for the carved crest.

Kyoto offers two interpretations. Switch between them below the viewer. The comparison uses the version based on the pre-fire surveys.

The models reconstruct exteriors. The simpler buildings around them give a sense of distance and position. The stonework, finishes, figures, lighting and landscapes include artistic interpretation. The map uses modern physical geography in the equal-area [Equal Earth projection](https://equal-earth.com/equal-earth-projection.html). It omits modern state borders and lakes classified as reservoirs. Coasts and waterways have changed over five centuries.

## Running locally

Use Node.js 24 and npm. The web assets are checked in. A normal build needs no downloads beyond the npm dependencies.

```sh
npm ci
npm run dev
```

For a static build and local checks, run the following from the repository root.

```sh
npm run build
npm test
node tools/check.mjs
node tools/check-regions.mjs
node tools/travel.mjs
```

The build writes `dist/` with relative URLs. Serve that directory over HTTP. GitHub Pages serves the root of the `gh-pages` branch. The `main` branch contains the source.

The unit tests decode each comparison mesh and check their bounds against the scale drawings. The browser checks use a local installation of Chrome. Set the environment variable `BROWSER` to `msedge` to use Edge. Playwright reads the built files under the same URL path as the published site. The checks cover keyboard and touch controls, changes of viewpoint, measurements, scale views, reduced motion and the still view when WebGL is unavailable. Screenshots, timings and automated accessibility results go to `qa/local/`. Pass `--published` to test the live site and write to `qa/online/`. The travel check approaches the walls, backs away to the limit and looks down on each building from above. Inspect the captures in `qa/travel/` for clipping. Run `node tools/orbit.mjs` to check repeated renders at fixed positions, full turns in Pisa and Delhi, and zoom response at a wall. Run `node tools/verify-pages.mjs` to check the SHA-256 digest of each served file against the local build.

## Model and asset pipeline

- [Site records](src/sites.js) hold longitude and latitude, dimensions, camera positions and lighting. Each [model](src/models/) uses metres with the vertical axis pointing up. The figures have separate meshes.
- `npm run models` rebuilds geometry, approximates ambient occlusion and groups triangles by material. The compiler quantises the vertices and compresses the data with meshoptimizer and gzip. It also produces the orthographic drawings and their dimensions. To rebuild one model, use `node tools/bake.mjs pisa` with the appropriate identifier.
- [Ground surfaces](src/ground.js) blend material photographs using a site-wide mask, with separate patterns for wear and vegetation. [Distant relief](research/terrain.md) comes from smoothed elevations. A separate shadow map for the surrounding architecture updates only when the sun changes. [Collision checks](src/navigation.js) run on nearby objects independently of the rendering batches.
- The [viewer](src/viewer.js) loads on demand. The map needs no WebGL. The 3D views use WebGL 2, physical materials, shadow maps, instanced trees and a reflected scene for the pond. The reflection updates when the camera or scene changes. On compatible desktop hardware a separate pass adds contact shading from the depth buffer. If the camera repeatedly misses frames during motion, the viewer reduces the number of pixels it draws, then restores the full image at rest. The renderer stops when the view is still, except when the optional ripples are running. A rendered still remains available if the viewer cannot start.
- After a model or lighting change, build once, run `node tools/posters.mjs` in a Chrome environment with WebGL 2, then build again to include the new stills.
- For an optional rebuild of the geographic and photographic assets, use PowerShell 7 to run `tools/sources.ps1`. It saves the source archives and images in `.cache/`. Then run `npm run map`, `node tools/materials.mjs`, `node tools/land.mjs`, `node tools/relief.mjs` and `node tools/sprigs.mjs`. The relief script downloads missing tiles into `.cache/relief`. The scripts for [patina](tools/patina.mjs) and [gold leaf](tools/kyoto-leaf.mjs) generate their own textures. [Delhi’s ornament](research/delhi.md#carved-inscriptions) needs a local Arabic font at build time.

The [figure preparation script](tools/people-assets.mjs) describes how to rebuild the anatomy and skin maps from the original MakeHuman assets. These prepared parts are checked in with the other model data.

To add a monument, begin with a research note and a measured profile. Add the model and scale figure, register the site and its sources, then check its [map marker](src/map.js), camera limits, aerial view and [ground materials](src/data/land.js). The [comparison](src/scale.js) draws its choices from the full site catalogue, sorts them by height and opens with the first five catalogue entries selected. New entries need both meshes and dimensioned drawings. Extend the [compiler](tools/bake.mjs) and [tests](tests/atlas.test.mjs), regenerate the assets and check all views at desktop and phone widths.

## Credits

The historical layers adapt [Historical Basemaps by André Ourednik and contributors](https://github.com/aourednik/historical-basemaps). [Source data, changes and GPL v3 licence](public/atlas/). Rebuild the projected file with `node tools/regions.mjs`.

The map uses [Natural Earth physical vectors](https://www.naturalearthdata.com/downloads/50m-physical-vectors/) and [shaded relief](https://www.naturalearthdata.com/downloads/10m-raster-data/10m-shaded-relief/). [Poly Haven](https://polyhaven.com/license) supplies the CC0 surface and sky photography. [Material credits](src/data/credits.js) and [ground photography credits](src/data/groundCredits.js) accompany the atlas. The branches use [Island Tree 03](https://polyhaven.com/a/island_tree_03) and [Pine Tree 01](https://polyhaven.com/a/pine_tree_01) by Rob Tuytel and Rico Cilliers.

[Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) via AWS supply the [elevation grids](research/terrain.md). European terrain uses Copernicus data and information funded by the European Union (EU-DEM). Mexican terrain comes from INEGI, Continental relief, 2016. SRTM and GMTED2010 courtesy of the U.S. Geological Survey. [Source acknowledgements](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

The heads, hands and feet adapt the [MakeHuman community’s CC0 base mesh and shape targets](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md#c-the-license-for-the-bundled-assets). The [MakeHuman system assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) also supply the skin textures.

See the [software notices](public/software-licences.txt) and [EB Garamond licence](public/fonts/OFL.txt).
