# Monks Mound at Cahokia

Cahokia’s largest earthwork preserves a broad first terrace to the south, an off-centre approach and a much narrower summit. The model follows the surface that survives. No survey records its shape in 1500.

## Evidence

* [Cahokia Mounds State Historic Site, Mound 38](https://cahokiamounds.org/mound/mound-38-monks-mound/) compares Patrick’s 1876 survey, the University of Wisconsin–Milwaukee map and later investigations. The height varies from 28.1 to 30.1 metres with the choice of base contour. The 128 m contour gives the displayed height. The lower terrace stands roughly 10 metres above the plain. The form of the western shoulder is particularly uncertain.
* [UNESCO, Cahokia Mounds](https://whc.unesco.org/en/list/198) places the main period of settlement between 800 and 1400. [Research on climate and population change](https://doi.org/10.1177/09596836241254488) discusses the archaeological evidence for a much smaller population towards 1400. These dates concern the city. They do not establish the absence of people from the valley in 1500.
* A study of [sediments at Horseshoe Lake](https://www.cambridge.org/core/journals/american-antiquity/article/after-cahokia-indigenous-repopulation-and-depopulation-of-the-horseshoe-lake-watershed-ad-14001900/C678D62BE9FAB07C9283D62BE9757685) suggests renewed settlement in the watershed around 1500. It leaves open the question of who visited the mound or lived on it.
* The main view omits buildings, modern stairs and any hypothetical wooden steps. The trees, grass and person for scale are illustrative.

## The summit around 1150

[Melvin Fowler’s Cahokia Atlas](https://libsysdigi.library.illinois.edu/oca/Books2008-06/cahokiaatlashist00fowl/cahokiaatlashist00fowl.pdf#page=117) describes the excavated traces of a building measuring 30 by 12 metres on the fourth terrace. A wall ran partway round it and a large post stood in front. The [radiocarbon determinations WIS-525, WIS-527 and WIS-528](https://eprints.gla.ac.uk/113215/1/113215.pdf#page=22) support an earlier phase. The view uses 1150 as a date within the range. These samples offer no basis for showing the building still standing in 1450 or 1500.

The earlier view shows the summit alone at that date. The model levels a patch of the fourth terrace under the house, screen and forecourt. The edges of this patch blend into the surveyed slopes. Returning to 1500 restores the full survey surface. The building’s position within the summit, the shape of the roof, the entrance, the screen and the heights of the timbers are estimates. The [state historic site](https://cahokiamounds.org/wpress/wp-content/uploads/2015/09/Site-Brochure-8-13.pdf) describes wall posts and coverings at Cahokia. The [Milwaukee Public Museum](https://www.mpm.org/research-collections/anthropology/online-collections-research/aztalan-collection/middle) describes the use of clay daub and thatch in Mississippian houses. A building of this size may have used different materials. The atlas leaves the earlier building out of the size comparison.

## Terrain

The [USGS 3D Elevation Program](https://www.usgs.gov/3d-elevation-program) supplied the [elevation grid](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox=-90.0655,38.65845,-90.0600,38.6631&bboxSR=4326&imageSR=4326&size=480,516&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image) through its national service. The export spacing is about one metre. The service draws on modern data of varying resolution. It cannot distinguish changes made in the centuries after 1500. Later roads, slumps and repairs may still be visible.

Run `python tools/cahokia.py` with NumPy, SciPy and Pillow to extract the central grid. The script smooths elevations over 1.65 cells, sets the base at 128 metres and fades out the surrounding plain. This crops the apron of washed earth, so its edge does not define the original footprint. The model preserves the irregular west side and the location of the south ramp. Each centimetre height sample also determines camera clearance above the slopes.


Eight patches from a [wider elevation grid](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox=-90.07157,38.653193,-90.05317,38.667627&bboxSR=4326&imageSR=4326&size=801,801&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image) show surviving earthworks around the Grand Plaza, including the Twin Mounds to the south. Each patch uses a four-metre interval and heights rounded to ten centimetres. The reference plane is the lower third of the elevations around its edge. Each slope fades into the surrounding plain near the limits of the patch. This treatment keeps roads and ditches out of much of the view. It also omits many smaller mounds and any that have since disappeared.
