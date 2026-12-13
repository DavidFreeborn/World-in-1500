import {figureId} from './sites.js'
import * as T from 'three'
import {resources} from './mesh.js'
import {contact} from './ground.js'

// These batches never deform. Cache their culling bounds and let go of the
// duplicate CPU buffers after upload. Retrying after context loss creates a
// fresh renderer and reloads the batches, so no upload needs those copies.
function releaseArray(){this.array=null}
function staticGeometry(mesh){
 if(!mesh.isMesh)return
 const g=mesh.geometry
 if(!g.boundingSphere)g.computeBoundingSphere()
 for(const a of Object.values(g.attributes))a.onUpload(releaseArray)
 g.index?.onUpload(releaseArray)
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
 const canvas=room.querySelector('canvas')
 const small=matchMedia('(max-width: 730px)').matches
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
 if(!context)throw Error('WebGL 2 is unavailable')
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const res=resources(signal,Math.min(4,renderer.capabilities.getMaxAnisotropy()),small?512:1024)
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera()
 const models=new Map(),ready=new Map(),people=new Map()
 const sun=new T.DirectionalLight(0xffead2,3.12)
 const shadow=sun.shadow
 let current,unit,currentSpan,lightKey='',w=0,h=0
 signal.addEventListener('abort',()=>{
   shadow.dispose()
   res.dispose()
   models.clear();ready.clear();people.clear()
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
 // All the monuments cast shadows in the same world coordinates, even
 // when separate overlay passes expose only one at a time.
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
 function personFor(site){
   const id=figureId(site)
   if(!people.has(id))people.set(id,res.model(id,true).then(figure=>{
     contact(figure,res.own)
     return figure
   }))
   return people.get(id).then(figure=>figure.clone())
 }
 function load(site){
   if(!models.has(site.id))models.set(site.id,(async()=>{
     const [model,person]=await Promise.all([res.model(site.id,true),personFor(site)])
     if(signal.aborted)return
     const group=new T.Group()
     group.add(model,person)
     group.traverse(staticGeometry)
     person.rotation.y=site.figure?.[3]??0
     person.traverse(m=>{m.castShadow=false})
     ready.set(site.id,{group,model,person})
   })())
   return models.get(site.id)
 }
 function place(view){
   if(current)for(const m of current.items)scene.remove(ready.get(m.site.id).group)
   current=view
   currentSpan=view.span
   const {items,tilt}=view
   const height=Math.max(...items.map(m=>m.height))
   const depth=Math.max(...items.map(m=>m.radius))+1.6
   unit=Math.max(height,view.span,depth*2)
   for(const m of items){
     const {person,group}=ready.get(m.site.id)
     person.position.set(0,0,m.radius+.85)
     group.position.x=m.x-view.span/2
     scene.add(group)
   }
   camera.near=unit*.5
   camera.far=unit*4
   camera.position.set(0,Math.sin(tilt)*unit*2,Math.cos(tilt)*unit*2)
   camera.up.set(0,Math.cos(tilt),-Math.sin(tilt))
   camera.lookAt(0,0,0)
   floor.scale.setScalar(unit*4)
   sun.target.position.set(0,height*.43,0)
   sun.position.copy(sun.target.position).addScaledVector(new T.Vector3(-.56,1,.93),unit)
   const edge=.64*unit
   Object.assign(shadow.camera,{left:-edge,right:edge,top:edge,bottom:-edge,near:unit*.15,far:unit*3})
   shadow.camera.updateProjectionMatrix()
   shadow.normalBias=unit/size*.77
   renderer.shadowMap.needsUpdate=true
   if(w!==view.w||h!==view.h){
     w=view.w;h=view.h
     const density=Math.min(Math.max(devicePixelRatio,small?1:1.5),2,Math.sqrt((small?1.1e6:2.2e6)/(w*h)))
     renderer.setDrawingBufferSize(w,h,density)
     renderer.setViewport(0,0,(canvas.width+.001)/density,(canvas.height+.001)/density)
   }
 }
 function project(x,y,ppm){
   camera.left=-x/ppm;camera.right=(w-x)/ppm
   camera.top=y/ppm;camera.bottom=(y-h)/ppm
   camera.updateProjectionMatrix()
   renderer.render(scene,camera)
 }
 function draw(view,pose,options,yaw){
   if(current!==view||currentSpan!==view.span)place(view)
   const {items,span,tilt}=view,{x,y,ppm,overlap}=pose
   const {mode,humans}=options
   floor.visible=!!tilt&&!overlap
   floor.material.opacity=mode==='plan'?.15:.23
   const angles=Object.fromEntries(items.map(m=>[m.site.id,+m.angle.toFixed(4)]))
   const nextLight=yaw+':'+JSON.stringify(angles)
   if(nextLight!==lightKey){
     lightKey=nextLight
     renderer.shadowMap.needsUpdate=true
   }
   for(const m of items){
     const {model,person,group}=ready.get(m.site.id)
     model.rotation.y=yaw+m.angle
     person.visible=humans
     if(!overlap&&!group.layers.isEnabled(0))group.traverse(o=>o.layers.set(0))
   }
   renderer.info.reset()
   renderer.setClearColor(0x000000,0)
   renderer.clear()
   if(overlap){
     const area=m=>m.radius*(mode==='plan'?m.radius:m.height)
     const layers=[...items].sort((a,b)=>area(b)-area(a))
     for(const [i,m] of layers.entries()){
       for(const n of items){
         const {group,person}=ready.get(n.site.id)
         const layer=m===n?0:1
         if(!group.layers.isEnabled(layer))group.traverse(o=>o.layers.set(layer))
         person.visible=humans&&i===layers.length-1
       }
       stack(()=>project(x-(m.x-span/2)*ppm,y,ppm),i)
     }
   }else project(x+span*ppm/2,y,ppm)
   canvas.dataset.ppm=ppm.toFixed(6)
   canvas.dataset.models=items.length
   canvas.dataset.people=humans?(overlap?1:items.length):0
   canvas.dataset.angles=JSON.stringify(angles)
   canvas.dataset.yaw=yaw.toFixed(6)
   canvas.dataset.triangles=renderer.info.render.triangles
   canvas.dataset.drawCalls=renderer.info.render.calls
 }
 return {draw,loaded:list=>list.every(s=>ready.has(s.id)),
   async show(list,progress){
     let done=0
     await Promise.all(list.map(async site=>{
       await load(site)
       progress(++done)
     }))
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
