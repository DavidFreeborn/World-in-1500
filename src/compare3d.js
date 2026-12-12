import * as T from 'three'
import {resources} from './mesh.js'
import {contact} from './ground.js'
import {bindComparison} from './compareControls.js'
import {comparisonGuide} from './compareGuide.js'

const clamp=T.MathUtils.clamp
const homeYaw=-Math.PI/8,homeTilt=Math.PI/14
const template=`<div aria-hidden="true" class="comparison-grid"></div>
 <div aria-hidden="true" class="comparison-ticks"></div>
 <canvas tabindex="0" aria-describedby="reading" aria-label="3D comparison. Arrows turn and tilt. Shift and arrows pan. Plus and minus zoom. Home restores the view."></canvas>
 <div aria-hidden="true" class="comparison-labels"></div>
 <span class="comparison-ruler" aria-hidden="true"></span>
 <div class="compare-tools cluster" role="group" aria-label="3D view controls">
   <button data-camera="left" title="Turn left" aria-label="Turn left">↶</button>
   <button data-camera="right" title="Turn right" aria-label="Turn right">↷</button>
   <button data-camera="out" title="Zoom out" aria-label="Zoom out">−</button>
   <button data-camera="in" title="Zoom in" aria-label="Zoom in">+</button>
   <button data-camera="fit" title="Restore the view of the selected buildings">Fit</button>
 </div>`

// These batches never deform. Cache their culling bounds and let go of the
// duplicate CPU buffers after upload. Retrying after context loss creates a
// fresh renderer and reloads the batches, so no upload needs those copies.
function releaseArray(){this.array=null}
function staticGeometry(mesh){
 if(!mesh.isMesh)return
 const g=mesh.geometry
 g.computeBoundingSphere()
 for(const a of Object.values(g.attributes))a.onUpload(releaseArray)
 g.index?.onUpload(releaseArray)
}

// Measure the mesh itself. A stack of enclosing circles bounds every
// yaw, including the widest diagonal and the lean of the tower at Pisa.
// A single box would waste much of the frame above the sloping pyramids.
function measure(model,person,site){
 const height=new T.Box3().setFromObject(model).max.y
 const rings=new Float32Array(32)
 let front=0
 for(const mesh of model.children){
   const a=mesh.geometry.getAttribute('position').array
   for(let j=0;j<a.length;j+=3){
     const x=a[j],y=a[j+1],z=a[j+2]
     if(y<-.01)continue
     const band=clamp(Math.floor(y/height*rings.length),0,rings.length-1)
     rings[band]=Math.max(rings[band],x*x+z*z)
     front=Math.max(front,z)
   }
 }
 for(let i=0;i<rings.length;i++)rings[i]=Math.sqrt(rings[i])
 const radius=Math.max(...rings)
 const group=new T.Group()
 group.add(model,person)
 group.traverse(staticGeometry)
 person.position.set(site.figure?.[0]??0,0,front+1)
 person.rotation.y=site.figure?.[3]??0
 return {site,group,person,height,rings,radius,x:0,top:0}
}

// A neutral skylight, dark horizon and warm reflection of the paper.
// A small lighting map gives polished stone and gilding something to reflect
// without loading any one site's sky or bringing its scenery into the chart.
function studioLight(own){
 const panel=document.createElement('canvas')
 panel.width=256;panel.height=128
 const ctx=panel.getContext('2d')
 const light=ctx.createLinearGradient(0,0,0,128)
 for(const [level,tone] of [[0,'#cad8f0'],[.4,'#fffbf1'],[.48,'#fff8d8'],[.5,'#4b4d45'],[.54,'#69604a'],[.65,'#dad0b8'],[1,'#f2eee1']])light.addColorStop(level,tone)
 ctx.fillStyle=light;ctx.fillRect(0,0,256,128)
 const texture=own(new T.CanvasTexture(panel))
 texture.colorSpace=T.SRGBColorSpace
 texture.mapping=T.EquirectangularReflectionMapping
 return texture
}

export function createComparison(room,signal,unavailable){
 room.innerHTML=template
 const canvas=room.querySelector('canvas')
 const guide=comparisonGuide(room)
 const small=matchMedia('(max-width: 730px)').matches
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
 if(!context)throw Error('WebGL 2 is unavailable')
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const res=resources(signal,Math.min(4,renderer.capabilities.getMaxAnisotropy()),small?512:1024)
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera()
 const observer=new ResizeObserver(()=>{
   if(canvas.clientWidth!==w||canvas.clientHeight!==h)resize()
 })
 const models=new Map()
 const sun=new T.DirectionalLight(0xffead2,3.12)
 const shadow=sun.shadow
 let version=0,items=[],shown=false,raf=0,w=0,h=0
 let yaw=homeYaw,tilt=homeTilt,ppm=1,x0=0,y0=0
 let fitScale=1,span=1,depth=1,height=1,unit=1,framed=true

 signal.addEventListener('abort',()=>{
   version++
   cancelAnimationFrame(raf)
   observer.disconnect()
   shadow.dispose()
   res.dispose()
   models.clear()
   renderer.dispose()
   if(!context.isContextLost())renderer.forceContextLoss()
 },{once:true})
 canvas.addEventListener('webglcontextlost',unavailable,{signal})

 // Transparent outside the models so the height lines can pass behind
 // them. The world clipping plane hides the foundations below ground.
 renderer.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),.0002)]
 renderer.toneMapping=T.NeutralToneMapping
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 if(renderer.extensions.has('EXT_color_buffer_float')){
   scene.environment=studioLight(res.own)
   scene.environmentIntensity=.8
 }
 sun.castShadow=true
 const size=Math.min(small?1280:2560,renderer.capabilities.maxTextureSize)
 shadow.mapSize.set(size,size)
 shadow.bias=-.00012
 shadow.radius=2
 const fill=new T.DirectionalLight(0xe5f2ff,.66)
 fill.position.set(1,.45,.22)
 const ambient=new T.HemisphereLight(0xd7e8ff,0xf1dbc0,scene.environment?1.08:1.74)
 const floor=new T.Mesh(res.own(new T.PlaneGeometry(1,1)),res.own(
    new T.ShadowMaterial({color:0x352d26,opacity:.24,depthWrite:false})))
 floor.rotation.x=-Math.PI/2
 floor.receiveShadow=true
 scene.add(floor,ambient,fill,sun,sun.target)

 function load(site){
   if(!models.has(site.id))models.set(site.id,(async()=>{
     const [building,person]=await Promise.all([res.model(site.id),res.model('person-'+site.id)])
     if(signal.aborted)return
     contact(person,res.own)
     return measure(building,person,site)
   })())
   return models.get(site.id)
 }

 function place(){
   height=Math.max(...items.map(m=>m.height))
   depth=Math.max(...items.map(m=>m.radius))+1.6
   const widths=items.reduce((sum,m)=>sum+2*m.radius,0)
   // Use extra width for spacing on shallow screens. Once placed the
   // buildings stay fixed while the user turns them or changes the tilt.
   const budget=(w-130)*(height+depth*Math.sin(homeTilt))/Math.max(1,h-113)
   const roomForGap=(budget-widths)/Math.max(1,items.length-1)
   const gap=clamp(roomForGap,clamp(height*.17,4,28),height*(items.length>2?.54:.34))
   span=widths+(items.length-1)*gap
   unit=Math.max(height,span,depth*2)
   let left=-span/2
   for(const m of items){
     m.x=left+m.radius
     m.group.position.x=m.x
     left+=2*m.radius+gap
   }
   camera.near=unit*.5
   camera.far=unit*4
   floor.scale.setScalar(unit*4)
   sun.target.position.set(0,height*.43,0)
   sun.position.copy(sun.target.position).addScaledVector(new T.Vector3(-.56,1,.93),unit)
   const edge=.64*unit
   Object.assign(shadow.camera,{left:-edge,right:edge,top:edge,bottom:-edge,near:unit*.15,far:unit*3})
   shadow.camera.updateProjectionMatrix()
   shadow.normalBias=unit/size*.77
   renderer.shadowMap.needsUpdate=true
 }
 function frame(){
   const c=Math.cos(tilt),s=Math.sin(tilt)
   let top=0
   for(const m of items){
     m.top=0
     for(let j=0;j<m.rings.length;j++)if(m.rings[j]){
       m.top=Math.max(m.top,(j+1)/m.rings.length*m.height*c+m.rings[j]*s)
     }
     top=Math.max(top,m.top)
   }
   const wide=w>=740||items.length<3&&w>=370
   const left=wide?67:39,right=wide?56:13,above=wide?62:38,below=wide?51:62
   const bottom=depth*s
   fitScale=Math.max(.01,Math.min((w-left-right)/span,(h-above-below)/(top+bottom)))
   if(framed){
     ppm=fitScale
     x0=(w+left-right)/2
     y0=(h+above-below+(top-bottom)*ppm)/2
   }
 }
 function constrain(){
   const margin=Math.min(80,w*.2)
   x0=clamp(x0,margin-span*ppm/2,w-margin+span*ppm/2)
   const top=Math.max(...items.map(m=>m.top))
   y0=clamp(y0,32-depth*Math.sin(tilt)*ppm,h-46+top*ppm)
 }
 function draw(){
   raf=0
   if(!shown||!w||!h||signal.aborted||room.hidden)return
   try{
     for(const m of items)m.group.rotation.y=yaw
     camera.position.set(0,Math.sin(tilt)*unit*2,Math.cos(tilt)*unit*2)
     camera.lookAt(0,0,0)
     camera.left=-x0/ppm;camera.right=(w-x0)/ppm
     camera.top=y0/ppm;camera.bottom=(y0-h)/ppm
     camera.updateProjectionMatrix()
     renderer.render(scene,camera)
     guide({w,h,x0,y0,ppm,tilt,items})
     canvas.dataset.models=items.length
     canvas.dataset.triangles=renderer.info.render.triangles
     canvas.dataset.drawCalls=renderer.info.render.calls
   }catch{unavailable()}
 }
 function invalidate(){
   if(shown&&!raf&&!signal.aborted)raf=requestAnimationFrame(draw)
 }
 function resize(){
   if(!shown||room.hidden||!canvas.clientWidth||!canvas.clientHeight)return
   const prevW=w,prevH=h
   w=canvas.clientWidth;h=canvas.clientHeight
   if(w!==prevW||h!==prevH){
     const density=Math.min(Math.max(devicePixelRatio,small?1:1.5),2,Math.sqrt((small?1.1e6:2.2e6)/(w*h)))
     renderer.setDrawingBufferSize(w,h,density)
     place()
     framed=true
   }
   frame()
   cancelAnimationFrame(raf)
   draw()
 }
 function fit(){
   framed=true
   tilt=homeTilt
   yaw=homeYaw
   renderer.shadowMap.needsUpdate=true
   if(shown){frame();invalidate()}
 }
 function turn(horizontal,vertical){
   yaw=(yaw+horizontal)%(Math.PI*2)
   tilt=clamp(tilt+vertical,.014,Math.PI/2-.003)
   if(horizontal)renderer.shadowMap.needsUpdate=true
   if(vertical){frame();constrain()}
   invalidate()
 }
 function pan(dx,dy){
   framed=false
   x0+=dx;y0+=dy
   constrain()
   invalidate()
 }
 function zoom(factor,x=w/2,y=h/2){
   const before=ppm
   ppm=clamp(ppm*factor,fitScale*.64,Math.max(fitScale*4,h/3))
   pan((x0-x)*(ppm/before-1),(y0-y)*(ppm/before-1))
 }
 function focus(x,y){
   zoom(2.5,x,y)
   pan(w/2-x,h/2-y)
 }
 bindComparison(room,{fit,turn,pan,zoom,focus},signal)
 observer.observe(canvas)
 return {
   async show(list,humans,progress){
     const revision=++version
     let done=0
     const next=await Promise.all(list.map(async site=>{
       const item=await load(site)
       if(revision===version)progress(++done)
       return item
     }))
     if(revision!==version)return
     const changed=next.length!==items.length||next.some((m,i)=>items[i]!==m)
     if(changed){
       for(const m of items)scene.remove(m.group)
       items=next
       for(const m of items)scene.add(m.group)
       place()
       framed=true
     }
     for(const m of items)m.person.visible=humans
     renderer.shadowMap.needsUpdate=true
     if(changed)await renderer.compileAsync(scene,camera)
     if(revision===version)shown=true
   },
   pause(){
     version++
     shown=false
     cancelAnimationFrame(raf)
     raf=0
   },
   fit,resize
 }
}
