# Monks Mound at Cahokia

Cahokia’s largest earthwork preserves a broad first terrace to the south, an off-centre approach and a much narrower summit. The model follows the surface that survives. No survey records its shape in 1500.

## Evidence

* [Cahokia Mounds State Historic Site, Mound 38](https://cahokiamounds.org/mound/mound-38-monks-mound/) compares Patrick’s 1876 survey, the University of Wisconsin–Milwaukee map and later investigations. The height varies from 28.1 to 30.1 metres with the choice of base contour. The 128 m contour gives the displayed height. The lower terrace stands roughly 10 metres above the plain. The form of the western shoulder is particularly uncertain.
* [UNESCO, Cahokia Mounds](https://whc.unesco.org/en/list/198) places the main period of settlement between 800 and 1400. [Research on climate and population change](https://doi.org/10.1177/09596836241254488) discusses the archaeological evidence for a much smaller population towards 1400. These dates concern the city. They do not establish the absence of people from the valley in 1500.
* The model omits the summit buildings of the earlier city, modern stairs and any hypothetical wooden steps. The illustration of vegetation and the person for scale do not establish the use of the mound in 1500.

## Terrain

The [USGS 3D Elevation Program](https://www.usgs.gov/3d-elevation-program) supplied the [elevation grid](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox=-90.0655,38.65845,-90.0600,38.6631&bboxSR=4326&imageSR=4326&size=480,516&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image) through its national service. The export spacing is about one metre. The service draws on modern data of varying resolution. It cannot distinguish changes made in the centuries after 1500. Later roads, slumps and repairs may still be visible.

Run `python tools/cahokia.py` with NumPy, SciPy and Pillow to extract the central grid. The script smooths elevations over 1.65 cells, sets the base at 128 metres and fades out the surrounding plain. This crops the apron of washed earth, so its edge does not define the original footprint. The model preserves the irregular west side and the location of the south ramp. Each centimetre height sample also determines camera clearance above the slopes.
