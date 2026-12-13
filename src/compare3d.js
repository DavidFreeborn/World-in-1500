import {figureId} from './sites.js'
import * as T from 'three'
import {resources} from './mesh.js'
import {contact} from './ground.js'
import {bindComparison} from './compareControls.js'
import {comparisonGuide,layout} from './compareGuide.js'

const clamp=T.MathUtils.clamp
const homeYaw=-Math.PI/8
const template=`<div aria-hidden="true" class="comparison-marks"></div>
 <canvas tabindex="0" aria-label="3D comparison. Drag or use left and right arrows to rotate. Shift and drag or Shift and arrows to pan. Plus and minus zoom. Home restores the view."></canvas>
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
 for(const mesh of model.children){
   const a=mesh.geometry.getAttribute('position').array
   for(let j=0;j<a.length;j+=3){
     const x=a[j],y=a[j+1],z=a[j+2]
     if(y<-.01)continue
     const band=clamp(Math.floor(y/height*rings.length),0,rings.length-1)
     rings[band]=Math.max(rings[band],x*x+z*z)
   }
 }
 for(let i=0;i<rings.length;i++)rings[i]=Math.sqrt(rings[i])
 const radius=Math.max(...rings)
 const group=new T.Group()
 group.add(model,person)
 group.traverse(staticGeometry)
 // Keep people on the near side throughout a turn. Visibility changes
 // never enter the shadow pass or the bounds calculation.
 person.position.set(0,0,radius+.85)
 person.rotation.y=site.figure?.[3]??0
 person.traverse(m=>{m.castShadow=false})
 return {angle:0,site,group,model,person,height,rings,radius,x:0,top:0}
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
 const models=new Map(),ready=new Map()
 const sun=new T.DirectionalLight(0xffead2,3.12)
 const shadow=sun.shadow
 let items=[],raf=0,w=0,h=0,view,rows
 let yaw=homeYaw,ppm=1,dx=0,dy=0,unit=1
 let otherPan={dx:0,dy:0,ppm:1}
 let options={mode:'3d'},dirty=true

 signal.addEventListener('abort',()=>{
   cancelAnimationFrame(raf)
   observer.disconnect()
   shadow.dispose()
   res.dispose()
   models.clear();ready.clear()
   renderer.dispose()
   if(!context.isContextLost())renderer.forceContextLoss()
 },{once:true})
 canvas.addEventListener('webglcontextlost',unavailable,{signal})

 // Transparent outside the models so the height lines can pass behind
 // them. The world clipping plane hides the foundations below ground.
 renderer.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),.0002)]
 renderer.toneMapping=T.NeutralToneMapping
 renderer.info.autoReset=false
 renderer.autoClear=false
 renderer.shadowMap.enabled=true
 // Each window can use its own camera layer while all buildings cast
 // shadows in the same world positions. This also keeps lighting constant
 // when changing the number of passes or toggling the figures.
 shadow.camera.layers.enableAll()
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

 const stack=overprint(renderer,res.own)
 function load(site){
   if(!models.has(site.id))models.set(site.id,(async()=>{
     const [building,person]=await Promise.all([res.model(site.id,true),res.model(figureId(site),true)])
     if(signal.aborted)return
     contact(person,res.own)
     const item=measure(building,person,site)
     ready.set(site.id,item)
     return item
   })())
   return models.get(site.id)
 }
 function place(){
   const height=Math.max(...items.map(m=>m.height))
   const depth=Math.max(...items.map(m=>m.radius))+1.6
   const widths=items.reduce((sum,m)=>sum+2*m.radius,0)
   const budget=(w-95)*(height+depth*.22)/Math.max(1,h-86)
   const roomForGap=(budget-widths)/Math.max(1,items.length-1)
   const gap=items.length>8?34:clamp(roomForGap,clamp(height*.17,4,28),height*(items.length>2?.54:.34))
   const span=widths+(items.length-1)*gap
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
   view=layout(w,h,items,options.mode)
   ppm=view.ppm
   dx=dy=0
   otherPan={dx:0,dy:0,ppm}
   camera.position.set(0,Math.sin(view.tilt)*unit*2,Math.cos(view.tilt)*unit*2)
   camera.up.set(0,Math.cos(view.tilt),-Math.sin(view.tilt))
   camera.lookAt(0,0,0)
   dirty=true
 }
 // The row and the overlay have different centres. Reusing the row's pan
 // can put the whole stack off screen after zooming in on an end building.
 // Each layout remembers its own offset in metres, with a shared zoom.
 function switchLayout(){
   const previous={dx,dy,ppm}
   const ratio=ppm/otherPan.ppm
   dx=otherPan.dx*ratio
   dy=otherPan.dy*ratio
   otherPan=previous
   dirty=true
 }
 function guides(){
   const {mode,overlap}=options
   const base=options.overlap?[view.stacked]:view.rows
   const centre=view.height/2
   rows=base.map(r=>({...r,x:view.mid+dx-(overlap?0:r.centre||0)*ppm,
     y:centre+dy+(r.base-centre)*ppm/view.ppm}))
   guide(view,rows,ppm,mode,overlap)
   canvas.dataset.ppm=ppm.toFixed(6)
   canvas.dataset.models=items.length
   dirty=false
 }
 // Move the projection window, never stretch a mesh. In a strip or in
 // overprint the models keep their original lighting and metre coordinates.
 function render(entries,x,y){
   for(const m of items){
     const layer=entries.includes(m)?1:2
     if(!m.group.layers.isEnabled(layer))m.group.traverse(o=>o.layers.set(layer))
   }
   camera.layers.enable(1)
   camera.left=-x/ppm;camera.right=(w-x)/ppm
   camera.top=y/ppm;camera.bottom=(y-h)/ppm
   camera.updateProjectionMatrix()
   renderer.render(scene,camera)
 }
 function draw(){
   raf=0
   if(!view||!w||!h||signal.aborted||room.hidden)return
   try{
     if(dirty)guides()
     const {mode,humans,overlap}=options
     floor.visible=!!view.tilt&&!overlap
     floor.material.opacity=mode==='plan'?.15:.23
     for(const m of items){
       m.model.rotation.y=yaw+m.angle
       m.person.visible=humans
     }
     renderer.info.reset()
     // autoClear is off for the split views. Establish transparent paper
     // before the very first clear, before Three has drawn any scene.
     renderer.setClearColor(0x000000,0)
     renderer.clear()
     if(overlap){
       const [{x,y}]=rows
       const area=m=>m.radius*(mode==='plan'?m.radius:m.height)
       const layers=[...items].sort((a,b)=>area(b)-area(a))
       for(const [i,m] of layers.entries()){
         m.person.visible=humans&&i===layers.length-1
         stack(()=>render([m],x-m.x*ppm,y),i)
       }
     }else{
       for(const {entries,x,y,centre,span} of rows){
         floor.scale.x=rows.length===1?unit*4:span
         floor.position.x=centre
         render(entries,x,y)
       }
     }
     canvas.dataset.people=humans?(overlap?1:items.length):0
     canvas.dataset.angles=JSON.stringify(Object.fromEntries(items.map(m=>[m.site.id,+m.angle.toFixed(4)])))
     canvas.dataset.yaw=yaw.toFixed(6)
     canvas.dataset.triangles=renderer.info.render.triangles
     canvas.dataset.drawCalls=renderer.info.render.calls
   }catch{unavailable()}
 }
 function invalidate(){
   if(view&&!raf&&!signal.aborted)raf=requestAnimationFrame(draw)
 }
 function resize(){
   // Browsers can briefly report a near-zero surface while capturing or
   // reattaching a tab. Keep the previous frame and zoom through that phase.
   if(!items.length||room.hidden||canvas.clientWidth<96||canvas.clientHeight<80)return
   w=canvas.clientWidth;h=canvas.clientHeight
   const density=Math.min(Math.max(devicePixelRatio,small?1:1.5),2,Math.sqrt((small?1.1e6:2.2e6)/(w*h)))
   if(!view||canvas.width!==Math.floor(w*density)||canvas.height!==Math.floor(h*density)){
     renderer.setDrawingBufferSize(w,h,density)
     renderer.setViewport(0,0,(canvas.width+.001)/density,(canvas.height+.001)/density)
   }
   place();frame()
   cancelAnimationFrame(raf)
   draw()
 }
 function fit(){
   for(const m of items)m.angle=0
   yaw=options.mode==='3d'?homeYaw:0
   renderer.shadowMap.needsUpdate=true
   if(view){frame();invalidate()}
 }
 const select=room.closest('#compare').querySelector('#turn')
 const hint=room.closest('#compare').querySelector('#identification')
 function pick({x,y},press){
   let hit,distance=Infinity
   if(!options.overlap&&rows)for(const row of rows){
     for(const m of row.entries){
       const d=Math.abs(x-(row.x+m.x*ppm))
       if(y<row.y-m.top*ppm-13||y>row.y+m.bottom*ppm+11||d>Math.max(12,m.radius*ppm+4)||d>=distance)continue
       // Horizontal slices narrow towards the crown. Dragging the
       // sky beside a pyramid or a spire should turn the whole group.
       const ct=Math.cos(view.tilt),st=Math.sin(view.tilt)
       const inside=m.rings.some((radius,i)=>{
         const band=m.height/m.rings.length*ct
         const level=(row.y-y)/ppm
         return radius>0&&d<=radius*ppm+9&&level>=i*band-radius*st-10/ppm&&level<=(i+1)*band+radius*st+10/ppm
       })
       if(!inside)continue
       distance=d;hit=m
     }
   }
   if(press&&!options.overlap){select.value=hit?.site.id||'';select.dispatchEvent(new Event('change'))}
   const item=hit??ready.get(select.value)
   const label=item?item.site.name+' · ≈ '+item.site.height+' m':options.overlap?'Choose a monument to turn it on its own.':'Drag a monument to turn it. Drag the background to turn all.'
   if(hint.textContent!==label)hint.textContent=label
   return select.value
 }
 function turn(horizontal,id=select.value){
   if(!horizontal)return
   const m=ready.get(id)
   if(m)m.angle=(m.angle+horizontal)%(Math.PI*2)
   else yaw=(yaw+horizontal)%(Math.PI*2)
   renderer.shadowMap.needsUpdate=true
   invalidate()
 }
 function pan(x,y){
   if(!view)return
   const ratio=ppm/view.ppm
   dx=clamp(dx+x,-w*ratio*.45,w*ratio*.45)
   dy=clamp(dy+y,-h*ratio*.47,h*ratio*.47)
   dirty=true
   invalidate()
 }
 function zoom(factor,x=w/2,y=h/2){
   if(!view)return
   const before=ppm
   ppm=clamp(ppm*factor,view.ppm*.64,Math.max(view.ppm*4,h/3))
   pan((view.mid+dx-x)*(ppm/before-1),(view.height/2+dy-y)*(ppm/before-1))
 }
 function focus(x,y){
   zoom(2.5,x,y)
   pan(w/2-x,h/2-y)
 }
 bindComparison(room,{fit,pick,turn,pan,zoom,focus},signal)
 observer.observe(canvas)
 return {
   async show(list,progress){
     let done=0
     await Promise.all(list.map(async site=>{
       await load(site)
       progress(++done)
     }))
   },
   apply(list,state,reset){
     if(room.hidden||list.some(s=>!ready.has(s.id)))return false
     const next=list.map(s=>ready.get(s.id))
     const changed=next.length!==items.length||next.some((m,i)=>items[i]!==m)
     if(changed){
       for(const m of items)scene.remove(m.group)
       items=next
       for(const m of items)scene.add(m.group)
     }
     const refit=reset||options.mode!==state.mode
     if(refit){
       yaw=state.mode==='3d'?homeYaw:0
       for(const m of items)m.angle=0
     }
     if(view&&!changed&&!refit&&options.overlap!==state.overlap)switchLayout()
     options={...state}
     if(!view||changed)resize()
     else{
       if(refit)fit()
       cancelAnimationFrame(raf)
       draw()
     }
     return true
   }
 }
}

// Resolve depth within each building before blending its silhouette. A
// single target is reused, so adding a monument costs no extra framebuffers.
function overprint(renderer,own){
 let target,quad,camera
 return (paint,index)=>{
   if(!target){
     const floating=renderer.extensions.has('EXT_color_buffer_float')
     target=own(new T.WebGLRenderTarget(1,1,{
       type:floating?T.HalfFloatType:T.UnsignedByteType,
       samples:Math.min(2,renderer.capabilities.maxSamples)
     }))
     const material=own(new T.MeshBasicMaterial({map:target.texture,
       transparent:true,depthTest:false,depthWrite:false}))
     // A fine ink edge keeps pale stone against pale stone readable.
     // Sampling the resolved depth-tested silhouette avoids outlining
     // all the internal seams of the masonry.
     material.onBeforeCompile=shader=>{
       shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         vec2 pixel=1./vec2(textureSize(map,0));
         float coverage=min(
           min(texture2D(map,vMapUv+vec2(pixel.x,0.)).a,texture2D(map,vMapUv-vec2(pixel.x,0.)).a),
           min(texture2D(map,vMapUv+vec2(0.,pixel.y)).a,texture2D(map,vMapUv-vec2(0.,pixel.y)).a));
         diffuseColor.rgb=mix(vec3(.06,.046,.027),diffuseColor.rgb,.28+.72*coverage);
       `)
     }
     quad=new T.Mesh(own(new T.PlaneGeometry(2,2)),material)
     // Keep the whole image above the common foundation clip plane.
     quad.position.y=1
     camera=new T.OrthographicCamera(-1,1,1,-1,.1,2)
     camera.position.set(0,1,1)
   }
   target.setSize(renderer.domElement.width,renderer.domElement.height)
   renderer.setRenderTarget(target)
   renderer.clear()
   paint()
   renderer.setRenderTarget(null)
   quad.material.opacity=index===0?.93:.68
   renderer.render(quad,camera)
 }
}
