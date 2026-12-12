# Reading the landscape

The most reliable distances in these views are between parts of a surveyed building. Move farther out and the evidence changes. At Pisa, for instance, a plan tells us where the cathedral stood in relation to the tower. It tells us little about where people wore a path through the grass.

The starting view isolates the monument on a plain display surface. Select **Surroundings** to add the wider setting. The rock court at Lalibela and the pond at Kyoto remain in both views. Jerusalem has no optional landscape.

## From the entrance to the skyline

The models use metres. At ground level we fit the surface to the buildings, including the raised court in Delhi, the banks of the pond in Kyoto and the higher terraces of the two more distant pyramids at Giza. The [notes on each setting](settings.md) explain where the plans come from and how far the reconstruction extends. The clear ground beside a group of buildings does not establish that the area was empty. In particular, the scene in Pisa stops at the buildings around the square.

At greater distances the surface follows modern [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) supplied through AWS. These elevations can include buildings, vegetation and excavations. To avoid modelling a monument twice, we exclude the central part of each elevation grid and blend in the surrounding relief over a distance. We smooth the data and add small variations to suggest broken ground. The hills around Kyoto and the drop on the east side of the Giza plateau are useful guides to the landscape. The small ridges and hollows are illustrative.

The [compiler](../tools/relief.mjs) reads the [Terrarium format](https://www.mapzen.com/blog/terrain-tile-service/) at zoom 12. It puts each monument at the centre of a square grid with 257 samples along each edge and a spacing of 32 m. It scales the map pixels by the cosine of latitude, averages nearby samples with Gaussian weights and stores the elevation to the nearest quarter metre. That last figure describes the file format. The source data are much less precise.

The [viewer](../src/landscape.js) turns the grid to match the model. At Giza and Delhi we take the site axes as approximately cardinal. The axes of the square in Pisa follow the nave, with west and north expressed in the tower’s local coordinates. At Chichén Itzá we take the direction of the north stair as roughly 22½° east of north, following [the orientation study in *La vida bajo el cielo estrellado*](https://wuw.pl/data/include/cms/La_vida_bajo_Iwaniszewski_S_Moyano_Vasconcellos_R_Gilewski_M_red_2021.pdf#page=139). At Kyoto the view across the water follows the [garden plan](https://www.kyoto-arc.or.jp/news/chousahoukoku/2001-09honbun.pdf#page=7). At Lalibela the rock-cut west doors face the viewer and at Heketa we treat the lintel as running roughly east to west. These alignments and the offsets between a model’s floor and sea level serve to place the distant hills. The two lighting options do not simulate a recorded day or hour.

## Surfaces

[Each optional landscape has a separate ground map](../tools/land.mjs). Its three channels control wear, changes of ground cover and variations in tone. On a small scale the viewer blends rotated and offset samples from several [photographs of materials](../src/data/groundCredits.js). A joint in the paving at Delhi is drawn in local metres. Its position, the sizes of the slabs and the extent of the paving are estimates. At Chichén Itzá a little red survives near the east stair in this interpretation. [Excavators found more than one floor](chichen.md), so its exposure in 1500 is uncertain.

The trees, grass, scattered stones, tracks, soil colours and erosion are illustrative. We have no planting inventories or record of the wear on these surfaces in 1500. The [photographs from Poly Haven](https://polyhaven.com/license) are available under CC0 and come from other places.

## Elevation sources

[Mapzen source acknowledgements](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) cover the different regions in the archive. European terrain data were produced using Copernicus data and information funded by the European Union, EU-DEM layers. Mexican terrain data come from INEGI, Continental relief, 2016. Global SRTM and GMTED2010 data are courtesy of the U.S. Geological Survey. The atlas redistributes cropped, smoothed and resampled grids.
