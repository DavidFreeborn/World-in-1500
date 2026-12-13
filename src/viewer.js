import {firstView} from './firstView.js'
import {fitTerrace} from './terrace.js'
import {sightline,magnify} from './sightline.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {forget} from './assets.js'
import {resources} from './mesh.js'
import {landscape} from './landscape.js'
import {ruler} from './ruler.js'
import {finish} from './finish.js'
import {sculpture} from './sculpture.js'
import {contact} from './ground.js'
import {pagodaRadius,stairEdge,wallClearance} from './navigation.js'
import {figureId} from './sites.js'
import {fieldOfView,fitHome} from './homeFit.js'
import {navigationKeys} from './eye.js'

// A half-sphere photographic sky extends to the fog colour at the horizon.
// The photographed sun and the key light turn together.
function makeSky(scene,res){
 const material=res.own(new T.ShaderMaterial({
   uniforms:{plate:{value:null},dusk:{value:null},warmth:{value:0},azimuth:{value:0},haze:{value:new T.Color()}},
   side:T.BackSide,depthWrite:false,toneMapped:false,
   vertexShader:`
     varying vec3 skyDir;
     void main() {
       skyDir=position;
       vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
       gl_Position=p.xyww;
     }`,
   fragmentShader:`
     varying vec3 skyDir;
     uniform sampler2D plate,dusk;
     uniform float warmth;
     uniform float azimuth;
     uniform vec3 haze;
     void main(){
       vec3 ray=normalize(skyDir);
       float u=.60+(atan(ray.x,ray.z)-azimuth)*.15915494;
       float v=asin(max(0.,ray.y))*.62683+.0155;
       vec3 colour=mix(textureLod(plate,vec2(u,v),0.).rgb,textureLod(dusk,vec2(u,v),0.).rgb,warmth);
       gl_FragColor=vec4(mix(haze,colour,smoothstep(-.03,.13,ray.y)),1.);
       #include <colorspace_fragment>
     }`
 }))
 const sphere=new T.Mesh(res.own(new T.SphereGeometry(2,32,16)),material)
 sphere.frustumCulled=false;sphere.renderOrder=1000;scene.add(sphere)
 return sphere
}
// Reflections in lacquer, marble and gilding use a blurred, low-resolution
// environment. The high-resolution plate is kept separate from the PMREM.
function probe(texture,res){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const ctx=c.getContext('2d')
 const field=ctx.createLinearGradient(0,0,0,256)
 for(const [stop,tint] of [[0,'#cec1ab'],[.38,'#ae9d86'],[.48,'#675d51'],[.50,'#888379'],[.53,'#fff4df'],[1,'#c2d4eb']])field.addColorStop(stop,tint)
 ctx.fillStyle=field;ctx.fillRect(0,0,512,256)
 ctx.globalAlpha=.64
 ctx.save();ctx.translate(0,256);ctx.scale(1,-1)
 ctx.drawImage(texture.image,0,1,512,131);ctx.restore()
 const map=res.own(new T.CanvasTexture(c))
 map.colorSpace=T.SRGBColorSpace;map.mapping=T.EquirectangularReflectionMapping
 return map
}

// The renderer outlives a visit. Keep its event callbacks independent
// of any one site's lights, scene, controls and navigation state.
function startRenderer(store,canvas){
 if(!store.renderer){
   const renderer=store.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
   store.destroy=()=>{
     renderer.dispose()
     if(!renderer.getContext().isContextLost())renderer.forceContextLoss()
   }
   canvas.addEventListener('webglcontextlost',()=>forget(store),{once:true})
 }
 return store.renderer
}

function mark(step){
 const key='atlas:'+step
 performance.clearMarks(key)
 performance.mark(key)
}

// A predicted visit owns a detached scene and a cancellation signal. Prepare
// its real materials against the current lighting without moving the sun,
// resizing the canvas or drawing over the view the visitor is using.
function assemble(downloads,site,signal){
 const {store}=downloads
 const scene=new T.Scene()
 const res=resources(signal,store.renderer.capabilities.getMaxAnisotropy(),store.small?2048:Infinity,downloads)
 const surroundings=landscape(scene,site,res,store.small)
 const loaded=Promise.all([res.model(site.id),res.model(figureId(site)),surroundings,
   site.id==='lalibela'?res.model('lalibela-court'):null]).then(([main,person,context,court])=>{
     signal.throwIfAborted()
     scene.add(main)
     if(court)scene.add(court)
     scene.add(person)
     return {main,person,context,court}
   })
 // Chromium can still have program-completion queries in flight after
 // the scene leaves the screen. Keep this scene's materials alive until
 // those queries settle. Never make a new visit wait for them.
 let compiling,disposed=false
 async function early(render,camera,sky){
   const shape=res.own(new T.BufferGeometry())
   const ids=site.id==='lalibela'?[site.id,figureId(site),'lalibela-court']:[site.id,figureId(site)]
   const variants=ids.flatMap(id=>res.palette(id,shape))
   await sky
   if(disposed||signal.aborted||compiling)return
   const sample=new T.Group()
   sample.add(...variants)
   // A floor can already exist while its garden is still being made.
   // Only link the sample materials here. Compiling the whole scene
   // would permanently bind missing ground uniforms on a slow network.
   await prepare(render,camera,scene,sample)
   await surroundings
   if(!disposed&&!signal.aborted&&!compiling)await prepare(render,camera)
 }
 function prepare(render,camera,lights,object=scene){
   if(compiling)return compiling
   compiling=render.prepare(object,camera,lights).finally(()=>{compiling=null})
   return compiling
 }
 function dispose(){
   if(disposed)return
   disposed=true
   if(compiling)compiling.then(res.dispose,res.dispose)
   else res.dispose()
 }
 return {scene,res,loaded,prepare,early,dispose}
}

export async function createViewer(canvas,site,config,signal,report){
 const store=config.downloads.store,mobile=store.small
 const shared={own(obj){store.keep.add(obj);return obj}}
 mark('viewer')
 const renderer=startRenderer(store,canvas)
 const visit=config.downloads.draft??assemble(config.downloads,site,signal)
 const {scene,res,loaded}=visit
 scene.fog=new T.Fog(0xe5ddc8,0,site.horizon*2.63)
 const render=store.render??=finish(renderer,shared.own,mobile)
 if(!store.sky)store.sky=makeSky(scene,shared)
 else scene.add(store.sky)
 const sky=store.sky.material.uniforms
 mark('context')
 const reach={lalibela:56,jerusalem:144,tonga:32,pisa:301,delhi:260,kyoto:68,giza:713,chichen:230}[site.id]??site.horizon*1.63
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.toneMapping=T.NeutralToneMapping
 renderer.toneMappingExposure=1.01
 const camera=new T.PerspectiveCamera(fieldOfView,1,.09,site.id==='kyoto'?980:site.horizon*9)
 const rig=camera.clone()
 const orbit=new OrbitControls(rig,canvas)
 orbit.screenSpacePanning=true
 orbit.rotateSpeed=.85
 orbit.enableZoom=false
 orbit.zoomToCursor=false
 const probes=sightline()
 const surface=['cahokia','kaifeng','trowulan','borobudur','gyantse','angkor','sanchi','gao','strasbourg','thanjavur','moscow','istanbul','uxmal'].includes(site.id)
 let dollying=false,detail=false,usingPreset=false,anchor
 const stage=canvas.parentElement
 let preview
 const subjects=()=>!ready&&preview?[preview.group]:[main,paintings,person,court,context?.summit,context?.neighbours,...(setting?.objects()??[])]
 orbit.maxPolarAngle=Math.PI*.82
 orbit.minDistance=.2
 orbit.maxDistance=site.horizon*1.78
 orbit.panSpeed=1.12
 orbit.enableDamping=false
 // Reuse the same depth attachment and light between visits. The scene
 // relinquishes both before a new camera takes ownership.
 const source=store.sun??=new T.DirectionalLight(0xffe5c4,3.12)
 store.keep.add(source.shadow)
 source.castShadow=true
 const radius=Math.max(site.shadow/2,site.height*.61)
 const size=Math.min(mobile?1536:3072,renderer.capabilities.maxTextureSize)
 source.shadow.mapSize.set(size,size)
 source.shadow.normalBias=radius/size*1.52
 source.shadow.bias=-.000054
 source.shadow.radius=2.16
 Object.assign(source.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:1,far:radius*5})
 source.shadow.camera.updateProjectionMatrix()
 source.target.position.set(0,site.height*.47,0)
 const hemi=new T.HemisphereLight(0xc9e6ff,0xe5bd9c,1.18)
 const bounce=new T.DirectionalLight(0xddeaff,.38)
 scene.add(source,source.target,hemi,bounce)
 let main,paintings,person,court,statues,setting,context,raf=0,alive=true,ready=false,preset='home'
 const tape=ruler(canvas,camera,signal,()=>[main,...(context?.summit?.visible?[context.summit]:[]),...(person.visible?[person]:[])])
 let floor,w=1,h=1
 const stopMotion=navigationKeys(canvas,rig,orbit,site,signal,nudge,shift,()=>{preset=null})
 // Only continuous camera input counts towards the frame budget. Ignore
 // idle time, tab switching, loading the scene and changing the light.
 let dragging=false,continuous=false,frameEnd=Infinity,frameProbe=0
 let resolution=1,lastInput=0,movingFrames=0,misses=0,settle=0,still=false
 // Only move the normals when water is on screen. Stop presenting
 // extra frames once the camera has been idle or the tab is hidden.
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let waves=0,until=0
 const observer=new ResizeObserver(resize)
 function dispose(){
   if(!alive)return
   alive=false
   store.prime=null
   clearTimeout(waves)
   cancelAnimationFrame(raf)
   cancelAnimationFrame(frameProbe)
   clearTimeout(settle)
   observer.disconnect()
   preview?.dispose()
   statues?.dispose()
   orbit.dispose();scene.remove(source,source.target);visit.dispose()
   renderer.renderLists.dispose()
   scene.remove(store.sky)
   store.contact?.removeFromParent()
 }
 signal.addEventListener('abort',dispose,{once:true})
 function changedShadow(){renderer.shadowMap.needsUpdate=true;invalidate()}
 const previous=new T.Matrix4()
 function budget(t){
   if(previous.equals(camera.matrixWorldInverse))return
   function settleMotion(){
     clearTimeout(settle)
     if(still){still=false;sizePending=true}
     settle=setTimeout(()=>{
       if(!alive)return
       still=true
       sizePending=true
       invalidate()
     },600)
   }
   previous.copy(camera.matrixWorldInverse)
   if(!dragging&&!continuous){
     lastInput=movingFrames=misses=0
     if(resolution<1&&!still){clearTimeout(settle);still=sizePending=true}
     return
   }
   continuous=false
   if(resolution<1)settleMotion()
   // Count time to the first display refresh after the draw. A slow
   // trackpad or a 30 Hz key repeat can leave many idle refreshes.
   const gap=t-lastInput,dt=Math.min(t,frameEnd)-lastInput
   lastInput=t
   cancelAnimationFrame(frameProbe)
   frameEnd=Infinity
   frameProbe=requestAnimationFrame(end=>{frameEnd=end})
   if(gap>440||dt<1){movingFrames=misses=0;return}
   if(dt>26)misses++
   if(++movingFrames===8||dt>48&&movingFrames>=2&&misses===movingFrames){
      if(misses>=movingFrames*.46&&resolution>.59){
         resolution=Math.max(.57,resolution*.78)
         settleMotion()
         sizePending=true
      }
      movingFrames=misses=0
   }
 }
 function draw(t){
   raf=0
   if(!alive||!ready&&(!preview||preset))return
   const d=camera.position.distanceTo(orbit.target)
   camera.near=Math.min(.23,Math.max(.022,d*.00072))
   // The haze must meet the sky before the outer edge of the ground.
   scene.fog.near=Math.max(0,camera.position.length()*.88-site.height*.24)
   scene.fog.far=scene.fog.near+(site.id==='kyoto'?550:site.id==='pisa'?337:site.horizon*3.24)
   camera.updateProjectionMatrix()
   camera.updateMatrixWorld()
   if(!ready){
     if(sizePending)pixels()
     renderer.render(preview.group,camera)
     if(!stage.dataset.orbit){
       stage.dataset.orbit="true"
       stage.querySelector(".loading").textContent="Loading fine detail…"
       mark("orbit")
     }
     return
   }
   const water=context?.water
   if(water){
     clearTimeout(waves)
     if(!previous.equals(camera.matrixWorldInverse))until=t+4800
     water.userData.drawn=false
     water.material.uniforms.time.value=reduce.matches?0:t*.00072
   }
   budget(t)
   if(sizePending)pixels()
   if(statues?.update(camera))renderer.shadowMap.needsUpdate=true
   setting?.update(renderer)
   render(scene,camera)
   tape.draw()
   if(water?.userData.drawn&&!reduce.matches&&!dragging&&t<until&&camera.position.y<19){
     waves=setTimeout(()=>{if(!document.hidden&&alive)invalidate()},62)
   }
 }
 function invalidate(){
   if(alive&&(ready||preview&&!preset)&&!raf)raf=requestAnimationFrame(draw)
 }
 function reposition(fit=true){
   if(!preset)return
   if(context?.summit&&context.summit.visible!==(preset==='early')){
     context.summit.visible=preset==='early'
     context.setDate(context.summit.visible)
     tape.clear()
     // The scale figure is dressed for 1500.
     person.visible=config.show&&!context.summit.visible
     changedShadow()
   }
   const studies={chichen:[[-29,96,69],[0,12,0]],pisa:[[62,90,36],[1,27,0]],
     delhi:[[-69,126,54],[0,38,0]],giza:[[-161,385,239],[0,42,0]]}
   const [x,y,z,yaw]=site.figure
   const angle=site.id==='lalibela'?1.03:site.id==='kyoto'?.46:yaw+(yaw<0?.27:-.27)
   const range=site.id==='kyoto'?3.82:3.02
   const figure=[[x+Math.sin(angle)*range,y+(site.id==='kyoto'?1.49:1.12),z+Math.cos(angle)*range],[x,y+.86,z]]
   const [eye,target]=preset==='figure'?figure:preset==='aerial'&&!setting&&studies[site.id]||site[preset]
   detail=false;anchor=null;usingPreset=true
   orbit.target.fromArray(target)
   const rel=new T.Vector3().fromArray(eye).sub(orbit.target)
   let factor=1
   if(fit&&preset==='home'){
     orbit.maxDistance=Math.max(reach,fitHome(site,camera.aspect,rel))
   }else if(fit&&preset==='aerial'){
      factor=Math.min(2.29,Math.max(1,1.58/camera.aspect))
      rel.y*=factor
   }else if(fit&&preset==='early'){
      factor=Math.min(2.96,Math.max(1,1.36/camera.aspect))
      rel.y*=Math.sqrt(factor)
   }else if(fit&&(preset==='close'||preset==='carving'||preset==='portal')&&site.id!=='lalibela'&&camera.aspect<.9)factor=Math.min(1.63,.9/camera.aspect)
   rel.x*=factor;rel.z*=factor
   orbit.maxDistance=Math.max(orbit.maxDistance,rel.length())
   rig.position.copy(orbit.target).add(rel)
   orbit.update()
   constrain()
   usingPreset=false
   invalidate()
 }
 let sizePending=true
 function pixels(){
   sizePending=false
   const density=Math.min(Math.max(devicePixelRatio,mobile?1:1.32),Math.sqrt((mobile?1.7e6:3.18e6)/(w*h)),2)
   const ratio=density*(still?1:resolution)
   if(renderer.getPixelRatio()!==ratio||canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
     renderer.setDrawingBufferSize(w,h,ratio)
     render.setArea?.(w*h*density*density)
   }
 }
 function resize(){
   w=canvas.clientWidth;h=canvas.clientHeight
   if(!alive||!w||!h)return
   sizePending=true
   camera.aspect=rig.aspect=w/h;camera.updateProjectionMatrix();rig.updateProjectionMatrix()
   if(preset)reposition()
   invalidate()
 }
 // Keep the eye clear of the ground and outside a conservative envelope.
 // The camera can still rise above the terraces and look straight down.
 function constrain(flight=false,prior){
   const eye=camera.position
   const start=prior??eye.clone()
   const precise=surface||dollying||detail
   if(flight!==true)eye.copy(rig.position)
   if(flight===true){
     const limit=Math.max(reach,orbit.maxDistance+orbit.target.length())+site.width*.26
     if(eye.length()>limit)eye.setLength(limit)
   }
   if(precise){
     const before=eye.clone()
     if((ready||preview)&&!usingPreset)probes.stop(subjects(),start,eye)
     const base=(floor?.(eye.x,eye.z)??0)+.49
     if(eye.y<base&&eye.y<start.y&&start.y>=base)eye.lerp(start,(base-eye.y)/(start.y-eye.y))
     eye.y=Math.max(eye.y,base)
     if(flight===true)return
     // If a move is clipped, keep the old bearing. Never project an eye
     // inside a terrace out to the closest side of its bounding box.
     if(!usingPreset)orbit.target.add(eye.clone().sub(before))
   }else{
   const y=Math.max(.65,eye.y)
   const radiusBySite={
     giza:Math.max(0,(115.3-y*.775)+2),
     chichen:Math.max(8.45,28.65-y*.782),
     kyoto:y<10?7.35:6.15,
     delhi:Math.max(4.75,9.12-y*.058),
     jerusalem:y<12.2?29.21:y<23?27.74:11.5,
     tonga:0,lalibela:0,pisa:9.2,kaifeng:pagodaRadius(y),sanchi:30.12,gonbad:8.87
   }
   const id=site.id
   let dx=eye.x,dz=eye.z
   if(id==='pisa'){dx-=.059*y;dz+=.034*y}
   const round=!!site.radius||['delhi','pisa','jerusalem'].includes(id)
   const d=round?Math.hypot(dx,dz):Math.max(Math.abs(dx),Math.abs(dz))
   let limit=radiusBySite[id]??site.radius??0
   if(id==='andria'&&y<24.4){
     const angle=Math.atan2(dx,dz)
     const tower=Math.round((angle-Math.PI/8)*4/Math.PI)*Math.PI/4+Math.PI/8
     const local=angle-Math.round(angle*4/Math.PI)*Math.PI/4
     const h=Math.hypot(dx,dz),r=20.6/Math.cos(Math.PI/8)
     const x=dx-r*Math.sin(tower),z=dz-r*Math.cos(tower),gap=Math.hypot(x,z)
     if(gap<4.38){
       eye.x+=x*(4.38/Math.max(.001,gap)-1)
       eye.z+=z*(4.38/Math.max(.001,gap)-1)
     }else if(y<20.91&&h<21.18/Math.cos(local)){
       const dist=(dz>0&&Math.abs(dx)<4.5?22.3:21.18)/Math.cos(local)
       eye.x=dist*Math.sin(angle);eye.z=dist*Math.cos(angle)
     }
   }else if(site.bounds&&y<site.height+.36){
     const [rx,rz]=id==='uxmal'&&y>7.5?[49.5,6.95]:
       id==='wudang'?[2.37+1.33*T.MathUtils.smoothstep(y,1.49,2.1),1.75+1.32*T.MathUtils.smoothstep(y,1.49,2.1)]:
       id==='nanmadol'&&y<1.55?[31.78,39.8]:
       id==='tulum'&&dz>0?[dx>4.66&&dz<1.25?7.2:4.82,3.17]:site.bounds
     const gapX=rx+.25-Math.abs(dx),gapZ=rz+.25-Math.abs(dz)
     const gate=id==='nanmadol'&&dx>.02&&dx<2.28&&dz>6||id==='trowulan'&&Math.abs(dx)<.53&&y<5.83
     if(gapX>0&&gapZ>0&&!gate){
       if(site.height+.36-y<Math.min(gapX,gapZ))eye.y=site.height+.37
       else if(gapX<gapZ)eye.x+=Math.sign(dx||1)*gapX
       else eye.z+=Math.sign(dz||1)*gapZ
     }
   }
   if(id==='kyoto'&&y<8)limit=Math.max(limit,8.35)
   if(id==='kyoto'&&dx< -5&&y<11.1)limit=Math.max(limit,7.35)
   if(id==='kyoto'&&dx< -6.33&&Math.abs(dz-1.064)<2.3&&y<4.45){
      if(prior&&prior.x> -12.2&&Math.abs(prior.z-1.064)>=2.3)eye.z=1.064+Math.sign(prior.z-1.064)*2.3
      else eye.x=Math.min(eye.x,-12.2)
   }
   if(d<limit&&y<site.height+.75){
     const extra=Math.min(site.height+.76-y,limit-d)
     if(extra<limit-d||d<.05)eye.y=site.height+.76
     else{eye.x+=dx*extra/d;eye.z+=dz*extra/d}
   }
   if(id==='chichen'&&eye.y<site.height+.75)stairEdge(eye,prior,5.12,Math.min(34.4,34.63-y*.964))
   const clearance=.68
   const overshoot=flight===true?0:Math.max(0,Math.hypot(eye.x,eye.z)-reach*.79)
   eye.y=Math.max(.65,eye.y,(floor?.(eye.x,eye.z)??0)+clearance,overshoot*.22)
   if(person?.visible&&eye.y<person.position.y+2){
     const tx=eye.x-person.position.x,tz=eye.z-person.position.z,l=Math.hypot(tx,tz)
     if(l<.53){eye.x=person.position.x+.53*(l?tx/l:1);eye.z=person.position.z+.53*(l?tz/l:0)}
   }
   wallClearance(eye,prior,id)
   if(flight===true)return
   }
   // Stop orbit and zoom at contact. Only the roof clearance is temporary.
   rig.position.copy(eye)
   if(setting&&!dollying){
     eye.y=setting.nav.above(eye.x,eye.z,eye.y)
     // When circling the bell tower, see over the cathedral rather than
     // looking straight at the back of a roof. Keep the intended orbit
     // untouched. A deliberate focus on the cathedral uses its own target.
     const t=orbit.target
     if(site.id==='pisa'&&Math.hypot(t.x,t.z)<12){
       const distance=Math.hypot(t.x-eye.x,t.z-eye.z)
       const aimY=Math.min(t.y,19)
       const n=Math.ceil(distance/6)
       let lift=eye.y
       for(let i=1;i<n;i++){
          const f=1-i/n
          if(f<.16||f*distance<12)break
          const base=aimY+(rig.position.y-aimY)*f
          if(base>53)continue
          const roof=setting.nav.above(t.x+(eye.x-t.x)*f,t.z+(eye.z-t.z)*f,base)
          const gain=Math.min((roof-base)/f,.68*distance)
          lift=Math.max(lift,rig.position.y+gain*T.MathUtils.smoothstep(f,.16,.32))
       }
       eye.y=lift
     }
   }
   if(!precise){
   orbit.target.y=T.MathUtils.clamp(orbit.target.y,-.1,site.height+1)
   const k=Math.max(site.width*.62,reach*.68)
   orbit.target.x=T.MathUtils.clamp(orbit.target.x,-k,k)
   orbit.target.z=T.MathUtils.clamp(orbit.target.z,-k,k)
   }
   camera.lookAt(orbit.target)
   invalidate()
 }
 orbit.addEventListener('change',constrain)
 orbit.addEventListener('start',()=>{dragging=true;preset=null;anchor=null})
 orbit.addEventListener('end',()=>{dragging=false})
 function pick(x,y){
   const ray=new T.Raycaster()
   camera.updateMatrixWorld()
   ray.setFromCamera(new T.Vector2(x,y),camera)
   return ray.ray
 }
 function zoom(factor,x=0,y=0){
   if(!ready&&!preview)return
   preset=null
   const ray=pick(x,y)
   const t=performance.now()
   const reuse=anchor&&Math.hypot(x-anchor.x,y-anchor.y)<.015&&t-anchor.t<450
   let focus=reuse?anchor.distance:probes.nearest(subjects(),camera.position,ray.direction)
   if(!isFinite(focus)){
      const ground=ray.direction.y<-.025?-camera.position.y/ray.direction.y:Infinity
      focus=Math.min(ground,camera.position.distanceTo(orbit.target))
   }
   const before=camera.position.clone()
   const distance=magnify(camera,orbit,rig,ray,focus,factor,orbit.maxDistance)
   detail=dollying=true
   try{orbit.update();constrain()}finally{dollying=false}
   const effective=focus-camera.position.clone().sub(before).dot(ray.direction)
   anchor={x,y,t,distance:Math.max(.2,Number.isFinite(effective)?effective:distance)}
 }
 canvas.addEventListener('wheel',e=>{
   if(!ready&&!preview||e.metaKey)return
   e.preventDefault()
   const box=canvas.getBoundingClientRect()
   const amount=e.deltaY*(e.deltaMode===1?17:e.deltaMode===2?box.height:1)
   const step=T.MathUtils.clamp(amount*(e.ctrlKey?.009:.00235),-.42,.42)
   continuous=true
   zoom(Math.exp(step),(e.clientX-box.left)/box.width*2-1,1-2*(e.clientY-box.top)/box.height)
 },{signal,passive:false})
 const fingers=new Map()
 let spread=0
 const touch=e=>{
   if(e.pointerType!=='touch')return
   if(e.type==='pointerdown'||e.type==='pointermove'&&fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY])
   else fingers.delete(e.pointerId)
   if(fingers.size!==2){spread=0;return}
   const [[x,y],[u,v]]=fingers.values()
   const now=Math.hypot(x-u,y-v)
   if(spread>12&&now>12){
      const box=canvas.getBoundingClientRect()
      continuous=true
      zoom(T.MathUtils.clamp(spread/now,.72,1.39),(x+u-2*box.left)/box.width-1,1-(y+v-2*box.top)/box.height)
   }
   spread=now
 }
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])canvas.addEventListener(type,touch,{signal,capture:true})
 canvas.addEventListener('dblclick',e=>{
   if(!ready&&!preview||tape.active)return
   const box=canvas.getBoundingClientRect()
   const ray=pick((e.clientX-box.left)/box.width*2-1,1-2*(e.clientY-box.top)/box.height)
   const d=probes.nearest(subjects(),camera.position,ray.direction)
   if(!isFinite(d)||d<.42)return
   preset=null;anchor=null
   ray.at(d,orbit.target)
   rig.position.copy(camera.position).lerp(orbit.target,.43)
   detail=dollying=true
   try{orbit.update()}finally{dollying=false}
 },{signal})
 function nudge(type,repeating=false){
   continuous=repeating
   preset=null
   if(type==='in'||type==='out'){zoom(type==='in'?.79:1/.79);return}
   anchor=null
   const vector=rig.position.clone().sub(orbit.target)
   const spherical=new T.Spherical().setFromVector3(vector)
   if(type==='left')spherical.theta-=.205
   if(type==='right')spherical.theta+=.205
   if(type==='up')spherical.phi=Math.max(.04,spherical.phi-.105)
   if(type==='down')spherical.phi+=.105
   rig.position.copy(orbit.target).add(vector.setFromSpherical(spherical))
   orbit.update()
 }
 function shift(delta,approach){
   continuous=true
   anchor=null
   const start=camera.position.clone(),steps=surface||detail?1:Math.ceil(delta.length()/.24)
   if(!steps)return
   delta.divideScalar(steps)
   for(let i=0;i<steps;i++){
     const prior=camera.position.clone()
     camera.position.add(delta)
     if(!delta.y&&floor){
       const a=floor(prior.x,prior.z),b=floor(camera.position.x,camera.position.z)
       if(prior.y-a<2.4&&Math.abs(a-b)<.28)camera.position.y+=b-a
     }
     const intended=camera.position.clone()
     constrain(true,prior)
     // A direct approach stops at contact. Continuing to translate along
     // the tangent can otherwise carry the eye right around a narrow tower.
     if(approach&&camera.position.distanceToSquared(intended)>.000001){
       camera.position.copy(prior)
       break
     }
   }
   orbit.target.add(camera.position.clone().sub(start))
   rig.position.copy(camera.position)
   orbit.update()
   constrain()
 }
 // The clock describes the length and direction of the shadows. The arc
 // passes through the lighting chosen for the opening view at 10 am.
 function light(hour){
   // A raking light separates the carved bands from the shadow below.
   // Directions here are in model coordinates, not geographic bearings.
   const bearing={
     pisa:3,lalibela:99,jerusalem:31,tonga:-79,kyoto:18,delhi:-77,
     trowulan:34,uxmal:24,raqchi:-24,wudang:28,samarkand:33,nanmadol:-78,
     thanjavur:-40,gao:-18,gyantse:34,moscow:39,istanbul:16,borobudur:9,
     angkor:34,strasbourg:-27
   }[site.id]
   const [x,y,z]=site.light
   const elevation=(bearing!==undefined?.575:Math.atan2(y,Math.hypot(x,z)))*Math.sin((hour-6)*Math.PI/12)/Math.sin(Math.PI/3)+.035
   const az=(bearing!==undefined?bearing*Math.PI/180:Math.atan2(x,z))+(hour-10)*Math.PI/12
   const dir=new T.Vector3(Math.sin(az)*Math.cos(elevation),Math.sin(elevation),Math.cos(az)*Math.cos(elevation))
   const warm=1-T.MathUtils.smoothstep(Math.min(hour-6,18-hour),0,3.45)
   sky.azimuth.value=az
   sky.warmth.value=warm
   // Include the receiver, even at low sun. The tip of a tall
   // obelisk can project well past the original depth of the lamp.
   const lamp=source.shadow.camera
   const far=radius*2.5+Math.max(radius*2.5,site.height/Math.max(.035,dir.y)+radius*.3)
   if(lamp.far!==far){
     lamp.far=far
     source.shadow.bias=-.000054*(5*radius/far)
     lamp.updateProjectionMatrix()
   }
   bounce.position.set(-dir.z,.47,dir.x)
   bounce.intensity=.37-.19*warm
   source.position.copy(source.target.position).addScaledVector(dir,radius*2.5)
   source.color.setHex(0xffefe1).lerp(new T.Color(0xffa860),warm)
   source.intensity=3.22-.68*warm
   hemi.color.setHex(0xd6e5fc).lerp(new T.Color(0xffded3),warm)
   hemi.intensity=1.23-.35*warm
   scene.fog.color.setHex(site.id==='giza'?0xefd7b7:0xe5e7de).lerp(new T.Color(0xf8b47e),warm)
   sky.haze.value.copy(scene.fog.color)
   scene.environmentIntensity=.67-.17*warm
   changedShadow()
 }
 async function skies(){
   const [day,dusk]=await Promise.all([res.texture(site.sky),res.texture('sunset')])
   if(!alive)return
   day.wrapT=dusk.wrapT=T.ClampToEdgeWrapping
   sky.plate.value=day;sky.dusk.value=dusk
   if(!store.probes.has(site.sky))store.probes.set(site.sky,probe(day,shared))
   scene.environment=store.probes.get(site.sky)
   light(config.time??10)
 }
 try{
   observer.observe(canvas)
   resize()
   if(sizePending)pixels()
   config.downloads.take('orbit')?.then(parts=>{
     if(!alive||ready)return
     preview=firstView(parts,site)
     stage.dataset.movable='true'
     mark('movable')
     invalidate()
   }).catch(()=>{}) // the full model and its poster are independent
   const skyReady=skies()
   if(!config.downloads.draft&&renderer.extensions.has('KHR_parallel_shader_compile')){
     visit.early(render,camera,skyReady).catch(()=>{}) // a full draw can still compile on demand
   }
   const [objects]=await Promise.all([loaded,skyReady])
   if(!alive)return
   ;({main,person,context,court}=objects)
   setting=context.setting
   statues=sculpture(site.id,main)
   floor=context.terrainHeight
   if(site.terrain)floor=fitTerrace(main,scene,context,res,store.small)
   person.position.fromArray(site.figure);person.rotation.y=site.figure[3]
   if(!store.contact){
     contact(person,shared.own)
     store.contact=person.children.at(-1)
   }else person.add(store.contact)
   person.visible=config.show
   reposition()
   renderer.shadowMap.needsUpdate=true
   mark('assets')
   if(sizePending)pixels()
   // An existing driver context can use its linked programs directly.
   // Poll asynchronous links while the reader can still orbit the preview.
   if(!store.drawn||renderer.extensions.has('KHR_parallel_shader_compile'))await visit.prepare(render,camera)
   if(!alive)return
   mark('compiled')
   preview?.dispose()
   preview=null
   anchor=null
   ready=true
   if(!preset)constrain()
   cancelAnimationFrame(raf)
   renderer.shadowMap.needsUpdate=true
   draw(performance.now())
   store.drawn=true
   if(!mobile&&renderer.extensions.has('KHR_parallel_shader_compile')){
     store.prime=(downloads,next,cancel)=>{
       const draft=assemble(downloads,next,cancel)
       cancel.addEventListener('abort',draft.dispose,{once:true})
       draft.loaded.then(()=>{
         if(!alive||cancel.aborted)return
         return draft.prepare(render,camera,scene)
       }).catch(()=>{}) // a foreground draw can still compile on demand
       return draft
     }
   }
   mark('draw')
   report({triangles:renderer.info.render.triangles,calls:renderer.info.render.calls})
   let selection=0
   const phases=new Map([['1500',Promise.resolve(main)]])
   return {
     nudge,light,
     async paint(show){
       if(site.id!=='moscow')return
       const task=++selection
       if(show&&!paintings){
         if(!phases.has('paint'))phases.set('paint',res.model('moscow-paint').catch(error=>{
           phases.delete('paint')
           throw error
         }))
         const overlay=await phases.get('paint')
         if(!alive||task!==selection)return
         overlay.traverse(obj=>{obj.castShadow=false})
         paintings=overlay
         scene.add(overlay)
       }
       if(paintings)paintings.visible=show
       anchor=null
       tape.clear()
       invalidate()
       return true
     },
     async phase(year){
       if(site.id!=='istanbul'||!['537','562','1500'].includes(year))return
       const task=++selection
       if(!phases.has(year)){
         phases.set(year,res.model('istanbul-'+year).catch(err=>{
           phases.delete(year)
           throw err
         }))
       }
       const next=await phases.get(year)
       if(!alive||task!==selection)return
       stopMotion()
       tape.clear()
       anchor=null
       scene.remove(main)
       main=next
       scene.add(main)
       context.contactWeight.value=year==='1500'?1:0
       person.visible=config.show&&year==='1500'
       changedShadow()
       return true
     },
     view(name){
       stopMotion()
       preset=name
       reposition()
     },
     async setting(show){
        await context.show(show)
        if(!alive)return
        setting=context.setting
        tape.clear()
        if(preset)reposition()
        else constrain()
        changedShadow()
     },
     measure(on){tape.enable(on)},
     dispose
   }
 }catch(error){
   dispose()
   if(signal.aborted)return
   throw error
 }
}
