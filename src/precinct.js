// Distant reference architecture in metres. See research/settings.md.
// Each group batches into one draw, with a projected ground shadow. These
// estimates stay out of the survey tool and the scale comparison.
import {precinctLight} from './precinctLight.js'
import {stones} from './ground.js'
import {navigation} from './navigation.js'
import {giza} from './settings/giza.js'
import {chichen} from './settings/chichen.js'
import {pisa} from './settings/pisa.js'
import {tileSurface} from './settings/pisaTiles.js'
import {delhi} from './settings/delhi.js'
import * as T from 'three'
import {random} from './models/masonry.js'
const {PI,sin,cos}=Math
const tau=PI*2
export async function surroundings(scene,site,res,terrain,small){
 if(site.id==='kyoto')return
 const {own}=res
 const rand=random(6305),egypt=site.id==='giza'
 const wall=await res.surface('stone',{roughness:.91,side:T.DoubleSide})
 const patina=await res.texture('patina')
 const light=precinctLight(site.id,own,small)
 const records=[],nav=navigation()
 const tiles=site.id==='pisa'
 let p,n,c,uv,idx,cover
 const cube=new T.BoxGeometry(1,1,1)
 const tmp=new T.Vector3(),normal=new T.Vector3(),m=new T.Matrix4(),nm=new T.Matrix3()
 const tone=new T.Color()
 const o=new T.Object3D()
 function batch(x,z,yaw,build,level=0){
   p=[];n=[];c=[];uv=[];idx=[];cover=[]
   nav.begin(x,z,yaw,level)
   build()
   const g=own(new T.BufferGeometry())
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   if(tiles)g.setAttribute('cover',new T.Uint8BufferAttribute(cover,1))
   g.setIndex(idx)
   const surface=own(wall.clone())
   surface.onBeforeCompile=shader=>{
     light.shade(shader)
     shader.uniforms.deposit={value:patina}
     if(tiles){
       shader.vertexShader='attribute float cover; centroid varying float tileKind;\n'+shader.vertexShader
       shader.fragmentShader='centroid varying float tileKind;\n'+shader.fragmentShader
     }
     shader.vertexShader='centroid varying vec3 metres; centroid varying vec3 orientation;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       metres=position;
       orientation=normal;
       ${tiles?'tileKind=cover;':''}
     `)
     for(const stage of ['vertex','fragment']){
       const key=stage+'Shader',chunk='color_pars_'+stage
       shader[key]=shader[key].replace('#include <'+chunk+'>',T.ShaderChunk[chunk].replaceAll('varying ','centroid varying '))
     }
     shader.fragmentShader=stones+'centroid varying vec3 metres; centroid varying vec3 orientation; uniform sampler2D deposit;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       diffuseColor.rgb*=patchwork(map,vMapUv);
       vec2 v=abs(orientation.x)>.7?metres.zy:metres.xy;
       if(abs(orientation.y)>.62)v=metres.xz;
       vec2 f=vec2(v.x*1.46,v.y*3.05)*${egypt?'.47':'1.'};
       float erosion=texture2D(deposit,.14*v).r;
       float blotch=texture2D(deposit,.031*v+.07*erosion).r;
       float grain=texture2D(deposit,1.31*v).r;
       float chip=grain*.41+blotch*.25+erosion*.34;
       f+=(grain-.5)*.072;
       vec2 px=fwidth(f);
       vec2 blockOffset=slip(vec2(floor(f.y),.619));
       f.x=f.x*(.84+.28*blockOffset.x)+blockOffset.y;
       vec2 joints=.5-abs(fract(f)-.5);
       vec2 line=(1.-smoothstep(vec2(0.),.022+px*.36,joints))*(1.-smoothstep(.017,.28,px));
       vec2 b=floor(f);
       vec3 h=fract(b.xyx*vec3(.1031,.103,.0973));
       h+=dot(h,h.yzx+19.19);
       float mineral=fract((h.x+h.y)*h.z);
       float tint=mix(mineral,.5,smoothstep(.24,.9,px.x+px.y));
       float relief=1.-smoothstep(.49,.89,abs(orientation.y));
       ${site.id==='pisa'?`
         // The lead covering has seams, not masonry joints.
         float metal=step(vColor.r,vColor.b)*step(vColor.r,.28);
         relief*=.51*(1.-metal)*(1.-step(.5,tileKind));
         ${tileSurface}
       `:''}
       relief*=smoothstep(.072,.102,max(vColor.r,max(vColor.g,vColor.b)));
       diffuseColor.rgb*=1.+relief*(.32*(tint-.5)-.32*max(line.x,line.y));
       diffuseColor.rgb*=.48+.67*chip+.42*blotch;
       diffuseColor.rgb*=mix(vec3(.5,.48,.35),vec3(1.),smoothstep(.12,1.65,metres.y+chip-.37));
       diffuseColor.rgb*=mix(vec3(.58,.61,.54),vec3(1.),smoothstep(.23,.44,chip));
     `).replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps
       .replaceAll('texture2D( normalMap, vNormalMapUv ).xyz','normals(normalMap,vNormalMapUv)'))
   }
   const a=new T.Mesh(g,surface)
   a.receiveShadow=true
   a.position.set(x,level,z);a.rotation.y=yaw
   a.updateMatrixWorld();g.computeBoundingBox()
   light.add(a)
   records.push({a})
   scene.add(a)
 }
 function part(g,x,y,z,w,h,d,col,yaw=0,tilt=0,roll=0){
    const k=p.length/3,att=g.attributes
    tone.setHex(col).multiplyScalar(.86+.16*rand())
    o.position.set(x,y,z);o.rotation.set(tilt,yaw,roll,'YXZ')
    o.scale.set(w,h,d);o.updateMatrix();m.copy(o.matrix);nm.getNormalMatrix(m)
    nav.add(g,m,g===cyl||g===drum||g===dome||(site.id==='pisa'&&g.type==='CylinderGeometry'))
    const u=rand(),v=rand()
    for(let j=0;j<att.position.count;j++){
      tmp.fromBufferAttribute(att.position,j).applyMatrix4(m)
      normal.fromBufferAttribute(att.normal,j).applyNormalMatrix(nm)
      p.push(tmp.x,tmp.y,tmp.z);n.push(normal.x,normal.y,normal.z)
      const shade=(tmp.y<.1?.52:1)*(normal.y<-.1?.62:1)
      c.push(tone.r*shade,tone.g*shade,tone.b*shade)
      if(tiles)cover.push(att.cover?.getX(j)??0)
      if(att.tile)uv.push(att.tile.getX(j)*.12728,att.tile.getY(j)*.1443)
      else uv.push((Math.abs(normal.x)>.7?tmp.z:tmp.x)*.37+u,(Math.abs(normal.y)>.7?tmp.z:tmp.y)*.37+v)
    }
    for(const j of g.index.array)idx.push(k+j)
 }
 const block=(...args)=>part(cube,...args)
 const cyl=new T.CylinderGeometry(.5,.5,1,12)
 const drum=new T.CylinderGeometry(.5,.5,1,60)
 const post=(x,y,z,w,h,col)=>part(w>4?drum:cyl,x,y,z,w,h,w,col)
 const dome=new T.SphereGeometry(.5,36,12,0,tau,0,PI*.5)
 function pitched(x,y,z,w,rise,d,col,along=false){
    const half=(along?w:d)/2
    const angle=Math.atan2(rise,half)
    const l=Math.hypot(rise,half)
    for(const s of [-1,1])block(x+(along?s*half/2:0),y+rise/2,z+(along?0:s*half/2),along?l:w,.25,along?d:l,col,0,along?0:s*angle,along?-s*angle:0)
    for(let j=0;j<16;j++){
      const f=1-(j+.5)/16
      block(x,y+rise*(1-f),z,along?w*f:w-.71,rise/16+.013,along?d-.71:d*f,0xc9bfad)
    }
 }
 const pale=0xede3cf,gray=0x847b6d,dark=0x372d23,roof=0x786964
 if(site.id==='pisa')pisa({batch,part,block,post,cyl,drum,dome,pi:PI,PI,tau,sin,cos,rand,pitched,pale,gray,dark,roof,terrain})
 if(egypt)giza({batch,block,part,terrain})
 if(site.id==='chichen')chichen({batch,part,block,post,cyl,drum,dome,pi:PI,PI,tau,sin,cos,rand,pitched,pale,gray,dark,roof,terrain})
 if(site.id==='delhi')delhi({batch,part,block,post,cyl,drum,dome,pi:PI,PI,tau,sin,cos,rand,pitched,pale,gray,dark,roof,terrain})
 // Baking this small plan mask once per light direction preserves the
 // near shadow map's resolution for the building being inspected.
 const span={pisa:590,chichen:643,delhi:565,giza:1590}[site.id]
 let patches=[]
 const forest=new Uint8Array(1024*1024)
 const map=own(new T.DataTexture(forest,1024,1024,T.RedFormat))
 map.generateMipmaps=true
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 // A cast shadow follows the actual position, size and orientation
 // of each spray. Preserve some transmitted light through the leaves.
 function canopy(x,y,z){
   forest.fill(255)
   const m=1024/span
   for(let k=0;k<patches.length;k+=4){
      const u=512+m*(patches[k]-x/y*patches[k+1])
      const v=512+m*(patches[k+2]-z/y*patches[k+1])
      const r=patches[k+3]*m
      if(u< -r||v< -r||u>1023+r||v>1023+r)continue
      for(let j=Math.max(0,Math.ceil(v-r));j<=Math.min(1023,v+r);j++){
         const dx=Math.sqrt(Math.max(0,r*r-(v-j)**2))
         const end=Math.min(1023,u+dx)
         for(let i=Math.max(0,Math.ceil(u-dx));i<=end;i++){
            const f=j*1024+i
            forest[f]=Math.max(134,forest[f]-49)
         }
      }
   }
 }
 const uniforms={siteShadow:{value:map},extent:{value:span},nearby:{value:1}}
 let previous=''
 const sun=scene.children.find(o=>o.isDirectionalLight)
 function update(renderer){
    const direction=sun.position.clone().sub(sun.target.position).normalize()
    const key=direction.toArray().join()
    if(previous===key)return
    previous=key
    canopy(direction.x,direction.y,direction.z)
    map.needsUpdate=true
    light.render(renderer,direction)
 }
 function set(show){
   uniforms.nearby.value=+show
   nav.show(show)
   for(const {a} of records)a.visible=show
 }
 return {uniforms,update,light,nav,objects:()=>records.filter(({a})=>a.visible).map(({a})=>a),leaves(points){patches=points},set}
}
