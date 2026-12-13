# Loading the atlas

The viewer now keeps a WebGL context between visits. This makes the largest difference when moving from one monument to another. The first visit still has to start the graphics driver, download the selected models and prepare the shaders. A still image fills the same frame while the model loads.

## Local measurements

We ran the same sequence three times on each version in Chrome 158 on Windows, with an NVIDIA GeForce RTX 4070 Laptop GPU and a 1440 × 900 browser window. The [previous release](https://github.com/DavidFreeborn/World-in-1500/tree/7cae5f8a28e6b775b56e3bd62b7a92a13882b414) and the new build both ran on a local HTTP server. These figures measure the browser’s work and local file transfers. Internet connections, browser caches and graphics hardware can change the results considerably.

| Time until the model was interactive | Previous release | Revised atlas | Observations per version |
| --- | ---: | ---: | ---: |
| First monument after the map, Chichén Itzá | 2,639 ms | 866 ms | 3 |
| Switching to a new monument | 620 ms | 152 ms | 63 |
| Returning to Pisa or Castel del Monte | 438 ms | 83 ms | 9 |
| Opening the comparison straight from the map in a fresh browser | 6,935 ms | 1,401 ms | 3 |
| Opening the comparison after those visits | 4,159 ms | 390 ms | 3 |

Each figure is the median of all observations for that action. The first visit in the revised atlas ranged from 784 to 1,809 ms. In a separate set of fresh browser sessions, the comparison opened directly from the map in 1,250 to 1,813 ms. During that step the browser reported 5,582 KiB transferred, down from 27,773 KiB. After visiting all the monuments the corresponding figures were 4,969 and 24,428 KiB.

## Repeating the test

From the repository root, run `npm run build` and then `node tools/speed.mjs`. Set `BENCH_ROOT` to the root of an extracted static release to benchmark it in place of `dist`. Set `RUN` to a different name for each result file under `qa/`.

To time the comparison directly from the map, run `node tools/speed.mjs compare`.

The [script](../tools/speed.mjs) starts a fresh browser for each run and opens the map. By default it visits all 22 sites in catalogue order, returns to Pisa, Castel del Monte and Pisa in succession, then opens the comparison. Each timer begins with a change of address within the page. It ends on an animation frame when the new interactive canvas is ready. The still image alone cannot stop the timer.

## Detail and memory

The comparison uses smaller copies of the buildings. The [compiler](../tools/miniatures.mjs) stores colour at each vertex so the row needs no material photographs. The pyramid keeps its 203 courses, and the Great Stupa uses a continuous surface through the same dome profile. The height, width and depth of each model are checked against the full geometry. Open a monument for the fine relief, material maps and surface detail.

Up to two workers unpack meshes. If a browser blocks workers, the viewer can decode the same data on the main thread. The cache for recently decoded geometry holds up to 76 MiB on larger screens and 23 MiB on small ones. These limits apply to retained geometry alone. The current scene, textures and graphics buffers take additional memory. After the visitor leaves the viewer for a minute, or 18 seconds on a small screen, the viewer releases the cache and graphics context.
