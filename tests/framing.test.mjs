import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {Matrix4,PerspectiveCamera,Vector3} from 'three'
import {sites,figureId} from '../src/sites.js'
import {fieldOfView,fitHome,homeAspects,formats} from '../src/homeFit.js'

await MeshoptDecoder.ready

// Check the geometry delivered to the browser. A box enclosing the whole
// monument would put phantom corners in the sky above the pyramids.
function mesh(id){
  const bytes=gunzipSync(readFileSync(new URL('../public/models/'+id+'.bin',import.meta.url)))
  const end=bytes.indexOf(10)
  const {parts,min,size}=JSON.parse(bytes.subarray(0,end))
  let cursor=end+1
  const buffers=parts.map(({count,bytes:[v,i]})=>{
    const data=new Uint8Array(count*16)
    MeshoptDecoder.decodeVertexBuffer(data,count,16,bytes.subarray(cursor,cursor+v))
    cursor+=v+i
    return new Uint16Array(data.buffer)
  })
  // Packed xyz coordinates are unsigned shorts. Compose their conversion
  // to metres with the camera matrix once per view.
  const metres=new Matrix4().makeScale(...size.map(s=>s/65535)).setPosition(...min)
  return {buffers,metres}
}

function checkFrame(label,projection,{buffers,metres}){
  const m=new Matrix4().multiplyMatrices(projection,metres).elements
  let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity
  let nearest=Infinity,farthest=-Infinity
  for(const data of buffers){
    for(let i=0;i<data.length;i+=8){
      const x=data[i],y=data[i+1],z=data[i+2]
      const w=m[3]*x+m[7]*y+m[11]*z+m[15]
      const u=(m[0]*x+m[4]*y+m[8]*z+m[12])/w
      const v=(m[1]*x+m[5]*y+m[9]*z+m[13])/w
      left=Math.min(left,u)
      right=Math.max(right,u)
      bottom=Math.min(bottom,v)
      top=Math.max(top,v)
      nearest=Math.min(nearest,w)
      farthest=Math.max(farthest,w)
    }
  }
  // The perspective divide maps each visible axis to [-1, 1].
  for(const [edge,fraction] of Object.entries({left:(1+left)/2,right:(1-right)/2,bottom:(1+bottom)/2,top:(1-top)/2})){
    const clearance=(edge==='left'||edge==='right') ? .02 : .01
    assert.ok(fraction>=clearance,label+' '+edge+' clearance '+(100*fraction).toFixed(2)+'%, expected at least '+100*clearance+'%')
  }
  return {nearest,farthest}
}

for(const site of sites)test(site.id+' home view keeps the monument and person in frame',()=>{
  const main=mesh(site.id)
  const person=mesh(figureId(site))
  const [x,y,z,yaw]=site.figure
  person.metres.premultiply(new Matrix4().makeRotationY(yaw).setPosition(x,y,z))
  const [eye,look]=site.home
  const target=new Vector3(...look)
  const original=new Vector3(...eye).sub(target)
  const {natural,widest}=homeAspects(site,original.length())
  // Include all poster formats and the exact aspect ratios at which
  // the camera changes how it fits long buildings into the viewport.
  const aspects=new Set([.54,530/751,.82,1,1.24,1.5,1.92,1570/661,2.45])
  for(const f of formats){aspects.add(f.width/f.height);aspects.add(f.min)}
  for(const a of [natural,widest])if(a>=.54&&a<=2.45)aspects.add(a)
  for(const aspect of aspects){
    const camera=new PerspectiveCamera(fieldOfView,aspect,.09,site.id==='kyoto'?980:site.horizon*9)
    const offset=original.clone()
    fitHome(site,aspect,offset)
    camera.position.copy(target).add(offset)
    camera.lookAt(target)
    camera.updateMatrixWorld()
    const projection=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    for(const [name,geometry] of [['monument',main],['person',person]]){
      const label=site.id+' '+name+' at aspect '+aspect.toFixed(3)
      const {nearest,farthest}=checkFrame(label,projection,geometry)
      assert.ok(nearest>=camera.near&&farthest<=camera.far,label+' crosses a clipping plane')
    }
  }
})
