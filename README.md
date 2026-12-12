# The world in 1500

[Open the atlas](https://davidfreeborn.github.io/World-in-1500/) · [Compare sizes](https://davidfreeborn.github.io/World-in-1500/#compare)

Explore five monuments as they may have looked around 1500. Turn a building in the light, look up from the entrance or compare it with another building at the same scale.

[![The Golden Pavilion seen from the pond in the first reconstruction](public/views/kyoto.webp)](https://davidfreeborn.github.io/World-in-1500/#kyoto)

## Exploring the buildings

Choose a monument on the map. Drag to rotate, scroll or pinch to zoom, and double-click to centre a detail. **Ground level** lets you move around the exterior. In Kyoto, **Pond view** moves the camera over the water. Drag to look around and use the on-screen arrows to move. Select **Full view** to return to orbit.

With the viewer in focus, use the arrow keys to look around, + and − to zoom and Home to reset. At eye level use W, A, S and D to move. **Measure** gives the straight-line distance between two points on the model. Click the points, or use Shift with the arrow keys to position the crosshair and Enter to select.

**Compare sizes** uses parallel projection. One metre occupies the same number of pixels on every selected building. Choose a front or overhead view, overlap the drawings, or compare the first five metres. Every scale figure measures 1.70 m including headwear. Their clothes draw on regional sources. The figures illustrate a common height and say nothing about average stature.

## The evidence

Each building raises a different question about the year 1500. The notes link to the measurements, illustrations and historical accounts behind the reconstructions.

| Monument | Approximate model height | A question the evidence leaves open |
| --- | ---: | --- |
| [El Castillo, Chichén Itzá](research/chichen.md) | 30 m | How much of the stairways and serpent carving was still intact? |
| [Tower of Pisa](research/pisa.md) | 56 m | How far had the tower tilted before the first recorded plumb-line measurement? |
| [Great Pyramid, Giza](research/giza.md) | 138 m | How much stone disappeared between 1500 and the nineteenth-century survey? |
| [Qutb Minar, Delhi](research/delhi.md) | 76 m | What was the shape of the lost cupola? |
| [Golden Pavilion, Kyoto](research/kyoto.md) | 14 m | Where did the top chamber stand, and how much of the building was gilded? |

Kyoto offers two interpretations. Switch between them below the viewer. The scale drawings use the version based on the pre-fire surveys.

The models reconstruct exteriors. Interiors and adjoining precincts are outside their scope. The stonework, finishes, figures, lighting and landscapes include artistic interpretation. The map uses modern physical geography in the equal-area [Equal Earth projection](https://equal-earth.com/equal-earth-projection.html). It omits state borders and lakes classified as reservoirs. Coasts and waterways have changed over five centuries.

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
```

The build writes `dist/` with relative URLs. Serve that directory over HTTP. GitHub Pages serves the root of the `gh-pages` branch. The `main` branch contains the source.

The unit tests decode all eleven meshes and check their bounds against the scale drawings. The browser checks use a local installation of Chrome. Set the environment variable `BROWSER` to `msedge` to use Edge. Playwright reads the built files under the same URL path as the published site. The checks cover keyboard and touch controls, changes of viewpoint, measurements, scale views, reduced motion and the still view when WebGL is unavailable. Screenshots, timings and automated accessibility results go to `qa/local/`. Pass `--published` to test the live site and write to `qa/online/`. Run `node tools/verify-pages.mjs` to check the SHA-256 digest of each served file against the local build.

## Model and asset pipeline

- [Site records](src/sites.js) hold longitude and latitude, dimensions, camera positions and lighting. Each [model](src/models/) uses metres with the vertical axis pointing up. The figures have separate meshes.
- `npm run models` rebuilds geometry, approximates ambient occlusion and groups triangles by material. The compiler quantises the vertices and compresses the data with meshoptimizer and gzip. It also produces the orthographic drawings and their dimensions. To rebuild one model, use `node tools/bake.mjs pisa` with the appropriate identifier.
- The [viewer](src/viewer.js) loads on demand. The map needs no WebGL. The 3D views use WebGL 2, physical materials, shadow maps and a reflected scene for the pond. The renderer stops when the view is still, except when the optional ripples are running. A rendered still remains available if the viewer cannot start.
- After a model or lighting change, build once, run `node tools/posters.mjs` in a Chrome environment with WebGL 2, then build again to include the new stills.
- For an optional rebuild of the geographic and photographic assets, use PowerShell 7 to run `tools/sources.ps1`. It saves the source archives and images in `.cache/`. Then run `npm run map`, `node tools/materials.mjs` and `node tools/canopy.mjs`. The scripts for [trees](tools/trees.mjs), [patina](tools/patina.mjs) and [gold leaf](tools/kyoto-leaf.mjs) generate their own textures. [Delhi’s ornament](research/delhi.md#carved-inscriptions) needs a local Arabic font at build time.

To add a monument, begin with a research note and a measured profile. Add the model and scale figure, register the site and its sources, then set its map label, comparison order, camera limits and ground material. Extend the [compiler](tools/bake.mjs) and [tests](tests/atlas.test.mjs), regenerate the assets and check all views at desktop and phone widths.

## Credits

The map uses [Natural Earth physical vectors](https://www.naturalearthdata.com/downloads/50m-physical-vectors/) and [shaded relief](https://www.naturalearthdata.com/downloads/10m-raster-data/10m-shaded-relief/). [Poly Haven](https://polyhaven.com/license) supplies the CC0 surface and sky photography. [Individual credits](src/data/credits.js) accompany the atlas. The tree line also uses [Epping Forest 02 by Andreas Mischok](https://polyhaven.com/a/epping_forest_02) and [Belfast Open Field by Dimitrios Savva and Jarod Guest](https://polyhaven.com/a/belfast_open_field). See the [software notices](public/software-licences.txt) and [EB Garamond licence](public/fonts/OFL.txt).
