import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {resources} from './mesh.js'
import {landscape} from './landscape.js'
import {ruler} from './ruler.js'
import {finish} from './finish.js'
import {contact} from './ground.js'
import {stairEdge,wallClearance} from './navigation.js'
import {eyeLevel} from './eye.js'

// A half-sphere photographic sky extends to the fog colour at the horizon.
// The photographed sun and the key light turn together.
function makeSky(scene,res){
 const material=res.own(new T.ShaderMaterial({
   uniforms:{plate:{value:null},azimuth:{value:0},haze:{value:new T.Color()}},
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
     uniform sampler2D plate;
     uniform float azimuth;
     uniform vec3 haze;
     void main(){
       vec3 ray=normalize(skyDir);
       float u=.60+(atan(ray.x,ray.z)-azimuth)*.15915494;
       float v=asin(max(0.,ray.y))*.62683+.0155;
       vec3 colour=textureLod(plate,vec2(u,v),0.).rgb;
       gl_FragColor=vec4(mix(haze,colour,smoothstep(-.03,.13,ray.y)),1.);
       #include <colorspace_fragment>
     }`
 }))
 const sphere=new T.Mesh(res.own(new T.SphereGeometry(2,32,16)),material)
 sphere.frustumCulled=false;sphere.renderOrder=1000;scene.add(sphere)
 return material.uniforms
}
// Reflections in lacquer, marble and gilding use a blurred, low-resolution
// environment. The high-resolution plate is kept separate from the PMREM.
function probe(texture,res,warm){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle=warm?'#845936':'#937d5e';ctx.fillRect(0,0,512,256)
 ctx.fillStyle=warm?'#705535':'#4f5039';ctx.fillRect(0,119,512,17)
 ctx.save();ctx.translate(0,256);ctx.scale(1,-1)
 ctx.drawImage(texture.image,0,1,512,131);ctx.restore()
 const map=res.own(new T.CanvasTexture(c))
 map.colorSpace=T.SRGBColorSpace;map.mapping=T.EquirectangularReflectionMapping
 return map
}

export async function createViewer(canvas,site,config,signal,report){
 const mobile=matchMedia('(max-width: 730px)').matches
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
 const scene=new T.Scene()
 scene.fog=new T.Fog(0xe5ddc8,0,site.horizon*2.63)
 const res=resources(signal,renderer.capabilities.getMaxAnisotropy())
 const render=finish(renderer,res.own,mobile)
 const sky=makeSky(scene,res)
 const reach={lalibela:56,jerusalem:144,tonga:32,pisa:301,delhi:260,kyoto:68,giza:713,chichen:230}[site.id]
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.toneMapping=T.NeutralToneMapping
 renderer.toneMappingExposure=1.01
 const camera=new T.PerspectiveCamera(40,1,.09,site.id==='kyoto'?980:site.horizon*9)
 const rig=camera.clone()
 const orbit=new OrbitControls(rig,canvas)
 orbit.screenSpacePanning=true
 orbit.rotateSpeed=.5;orbit.zoomSpeed=.78
 orbit.maxPolarAngle=Math.PI*.82
 orbit.minDistance=1.65
 orbit.maxDistance=site.horizon*1.78
 orbit.panSpeed=.69
 orbit.enableDamping=false
 const source=new T.DirectionalLight(0xffe5c4,3.12)
 source.castShadow=true
 const radius=site.shadow/2
 const size=mobile?1536:3072
 source.shadow.mapSize.set(size,size)
 source.shadow.normalBias=site.shadow/size*.95
 source.shadow.bias=-.000085
 source.shadow.radius=1.38
 Object.assign(source.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:1,far:radius*5})
 source.shadow.camera.updateProjectionMatrix()
 source.target.position.set(0,site.height*.43,0)
 const hemi=new T.HemisphereLight(0xc9e6ff,0xe5bd9c,1.18)
 scene.add(source,source.target,hemi)
 let main,person,water,setting,context,raf=0,alive=true,ready=false,clock=0,motion=false,last=0,preset='home'
 let frameTimeout,skyKey=0,rev=0
 const tape=ruler(canvas,camera,signal,()=>[main,...(person.visible?[person]:[])])
 let floor,w=1,h=1
 const eyeMode=eyeLevel(canvas,camera,orbit,site,signal,invalidate,()=>[floor,person.visible,setting?.nav],constrain)
 // Only continuous camera input counts towards the frame budget. Ignore
 // idle time, tab switching, loading the scene and the slower ripple clock.
 let resolution=1,lastInput=0,movingFrames=0,misses=0,settle=0,still=false
 const cached=new Map(),environments=new Map()
 const observer=new ResizeObserver(resize)
 function dispose(){
   if(!alive)return
   alive=false
   cancelAnimationFrame(raf)
   clearTimeout(frameTimeout);clearTimeout(settle)
   observer.disconnect()
   orbit.dispose();source.shadow.dispose();res.dispose()
   renderer.renderLists.dispose();renderer.dispose()
   // Browsers cap the number of contexts even on detached canvases.
   if(signal.aborted)renderer.forceContextLoss()
 }
 signal.addEventListener('abort',dispose,{once:true})
 function changedShadow(){renderer.shadowMap.needsUpdate=true;invalidate()}
 const previous=new T.Matrix4()
 function budget(t){
   if(previous.equals(camera.matrixWorldInverse))return
   if(resolution<1){
     clearTimeout(settle)
     if(still){still=false;sizePending=true}
     settle=setTimeout(()=>{
       if(!alive)return
       still=true
       sizePending=true
       invalidate()
     },600)
   }
   const dt=t-lastInput
   previous.copy(camera.matrixWorldInverse)
   lastInput=t
   if(dt>130||dt<1){movingFrames=misses=0;return}
   if(dt>26)misses++
   if(++movingFrames===28){
      if(misses>=13&&resolution>.59){
         resolution=Math.max(.57,resolution*.78)
         sizePending=true
      }
      movingFrames=misses=0
   }
 }
 function draw(t){
   raf=0
   if(!alive||!ready)return
   const moving=motion&&water&&!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches
   if(moving){
     clock+=Math.min(65,t-last)*.00061
     water.material.uniforms.time.value=clock
   }
   last=t
   const d=camera.position.distanceTo(orbit.target)
   camera.near=eyeMode.active?.118:Math.min(.58,Math.max(.115,d*.0022))
   // The haze must meet the sky before the outer edge of the ground.
   scene.fog.near=Math.max(0,camera.position.length()*.88-site.height*.24)
   scene.fog.far=scene.fog.near+(site.id==='kyoto'?550:site.id==='pisa'?337:site.horizon*3.24)
   camera.updateProjectionMatrix()
   camera.updateMatrixWorld()
   budget(t)
   if(sizePending)pixels()
   setting?.update(renderer)
   render(scene,camera)
   tape.draw()
   if(moving){
     clearTimeout(frameTimeout)
     frameTimeout=setTimeout(invalidate,35)
   }
 }
 function invalidate(){
   if(alive&&ready&&!raf)raf=requestAnimationFrame(draw)
 }
 function reposition(fit=true){
   if(!preset||eyeMode.active)return
   const studies={chichen:[[-29,96,69],[0,12,0]],pisa:[[62,90,36],[1,27,0]],
     delhi:[[-69,126,54],[0,38,0]],giza:[[-161,385,239],[0,42,0]]}
   const [eye,target]=preset==='aerial'&&!setting&&studies[site.id]||site[preset]
   orbit.target.fromArray(target)
   const rel=new T.Vector3().fromArray(eye).sub(orbit.target)
   let factor=1
   if(fit&&preset==='home'){
     const avail=2*Math.tan(T.MathUtils.degToRad(20))*camera.aspect*rel.length()
     factor=Math.max(1,site.span/avail)
     orbit.maxDistance=Math.max(reach,rel.length()*factor*1.09)
   }else if(fit&&preset==='aerial'){
      factor=Math.min(2.29,Math.max(1,1.58/camera.aspect))
      rel.y*=factor
   }else if(fit&&camera.aspect<.9)factor=Math.min(1.63,.9/camera.aspect)
   rel.x*=factor;rel.z*=factor
   orbit.maxDistance=Math.max(orbit.maxDistance,rel.length())
   rig.position.copy(orbit.target).add(rel)
   orbit.update()
   constrain()
   invalidate()
 }
 let sizePending=true
 function pixels(){
   sizePending=false
   const density=Math.min(devicePixelRatio,Math.sqrt((mobile?1.15e6:2.23e6)/(w*h)),2)
   renderer.setDrawingBufferSize(w,h,density*(still?1:resolution))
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
   if(flight!==true)eye.copy(rig.position)
   if(flight===true){
     const limit=Math.max(reach,orbit.maxDistance+orbit.target.length())+site.width*.26
     if(eye.length()>limit)eye.setLength(limit)
   }
   const y=Math.max(.65,eye.y)
   const radiusBySite={
     giza:Math.max(0,(115.3-y*.775)+2),
     chichen:Math.max(8.45,28.65-y*.782),
     kyoto:y<10?7.35:6.15,
     delhi:Math.max(4.75,9.12-y*.058),
     jerusalem:y<12.2?29.21:y<23?27.74:11.5,
     tonga:0,lalibela:0,pisa:9.2
   }
   const id=site.id
   let dx=eye.x,dz=eye.z
   if(id==='pisa'){dx-=.059*y;dz+=.034*y}
   const round=['delhi','pisa','jerusalem'].includes(id)
   const d=round?Math.hypot(dx,dz):Math.max(Math.abs(dx),Math.abs(dz))
   let limit=radiusBySite[id]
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
   const clearance=eyeMode.active?.86:.76
   const overshoot=flight===true?0:Math.max(0,Math.hypot(eye.x,eye.z)-reach*.79)
   eye.y=Math.max(.65,eye.y,(floor?.(eye.x,eye.z)??0)+clearance,overshoot*.22)
   if(person?.visible&&eye.y<person.position.y+2){
     const tx=eye.x-person.position.x,tz=eye.z-person.position.z,l=Math.hypot(tx,tz)
     if(l<.53){eye.x=person.position.x+.53*(l?tx/l:1);eye.z=person.position.z+.53*(l?tz/l:0)}
   }
   wallClearance(eye,prior,id)
   if(flight===true)return
   // Stop orbit and zoom at contact. Only the roof clearance is temporary.
   rig.position.copy(eye)
   if(setting){
     eye.y=setting.nav.above(eye.x,eye.z,eye.y)
     // When circling the bell tower, see over the cathedral rather than
     // looking straight at the back of a roof. Keep the intended orbit
     // untouched. A deliberate focus on the cathedral uses its own target.
     const t=orbit.target
     if(id==='pisa'&&Math.hypot(t.x,t.z)<12){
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
   orbit.target.y=T.MathUtils.clamp(orbit.target.y,-.1,site.height+1)
   const k=Math.max(site.width*.62,reach*.68)
   orbit.target.x=T.MathUtils.clamp(orbit.target.x,-k,k)
   orbit.target.z=T.MathUtils.clamp(orbit.target.z,-k,k)
   camera.lookAt(orbit.target)
   invalidate()
 }
 orbit.addEventListener('change',constrain)
 orbit.addEventListener('start',()=>{preset=null})
 canvas.addEventListener('dblclick',e=>{
   if(!main||tape.active)return
   const box=canvas.getBoundingClientRect(), ray=new T.Raycaster()
   ray.setFromCamera(new T.Vector2((e.clientX-box.left)/box.width*2-1,1-2*(e.clientY-box.top)/box.height),camera)
   const hit=ray.intersectObjects([main,...(person.visible?[person]:[]),...(setting?.objects()??[])],true)[0]
   if(hit){
     if(eyeMode.active){eyeMode.lookAt(hit.point);return}
     preset=null
     orbit.target.copy(hit.point)
     rig.position.copy(camera.position).lerp(hit.point,.41)
     orbit.update()
   }
 },{signal})
 function nudge(type){
   if(eyeMode.active){eyeMode.aim(type);return}
   preset=null
   const vector=rig.position.clone().sub(orbit.target)
   const spherical=new T.Spherical().setFromVector3(vector)
   if(type==='in')spherical.radius*=.79
   if(type==='out')spherical.radius/=.79
   if(type==='left')spherical.theta-=.205
   if(type==='right')spherical.theta+=.205
   if(type==='up')spherical.phi=Math.max(.04,spherical.phi-.105)
   if(type==='down')spherical.phi+=.105
   rig.position.copy(orbit.target).add(vector.setFromSpherical(spherical))
   orbit.update()
 }
 canvas.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey&&tape.active)return
   const map={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out'}
   if(e.key==='Home'){e.preventDefault();canvas.closest('.view-frame').querySelector('[data-pose=home]').click()}
   if(map[e.key]){e.preventDefault();nudge(map[e.key])}
 },{signal})
 async function light(warm){
   const key=++skyKey,name=warm?'sunset':site.sky
   const plate=await res.texture(name)
   if(key!==skyKey||!alive)return
   plate.wrapT=T.ClampToEdgeWrapping
   const pos=new T.Vector3().fromArray(site.light)
   if(warm){pos.x*=-1;pos.y=.185;pos.z*=.72}
   pos.normalize()
   sky.plate.value=plate
   sky.azimuth.value=Math.atan2(pos.x,pos.z)
   source.position.copy(source.target.position).addScaledVector(pos,radius*2.5)
   source.color.setHex(warm?0xffbe79:0xffeddb)
   source.intensity=warm?3.1:3.34
   hemi.color.setHex(warm?0xffded3:0xbdd7fb)
   hemi.intensity=warm?.92:1.31
   scene.fog.color.setHex(warm?0xf8bf92:site.id==='giza'?0xefd7b7:0xe5e7de)
   sky.haze.value.copy(scene.fog.color)
   if(!environments.has(name))environments.set(name,probe(plate,res,warm))
   scene.environment=environments.get(name)
   scene.environmentIntensity=warm?.6:.76
   changedShadow()
 }
 async function variant(alternate){
   const current=++rev
   const name=alternate?'miyakami':site.id
   if(!cached.has(name))cached.set(name,res.model(name))
   let item
   try{item=await cached.get(name)}catch(e){cached.delete(name);throw e}
   if(current!==rev||!alive)return
   if(main){scene.remove(main);tape.clear()}
   main=item;scene.add(main);changedShadow()
 }
 try{
   observer.observe(canvas)
   resize()
   const outputs=await Promise.all([variant(config.alt),res.model('person-'+site.id),landscape(scene,site,res,mobile),light(config.dusk),site.id==='lalibela'?res.model('lalibela-court'):null])
   if(!alive)return
   if(outputs[4])scene.add(outputs[4])
   context=outputs[2]
   setting=context.setting
   person=outputs[1];water=outputs[2].water;floor=outputs[2].terrainHeight
   person.position.fromArray(site.figure);person.rotation.y=site.figure[3]
   contact(person,res.own)
   person.visible=config.show
   scene.add(person)
   reposition()
   renderer.shadowMap.needsUpdate=true
   await renderer.compileAsync(scene,camera)
   if(!alive)return
   ready=true
   draw(performance.now())
   report({triangles:renderer.info.render.triangles,calls:renderer.info.render.calls})
   return {
     nudge,light,variant,
     moveKey:eyeMode.moveKey,
     view(name){
        if(name==='orbit'){
          if(!eyeMode.active)return
          preset=null
          eyeMode.set(name)
          rig.position.copy(camera.position)
          orbit.target.set(0,Math.max(1.6,Math.min(camera.position.y,site.height*.58)),0)
          orbit.update()
          constrain()
          return
        }
        preset=name;eyeMode.set(name);reposition()
     },
     async setting(show){
        await context.show(show)
        if(!alive)return
        setting=context.setting
        tape.clear()
        if(preset==='aerial')reposition()
        else if(!eyeMode.active)constrain()
        else if(show&&setting){
          const p=camera.position
          if(setting.nav.blocked(p)){
             // Only needed if a building is turned on around the camera.
             if(preset==='near')eyeMode.set('near')
             else p.y=setting.nav.above(p.x,p.z,p.y)
          }
        }
        if(eyeMode.active&&preset==='near'&&site.id!=='kyoto'){
          const p=camera.position
          p.y=floor(p.x,p.z)+site.near[0][1]
        }
        changedShadow()
     },
     stucco(level){res.retention.value=level;invalidate()},
     human(show){person.visible=show;tape.clear();changedShadow()},
     measure(on){tape.enable(on)},
     play(on){motion=on;invalidate()},
     dispose
   }
 }catch(error){
   dispose()
   if(signal.aborted)return
   throw error
 }
}
