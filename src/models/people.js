// Offline source for the five 1.70 m comparison figures. The browser receives
// the baked meshes. For the CC0 MakeHuman head and limb patches, source
// references and the preparation of the maps, see tools/people-assets.mjs.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const patches=JSON.parse(gunzipSync(readFileSync(new URL('people-parts.json.gz',import.meta.url))))
const {sin,cos,PI,abs,max,min,pow,sqrt}=Math,TAU=PI*2
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const X=V(1),Y=V(0,1),Z=V(0,0,1)
const lerp=(a,b,t)=>a+(b-a)*t
const clamp=x=>max(0,min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const dist=(x,s)=>Math.exp(-(x*x)/(s*s))
const vec=(data,i=0)=>V().fromArray(data,i).multiplyScalar(.00001)
function interp(rows,t){
 const u=clamp(t)*(rows.length-1),i=min(Math.floor(u),rows.length-2),f=u-i
 const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(i+2,rows.length-1)]
 return b.map((v,j)=>v+.5*f*(c[j]-a[j]+f*(2*a[j]-5*v+4*c[j]-d[j]+f*(3*(v-c[j])+d[j]-a[j]))))
}
const project=(v,n)=>v.clone().addScaledVector(n,-n.dot(v)).normalize()
function align(axis,side){
 const y=axis.clone().normalize(),x=project(side,y),z=V().crossVectors(x,y)
 return new T.Matrix4().makeBasis(x,y,z)
}
const tone=c=>new T.Color(c)
const palettes={
 // Hair, outer fabric, trim, lining, skin multiplier, gaze, nod, shoulder slope
 chichen:[0x241a18,0xf2e3c1,0x99412c,0xc89656,0xb69b89,.33,-.087,.014],
 tonga:  [0x241d1a,0xebcf98,0xbd9450,0xbf965b,0xa58a75,-.16,-.07,.007],
 lalibela:[0x211b18,0xc09d59,0xae8142,0xe0c280,0x81624f,.22,-.037,-.01],
 jerusalem:[0x36281d,0x728063,0xc48e49,0x3f4232,0xe4b89c,-.09,.02,.015],
 kyoto:  [0x60534b,0x574941,0xd3a359,0x303232,0xf3ebdf,-.27,.115,-.011],
 giza:   [0x3e2e29,0x4d7883,0xa88045,0x31434c,0xd5b7a5,.19,-.049,.012],
 delhi:  [0x211918,0xa64227,0xe0ad62,0x672c24,0xb79788,-.27,-.065,-.014],
 pisa:   [0x39231e,0x902a24,0x572420,0x622820,0xf7e4d5,.31,.038,.014]
}
export function build({mat,variant}){
 const name=variant.replace('person-',''),tonga=name==='tonga',friar=name==='lalibela'
 const id=({tonga:'chichen',lalibela:'delhi',jerusalem:'giza'})[name]||name,maya=id==='chichen',japan=id==='kyoto',egypt=id==='giza',italy=id==='pisa',india=id==='delhi'
 const [hair,cloth,trim,lining,complexion,yaw,nod,slope]=palettes[name]
 const group=new T.Group(),head=new T.Group()
 const offwhite=0xfff0d7,dark=0x352820
 const faceKind=japan||egypt?'visitor-older':'visitor-young'
 const skin=tone(complexion)
 let parent=group,seed=711311+id.charCodeAt(2)*316
 const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 function push(geo,c,kind='twill'){
   const material=mat(kind,c,kind==='twill'?.10:1,{roughness:kind==='plain'?.68:kind==='twill'?.92:.64})
   const o=new T.Mesh(geo,material);parent.add(o)
   return o
 }
 function mesh(pos,index,uv,col,c,kind,wrap=0){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setIndex(index);g.computeVertexNormals()
   if(wrap){
     const n=g.attributes.normal
     for(let i=0;i<n.count;i+=wrap+1){
       const a=V().fromBufferAttribute(n,i).add(V().fromBufferAttribute(n,i+wrap)).normalize()
       n.setXYZ(i,a.x,a.y,a.z);n.setXYZ(i+wrap,a.x,a.y,a.z)
     }
   }
   return push(g,c,kind)
 }
 // A patch gives a position, diffuse shading and optional metre UVs.
 // Closed seams share normals but retain independent texture coordinates.
 function grid(c,nu,nv,map,{kind='twill',width=1,height=1,wrap=false,flip=false}={}){
   const pos=[],uv=[],col=[],index=[]
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
     const u=i/nu,v=j/nv
     const [p,gain=1,a=u*width,b=v*height]=map(u,v,i,j)
     pos.push(p.x,p.y,p.z);uv.push(a,b)
     if(typeof gain==='number')col.push(gain,gain,gain)
     else col.push(gain.r,gain.g,gain.b)
     if(i<nu&&j<nv){
       const k=i+j*(nu+1),p=k+1,q=k+nu+1,r=q+1
       if(flip)index.push(k,q,p,p,q,r)
       else index.push(k,p,q,p,r,q)
     }
   }
   return mesh(pos,index,uv,col,c,kind,wrap?nu:0)
 }
 function line(c,points,r,kind='plain',sides=5){
   const start=points[1].clone().sub(points[0]).normalize()
   let radial=abs(start.x)<.82?X:Z
   const frames=points.map((p,i)=>{
     const tangent=points[min(points.length-1,i+1)].clone().sub(points[max(0,i-1)]).normalize()
     radial=project(radial,tangent)
     return [radial,V().crossVectors(tangent,radial)]
   })
   return grid(c,sides,points.length-1,(u,v,i,j)=>{
     const [a,b]=frames[j],q=typeof r==='number'?r:r(v)
     return [points[j].clone().addScaledVector(a,q*cos(TAU*u)).addScaledVector(b,q*sin(TAU*u))]
   },{kind,width:.032,height:.24,wrap:true})
 }
 function sample(n,path){return Array.from({length:n+1},(_,i)=>path(i/n))}
 function bead(c,p,w,h,d,kind='plain',n=10){
   const g=new T.SphereGeometry(1,n,max(5,Math.floor(n*.55)))
   if(kind==='twill'){
     const uv=g.attributes.uv
     for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*TAU,uv.getY(i)*h*PI)
   }
   const o=push(g,c,kind);o.scale.set(w,h,d);o.position.copy(p);return o
 }

 // Refine larger quads over the head. Split both sides of an edge to avoid
 // cracks around the ears. The hands and feet retain their original resolution.
 function anatomy(part,positions,transform,face=false,small=false){
   const {quads:q,rgb}=part
   const raw=[],uvs=[],marks=[],adj=[],groups=[[],[]],pairs=new Set()
   for(let i=0;i<positions.length;i+=3){
     const p=vec(positions,i)
     raw.push(transform(p));adj.push(new Set())
     const u=face?(2048*part.uv[i/3*2]/65535-1488)/560:0
     const v=face?(2048*part.uv[i/3*2+1]/65535-460)/1072:0
     uvs.push([u,v]);marks.push(u>.008&&u<.99&&v>.008&&v<.992)
   }
   const edge=(a,b)=>min(a,b)*raw.length+max(a,b)
   for(let i=0;i<q.length;i+=4){
     const seq=q.slice(i,i+4)
     if(small&&seq.every(j=>positions[3*j+1]>8500))continue
     if(japan&&part===patches.leg&&seq.every(j=>positions[3*j+1]>22000))continue
     const mapped=face&&seq.every((a,k)=>marks[a]&&abs(uvs[a][1]-uvs[seq[(k+1)%4]][1])<.3)
     groups[+mapped].push(seq)
     if(face)seq.forEach((a,j)=>{
       const b=seq[(j+1)%4]
       adj[a].add(b);adj[b].add(a)
       if(raw[a].distanceToSquared(raw[b])>.0105**2)pairs.add(edge(a,b))
     })
   }
   const shared=new Map()
   const smoothPos=raw.map((v,i)=>{
     if(!face||!adj[i].size)return v
     const sum=V();adj[i].forEach(j=>sum.add(raw[j]))
     return v.clone().lerp(sum.divideScalar(adj[i].size),.23)
   })
   for(const [type,polys] of groups.entries()){
     if(!polys.length)continue
     const key=new Map(),verts=[],cmap=[],map=[],faces=[]
     function store(ids,k){
       if(key.has(k))return key.get(k)
       const p=V(),c=tone(0),uv=[0,0]
       for(const a of ids){
         p.add(smoothPos[a])
         uv[0]+=uvs[a][0];uv[1]+=uvs[a][1]
         const j=3*a
         const tint=type?tone(0xffffff):tone(0).setRGB(rgb[j]/255,rgb[j+1]/255,rgb[j+2]/255,T.SRGBColorSpace)
         if(!type&&face)tint.set(0xe3b799)
         if(!face&&part===patches.arm){
            const v=vec(positions,j)
            if(v.y<-.06){
              const nail=smooth((-v.y-.13)/.05)
              const fleck=.023*sin(v.z*710+v.y*480)+.03*cos(328*v.x+37*v.y)
              tint.multiplyScalar(.96+fleck+nail*.13)
            }
         }
         if(face&&japan){
           const p=vec(positions,j)
           const ang=Math.atan2(abs(p.x),p.z+.012)
           const line=.063-.082*smooth((ang-.43)/1.34)-.035*smooth((ang-1.8)/.91)
           // Slight stubble on a shaved scalp.
           const crown=smooth((p.y-line+.016)/.03)
           tint.multiplyScalar(1-.18*crown)
         }
         c.add(tint)
       }
       const r=1/ids.length,n=verts.length/3
       verts.push(...p.multiplyScalar(r).toArray());cmap.push(...c.multiply(skin).multiplyScalar(r).toArray())
       map.push(type?uv[0]*r:0,type?uv[1]*r:0)
       key.set(k,n)
       return n
     }
     for(const seq of polys){
       const ring=[]
       for(let j=0;j<4;j++){
         const a=seq[j],b=seq[(j+1)%4],k=edge(a,b)
         ring.push(store([a],-a-1))
         if(pairs.has(k))ring.push(store([a,b],k))
       }
       if(ring.length===4)faces.push(ring[0],ring[1],ring[2],ring[2],ring[3],ring[0])
       else {
         const k=store(seq,Symbol())
         ring.forEach((a,i)=>faces.push(k,a,ring[(i+1)%ring.length]))
       }
     }
     const surface=mesh(verts,faces,map,cmap,0xffffff,type?faceKind:'plain')
     if(face)for(const [k,i] of key){
       const n=surface.geometry.attributes.normal
       if(!shared.has(k))shared.set(k,[n,i])
       else{
         const [old,j]=shared.get(k)
         const ns=V().fromBufferAttribute(old,j).add(V().fromBufferAttribute(n,i)).normalize()
         old.setXYZ(j,ns.x,ns.y,ns.z);n.setXYZ(i,ns.x,ns.y,ns.z)
       }
     }
   }
 }
 // Eye globes, limbal rings and irises. The eyelids belong to the facial mesh.
 function eyes(){
   const e=vec(patches.head.eyes[id])
   for(const s of [-1,1]){
     const centre=e.clone();centre.x*=s
     const iris=italy?0x694830:japan?0x4b3626:0x513322
     const rings=[
       [.00008,.0149,0x140e0d],[.00312,.01477,0x1c1614],
       [.00325,.01466,iris],[.00491,.0140,iris],
       [.0055,.0137,0x251d1b],[.00596,.01347,0x403021],
       [.00609,.01326,0x967f6f],[.009,.01155,0xbca596],
       [.01222,.008,0xb9a695],[.0144,.0028,0x955f52],[.0148,-.006,0x955f52]
     ]
     grid(0xffffff,28,rings.length-1,(u,v,i,j)=>{
       const [r,z,c]=rings[j]
       const p=V(r*sin(TAU*u),r*cos(TAU*u),z).applyAxisAngle(Y,yaw*.11).add(centre)
       const gain=tone(c).multiplyScalar((j===2||j===3?.88+random()*.46:1)*(1-.25*max(0,cos(TAU*u))))
       if((j===1||j===2)&&i===25)gain.set(0xfff4db)
       return [p,gain]
     },{kind:'plain',wrap:true})
     bead(0xeee5d6,centre.clone().add(V(-.0025,.0017,.01465)),.00067,.00054,.00032,'plain',8)
   }
 }
 const headAt=V(.011,1.567,.027)
 const rotation=new T.Quaternion().setFromEuler(new T.Euler(nod,yaw,-.026,'YXZ'))
 function poseHead(v){
   const t=smooth((v.y+.174)/.09)
   if(v.y<-.085){
     const f=smooth((-v.y-.085)/.059)*smooth((.055-v.z)/.04)
     const x=v.x,z=v.z+.026
     const r=Math.hypot(x,z)
     const scale=lerp(1,min(1,.053/r),f)
     v.x=x*scale;v.z=z*scale-.026
   }
   if(v.y<-.127){
     const f=smooth((-v.y-.127)/.034)
     const r=Math.hypot(v.x,v.z+.025)
     const scale=lerp(1,min(1,.054/r),f)
     v.x*=scale;v.z=(v.z+.025)*scale-.025
   }
   // Keep the base of the neck centred inside the collar.
   v.applyQuaternion(new T.Quaternion().slerp(rotation,t))
   if(v.y<-.106){
     const f=smooth((-v.y-.106)/.059)
     v.z+=.006*f
     v.y-=.021*f
   }
   return v.add(headAt)
 }
 anatomy(patches.head,patches.head.positions[id],poseHead,true)
 parent=head
 head.position.copy(headAt);head.quaternion.copy(rotation);group.add(head)
 eyes()
 bead(0x4a2420,V(0,-.071,.064),.024,.011,.015,'plain',16)
 parent=group
 bead(tone(0xe3b799).multiply(skin),V(.01,1.405,.005),.053,.05,.059,'plain',20)
 // Separate stances place more weight on one foot. The splayed sandals and
 // leather soles share the instep and toe outline of the foot.
 function lower(s){
   const bare=maya||japan||friar
   const foot=new T.Group()
   foot.position.set(.097*s,0,.043*s);foot.rotation.y=.156*s-.067
   foot.scale.x=s
   group.add(foot);parent=foot
   const outline=[
     [-.079,.0002,0],[-.065,.031,0],[-.026,.042,0],[.018,.038,.003],
     [.072,.041,.005],[.114,.055,.002],[.149,.053,-.003],[.18,.034,-.016],
     [.198,.016,-.024],[.203,.00009,-.024]
   ]
   if(!tonga&&!friar)grid(dark,20,20,(u,v)=>{
     const [z,w,x]=interp(outline,v)
     return [V(x+w*sin(TAU*u),.008+.007*cos(TAU*u)+.004*dist(z-.2,.027),z)]
   },{kind:'plain',flip:true,wrap:true})
   if(bare) {
     anatomy(patches.leg,patches.leg.positions,p=>{
       const t=smooth((p.y-.07)/.76)
       p.x-=t*.016;p.z-=s*t*.042;p.y+=tonga||friar?0:.009
       return p
     })
     const cord=japan?0x9c733e:0x87502a
     function strap(points,w){
       if(tonga||friar)return
       line(cord,points,t=>w*(.97+.05*sin(34*t)),'twill',7)
       line(0xc09964,points.map(p=>p.clone().add(V(0,w*.66,.0022))),w*.28,'plain')
     }
     strap([V(-.033,.008,.047),V(-.045,.029,.056),V(-.034,.064,.072),V(-.021,.068,.101),V(-.02,.046,.134),V(-.021,.014,.144)],.0075)
     strap([V(.033,.008,.04),V(.043,.033,.057),V(.024,.069,.074),V(-.007,.069,.091),V(-.021,.068,.101)],.0077)
     if(maya)for(const d of [-1,1]){
       strap([V(d*.035,.009,.045),V(d*.036,.047,.036),V(.034*d,.089,.007),V(d*.025,.084,-.023),V(d*.018,.065,-.046),V(0,.065,-.051)],.0062)
     }
   }else{
     const tights=italy?0x3f2625:egypt?0xd7c7aa:0xead5ae
     const legRows=[
       [.03,.032,.043,0],[.095,.034,.045,-.003],[.148,.037,.047,.001],
       [.177,.043,.049,-.005],[.20,.036,.051,-.002],[.32,.055,.063,-.011],
       [.46,.062,.076,.009],[.51,.052,.06,.013],[.59,.068,.072,.003],[.8,.074,.088,-s*.034]
     ]
     grid(tights,24,19,(u,v)=>{
       const [y,w,d,z]=interp(legRows,v),a=u*TAU
       const f=(italy?.001:.004)*sin(a*8+v*8)
       const fit=.78+.22*smooth((y-.106)/.033)
       return [V(fit*(w+f)*sin(a),y+.006*sin(3*a+v*5),z+fit*(d+f)*cos(a))]
     },{width:.304,height:.8,wrap:true})
     const toe=italy?0x432822:india?0x6e3825:0x713a27
     grid(toe,22,22,(u,v)=>{
       const [z,w,x]=interp(outline,v),t=TAU*u
       const edge=.016+.006*dist(z-.2,.02)
       const h=(.056+.058*dist(z-.003,.058)-.022*v)*smooth((1.04-v)*5)*smooth(v*7)
       const y=edge+(cos(t)<0?.005*cos(t):h*pow(cos(t),.73))
       return [V(x+w*sin(t),y+.0014*sin(47*v+2*sin(t))*(v>.4&&v<.8?1:.3),z)]
     },{kind:'plain',wrap:true,flip:true})
     grid(toe,24,5,(u,v)=>{
       const a=u*TAU
       const p=V((.038+.002*sin(4*a))*sin(a),.063+.048*v+.011*cos(a),-.005+.048*cos(a))
       return [p,1+.04*sin(5*a+v*3)]
     },{kind:'plain',wrap:true})
     line(0x361c17,sample(24,t=>V(.038*sin(TAU*t),.111+.011*cos(TAU*t),-.005+.048*cos(TAU*t))),.0038)
   }
   parent=group
 }
 for(const s of [-1,1])lower(s)

 // A dropped shoulder, a separate rotation of the forearm and an articulated
 // wrist. The centre of the palm and the fingertips turn in towards the body.
 function armPose(s){
   const held=japan||italy||(egypt?s>0:india?s<0:false)
   const shoulder=V(.172,1.347+s*slope,.004)
   const elbow=held?V(.241,1.079+s*.019,.052):V(.226,1.074+s*.015,-.01)
   const wrist=held?V(japan?.104:italy?.093:.119,(japan?1.039:italy?.968:egypt?1.101:1)+s*(japan?.021:italy?.013:.006),japan?.2:italy?s>0?.217:.263:.212)
                   :V(maya?.243:.267,.824+s*.013,maya?.097:.105)
   const hand=held?V(.916,egypt?-.11:italy?.215:.29,italy?s>0?-.12:.02:.014):V(.105,1,-.062)
   const outward=held?V(.1,italy?s*.07:0,1):V(1,.039,.47)
   const elbowAxis=elbow.clone().sub(wrist)
   const armAxis=shoulder.clone().sub(elbow)
   const localFore=vec(patches.arm.elbow),localArm=vec(patches.arm.shoulder).sub(localFore)
   const upperFrom=align(localArm,X).transpose(),lowerFrom=align(localFore,X).transpose()
   const upperTo=align(armAxis,X),lowerTo=align(elbowAxis,held?V(.68,0,.74):outward)
   const handTo=align(hand,outward)
   function position(v){
     const t=smooth((v.y+.015)/.094),u=smooth((v.y-.192)/.107)
     const p=v.clone()
     if(p.y<-.042){
       const f=smooth((-p.y-.048)/.132)
       const thumb=smooth((p.z-.033)/.033)*smooth((-p.y-.042)/.044)
       p.z*=1-f*.285-.155*thumb
       p.x*=1-.36*thumb
       p.y*=1+.095*thumb
       const bend=(held?.011:.015)*f
       p.x-=bend;p.y+=.57*bend
     }
     const handPos=p.applyMatrix4(handTo).add(wrist)
     const low=v.clone().applyMatrix4(lowerFrom)
     low.y*=elbowAxis.length()/localFore.length()
     low.applyMatrix4(lowerTo).add(wrist)
     const high=v.clone().sub(localFore).applyMatrix4(upperFrom)
     high.y*=armAxis.length()/localArm.length()
     high.applyMatrix4(upperTo).add(elbow)
     const o=handPos.lerp(low,t).lerp(high,u)
     if(!maya&&v.y>-.022){
       const f=smooth((v.y+.022)/.063)
       o.lerp(low,f)
     }
     if(maya){
       const t=smooth((o.y-1.242)/.165)
       o.x-=t*.048
       o.z*=1-t*.39
     }
     return o
   }
   return {held,shoulder,elbow,wrist,position,handTo}
 }
 function arms(s){
   const part=new T.Group();part.scale.x=s
   group.add(part);parent=part
   const {shoulder,elbow,wrist,position,handTo}=armPose(s)
   if(!japan)anatomy(patches.arm,patches.arm.positions,position,false,!maya)
   if(!maya){
     const width=japan?.126:italy?.07:egypt?.096:.062
     const points=[
       wrist.clone().lerp(elbow,japan?-.22:-.02),
       wrist.clone().lerp(elbow,.11),wrist.clone().lerp(elbow,.38),
       wrist.clone().lerp(elbow,.73),elbow.clone().lerp(wrist,.09).lerp(shoulder,.05),
       elbow.clone().lerp(shoulder,.29),elbow.clone().lerp(shoulder,.68),
       shoulder.clone(),shoulder.clone().add(V(-.047,.024,-.003))
     ]
     const sizes=[
       [width*.86,japan?.132:egypt?.088:.045],[width*.96,width*.86],[width*1.15,width],
       [width*1.18,width*.94],[max(.07,width),max(width*.93,.075)],
       [max(.079,width*.87),max(.082,width*.86)],[.084,.094],[.065,.071],[.035,.036]
     ]
     const rows=points.map((p,i)=>[...p.toArray(),...sizes[i]])
     const station=v=>{
       const [x,y,z,w,d]=interp(rows,v)
       const tangent=V().fromArray(interp(rows,v+.044)).sub(V().fromArray(interp(rows,v-.044))).normalize()
       const side=project(X,tangent),front=V().crossVectors(side,tangent)
       return {o:V(x,y,z),w,d,side,front}
     }
     const sleeve=(t,v,offset=0)=>{
       const {o,w,d,side,front}=station(v)
       const gravity=(japan?.132:egypt?.054:italy?.021:.009)*(1-smooth((v-.36)/.39))
       const fold=.0052*sin(7*t+v*5+.9*sin(3*t-8*v))+.0034*cos(4*t-v*7)+
           .0083*sin(40*v+2.2*cos(t)+.76*sin(t*3))*dist(v-.46,.235)+.003*sin(57*v-cos(t)*1.9)*dist(v-.17,.12)
       const q=o.addScaledVector(side,sin(t)*(w+fold+offset)).addScaledVector(front,cos(t)*(d+fold+offset))
       const below=clamp(.47-.48*(side.y*sin(t)+front.y*cos(t)))
       q.y-=gravity*below*(japan?1.66:1)
       return [q,1+fold*7]
     }
     grid(italy?lining:cloth,36,29,(u,v)=>sleeve(TAU*u,v),{width:.456,height:.64,wrap:true})
     grid(cloth,36,4,(u,v)=>{
       const [p]=sleeve(TAU*u,1)
       return [p.lerp(V(.118,1.348+s*slope,.003),v*.995),1-.34*v]
     },{width:.205,height:.05,wrap:true})
     if(!japan){
       grid(india?trim:italy?0x651d1b:lining,36,3,(u,v)=>sleeve(TAU*u,v*.064,.003),{width:.456,height:.026,wrap:true})
       grid(italy?offwhite:lining,36,3,(u,v)=>{
         const [p]=sleeve(TAU*u,0,.003)
         const axis=elbow.clone().sub(wrist).normalize()
         const core=wrist.clone().addScaledVector(axis,.011)
         return [p.lerp(core,v*.94).addScaledVector(axis,-.011*sin(PI*v)),1-.68*v]
       },{width:.456,height:.049,wrap:true,flip:true})
       if(italy){
         // White linen showing between the wrist and the wide doublet sleeve.
         const cuff=(u,v)=>{
           const a=u*TAU,slub=.0017*sin(10*a+v*2)+.004*(1-v)
           const p=V((.029+slub)*sin(a),-.019+.046*v,(.038+slub)*cos(a))
           return [p.applyMatrix4(handTo).add(wrist),.88+slub*19]
         }
         grid(offwhite,32,6,cuff,{width:.211,height:.041,wrap:true})
         line(0xcdb69f,sample(32,t=>cuff(t,.06)[0]),.0019,'twill',5)
       }
       if(india&&!friar)line(0x653029,sample(36,t=>sleeve(TAU*t,.037,.004)[0]),.002)
     }
   }
   parent=group
 }
 // Cut of the coat or mantle. Entries give section height, width radius,
 // depth radius and the amplitude of the folds. The body turns slightly
 // across the hips. Folds fan out under tension at the shoulder and waist.
 const hem=tonga?.319:friar?.105:maya?.693:japan?.132:italy?.102:india?.229:.084
 const sections=friar?[
   [hem,.257,.182,.017],[hem+.072,.252,.18,.018],[.311,.247,.171,.018],
   [.508,.226,.164,.017],[.698,.218,.152,.015],[.832,.199,.149,.014],
   [.955,.17,.137,.009],[1.047,.164,.128,.013],[1.158,.183,.132,.011],
   [1.294,.201,.135,.008],[1.378,.184,.095,.006],[1.413,.13,.097,.005],[1.416,.058,.066,.003]
 ]:maya?[
   [hem,.224,.171,.019],[.743,.217,.167,.022],[.891,.198,.141,.018],
   [1.09,.188,.124,.015],[1.214,.197,.135,.012],[1.319,.225,.111,.009],
   [1.375,.198,.099,.007],[1.411,.14,.109,.008],[1.425,.043,.051,.004]
 ]:[
   [hem,italy?.277:japan?.291:.259,.183,.025],[hem+.06,italy?.271:japan?.289:.255,.181,.025],
   [.497,.245,.174,.024],[.716,.222,.155,.021],[.86,.202,.143,.018],
   [.957,italy?.192:india?.153:.180,.132,.014],[1.032,italy?.192:india?.154:.17,india?.119:.13,.013],
   [1.141,.185,.123,.015],[1.236,.191,.131,.012],[1.33,.217,.115,.008],
   [1.38,.196,.098,.007],[1.414,.133,.093,.007],[1.416,.058,.067,.002]
 ]
 function drape(a,v,extra=0){
   const [y,w,d,g]=interp(sections,v)
   const below=smooth((1-y)/.61)
   const upper=smooth((y-1.22)/.18)
   const skew=.045*sin(3*a+3*y)+.017*sin(5*a-5*y)
   const theta=a+skew+.018*(y-1)+.043*below
   const shift=italy?.56:1
   const count=friar?12:italy?23:japan?16:maya?13:18
   const line=count*(theta+.029*sin(3*a+4*y)*shift+.046*cos(2*a-1)*below)+.21*sin(5*a+2*y)
   const ridge=(.58*sin(line)+.19*cos(2*line+.64)+.32*cos(9*a-.65*y)+.167*sin(5*a-8*y))
   const tension=dist(y-.962,.126)
   const rumple=sin(5*a-31*y+sin(3*a+3*y)*2.3)+.46*sin(13*a+52*y)
   const cross=sin(9*a-26*y+.7*sin(5*a+35*y))
   const knee=friar?dist(y-.508,.199)*dist(cos(a-.411)-1,.133):0
   const f=g*(ridge+(.49*tension+.16*upper)*rumple+cross*.17*(1-below))+
     (friar?.0042*cos(6*a+2.6*y)+.0027*sin(19*a-5*y)+.011*knee+.0039*sin(7*a+39*y)*knee:0)
   const r=f+extra
   const x=.013*upper-.012*below+(w+r)*sin(a)
   const z=.007+.009*upper+.021*below*sin(a-.4)+(d+r)*cos(a)
   const offset=maya?.035*sin(a+.5)-.024*cos(2*a)-.03*cos(a):.008*sin(5*a+1)+.006*cos(a)+.006*sin(a)
   const h=y+offset*(1-smooth(v*3))+.006*rumple*tension+(slope*sin(a)-.01*cos(a))*upper
   // Subtle soiling and uneven dye at the folded lower edge.
   const hemShade=1-(.065+.025*cos(11*a)+.023*sin(6*a+32*v))*(1-smooth(v*8))
   const yarn=.016*sin(13*a+5*y)+.019*cos(21*a-7*y)
   return [V(x,h,z),(1+f*5.3+yarn)*hemShade]
 }
 const clothColumns=friar?128:italy?120:96
 grid(cloth,clothColumns,friar?61:42,(u,v)=>drape(TAU*u,v),{wrap:true,width:1.37,height:1.42-hem})
 // Turn the hem back underneath so that it has weight from ground level.
 grid(lining,clothColumns,3,(u,v)=>{
   const [p]=drape(TAU*u,.028*v,-.008*smooth(v))
   p.y-=.003*sin(v*PI)
   return [p,.81-.35*v]
 },{width:1.37,height:.042,wrap:true,flip:true})
 grid(lining,clothColumns,1,(u,v)=>{
   const [p]=drape(TAU*u,.028,-.008)
   return [p.lerp(V(0,hem+.048,0),v*.86),.5]
 },{width:1.37,height:.16,wrap:true,flip:true})
 // Follow the same surface on the collar and placket as on the woven cloth.
 // Give overlapping strips their own raised edges and stitching.

 function binding(c,band,lo,hi,edge=.003,n=24){
   const map=(u,t)=>{
     const v=lerp(lo,hi,t),[a,b]=band(v)
     return drape(lerp(a,b,u),v,edge+.001*sin(u*PI))
   }
   grid(c,8,n,map,{width:.074,height:(hi-lo)*(1.42-hem)})
   return map
 }
 const border=(c1,v,w,offset=.002)=>{
   grid(c1,clothColumns,2,(u,t)=>drape(TAU*u,v+t*w,offset),{width:1.37,height:w,wrap:true})
 }
 function robe(){
   if(tonga){
     // Plain folded barkcloth. The arrangement is conjectural.
     border(lining,.373,.047,.006)
     border(cloth,.388,.037,.012)
     binding(cloth,v=>[.53+.28*v,.76+.31*v],.004,.38,.009)
     return
   }
   if(friar){
     // A cape suspended at the neck follows the shoulder and elbow before
     // hanging freely. The bent arm lifts the left edge above the wrist.
     const profile=[
       [.897,.344,.214],[1.028,.337,.201],[1.162,.321,.191],[1.251,.301,.176],
       [1.319,.277,.151],[1.364,.25,.135],[1.401,.19,.116],[1.427,.117,.097],
       [1.444,.071,.077]
     ]
     function mantle(u,v,r=0){
       const low=1-smooth(v),loose=1-smooth((v-.41)/.58)
       const open=.037+low*.242+.05*sin(PI*v)
       const a=lerp(open,TAU-open,u)-.083*low
       const [h,w,d]=interp(profile,v)
       const front=.5+.5*cos(a),s=sin(a)
       const lift=dist(a-5.121,1.023)
       const seam=smooth(min(u,1-u)*28)
       const tension=sin(6*a+2*v+.63*cos(4*a-3*v))
       const ripple=.0076*sin(10*a+.68*v+.59*tension)+.0039*sin(19*a+v*1.22-.63*tension)
       const gather=.0047*sin(7*a-14*v+.53*tension)*dist(v-.77,.22)
       const f=r+(.22+.78*loose)*(ripple+.0082*tension)+gather+.004*(1-seam)
       const y=h+(.183*front+.107*lift+.013*sin(5*a+.62))*(1-v)**1.83+
         (.009*sin(3*a+.5)-.01*cos(a))*v+.012*lift*loose-.016*front*dist(v-.69,.17)
       const x=(w+f)*s+.01*v-.013*low
       const z=(d+f)*cos(a)+.013+.059*lift*low+.006*loose*(1-seam)-.012*v
       return [V(x,y,z),.98+f*6-.127*(1-seam)]
     }
     grid(lining,128,47,(u,v)=>mantle(u,v),{width:1.59,height:.69})
     // The turned under hem and two front edges show the weight of the
     // cotton at a grazing angle. The inner facing is visible in the gap.
     grid(cloth,128,3,(u,v)=>{
       const [p]=mantle(u,v*.037,-.004*v)
       p.y-=.004*sin(PI*v)
       return [p,.932-.26*v]
     },{width:1.59,height:.031,flip:true})
     for(const s of [0,1]){
       grid(0xd6b474,5,47,(t,v)=>{
         const u=s?t*.012+1-.012:(1-t)*.012
         const [p,g]=mantle(u,v,.0034*sin(PI*t)+.001)
         return [p,g+.054]
       },{width:.022,height:.64,flip:!s})
       grid(cloth,8,47,(t,v)=>{
         const [p]=mantle(s?s-t*.055:t*.055,v,-.004*sin(t*PI/2))
         return [p,.893-.27*t]
       },{width:.064,height:.64,flip:!s})
     }
     line(0xcead6d,sample(128,u=>mantle(u,.004,.001)[0]),.0027,'twill',5)
     line(cloth,sample(122,u=>mantle(u,.987,.001)[0]),.0033,'twill',6)
     border(lining,.94,.036,.004)
     border(0xb88f4d,.011,.009,.002)
     return
   }
   if(maya) {
     border(trim,.011,.016);border(trim,.033,.006)
     border(lining,.052,.015)
     for(const s of [-1,1]){
       // Knotted ends on the shoulders. The strip of cloth at the waist
       // emerges in front and behind the legs, ending in a woven fringe.
       const knot=V(.131*s,1.398+s*slope,.064)
       const tail=bead(0xf1ddb8,knot,.045,.024,.026,'twill',15)
       tail.rotation.z=s*.44
       for(let i=0;i<3;i++){
         line(0xe3cfa5,sample(13,t=>knot.clone().add(V((t-.5)*.099*s,.023*cos((t-.48)*PI)-.016*(t-.46)-.022*(2*t-1)**2,.008*i+.009*sin(TAU*t+i)))),.009,'twill',7)
       }
       const strip=(u,v,r=0)=>{
          const x=(u-.5)*.146
          const h=.427+.417*v+.014*sin(PI*u)+s*.018*(1-v)
          const wave=.007*sin(6*PI*u+2*v)+.003*cos(11*PI*u+4*v)
          const z=.162+.015*cos(v*PI)-.065*smooth((v-.47)*3)+wave+r
          return [V(x+.024*(.6-v),h,s*z),1+wave*13]
       }
       grid(0xefd9af,24,15,(u,v)=>strip(u,v),{width:.145,height:.417,flip:s<0})
       for(let j=0;j<3;j++)grid(j===1?0xb57d45:trim,24,2,(u,t)=>strip(u,.025+j*.052+.028*t,.002),{width:.145,height:.017,flip:s<0})
       for(let i=0;i<19;i++){
         const start=strip(i/18,0)[0]
         const b=start.clone().add(V(.003*sin(i),-.041+.011*random(),.003*cos(i)))
         line(i%4?trim:0xbf8c56,[start,b],.0027,'twill')
       }
     }
     // A loose cloth under the mantle closes the waist between the two panels.
     grid(0xd6c198,38,7,(u,v)=>[V(.196*sin(u*TAU),.639+.151*v-.011*cos(2*u*TAU)+.005*sin(5*u*TAU),.138*cos(u*TAU))],{width:1,height:.175,wrap:true})
     return
   }
   if(italy){
     // A fitted doublet visible at the neck and through openings of the gown.
     for(const s of [-1,1]){
       const outer=v=>.79+.31*(v-.4)-.77*smooth((v-.78)/.224)
       const seam=binding(trim,v=>[s*outer(v)-.052,s*outer(v)+.052],.03,1,.003,47)
       line(0x591c1c,sample(45,t=>seam(s>0?.91:.08,t)[0]),.002)
     }
     binding(lining,()=>[-.046,.046],.006,1,.0024,52)
     border(trim,.006,.005)
   }else if(egypt){
     binding(lining,v=>[-.15-.07*(1-v),.15+.07*(1-v)],.003,1,.003,50)
     binding(0xab966c,v=>[-.093,.093],.05,1,.005,49)
     for(const s of [-1,1]){
       const on=binding(0x365965,v=>[s*.208-.046,s*.208+.046],0,1,.006,50)
       line(0xc29b54,sample(48,t=>on(.55,t)[0]),.0022)
     }
     border(lining,.009,.007)
   }else if(india){
     const sash=(u,v)=>{
       const a=TAU*u,h=.436+v*.115
       const [p]=drape(a,h)
       const z=.005*sin(v*7*PI+2*cos(a))+.002*sin(v*26+7*sin(a))
       p.x=(.178+z)*sin(a);p.z=(.152+z)*cos(a)+.006
       p.y=.938+.089*v-.009*cos(a+.5)+.005*sin(a*3+4*v)
       return [p,1+.09*sin(v*23+3*cos(a))]
     }
     grid(0xc2843c,84,11,sash,{width:1.05,height:.095,wrap:true})
     for(const s of [-1,1]){
       const end=(u,v)=>{
         const p=V(.117+(u-.5)*.068-.077*(1-v)*s,.665+.312*v+s*.042*(1-v),.142+.034*(1-v)+.014*s+.005*sin(13*u+5*v))
         return [p,1+.09*sin(13*u+5*v)]
       }
       grid(0xc28e4d,14,13,end,{width:.074,height:.31})
       for(let i=0;i<2;i++)grid(trim,14,1,(u,v)=>{const [p]=end(u,.028+i*.051+.018*v);return [p.add(V(0,0,.002))]},{width:.074,height:.01})
     }
     bead(trim,V(.101,.974,.144),.032,.033,.029,'twill')
     binding(lining,()=>[-.048,.048],0,.457,.003,33)
     border(trim,.008,.008)
   }
   if(!italy&&!egypt){
     for(const s of [-1,1]){
       const at=v=>{
         const t=clamp((1-v)/.395),w=(india?.125:.143)+.102*v
         const a=s*(.89*(1-t)-t*.065)
         return [a-w/2,a+w/2]
       }
       const on=binding(japan?0x382f2d:india?lining:0x34444b,at,.612,1,s<0?.007:.005)
       line(japan?0xa99881:trim,sample(21,t=>on(s>0?0:1,t)[0]),japan?.004:.0028,'twill',5)
     }
   }
   const collar=italy?0xf5e7d3:japan?0xbeb1a2:india?lining:0xe3d6b7
   grid(collar,56,7,(u,v)=>{
     const a=u*TAU,r=.063+.003*(1-v)+.0015*sin(v*14+.5*sin(a))-.006*smooth((v-.77)/.23)
     return [V(.01+r*sin(a),1.398+.039*v-.004*smooth((v-.79)/.21)+.007*sin(a)-.014*cos(a),.006+(r+.004)*cos(a))]
   },{width:.456,height:.047,wrap:true})
   if(italy){
     border(lining,.941,.032,.003)
     line(0x591a18,sample(49,t=>drape(t*TAU,.967,.005)[0]),.0037)
   }
 }
 robe()
 for(const s of [-1,1])arms(s)
 // The rectangular kesa sits over the left shoulder and drapes in broad
 // bands across the folded sleeves. The portrait shows a patterned border.
 if(japan){
   const bottom=[
     [-.258,.65,.002],[-.19,.59,.186],[.025,.56,.238],[.19,.625,.217],[.299,.69,.065],[.26,.767,-.094],[.172,.711,-.177],[-.04,.66,-.192],[-.217,.693,-.092],[-.258,.65,.002]
   ]
   const top=[
     [-.23,1.023,.012],[-.145,1.064,.185],[.041,1.14,.169],[.107,1.39,.096],[.175,1.413,.026],[.199,1.385,-.089],[.119,1.292,-.147],[-.032,1.199,-.15],[-.175,1.09,-.12],[-.243,1.05,.012]
   ]
   const fabric=(u,v,r=0)=>{
     const p=V().fromArray(interp(bottom,u)).lerp(V().fromArray(interp(top,u)),v)
     const a=u*TAU-1.54
     const h=p.y
     const fold=.009*cos(a*13+h*9)+.011*cos(a*6-h*8)+.005*sin(a*24+h)
     const round=dist(h-.995,.19)
     p.z+=r*cos(a)+((cos(a)>0?.108:.018)*round+fold)*cos(a)
     p.x+=r*sin(a)+(.05*round+fold)*sin(a)
     p.y+=.016*sin(a*4)*sin(v*PI)+.009*sin(a*2+v*9)
     return [p,1+fold*4]
   }
   grid(0x293530,90,24,(u,v)=>fabric(u,v),{width:1.52,height:.646,wrap:true})
   for(const q of [.017,.329,.615,.886]){
     const edge=(u,v)=>fabric(u,q+v*.083,.0034)
     grid(trim,90,4,edge,{width:1.52,height:.052,wrap:true})
     for(const side of [.04,.96])line(0x7b572f,sample(90,t=>edge(t,side)[0]),.0022)
   }
   for(const q of [.123,.334,.483,.648,.866]){
     grid(0xaf8349,5,21,(u,v)=>fabric(q+.034*u,v,.004),{width:.05,height:.66})
   }
   for(let i=0;i<38;i++){
     const u=(i+.35)/38
     for(const a of [.057,.927]){
       const [p]=fabric(u,a,.005)
       bead(0x66442c,p,.0064,.0064,.0064,'plain',6)
     }
   }
   // A hidden hand would otherwise leave the sleeve ends visibly hollow.
   bead(0x392f29,V(0,1.003,.151),.143,.074,.081,'twill',16)
 }
 // Both ends of the wrapped linen remain visible on the Mamluk robe.
 if(egypt){
   for(const s of [-1,1]){
     const ends=[
       [.064*s,.787+.07*s,.19],[.057*s,.869+.05*s,.174],[.055*s,.986,.16],
       [.062*s,1.102,.16],[.076*s,1.235,.169],[.104*s,1.345,.151],
       [.125*s,1.414+s*.012,.103],[.113*s,1.445+s*.012,.037],[.09*s,1.477,.002],
       poseHead(V(s*.074,-.052,-.034)).toArray(),poseHead(V(s*.081,.052,-.026)).toArray()
     ]
     const patch=(u,v)=>{
       const [x,y,z]=interp(ends,v)
       const w=.017*sin(TAU*u),fold=.003*cos(14*w/.037+5*v)
       return [V(x+w+.004*sin(9*v),y+.002*cos(6*u+4*v),z+.0024*cos(TAU*u)+fold),.98+fold*32]
     }
     grid(0xf6e4bf,20,36,patch,{width:.076,height:.895,wrap:true})
   }
 }
 parent=head
 // A cropped scalp follows the geometry of the skull. The hairline recedes
 // at the temples and continues behind each ear to the nape of the neck.
 if(!japan){
   const src=patches.head.positions[id]
   const hairline=p=>{
     const a=Math.atan2(abs(p.x),p.z+.012)
     const h=.061-.028*smooth((a-.43)/.42)-.046*smooth((a-.89)/.45)
       +.028*dist(a-1.62,.16)-.045*smooth((a-1.66)/.81)
     return p.y-h-(india?.029*dist(a,.82):0)
   }
   const pos=[],colour=[],idx=[],uv=[],ids=new Map()
   const patch=patches.head.quads
   function point(p,key){
     if(ids.has(key))return ids.get(key)
     const n=pos.length/3
     ids.set(key,n)
     const radius=.0032+.0009*random()
     p.addScaledVector(V(p.x,p.y*.71,p.z+.012).normalize(),radius)
     pos.push(...p.toArray());uv.push((Math.atan2(p.x,p.z+.012)+PI)*.12,p.y*.4)
     const a=.72+random()*.63;colour.push(a,a,a)
     return n
   }
   for(let j=0;j<patch.length;j+=4){
     const q=patch.slice(j,j+4)
     const points=q.map(i=>vec(src,3*i)),cut=points.map(hairline)
     if(points.some(p=>abs(p.x)>.074&&p.y<.013)||cut.every(d=>d<0))continue
     const ring=[]
     for(let i=0;i<4;i++){
       const k=(i+1)%4
       if(cut[i]>=0)ring.push(point(points[i].clone(),q[i]))
       if((cut[i]<0)!==(cut[k]<0)){
         const p=points[i].clone().lerp(points[k],cut[i]/(cut[i]-cut[k]))
         const key=min(q[i],q[k])*12000+max(q[i],q[k])+10000
         ring.push(point(p,key))
       }
     }
     for(let i=1;i+1<ring.length;i++)idx.push(ring[0],ring[i],ring[i+1])
   }
   mesh(pos,idx,uv,colour,hair,'plain')
 }
 if(italy){
   // Shoulder-length curls, with shorter waves over the temples, under a
   // close-fitting berretto inspired by Ghirlandaio’s Florentine portraits.
   const locks=32
   for(let i=0;i<locks;i++){
     const a=1.034+4.215*i/(locks-1),k=random(),phase=random()*6.28
     const length=.11+.058*(1-cos(a))*.5+.012*k
     const get=(v,offset=0)=>{
       const t=a+.057*sin(9*v+phase)+.037*cos(16*v-phase)
       const r=.074+.009*sin(PI*v)+.008*cos(12*v+phase)+offset
       return V(r*sin(t),.044-length*v,-.012+(r+.025)*cos(t)-.017*v)
     }
     const tint=tone(hair).multiplyScalar(.65+.9*k)
     line(tint,sample(12,t=>get(t)),t=>.013*(.94+.14*sin(t*11+phase))*(1-.96*smooth((t-.72)/.28)),'plain',7)
     for(let j=0;j<2;j++){
       const p=sample(11,t=>get(t,.0115+j*.002).add(V(.0034*j*cos(a),.001,-.003*j*sin(a))))
       line(tint.clone().multiplyScalar(1.7),p,t=>.0016*(1-.89*t),'plain',3)
     }
   }
   const cap=[
     [.01,.078,.094,0],[.016,.089,.112,0],[.028,.093,.112,-.002],
     [.066,.093,.114,-.007],[.089,.09,.109,-.01],[.11,.073,.093,-.011],
     [.118,.058,.062,-.012],[.119,.029,.037,-.013],[.117,.0003,.0003,-.011]
   ]
   const hat=(a,v,r=0)=>{
     const [y,w,d,x]=interp(cap,v)
     const f=(.0023*cos(7*a+v*5)+.0014*sin(14*a-v*6))*sin(PI*v)
     return [V(x+(w+f+r)*sin(a),y+(.022*cos(a)+.009*sin(a))*(1-v),-.012+(d+f+r)*cos(a)),1+f*35]
   }
   grid(0x52211e,58,17,(u,v)=>hat(TAU*u,v),{width:.61,height:.15,wrap:true})
   line(0x361d1d,sample(58,t=>hat(t*TAU,.164,.001)[0]),.0024,'twill')
 }else if(friar){
   // A soft hat with an irregular folded band clear of the brow.
   const crown=[[.016,.094,.108],[.035,.095,.112],[.057,.092,.111],
     [.084,.087,.103],[.109,.074,.089],[.123,.055,.068],[.131,.029,.039],[.134,.0002,.0002]]
   const cap=(u,v,r=0)=>{
     const [y,w,d]=interp(crown,v),a=u*TAU
     const f=(.0021*cos(7*a+v*3)+.0032*sin(4*a-v*4)+.0017*sin(11*a+2*v))*sin(PI*v)
     const brim=(.019*cos(a)+.0032*sin(3*a-.8))*(1-v)**2
     return [V(.009*v+(w+f+r)*sin(a),y+brim+.005*sin(a)*sin(PI*v),-.011+(d+f+r)*cos(a)-.015*v),.944+f*23]
   }
   grid(0xc7a15e,72,29,(u,v)=>cap(u,v),{width:.65,height:.19,wrap:true})
   grid(0xd6b77b,72,7,(u,v)=>cap(u,.026+v*.125,.0016+.0024*sin(v*PI)),{width:.65,height:.024,wrap:true})
   line(trim,sample(72,u=>cap(u,.019,.001)[0]),.0023,'twill')
 }else if(maya&&!tonga){
   // Landa describes hair braided around the crown, with a tail at the back.
   const braid=t=>V(.078*sin(t),.034+.026*cos(t),-.009+.101*cos(t))
   line(hair,sample(66,u=>braid(u*TAU)),.013,'plain',8)
   for(let strand=0;strand<3;strand++){
     const p=sample(120,u=>{
       const a=u*TAU,f=a*16+strand*TAU/3
       return braid(a).add(V(.01*cos(f)*sin(a),.009*sin(f),.01*cos(f)*cos(a)))
     })
     line([0x332421,0x261915,0x3d2a20][strand],p,.0064,'plain',5)
   }
   for(let j=0;j<6;j++){
     line(hair,sample(13,t=>V(.014*sin(t*10+j),.021-t*(.124+.009*sin(j)),-.111-.009*cos(t*11+j))),t=>.0085*(1-.8*t))
   }
 }else if(egypt||india){
   const scale=egypt?1:.81
   const centre=egypt?.085:.077
   const radii=egypt?[.126,.097,.134]:[.092,.061,.111]
   const shade=egypt?0xfff1d7:0xffebc5
   bead(shade,V(0,centre,-.014),...radii,'twill',32)
   // Individual sweeps of cloth wind across each other. Each wrap is
   // flattened into the preceding layer rather than a circular cord.
   for(let j=0;j<8;j++){
     const axis=j<5?1:-1
     const a0=j<5?j/5:(j-5)/5
     const shift=egypt?.054:.031
     const band=(angle,v)=>{
       const bend=axis*(egypt?.43:.45)*sin(angle)+(egypt?.09:.18)*cos(angle)
       const h=shift*(a0-.42)+bend*scale*.100+(v-.5)*scale*.046
       const w=sqrt(max(.16,1-(h/(radii[1]+.006))**2))
       const pleat=.002*sin(v*PI*5+sin(2*angle))+.0013*sin(6*angle+v*6)
       const extra=.011+pleat-.012*(2*v-1)**2+(j>=5?.007:.001*j)
       const x=w*(radii[0]+extra)*sin(angle)
       const z=w*(radii[2]+extra)*cos(angle)-.014
       return [V(x,centre+h+.012*cos(angle+.3),z),.97+pleat*38]
     }
     const colour=j%3===0?(egypt?0xe4d9c6:0xe4c994):shade
     grid(colour,48,7,(u,v)=>band(TAU*u,v),{wrap:true,width:.76,height:.047})
   }
   // Sample the jaw in the local face coordinates. Facial hair roots follow
   // the same cheek and chin surface as the individual beneath the beard.
   const raw=patches.head
   const surface=new T.BufferGeometry(),idx=[]
   surface.setAttribute('position',new T.Float32BufferAttribute(raw.positions[id].map(x=>x*.00001),3))
   for(let i=0;i<raw.quads.length;i+=4){
     const [a,b,c,d]=raw.quads.slice(i,i+4)
     idx.push(a,b,c,c,d,a)
   }
   surface.setIndex(idx)
   const face=new T.Mesh(surface,new T.MeshBasicMaterial())
   const ray=new T.Raycaster()
   function hit(x,y){
     ray.set(V(x,y,.139),V(0,0,-1))
     const found=ray.intersectObject(face,false)
     return found.length?found[0].point.z:.03
   }
   const cache=new Map()
   function beard(u,v,r=0){
     const a=(u-.5)*2,k=abs(a),phase=sin(a*28+v*7)
     const root=-.081+.013*dist(k-.43,.21)+.057*smooth((k-.38)/.62)
     const tip=egypt?-.155+.068*k**2:-.133+.058*k**2
     const y=lerp(root,tip,v)
     const key=Math.round(1000*u)*1024+Math.round(1000*v)
     if(!cache.has(key)){
       const angle=a*1.31
       const dir=V(sin(angle),0,cos(angle))
       const oy=max(-.096,y)
       ray.set(dir.clone().multiplyScalar(.128).add(V(0,oy,.008)),dir.clone().negate())
       const found=ray.intersectObject(face,false)
       const anchor=found.length?found[0].point:V(.059*a,oy,.095-.053*a*a)
       // Turn in below the chin. The root follows the jaw, not a plane
       // projected in front of the face.
       const under=smooth((-y-.099)/.055)
       const x=lerp(anchor.x,.04*a,under)
       const z=lerp(anchor.z,.076-.036*k**2,under)
       cache.set(key,V(x,y,z))
     }
     const p=cache.get(key).clone()
     const grow=.00075+.007*smooth(v*2.3)
     const wave=.0012*sin(117*u+v*4)+.0007*phase
     const depth=grow+wave+r-.009*smooth((k-.914)/.086)
     p.z+=depth*cos(a*1.31);p.x+=depth*sin(a*1.31)
     return [p,.98+wave*129+.136*sin(284*u+4*v)]
   }
   grid(hair,64,11,(u,v)=>beard(u,v),{kind:'plain',flip:true})
   // Turn the lower edge in towards the jaw.
   grid(hair,64,5,(u,v)=>{
     const [p,g]=beard(u,1)
     p.z-=.048*v;p.y+=.042*v**2;p.x*=1-.66*v
     return [p,g]
   },{kind:'plain',flip:true})
   for(let i=0;i<73;i++){
     const t=.031+.938*(i+.36)/73,q=random()
     const c=tone(hair).multiplyScalar(.65+q*1.22)
     if(egypt&&q>.79)c.lerp(tone(0xaf9b8a),.14)

     const path=sample(9,v=>{
       const p=beard(t,v,.0008+.0013*sin(v*7+12*q))[0]
       p.z-=.004*dist(v,.13)
       p.x+=.0012*cos(14*v+t*17)
       p.y+=.003*cos(v*8+t*70)-.006*v*q
       return p
     })
     line(c,path,v=>.00023+.0014*sin(v*PI),'plain',4)
   }
   for(const s of [-1,1]){
     for(let j=0;j<24;j++){
       const a=j/23
       const path=sample(7,t=>{
         const x=s*(-.0002+.001*a+(.032+.006*a)*t)
         const y=-.054-.0078*a-.007*t-.013*t*t
         const z=hit(x,y)+(.0006+.0025*sin(PI*t)+.0011*sin(a*41+t*9))
         return V(x,y,z)
       })
       line(tone(hair).multiplyScalar(.74+.9*random()),path,u=>.00013+.00123*sin(u*PI)**.44,'plain',4)
     }
   }
   surface.dispose();face.material.dispose()
 }
 parent=group
 const bounds=new T.Box3().setFromObject(group,true)
 group.scale.setScalar(1.70/(bounds.max.y-bounds.min.y))
 group.position.y=-bounds.min.y*group.scale.y
 return group
}
