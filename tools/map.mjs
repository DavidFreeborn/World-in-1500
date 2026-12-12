// Build the base map once. Keep geography out of the browser's drawing loop.
import {geoEqualEarth,geoGraticule,geoPath} from 'd3-geo'
import * as shp from 'shapefile'
import {unzipSync} from 'fflate'
import {createCanvas} from '@napi-rs/canvas'
import sharp from 'sharp'
import {readFileSync} from 'node:fs'

const sphere={type:'Sphere'}, W=5040, scale=W/1440
const project=geoEqualEarth().fitWidth(W,sphere).precision(.16)
const H=Math.ceil(project([0,0])[1]*2)
const can=createCanvas(W,H), g=can.getContext('2d'), draw=geoPath(project,g)
const zip=n=>unzipSync(readFileSync('.cache/'+n+'.zip'))
async function vectors(name,test){
  const n='ne_50m_'+name,data=zip(n)
  const geo=await shp.read(data[n+'.shp'],data[n+'.dbf'],{encoding:'utf-8'})
  if(test)geo.features=geo.features.filter(x=>test(x.properties))
  return geo
}
const land=await vectors('land')
const lakes=await vectors('lakes',p=>p.featurecla!=='Reservoir' && p.scalerank<5)
const rivers=await vectors('rivers_lake_centerlines',p=>p.featurecla==='River'&&p.scalerank<5)
const relief=await sharp(zip('SR_HR')['SR_HR.tif'],{limitInputPixels:false})
  .resize(10800).greyscale().raw().toBuffer()
function path(shape){g.beginPath();draw(shape)}
function line(c,w,d=[]){g.strokeStyle=c;g.lineWidth=w*scale;g.setLineDash(d.map(x=>x*scale));g.stroke()}
function fill(c){g.fillStyle=c;g.fill()}
g.lineJoin='round';g.lineCap='round'
path(sphere);g.save();g.clip();fill('#c6d9d7')
const grid=geoGraticule().step([15,15])()
const equator={type:'LineString',coordinates:Array.from({length:37},(_,i)=>[(i-18)*10,0])}
path(grid);line('rgba(47,91,94,.30)',.52)
path(equator);line('rgba(57,90,86,.5)',.85,[4,3])
path(land);line('rgba(73,125,121,.08)',16);line('rgba(73,125,121,.13)',9);line('rgba(64,113,112,.18)',4)
line('rgba(245,250,232,.6)',2.6);fill('#ebdcb7')
g.save();g.clip()
const layer=createCanvas(W,H),lc=layer.getContext('2d'),data=lc.createImageData(W,H)
const pix=data.data
// Equal Earth's parallels are horizontal and equally spaced along each parallel.
// Invert one point per row to avoid numerical drift or expensive per-pixel projection.
let seed=12340
function noise(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
let histogram=new Map()
for(let y=0;y<H;y++){
 const lat=project.invert([W/2,y+.5])[1], r=project([180,lat])[0]-W/2
 const j=Math.min(5399,Math.max(0,Math.floor(5400*(90-lat)/180)))*10800
 for(let x=Math.floor(W/2-r);x<W/2+r;x++){
   const u=(x+.5-W/2)/r, k=j+Math.min(10799,Math.max(0,Math.floor(5400*(1+u))))
   const h=relief[k], shade=(h-205)*1.28
   if(x%30===0)histogram.set(h,1+(histogram.get(h)||0))
   const grain=(noise()-.5)*11
   const cold=Math.max(0,Math.min(1,(Math.abs(lat)-62)/14))*.5
   const i=(y*W+x)*4
   pix[i]=232+Math.min(23,shade*1.09)+grain
   pix[i+1]=215+Math.min(36,shade*.92)+grain+cold*25
   pix[i+2]=177+Math.min(54,shade*.69)+grain+cold*72
   pix[i+3]=255
 }
}
console.log('Dominant relief levels', [...histogram].sort((a,b)=>b[1]-a[1]).slice(0,9))
lc.putImageData(data,0,0)
g.drawImage(layer,0,0)
path(grid);line('rgba(93,73,38,.14)',.42)
path(equator);line('rgba(119,71,39,.42)',.75,[4,3])
path(rivers);line('rgba(74,120,123,.65)',.52)
g.restore()
path(land);line('#635d45',.62)
path(lakes);fill('#b0cbcb');line('#567875',.32)
path(sphere);line('#454938',2.2)
g.restore()
const frame=g.getImageData(0,0,W,H)
for(let i=0;i<frame.data.length;i+=4){
 const grain=(noise()-.5)*8
 for(let c=0;c<3;c++)frame.data[i+c]+=grain
}
const img=sharp(frame.data,{raw:{width:W,height:H,channels:4}})
await img.clone().webp({quality:88,alphaQuality:80,effort:5}).toFile('public/earth-large.webp')
await img.resize(2520).webp({quality:90,effort:5}).toFile('public/earth.webp')
console.log(W,H)
