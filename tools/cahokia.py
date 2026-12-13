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

# Additional surviving earthworks around the Grand Plaza. Resample at 4 m
# and feather down to the local plain before reaching present-day roads.
import base64, json
wide='https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox=-90.07157,38.653193,-90.05317,38.667627&bboxSR=4326&imageSR=4326&size=801,801&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image'
area=Path('.cache/cahokia-wide.tif')
if not area.is_file():
    urlretrieve(wide,area)
dem=gaussian_filter(np.array(Image.open(area),float),1.5)
assert dem.shape==(801,801) and 157<dem.max()<160
earthworks=[]
v,u=np.mgrid[-72:73:4,-72:73:4]
r=np.hypot(v,u)
for east,south in [(-570,40),(-244,52),(-282,222),(200,2),(216,362),(-182,518),(-60,524),(-550,692)]:
    window=dem[400+(v+south)//2,400+(u+east)//2]
    level=np.percentile(window[(r>54)&(r<72)],30)
    rise=(window-level).clip(0)
    heights=rise*smooth(rise/1.15)*smooth((72-r)/19)
    # Fade into the boundary of the finer central survey.
    heights*=smooth((np.maximum(abs(u+east),abs(v+south))-146)/18)
    assert 2<heights.max()<19
    print(east,south,round(level,2),round(heights.max(),2))
    data=np.round(heights*10).astype('uint8').tobytes()
    earthworks.append([east,south,base64.b64encode(data).decode('ascii')])
Path('src/data/floodplain.js').write_text('// USGS 3DEP, processed by tools/cahokia.py. Metres east, south and a 37 by 37 grid of decimetre heights.\nexport const rises='+json.dumps(earthworks,separators=(',',':'))+'\n',encoding='ascii')
