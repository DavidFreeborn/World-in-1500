"""Extract a small patch of the USGS 3DEP elevation service. Run from the project root."""
from pathlib import Path
from urllib.request import urlretrieve
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter
import gzip

url='https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox=-90.0655,38.65845,-90.0600,38.6631&bboxSR=4326&imageSR=4326&size=480,516&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image'
path=Path('.cache/monks.tif')
if not path.is_file():
    path.parent.mkdir(exist_ok=True)
    urlretrieve(url,path)
raw=np.array(Image.open(path),float)
assert raw.shape==(516,480) and 157<raw.max()<160
# Local origin at column 273 and line 299. At 38.66 N the geographical
# export has cells 0.997 m wide and 1.00 m deep, rounded here to 1 m.
z,x=np.mgrid[-145:146,-145:146]
grid=gaussian_filter(raw,1.65)[154:445,128:419]
# Retain the southern projection and fade out the apron of slope wash
# before the road, ditch and neighbouring earthworks.
def smooth(v):
    t=v.clip(0,1)
    return t*t*(3-2*t)
def edge(d):
    return smooth(d/18)
h=(grid-128).clip(0)*edge(135-abs(x))*edge(138-abs(z))
h*=smooth((grid-128)/1.9)
# Use centimetres above datum. Preserve the sampled data separately from
# the art direction for the land cover and the atlas' drawing resolution.
out=np.round(h*100).astype('<u2')
print('height',out.max()/100)
Path('src/models/cahokia.u16.gz').write_bytes(gzip.compress(out.tobytes(),mtime=0))
