# Loading the atlas

A still image fills the frame when you open a monument. Its camera matches the full model. If you turn the view or zoom while the model loads, you can move around the lighter 3D model from the comparison chart. The full model takes over at the new angle. The [handoff test](../tools/handoff.mjs) compares seven opening images with live views. A [second test](../tools/progressive.mjs) turns Borobudur during a delayed download and compares the result with the same turn after loading.

The viewer skips the extra download when the full model is cached, on Data Saver and 2G connections and at Monks Mound, where the ground itself changes shape. In those cases the still remains until the full model is ready.

The viewer keeps the graphics context and common materials between visits. Once you move to a neighbouring monument on a desktop, the browser prepares the next one in that direction. A pause over a link can also start the download. Where the graphics driver supports parallel compilation, the browser can prepare the next building’s materials while you move around the current one. A different choice cancels the prediction. Data Saver and connections reported as 2G disable this prefetch.

## Fine detail and navigation

The largest single model, the Temple of Viracocha at Raqchi, takes 7.79 MB to download. The Governor’s Palace at Uxmal takes 7.39 MB. In total the 67 model files in the [build comparison](../tools/equivalence.mjs) take 124.38 MB. The same geometry takes 165.16 MB before the build repacks the vertex data. Positions, normals, colours, texture coordinates, triangle indices and placement data match the source after decoding. The map needs no full-size meshes.

The viewer reuses sculpted figures across repeated niches. It draws the finest features only at close range. Repeated slow frames during continuous motion can temporarily reduce the number of pixels drawn. After a pause of 0.6 seconds the canvas returns to full resolution. The progressive loading test also simulates slow refreshes and checks that spaced key presses preserve full resolution.

The viewer follows the ray from the eye through the pointer when zooming. To keep the eye from crossing a stone, the viewer checks the movement against the visible triangles. It groups the faces by their location in each mesh and skips groups outside the line of travel. The [zoom test](../tools/zoom.mjs) compares camera movement at Borobudur and Sanchi with independent intersections, watches the colour buffer for flashes and exercises mouse and keyboard input at two viewport sizes.

## Loading and movement on a limited connection

We compared the [previous release](https://github.com/DavidFreeborn/World-in-1500/tree/2d324c69c4121a7afab3fea141a85b20f38e83ea) with this revision in desktop Chrome at 1440 × 900. The [motion test](../tools/motion.mjs) used a local server. Chrome simulated a 40 Mbit/s download and 52 ms of latency. Four fresh sessions ran in this order — previous, revised, revised, previous. Each session went from the map to Borobudur, Pisa, Angkor, Uxmal, Kaifeng, Giza and Strasbourg, returning to the map each time. The first stop includes the cost of starting WebGL. Later stops benefit from shared resources. There was no pause over a link to start a download early.

| Measurement | Previous | Revised |
| --- | ---: | ---: |
| Median time until the model could turn | 2.64 s | 0.42 s |
| Median time to full detail | 2.64 s | 2.14 s |
| Transfer for seven visits, mean per session | 59,765 KiB | 47,084 KiB |
| Median frame interval during full-detail rotation | 17 ms | 17 ms |

Each median for loading covers 14 visits. The first turn in the revised atlas uses the smaller mesh. In the previous release movement had to wait for the full view, so that column records the earliest time the controls were ready. On the first stop alone, Borobudur could turn after 1.03 and 1.19 seconds in the revised atlas. Its full model took 3.05 and 3.01 seconds. Results depend on the connection, hardware and cache. Individual visits varied and some took longer after the changes.

After these measurements we refined the timing check for slow refreshes so it excludes pauses between inputs. The rotation test sent 42 successive arrow inputs per visit after the full view appeared. On this machine the median frame interval remained at the display rate. The test does not establish faster sustained rotation on other hardware.

### Checking zoom calculations

For 256 lines of sight per monument, the [intersection test](../tools/picking.mjs) found identical distances to the nearest surface with both algorithms. The table gives the median CPU time for all 256 queries over six runs with the index already built. The two versions took turns going first. Both used the revised buildings. This test omits instanced figures and drawing time.

| Monument | Previous search | Two levels of bounding boxes |
| --- | ---: | ---: |
| Borobudur | 59.9 ms | 20.5 ms |
| Strasbourg | 42.3 ms | 10.5 ms |
| Angkor | 48.2 ms | 12.9 ms |

After building, run `node tools/motion.mjs` to time the current atlas. Set `BENCH_ROOT` to a different distribution directory and `RUN` to a new filename stem to keep separate results. To compare intersection times in a checkout that contains the previous release, save `git show 2d324c6:src/sightline.js` as `qa/previous-sightline.mjs`, then run `node tools/picking.mjs --compare`.

## Earlier measurements

### A tour of the 31 monuments in the preceding release

In one local run of [the tour](../tools/speed.mjs) with Chrome at 1440 × 900 the first view became interactive in 1.87 seconds. The first switch took 1.85 seconds. Across all 30 switches the median was 55 ms and the 90th percentile was 121 ms. The comparison opened in 666 ms. The browser had 1.1 seconds at each stop to prepare the next model. The first view opened sooner than in the previous run, but switching between buildings generally took longer. The measurements come from one computer and include no internet latency. The final repair to the joints of the Gonbad portal followed this run.

### The first visit to Thanjavur in two earlier editions

We opened the temple directly from the map in three fresh Chrome sessions per edition. The files were served locally. The previous edition went first in the first and third pairs, and second in the middle pair. The times start at the selection and end at the first interactive view.

| Edition | Data fetched after selection | Times in seconds | Median in seconds |
| --- | ---: | --- | ---: |
| [Previous](https://github.com/DavidFreeborn/World-in-1500/tree/bb22f43e28bf705801f2844201afb06729c60506) | 9,544 KiB | 2.579, 1.844, 1.384 | 1.844 |
| [December release](https://github.com/DavidFreeborn/World-in-1500/tree/677843f376466e967c707a382d83727e364abcca) | 7,281 KiB | 1.686, 1.504, 1.716 | 1.686 |

The browser transferred less data on every run. The timing ranges overlap, so these results give only a rough indication of the difference a visitor might notice. To repeat a single visit, run `node tools/speed.mjs thanjavur`.

### A tour of an [earlier edition](https://github.com/DavidFreeborn/World-in-1500/tree/a959174)

In a separate run through all 31 sites in Chrome at 1440 × 900, the first view took 3.09 seconds to become interactive. The first switch took 997 ms. Across 30 switches the median was 38 ms and the 90th percentile was 112 ms. The comparison took 1.07 seconds. The browser spent 1.1 seconds at each stop. A predictable route allows the viewer to prepare the next building. First visits and the slowest switches in this run took longer than in the preceding tour.

### A local tour of an earlier edition

In a single run of [the tour](../tools/speed.mjs) through all 31 monuments in Chrome at 1440 × 900, the first view became interactive after 1.76 seconds. The first switch took 804 ms. Across the 30 switches the median was 41 ms and the 90th percentile was 89 ms. Opening the comparison took 765 ms. The browser had 1.1 seconds of viewing time at each stop to prepare the next model.

The test served the files from the same computer as the browser. It measures the cost of displaying the models after a predictable sequence of choices. An uncached visit over the internet also depends on the connection and the size of the individual monument.

## Earlier measurements

The table records [the first 31-monument release](https://github.com/DavidFreeborn/World-in-1500/tree/a9752d59e9d78dfe49f870c4c0d3925b9343f7b0) before the close-up models and materials changed. The figures describe those two earlier builds.

We timed the 22 monuments shared with the [previous edition](https://github.com/DavidFreeborn/World-in-1500/tree/0ca902fa76f6d1290865f414b8b2368c0ce7f915). Each edition ran three times from a local HTTP server, with a fresh Chrome 158 session for each run. The browser window measured 1440 × 900 pixels on a Windows laptop with an NVIDIA GeForce RTX 4070 Laptop GPU.

| Median time until the model was interactive | 22 monuments | First release with 31 | Measurements per edition |
| --- | ---: | ---: | ---: |
| First monument after the map, Chichén Itzá | 1,227 ms | 1,756 ms | 3 |
| Next monument in sequence | 167 ms | 34 ms | 63 |
| Return to Pisa or Castel del Monte | 118 ms | 81 ms | 9 |
| Open the comparison after the tour | 678 ms | 442 ms | 3 |

The first visit took 0.91 to 1.70 seconds in the previous edition and 0.86 to 2.51 seconds in the first release with 31. The browser has to start WebGL and prepare the first set of materials. The first switch, to Pisa, also happens before the viewer can infer a direction. Its median rose from 276 to 429 ms. The comparison also has more work to do. It now loads 31 miniatures and their figures, up from 22. The browser reported 8,056 KiB transferred for this step, up from 4,969 KiB.

We allowed 1.1 seconds after turning each model before moving to the next. That gives the browser time to prepare the likely next visit. The 90th percentile for those switches fell from 406 to 78 ms. A separate run with just 220 ms between visits gave medians of 169 and 78 ms respectively. In that faster run, the first model in the new edition took 3.22 seconds to open.

These measurements include the time from navigation to an interactive frame. A preview alone cannot stop the timer. Work done before the click counts towards the browser’s workload but falls outside that interval. The results describe paging through the catalogue on this computer. Opening an unrelated monument from the map may take longer, especially on a phone or a slow connection. The largest building file in that edition was Giza at about 7.5 MiB.

## Repeating the test

Run `npm run build` and then `node tools/speed.mjs` to visit all 31 sites. The [script](../tools/speed.mjs) opens the map, visits the monuments in order, returns to Pisa, Castel del Monte and Pisa again, then opens the comparison. It saves timings to `qa/speed.json`. The default pause between visits is 220 ms.

This PowerShell example reproduces the route in the table. Set `BENCH_ROOT` to the root of an extracted static release to test it in place of `dist`. The earlier 22-site static release is [007eb76](https://github.com/DavidFreeborn/World-in-1500/tree/007eb768aa0622aba1672f90098954978633fada).

```powershell
$env:DWELL = '1100'
$env:RUN = 'tour'
node tools/speed.mjs chichen pisa giza delhi kyoto lalibela jerusalem tonga marrakesh zimbabwe aksum andria trowulan wudang samarkand gonbad kaifeng sanchi uxmal tulum raqchi nanmadol pisa andria pisa compare
```

## Detail and memory

The comparison uses smaller copies of the buildings. The [compiler](../tools/miniatures.mjs) stores colour at each vertex so the row needs no material photographs. The pyramid keeps its 203 courses, and the Great Stupa uses a continuous surface through the same dome profile. The height, width and depth of each model are checked against the full geometry. Open a monument for the fine relief, material maps and surface detail.

Up to two workers unpack meshes. If a browser blocks workers, the viewer can decode the same data on the main thread. The cache for recently decoded geometry holds up to 76 MiB on larger screens and 23 MiB on small ones. These limits apply to retained geometry alone. The current scene, textures and graphics buffers take additional memory. After the visitor leaves the viewer for a minute, or 18 seconds on a small screen, the viewer releases the cache and graphics context.
