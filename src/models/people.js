// Offline source for the 1.70 m comparison figures. The browser receives
// the baked meshes. For the CC0 MakeHuman head and limb patches, source
// references and the preparation of the maps, see tools/people-assets.mjs.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {wardrobe} from './wardrobe.js'
import {dress,headwear} from './tailoring.js'
const patches=JSON.parse(gunzipSync(readFileSync(new URL('people-parts.json.gz',import.meta.url))))
const adults=JSON.parse(gunzipSync(readFileSync(new URL('adult-parts.json.gz',import.meta.url))))
for(const key of ['eyes','positions'])Object.assign(patches.head[key],adults[key])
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
 chichen:[0x241a18,0xf2e3c1,0x99412c,0xc89656,0xc2a58f,.35,-.079,.018],
 lalibela:[0x211b18,0xc09d59,0xae8142,0xe0c280,0x81624f,.22,-.037,-.01],
 jerusalem:[0x332620,0x65765f,0xb69556,0x313f37,0xdcb6a1,-.21,.044,.015],
 kyoto:  [0x60534b,0x56463a,0xbf914f,0x303232,0xf3ebdf,-.22,.11,-.011],
 giza:   [0x3e2e29,0x466d79,0xbc9858,0x223e48,0xd5b7a5,.222,-.087,.012],
 delhi:  [0x211918,0xa64227,0xe0ad62,0x672c24,0xb79788,-.27,-.065,-.014],
 pisa:   [0x39231e,0x892b28,0x582021,0x652326,0xf7e4d5,.33,.014,.017],
 reference:[0x523629,0xbca383,0x9a7247,0xe3c49d,0xe0c8ae,-.164,-.051,.017]
}
export function build({mat,variant}){
 const name=variant.replace('person-',''),friar=name==='lalibela'
 const cast=name==='reference',city=name==='jerusalem'
 const id=({lalibela:'delhi',jerusalem:'giza',reference:'chichen'})[name]||name,maya=id==='chichen'&&!cast,japan=id==='kyoto',egypt=id==='giza',italy=id==='pisa',india=id==='delhi'
 const suit=wardrobe[name],woman=!!suit?.woman
 const [hair,cloth,trim,lining,complexion,yaw,nod,slope]=suit?.tones||palettes[name]
 const shaved=japan||suit?.hair==='shaved',cropped=suit?.hair==='crop'
 const beardType=({moscow:1.41,gonbad:.9,marrakesh:.76,aksum:1.03,wudang:1.22,kaifeng:.82})[name]
 const pointed=name==='wudang'||name==='kaifeng'
 const group=new T.Group(),head=new T.Group()
 const offwhite=0xfff0d7,dark=0x352820
 const faceKind=japan||egypt||suit?.aged||beardType?'visitor-older':'visitor-young'
 const skin=tone(complexion)
 let parent=group,seed=711311+name.charCodeAt(2)*316
 const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 // The trained eye notices repetitions at very small sizes. Give the nine
 // figures distinct busts, expressions, centres of gravity and gestures.
 // These are fictional adults. The proportions are never population data.
 const blend=({
   jerusalem:['pisa',.61,.962,1.038],
   lalibela:['chichen',.31,.982,1.038],reference:['delhi',.62,1,1],
   kyoto:['chichen',.09,1.015,.984],giza:['kyoto',.14,1.034,.979],
   pisa:['delhi',.09,.997,1.015]
 })[name]||[id,0,1,1]
 const [first,second,ratio,wide,tall]=suit?.shape||[id,...blend]
 const mixHead=src=>src[first].map((x,i)=>Math.round(lerp(x,src[second][i],ratio)*(i%3===0?wide:i%3===1?tall:1)))
 const skull=mixHead(patches.head.positions),eyeCentre=vec(mixHead(patches.head.eyes))
 const weight=suit?.weight??{chichen:.028,giza:.031,jerusalem:-.029,lalibela:.028,delhi:-.022,pisa:.019,kyoto:-.014,reference:-.034}[name]
 function push(geo,c,kind='twill'){
   // A turned hem, winding strip or lifted cape can be seen from either side.
   const material=mat(kind,c,kind==='twill'?.113:1,kind==='twill'?
      {roughness:.91,side:T.DoubleSide}:{roughness:kind==='plain'?.69:.64})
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
     if(small&&seq.every(j=>positions[3*j+1]>(suit?9700:cast?26400:8500)))continue
     if(japan&&part===patches.leg&&seq.every(j=>positions[3*j+1]>22000))continue
     const mapped=face&&seq.every((a,k)=>marks[a]&&abs(uvs[a][1]-uvs[seq[(k+1)%4]][1])<.3)
     groups[+mapped].push(seq)
     if(face)seq.forEach((a,j)=>{
       const b=seq[(j+1)%4]
       adj[a].add(b);adj[b].add(a)
       if(raw[a].distanceToSquared(raw[b])>.012**2)pairs.add(edge(a,b))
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
         if(face){
           // Soft colour in the eye sockets, around the nose, cheeks and
           // ears. Slight shading under the chin continues down the neck.
           const p=vec(positions,j),x=abs(p.x),y=p.y
           const sun=dist(x-.042,.027)*dist(y+.032,.017)+.55*dist(x,.019)*dist(y+.038,.015)
           const under=dist(x-.03,.02)*dist(y+.01,.01)
           const shadow=dist(y+.115,.042)
           const lip=dist(x,.021)*dist(y+.068,.009)
           const ear=smooth((x-.069)/.017)*dist(y+.026,.035)
           const warm=(sun+lip*.63)*smooth((p.z-.026)/.031)+ear
           tint.r*=1+.056*warm
           tint.g*=1-.098*warm-.063*under
           tint.b*=1-.071*warm
           tint.multiplyScalar(1-.189*shadow-.092*under)
           if(egypt||india&&!friar||beardType&&!pointed){
             const a=Math.atan2(x,p.z+.009)
             const edge=-.077+.018*dist(a-.46,.36)+.062*smooth((a-.521)/.94)
             const stubble=smooth((edge+.016-y)/.024)*smooth((y+.137)/.027)*smooth((1.578-a)/.391)*smooth((x-.006)/.014)
             tint.multiplyScalar(1-stubble*(.341+.103*sin(482*x+549*y)))
           }
         }
         if(face&&shaved){
           const p=vec(positions,j)
           const ang=Math.atan2(abs(p.x),p.z+.012)
           const line=.063-.082*smooth((ang-.43)/1.34)-.035*smooth((ang-1.8)/.91)
           // Slight stubble on a shaved scalp.
           const crown=smooth((p.y-line+.016)/.03)
           tint.multiplyScalar(1-.235*crown)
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
   const e=eyeCentre
   for(const s of [-1,1]){
     const centre=e.clone();centre.x*=s
     centre.z-=woman?.00077:.00026
     if(name==='aksum')centre.y-=.00166
     if(name==='gao')centre.z-=.00108
     const iris=italy?0x694830:japan?0x4b3626:0x513322
     const rings=[
       [.00001,.0149,0x120e0d],[.00268,.01477,0x16100d],
       [.00284,.01466,iris],[.00487,.0140,iris],
       [.0055,.0137,0x35261e],[.00589,.01347,0x211914],
       [.00607,.01326,0xa79788],[.009,.01155,0xd1c2b6],
       [.01222,.008,0xbfae9f],[.0144,.0028,0x955f52],[.0148,-.006,0x955f52]
     ]
     grid(0xffffff,28,rings.length-1,(u,v,i,j)=>{
       const [r,z,c]=rings[j]
       const p=V(r*sin(TAU*u),r*cos(TAU*u),z).applyAxisAngle(Y,yaw*.295-s*.014).applyAxisAngle(X,nod*.43).add(centre)
       const gain=tone(c).multiplyScalar((j===2||j===3?.76+random()*.62:1)*(1-.39*max(0,cos(TAU*u))))
       return [p,gain]
     },{kind:'plain',wrap:true})
     if(!cast)bead(0xf7ead9,centre.clone().add(V(-.0026,.00147,.01478)),.00068,.00051,.00028,'plain',8)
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
     if(suit){
       const r=Math.hypot(v.x,v.z+.022)
       const fit=lerp(1,min(1,.039/r),smooth((-v.y-.141)/.057))
       v.x*=fit;v.z=(v.z+.022)*fit-.022
     }
   }
   return v.add(headAt)
 }
 anatomy(patches.head,skull,poseHead,true)
 parent=head
 head.position.copy(headAt);head.quaternion.copy(rotation);group.add(head)
 eyes()
 bead(0x3b211f,V(0,-.067,.057),.037,.021,.022,'plain',18)
 parent=group
 // Separate stances place more weight on one foot. The splayed sandals and
 // leather soles share the instep and toe outline of the foot.
 function lower(s){
   const bare=suit?['bare','sandal'].includes(suit.foot):maya||japan||friar
   const unshod=suit?suit.foot==='bare':friar
   const foot=new T.Group()
   const stance=suit?(woman?.038:.054)+.022*sin(114*weight):cast?.061:japan?.013:maya?.065:italy?.021:.042
   foot.position.set((woman?.081:cast?.107:japan?.081:.097)*s,0,(weight>0?-1:1)*stance*s)
   if(woman)foot.scale.set(1,.978,.914)
   foot.rotation.y=s*(.143+.069*(s*weight<0))-.038
   foot.scale.x=s*(woman?.92:1)
   group.add(foot);parent=foot
   const outline=[
     [-.079,.0002,0],[-.065,.031,0],[-.026,.042,0],[.018,.038,.003],
     [.072,.041,.005],[.114,.055,.002],[.149,.053,-.003],[.18,.034,-.016],
     [.198,.016,-.024],[.203,.00009,-.024]
   ]
   if(!unshod)grid(dark,20,20,(u,v)=>{
     const [z,w,x]=interp(outline,v)
     return [V(x+w*sin(TAU*u),.008+.007*cos(TAU*u)+.004*dist(z-.2,.027),z)]
   },{kind:'plain',flip:true,wrap:true})
   if(bare) {
     anatomy(patches.leg,patches.leg.positions,p=>{
       const t=smooth((p.y-.07)/.76)
       p.x-=t*.016;p.z-=foot.position.z*t;p.y+=unshod?0:.009
       return p
     })
     const cord=japan?0x9c733e:0x87502a
     function strap(points,w){
       if(unshod)return
       const rail=new T.CatmullRomCurve3(points)
       const path=sample(17,t=>rail.getPoint(t))
       line(cord,path,t=>w*(.97+.05*sin(34*t)),'twill',7)
       line(0xc09964,path.map(p=>p.clone().add(V(0,w*.72,.0022))),w*.198,'plain')
     }
     strap([V(-.033,.008,.047),V(-.044,.029,.056),V(-.034,.061,.072),V(-.021,.062,.101),V(-.02,.045,.134),V(-.021,.014,.144)],.0075)
     strap([V(.033,.008,.04),V(.043,.033,.057),V(.023,.065,.074),V(-.007,.064,.091),V(-.021,.062,.101)],.0077)
     if(maya||name==='tulum')for(const d of [-1,1]){
       strap([V(d*.035,.009,.045),V(d*.036,.047,.036),V(.034*d,.089,.007),V(d*.025,.084,-.023),V(d*.018,.065,-.046),V(0,.065,-.051)],.0062)
     }
   }else{
     const boot=suit?.foot==='boot'
     const tights=boot?0x482825:italy?0x3f2625:egypt?0xd7c7aa:suit?lining:0xead5ae
     const legRows=[
       [.03,.032,.043,0],[.095,.034,.045,-.003],[.148,.037,.047,.001],
       [.177,.043,.049,-.005],[.20,.036,.051,-.002],[.32,.055,.063,-.011],
       [.46,.062,.076,.009],[.51,.052,.06,.013],[.59,.068,.072,.003],[.8,.074,.088,-s*.034]
     ]
     if(!cast)grid(tights,24,19,(u,v)=>{
       const [y,w,d,z]=interp(legRows,v),a=u*TAU
       const f=(italy?.001:.004)*sin(a*8+v*8)
       const fit=india||suit?.foot==='shoe'?.689+.311*smooth((y-.121)/.039):.78+.22*smooth((y-.106)/.033)
       const cuff=.009*cos(a*2-59*y)*dist(y-.171,.052)
       return [V(fit*(w+f)*sin(a),y+.006*sin(3*a+v*5)+cuff,
         z*(1-v)-foot.position.z*(india||suit?.foot==='shoe'?smooth((y-.134)/.58):v)+fit*(d+f)*cos(a))]
     },{width:.304,height:.8,wrap:true})
     const toe=boot?0x432520:italy?0x432822:india?0x6e3825:0x713a27
     grid(toe,36,33,(u,v)=>{
       const [z,w,x]=interp(outline,v),t=TAU*u
       const edge=.016+.006*dist(z-.2,.02)
       const h=(.047+.057*dist(z-.007,.071)-.021*v)*smooth((1.043-v)*5)*smooth(v*7)
       const y=edge+(cos(t)<0?.005*cos(t):h*pow(cos(t),.73))
       const crease=.0017*sin(47*v+2*sin(t))*dist(v-.563,.148)
       return [V(x+w*sin(t),y+crease+.006*dist(v-.93,.068),z),.955+crease*36]
     },{kind:'plain',wrap:true,flip:true})
     grid(toe,24,5,(u,v)=>{
       const a=u*TAU
       const p=V((.038+.002*sin(4*a))*sin(a),.063+.048*v+.011*cos(a),-.005+.048*cos(a))
       return [p,1+.04*sin(5*a+v*3)]
     },{kind:'plain',wrap:true})
     line(0x361c17,sample(24,t=>V(.038*sin(TAU*t),.111+.011*cos(TAU*t),-.005+.048*cos(TAU*t))),.0038)
     for(const side of [-1,1]){
       line(0x492b22,sample(32,t=>{
         const [z,w,x]=interp(outline,t)
         return V(x+side*w,.016+.004*dist(z-.2,.027),z)
       }),.0023,'plain',5)
     }
   }
   parent=group
 }
 const kit={name,suit,grid,bead,line,sample,interp,tone,cloth,trim,lining,hair,slope,weight,random,head,group}
 for(const s of [-1,1])lower(s)

 // A dropped shoulder, a separate rotation of the forearm and an articulated
 // wrist. The centre of the palm and the fingertips turn in towards the body.
 function armPose(s){
   const gesture=suit?.pose[s>0?1:0]
   const held=suit?'hml'.includes(gesture):japan||italy||(egypt?s===(city?-1:1):india?s<0:false)
   const shoulder=V(.162,1.327+s*slope,.009)
   const elbow=held?V(japan?.204:.231,1.079+s*.019,japan?.026:.052):V(maya?.233:.227,1.074+s*.012,-.018-s*.017)
   const wrist=held?V(japan?.11:italy?.107:.119,
                     (japan?1.055:italy?.974:egypt?city?1.031:1.137:1)+s*(japan?.021:italy?.016:.006),
                     japan?.168:italy?s>0?.205:.258:egypt?.202:.218)
                   :V(maya?.276:cast?.28:.277,.805+s*.016,cast?.126-.022*s:maya?.125-.026*s:.074)
   const hand=held?V(.959,egypt?-.112:italy?s<0?-.017:.256:.268,italy?s>0?.11:-.072:.023):V(-.027,1,-.16+.073*s)
   const outward=held?V(.1,italy?s*.09:0,1):V(1,.039,maya?.57:.552)
   if(maya&&s<0){
     wrist.set(.251,.802,.021);elbow.set(.212,1.051,-.064)
     outward.set(1,.028,.176)
   }
   if(held&&egypt){
     wrist.set(.113,city?.976:1.142,.196)
     hand.set(.989,city?.083:-.301,.18)
   }
   if(suit){
     const [sw,wa]=suit.fit,behind=gesture==='n',bent=gesture==='m'
     shoulder.set(.158*sw,1.327+s*slope,.003)
     elbow.set((held?.224:behind?.197:.214)*sw,1.073+s*.013,held?.041:behind?-.068:-.021)
     if(held){
       const height=bent?.985:gesture==='h'?1.159:.952
       const reach=['scholar','fur','official','kaftan','patchwork','coat'].includes(suit.cut)?.021:0
       wrist.set(gesture==='l'?.096:.121,height+s*.006,(gesture==='l'?.236:.161)*wa+reach+(bent?.039:.008))
       hand.set(1,gesture==='h'?-.452:bent?.126:.052,gesture==='l'?-.159:.068)
       outward.set(.167,0,1)
     }else{
       wrist.set((behind?.253:.268)*sw,.806+s*.017,behind?.024:.136)
       hand.set(behind?.016:-.072,1,behind?-.176:-.13)
       outward.set(1,.035,behind?.103:.569)
     }
   }
   const elbowAxis=elbow.clone().sub(wrist)
   const armAxis=shoulder.clone().sub(elbow)
   const localFore=vec(patches.arm.elbow),localArm=vec(patches.arm.shoulder).sub(localFore)
   const upperFrom=align(localArm,X).transpose(),lowerFrom=align(localFore,X).transpose()
   const upperTo=align(armAxis,X),lowerTo=align(elbowAxis,held?V(.68,0,.74):outward)
   const handTo=align(hand,outward)
   function position(v){
     const t=smooth((v.y+.015)/.094),u=smooth((v.y-.192)/.107)
     const p=v.clone()
     if(woman)p.multiplyScalar(.923)
     if(p.y<-.032){
       const d=-p.y
       const thumb=smooth((p.z-.043)/.016)*smooth((d-.046)/.025)
       const inner=smooth((.034-p.z)/.079)
       const curl=(held?.082:cast?.203:.181)+inner*(held?.112:.124)
       // Thumb opposes the fingers. The two knuckles bend towards the palm,
       // with the little finger closing first in the relaxed hand.
       const turn=(centre,theta)=>{
         const f=smooth((d-centre+.014)/.026)*(1-thumb)
         const a=theta*f,X=p.x+.022,Y=p.y+centre
         p.x=cos(a)*X+sin(a)*Y-.022
         p.y=cos(a)*Y-sin(a)*X-centre
       }
       turn(.105-.012*inner,curl*.37)
       turn(.147-.018*inner,curl*.646)
       p.z*=1-.108*smooth((d-.058)/.091)-.185*thumb
       p.x*=1-.254*thumb
       p.y*=1+.059*thumb
     }
     const handPos=p.applyMatrix4(handTo).add(wrist)
     const low=v.clone().applyMatrix4(lowerFrom)
     if(cast){
       const taper=smooth((low.y-.084)/.093)
       low.x*=1-.203*taper
       low.z=(low.z-.008*taper)*(1-.211*taper)
     }
     low.y*=elbowAxis.length()/localFore.length()
     low.applyMatrix4(lowerTo).add(wrist)
     const high=v.clone().sub(localFore).applyMatrix4(upperFrom)
     high.y*=armAxis.length()/localArm.length()
     high.applyMatrix4(upperTo).add(elbow)
     const o=handPos.lerp(low,t).lerp(high,u)
     if(!suit&&!maya&&v.y>-.022){
       const f=smooth((v.y+.022)/.063)
       o.lerp(low,f)
     }
     return o
   }
   return {held,shoulder,elbow,wrist,position,handTo}
 }
 function arms(s){
   const part=new T.Group();part.scale.x=s
   group.add(part);parent=part
   const {shoulder,elbow,wrist,position,handTo}=armPose(s)
   if(!japan&&!maya)anatomy(patches.arm,patches.arm.positions,position,false,true)
   if(!maya){
     const width=japan?.077:italy?.059:egypt?.083:cast?.055:.062
     const points=[
       wrist.clone().lerp(elbow,japan?-.22:-.02),
       wrist.clone().lerp(elbow,.11),wrist.clone().lerp(elbow,.38),
       wrist.clone().lerp(elbow,.73),elbow.clone().lerp(wrist,.09).lerp(shoulder,.05),
       elbow.clone().lerp(shoulder,.29),elbow.clone().lerp(shoulder,.68),
       shoulder.clone(),shoulder.clone().add(V(-.047,.024,-.003))
     ]
     const sizes=[
       [width*.86,japan?.094:egypt?.084:.045],[width*.96,width*.86],[width*1.15,width],
       [width*1.18,width*.94],[max(.07,width),max(width*.93,.075)],
       [max(.077,width*.87),max(.079,width*.86)],[.077,.082],[.071,.078],[.039,.048]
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
       const gravity=(japan?.089:egypt?.061:italy?.022:.014)*(1-smooth((v-.36)/.39))
       const fold=.0052*sin(7*t+v*5+.9*sin(3*t-8*v))+.0034*cos(4*t-v*7)+
           .0083*sin(40*v+2.2*cos(t)+.76*sin(t*3))*dist(v-.46,.235)+.003*sin(57*v-cos(t)*1.9)*dist(v-.17,.12)
       const bunch=.0031*sin(79*v+2.3*cos(t)+.43*sin(47*v))*dist(v-.522,.178)
       const ease=(cast?.65:1)*(fold+bunch)
       const fit=cast?1-.041*dist(v-.446,.388):1
       const q=o.addScaledVector(side,sin(t)*(w*fit+ease+offset)).addScaledVector(front,cos(t)*(d*fit+ease+offset))
       const below=clamp(.47-.48*(side.y*sin(t)+front.y*cos(t)))
       q.y-=gravity*below*(japan?1.66:1)
       return [q,.984+ease*9]
     }
     const cuffAt=cast?.339:0
     grid(italy?lining:cloth,39,cast?28:41,(u,v)=>sleeve(TAU*u,lerp(cuffAt,1,v)),{width:.456,height:.64,wrap:true})
     grid(cloth,36,4,(u,v)=>{
       const [p]=sleeve(TAU*u,1)
       return [p.lerp(V(.118,1.348+s*slope,.003),v*.995),1-.34*v]
     },{width:.205,height:.05,wrap:true})
     if(cast){
       grid(cloth,39,6,(u,v)=>sleeve(TAU*u,cuffAt+.052*v,.003+.003*sin(v*PI)),{width:.468,height:.04,wrap:true})
       grid(cloth,39,3,(u,v)=>{
         const [p]=sleeve(TAU*u,cuffAt,.002)
         p.lerp(station(cuffAt).o,v*.82)
         return [p,.895-.52*v]
       },{width:.42,height:.022,wrap:true,flip:true})
     }else if(!japan){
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
         for(let i=0;i<8;i++){
           const t=TAU*i/8
           line(0x572822,sample(21,v=>sleeve(t+.057*sin(v*PI),.521+.342*v,.0019)[0]),.0023,'twill',5)
           line(0xab5640,sample(21,v=>sleeve(t+.042+.057*sin(v*PI),.521+.342*v,.0019)[0]),.0013,'twill',4)
         }
       }
       for(const t of [.014,.058])line(italy?0x481d19:india&&!friar?0x653029:trim,
         sample(36,v=>sleeve(TAU*v,t,.0039)[0]),t===.058?.0018:.0012,'twill')
     }
   }
   parent=group
 }
 // Cut of the coat or mantle. Entries give section height, width radius,
 // depth radius and the amplitude of the folds. The body turns slightly
 // across the hips. Folds fan out under tension at the shoulder and waist.
 // Skin the full upper torso as one surface. Blend the influence of the arm
 // through the shoulder and the outer edge of the rib cage.
 const bareArms=maya||suit&&['waist','wrap','tassels','saffron','huipil','cape','anaku','mantle'].includes(suit.cut)
 if(bareArms){
   const {positions,quads,arm}=adults.upper
   const poses=[armPose(-1),armPose(1)]
   const [sw,wa]=suit?.fit||[1,1],pos=[],col=[],uv=[],idx=[]
   for(let i=0;i<positions.length;i+=3){
     const v=vec(positions,i),side=v.x>0?1:-1
     const x=abs(v.x),y=v.y
     const shoulder=smooth((y-.359)/.202)
     const width=lerp(wa,sw,shoulder)
     const shift=.009*smooth((y-.448)/.177)
     const a=smooth((x-(.177-.059*shoulder))/(.056+.033*shoulder))
     const neck=smooth((y-.586)/.091)
     const shirt=maya||['huipil','anaku'].includes(suit.cut)
     const hidden=shirt?1-.163*smooth((y-.418)/.169):1
     v.x=v.x*width*hidden+shift
     v.z=(v.z-.027)*lerp(.916,1,shoulder)*(woman?.927:1)
     v.z*=hidden
     v.y+=.782+slope*side*min(.98,x/.183)*shoulder-(shirt?.031*shoulder:0)
     if(neck){
       const r=Math.hypot(v.x-.01,v.z-.004)
       const diameter=lerp(1,min(1,.04/r),neck)
       v.x=.01+(v.x-.01)*diameter;v.z=.004+(v.z-.004)*diameter
     }
     if(a){
       const p=poses[side>0?1:0].position(vec(arm,i))
       if(shirt){
         const inset=smooth((p.y-1.22)/.16)
         p.y-=.046*inset;p.x-=.036*inset
       }
       p.x*=side
       v.lerp(p,a)
     }
     pos.push(...v.toArray());uv.push(0,0)
     const navel=dist(x,.008)*dist(y-.232,.009)
     const chest=dist(x-.093,.009)*dist(y-.449,.007)
     const shadow=.074*dist(y-.394,.033)*dist(x-.103,.061)
     const tint=tone(0xe0b092).multiply(skin).multiplyScalar(.989-.344*navel-.49*chest-shadow-.025*sin(x*220+y*73))
     col.push(tint.r,tint.g,tint.b)
   }
   for(let i=0;i<quads.length;i+=4){
     const [a,b,c,d]=quads.slice(i,i+4)
     idx.push(a,b,c,c,d,a)
   }
   mesh(pos,idx,uv,col,0xffffff,'plain')
 }
 if(suit){
   dress({...kit,armPose,limb:(s,callback)=>{
     const part=new T.Group();part.scale.x=s;group.add(part);parent=part
     const posed=armPose(s)
     if(!bareArms)anatomy(patches.arm,patches.arm.positions,posed.position,false,true)
     callback(posed)
     parent=group
   }})
 }else{
 const hem=friar?.105:maya?.693:japan?.132:italy?.102:india?.229:cast?.754:.084
 const sections=cast?[
   [hem,.202,.144,.01],[.804,.195,.137,.009],[.885,.187,.133,.011],
   [.952,.166,.125,.008],[1.063,.153,.119,.009],[1.129,.162,.116,.01],
   [1.223,.186,.121,.007],[1.303,.214,.116,.006],[1.367,.197,.098,.005],
   [1.402,.132,.089,.003],[1.418,.062,.064,.002]
 ]:friar?[
   [hem,.257,.182,.017],[hem+.072,.252,.18,.018],[.311,.247,.171,.018],
   [.508,.226,.164,.017],[.698,.218,.152,.015],[.832,.199,.149,.014],
   [.955,.17,.137,.009],[1.047,.164,.128,.013],[1.158,.183,.132,.011],
   [1.294,.201,.135,.008],[1.378,.184,.095,.006],[1.413,.13,.097,.005],[1.416,.058,.066,.003]
 ]:maya?[
   [hem,.231,.167,.016],[lerp(hem,.891,.51),.217,.164,.017],[.891,.198,.141,.016],
   [1.09,.182,.126,.016],[1.214,.191,.135,.012],[1.319,.229,.116,.009],
   [1.375,.205,.103,.007],[1.404,.139,.099,.008],[1.407,.045,.058,.004]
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
   const count=cast?8:friar?12:italy?19:japan?13:maya?9:14
   const line=count*(theta+.044*sin(3*a+4*y)*shift+.067*cos(2*a-1)*below)+.21*sin(5*a+2*y)
   const ridge=.52*sin(line)+.132*cos(2*line+.64)+.266*cos(8*a-.65*y)+.141*sin(5*a-8*y)
   const tension=dist(y-.962,.126)
   const rumple=sin(5*a-31*y+sin(3*a+3*y)*2.3)+.46*sin(13*a+52*y)
   const cross=sin(9*a-26*y+.7*sin(5*a+35*y))
   const knee=dist(y-.508,.194)*dist(cos(a+Math.sign(weight)*.467)-1,.164)
   const ruffle=sin(46*y+4*a-2.4*cos(a-1.06))*dist(y-1.077,.142)
   const bias=sin(3*a+2.6*y+cos(a*2-6*y))*.089
   const f=g*(ridge+(.394*tension+.163*upper)*rumple+cross*.139*(1-below)+
     .278*ruffle+bias+.12*sin(19*a-5*y)+.163*sin(7*a+33*y)*knee)+.011*knee
   const r=f+extra
   const x=.013*upper-.012*below+(w+r)*sin(a)
   const z=.007+.009*upper+.021*below*sin(a-.4)+(d+r)*cos(a)
   const offset=maya?.035*sin(a+.5)-.024*cos(2*a)-.03*cos(a):.008*sin(5*a+1)+.006*cos(a)+.006*sin(a)
   const h=y+offset*(1-smooth(v*3))+.006*rumple*tension+(slope*sin(a)-.01*cos(a))*upper+
     (maya?-.033*upper*(cos(a-.42)**2)-.006*upper*sin(a*2):0)+
     (italy||egypt||cast?.013*sin(a+v*2.28)*below:0)
   // Subtle soiling and uneven dye at the folded lower edge.
   const hemShade=1-(.065+.025*cos(11*a)+.023*sin(6*a+32*v))*(1-smooth(v*8))
   const yarn=.016*sin(13*a+5*y)+.019*cos(21*a-7*y)
   return [V(x,h,z),(.982+f*6.9+yarn+.027*ruffle)*hemShade]
 }
 const clothColumns=italy?142:maya?100:121
 grid(cloth,clothColumns,cast?39:56,(u,v)=>drape(TAU*u,v),{wrap:true,width:1.37,height:1.42-hem})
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
   if(cast){
     // A plain, unmarked tunic for the scale sculpture. Its legs are
     // separately constructed so their outlines read at building scale.
     border(cloth,.021,.012,.003)
     for(const s of [-1,1]){
       const layers=[
         [.071,.042,.05],[.106,.044,.054],[.149,.047,.061],[.191,.052,.068],
         [.319,.067,.08],[.439,.076,.082],[.523,.074,.081],[.607,.086,.095],
         [.719,.083,.098],[.82,.071,.089]
       ]
       grid(cloth,44,38,(u,v)=>{
         const a=u*TAU,[y,w,d]=interp(layers,v)
         const f=.004*sin(7*a+y*4)+.0045*cos(4*a-12*y)+.005*sin(y*99+2*cos(a))*dist(y-.159,.071)
         const x=s*(.107-.019*v)+sin(a)*(w+f)
         const z=s*(.064*(1-v))+(d+f)*cos(a)+.019*dist(y-.493,.12)
         return [V(x,y,z),1+7*f]
       },{width:.48,height:.74,wrap:true})
     }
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
       const ripple=.0112*sin(10*a+.68*v+.59*tension)+.0049*sin(19*a+v*1.22-.63*tension)+.0033*cos(31*a-2*v)
       const gather=.0047*sin(7*a-14*v+.53*tension)*dist(v-.77,.22)
       const f=r+(.22+.78*loose)*(ripple+.0082*tension)+gather+.004*(1-seam)
       const y=h+(.149*front+.067*lift+.013*sin(5*a+.62))*(1-v)**1.69+
         (.009*sin(3*a+.5)-.01*cos(a))*v+.012*lift*loose-.016*front*dist(v-.69,.17)
       const x=(w+f+.008)*s+.01*v-.003*low
       const z=(d+f+.008)*cos(a)+.013+.059*lift*low+.006*loose*(1-seam)-.012*v
       const worn=.062*cos(a*17+v*23)*dist(v-.067,.126)-.062*(1-smooth(v/.163))
       return [V(x,y+.011*dist(v-.713,.165),z),.98+f*6-.127*(1-seam)+worn]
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
     for(const u of [.175,.418,.641,.873]){
       line(0xc8a569,sample(42,t=>mantle(u,t,.0017)[0]),.00165,'twill',4)
     }
     line(cloth,sample(122,u=>mantle(u,.987,.001)[0]),.0033,'twill',6)
     border(lining,.94,.036,.004)
     grid(cloth,68,7,(u,v)=>[V(.01+.074*sin(TAU*u),1.401+.04*v-.006*cos(TAU*u),.007+.082*cos(TAU*u))],{wrap:true,width:.45,height:.04})
     border(0xb88f4d,.011,.009,.002)
     return
   }
   if(maya) {
     border(trim,.011,.016);border(trim,.033,.006)
     border(lining,.052,.015)
     for(const s of [-1,1]){
       // Knotted ends on the shoulders. The strip of cloth at the waist
       // emerges in front and behind the legs, ending in a woven fringe.
       const knot=V(.131*s,1.373+s*slope,.053)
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
       for(let i=0;i<9;i++){
          grid(trim,3,3,(u,v)=>strip((i+.5+.376*(u-v))/9,.191+.024*(u+v),.0032),{width:.023,height:.021,flip:s<0})
       }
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
     for(const s of [-1,1]){
       for(let i=0;i<9;i++){
         const v=.516+.032*i
         const p=drape(s*.038,v,.0048)[0]
         bead(0x783226,p,.0058,.0059,.006,'twill',8)
       }
     }
     // Rows of compact gathers lie immediately below the yoke.
     for(const t of [.763,.79,.813])border(0x6f2622,t,.005,.0031)
   }else if(egypt){
     binding(lining,v=>[-.15-.07*(1-v),.15+.07*(1-v)],.003,1,.003,50)
     binding(0xab966c,v=>[-.093,.093],.05,1,.005,49)
     if(city){
       // A subtly striped robe, modelled after the green figure standing
       // to the right of the seated dignitary in the Damascus painting.
       for(let j=1;j<26;j++){
         const a=j*TAU/26
         for(const side of [-1,1])grid(side===1?0x909763:0x465b41,2,49,
           (u,v)=>drape(a+side*(.022+.026*u),.026+.901*v,.0023),{width:.009,height:1.29,flip:side<0})
       }
     }
     for(const s of [-1,1]){
       const on=binding(city?0x344d39:0x365965,v=>[s*.208-.046,s*.208+.046],0,1,.006,50)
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
     grid(0xc2843c,96,23,sash,{width:1.05,height:.095,wrap:true})
     for(let j=0;j<32;j++){
       grid(0x9a532b,4,4,(u,v)=>{
         const a=(j+.5+.425*(u-v))/32
         const [p]=sash(a,.261+.237*(u+v))
         return [p.add(V(.0021*sin(a*TAU),0,.0021*cos(a*TAU)))]
       },{width:.021,height:.034,flip:true})
     }
     for(const v of [.046,.938])line(0xebc476,sample(86,u=>sash(u,v)[0]),.00225,'twill')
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
   grid(collar,72,13,(u,v)=>{
     const a=u*TAU,fold=smooth((v-.621)/.379)
     const r=.064+.003*(1-v)+.0011*sin(v*14+.5*sin(a))-.023*fold
     return [V(.01+r*sin(a),1.385+.067*v-.025*fold+.007*sin(a)-.014*cos(a),.007+(r+.004)*cos(a)),1-.22*fold]
   },{width:.456,height:.074,wrap:true})
   if(italy){
     border(lining,.941,.032,.003)
     line(0x591a18,sample(49,t=>drape(t*TAU,.967,.005)[0]),.0037)
   }
 }
 robe()
 // Return the woven edge into the neck opening. The fitted aperture both
 // follows the neck and overlaps the last shoulder ring, even on a tilt.
 const neck=(u,v)=>{
   const a=u*TAU
   const [p]=drape(a,lerp(.922,1,v),.0034)
   p.y+=.0031+.0046*sin(v*PI)
   const fitted=V(.01+.043*sin(a),1.412+.005*sin(a)-.024*cos(a),.001+.043*cos(a))
   p.lerp(fitted,smooth((v-.22)/.78))
   return [p,.92+.053*sin(a*12)+.078*sin(v*PI)]
 }
 if(maya||cast){
   grid(cloth,98,9,neck,{width:.67,height:.1,wrap:true})
   line(cast?cloth:0xd4b891,sample(80,u=>neck(u,.465)[0]),.0032,'twill',6)
 }
 for(const s of [-1,1])arms(s)
 // The rectangular kesa sits over the left shoulder and drapes in broad
 // bands across the folded sleeves. The portrait shows a patterned border.
 if(japan){
   // Build a smooth clearance field from the actual sleeve and under-robe
   // surfaces. Lay the kesa and all of its borders on the same field. A
   // change in posture then carries every layer over both folded forearms.
   const na=96,ny=77,field=new Float32Array(na*ny)
   const idx=(x,y)=>(x+na)%na+max(0,min(ny-1,y))*na
   group.updateMatrixWorld(true)
   group.traverse(o=>{
     if(!o.isMesh)return
     const p=V(),pos=o.geometry.attributes.position
     for(let i=0;i<pos.count;i++){
       p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
       if(p.y<.425||p.y>1.42)continue
       const r=Math.hypot(p.x,p.z),u=(Math.atan2(p.x,p.z)/TAU+1)*na%na,v=(p.y-.425)*75
       for(let x=Math.round(u)-4;x<Math.round(u)+5;x++)for(let y=Math.round(v)-5;y<Math.round(v)+6;y++){
         const k=idx(x,y)
         field[k]=max(field[k],r+.015-.0029*(x-u)**2-.0026*(y-v)**2)
       }
     }
   })
   const wrap=p=>{
     const u=(Math.atan2(p.x,p.z)/TAU+1)*na%na,v=(p.y-.425)*75
     const x=Math.floor(u),y=Math.floor(v)
     const strip=j=>lerp(field[idx(x,j)],field[idx(x+1,j)],u-x)
     const r=lerp(strip(y),strip(y+1),v-y)
     return r
   }
   const bottom=[
     [-.238,.696,.002],[-.176,.655,.151],[.025,.596,.184],[.178,.646,.157],[.266,.705,.064],[.241,.724,-.101],[.154,.699,-.157],[-.04,.642,-.196],[-.208,.69,-.096],[-.238,.696,.002]
   ]
   const top=[
     [-.234,1.019,.012],[-.173,1.061,.177],[.041,1.143,.157],[.108,1.378,.085],[.164,1.424,.026],[.192,1.381,-.088],[.105,1.285,-.127],[-.032,1.194,-.137],[-.175,1.091,-.112],[-.234,1.019,.012]
   ]
   const fabric=(u,v,r=0)=>{
     const p=V().fromArray(interp(bottom,u)).lerp(V().fromArray(interp(top,u)),v)
     const a=u*TAU-1.54
     const h=p.y
     const fold=.006*cos(a*13+h*9)+.008*cos(a*6-h*8)+.003*sin(a*24+h)
     p.y+=.014*sin(a*4)*sin(v*PI)+.007*sin(a*2+v*9)
     const base=Math.hypot(p.x,p.z),d=wrap(p),extent=.5*(base+d+Math.hypot(base-d,.023))
     const size=extent+fold+.004+r
     p.x*=size/base;p.z*=size/base
     return [p,.96+fold*7]
   }
   grid(0x303b35,108,48,(u,v)=>fabric(u,v),{width:1.52,height:.646,wrap:true})
   // Small woven rosettes sit inside the larger seams of the kesa.
   for(let i=0;i<28;i++)for(const [j,y] of [.192,.508,.778].entries()){
     const x=(i+.54+.5*(j%2))/28
     grid(0x846436,16,3,(u,v)=>{
       const a=TAU*u,t=(.59+.146*sin(6*a))*v
       return fabric(x+.013*t*sin(a),y+.043*t*cos(a),.0034)
     },{width:.044,height:.031,wrap:true})
   }
   for(const q of [.017,.329,.615,.886]){
     const edge=(u,v)=>fabric(u,q+v*.065,.0045)
     grid(trim,108,5,edge,{width:1.52,height:.052,wrap:true})
     for(const side of [.05,.95])line(0x785027,sample(108,t=>edge(t,side)[0]),.0022)
   }
   for(const q of [.123,.334,.483,.648,.866]){
     grid(0xaf8349,5,48,(u,v)=>fabric(q+.017*u,v,.0064),{width:.05,height:.66})
   }
   for(let i=0;i<38;i++){
     const u=(i+.35)/38
     for(const a of [.057,.927]){
       const [p]=fabric(u,a,.006)
       bead(0x6d442b,p,.0054,.0054,.0054,'plain',6)
     }
   }
 }
 // Pale cloth falls over the shoulders of two people in the Damascus
 // painting. It returns around the neck, independent of the turban.
 if(egypt){
   for(const s of [-1,1]){
     const ends=[
       [.064*s,.787+.07*s,.19],[.057*s,.869+.05*s,.174],[.055*s,.986,.16],
       [.062*s,1.102,.16],[.076*s,1.235,.165],[.084*s,1.337,.144],
       [.083*s+.009,1.397+s*slope*.54,.119],[.071*s+.009,1.43+s*slope*.39,.073],
       [.067*s+.009,1.444,.011],[.049*s+.009,1.447,-.04],[.009,1.443,-.064]
     ]
     const patch=(u,v)=>{
       const [x,y,z]=interp(ends,v)
       const w=(city?.016:.022)*sin(TAU*u),fold=.0035*cos(14*w/.042+5*v)
       const turn=smooth((v-.737)/.237)*PI*.5
       const lift=city?s<0?.078:.053:0
       return [V(x+w*cos(turn)+.012*sin(8*v+.46*s)*(1-v),y+.002*cos(6*u+4*v)+lift*(1-v)**2+w*sin(turn),z+.0024*cos(TAU*u)+fold+.006*dist(y-1.335,.076)),.98+fold*32]
     }
     grid(0xf6e4bf,20,36,patch,{width:.076,height:.895,wrap:true})
   }
 }
 }
 parent=head
 // A cropped scalp follows the geometry of the skull. The hairline recedes
 // at the temples and continues behind each ear to the nape of the neck.
 if(!shaved){
   const src=skull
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
     const radius=.00165+.00041*random()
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
   const scalp=mesh(pos,idx,uv,colour,hair,'plain')
   // Sink the hairline into the skin instead of leaving a detached shell.
   const verts=scalp.geometry.attributes.position
   for(let i=0;i<verts.count;i++){
     const p=V().fromBufferAttribute(verts,i),f=smooth(hairline(p)/.014)
     const axis=V(p.x,p.y+.017,p.z+.01).normalize()
     p.addScaledVector(axis,-.0026*(1-f)+.0022*f)
     verts.setXYZ(i,p.x,p.y,p.z)
   }
   if(cropped||cast||maya||suit&&['nape','knot','bun','braid'].includes(suit.hair)){
     const roots=[]
     const fill=(origin,cut)=>{
       if(hairline(origin)<-.001||abs(origin.x)>.068&&origin.y<.016)return
       if(roots.some(p=>p.distanceToSquared(origin)<cut*cut))return
       roots.push(origin)
       const p=origin.clone(),out=V(p.x,p.y*.83+.014,p.z+.014).normalize()
       const side=project(abs(out.x)<.97?X:Z,out)
       const flow=project(V(cast?.28:.084,.21,-1),out)
       const bias=random(),bend=(random()-.5)*.004
       const isEdge=1-smooth(hairline(origin)/.017)
       const extent=(cropped?.016:cast?.045:.032)*(.76+.42*bias)*(1-.629*isEdge)
       const width=(cropped?.0058:cast?.0093:.00437)*(.78+.36*random())
       const shade=tone(hair).multiplyScalar(.7+.81*random())
       const lock=sample(7,v=>{
         const t=v-.49
         const w=cropped?Math.cos(v*PI*1.31+3*bias)*.0046:bend*sin(v*PI*2)
         return p.clone().addScaledVector(flow,t*extent)
           .addScaledVector(side,w).addScaledVector(out,-.005-.0029*isEdge+sin(PI*v)*(cropped?.011:cast?.0042:.008))
       })
       line(shade,lock,v=>width*(.16+.84*sin(v*PI)**.47),'plain',4)
     }
     for(let j=0;j<patch.length;j+=4){
       const [a,b,c,d]=patch.slice(j,j+4).map(i=>vec(src,i*3))
       if(max(a.y,b.y,c.y,d.y)<-.065)continue
       const cut=cropped?.0087:cast?.0086:.012
       fill(a,cut)
       fill(b.clone().lerp(d,.5),cut)
       if(cropped||cast)for(const p of [b,d])fill(p.clone().lerp(a,.5),cut)
     }
   }
 }
 if(suit)headwear(kit)
 else if(italy){
   // Shoulder-length curls, with shorter waves over the temples, under a
   // close-fitting berretto inspired by Ghirlandaio’s Florentine portraits.
   const locks=32
   for(let i=0;i<locks;i++){
     const a=1.034+4.215*i/(locks-1),k=random(),phase=random()*6.28
     const length=.11+.058*(1-cos(a))*.5+.012*k
     const get=(v,offset=0)=>{
         const t=a+.069*sin(9*v+phase)+.042*cos(16*v-phase)
         const r=.074+.009*sin(PI*v)+.007*cos(12*v+phase)+offset
       return V(r*sin(t),.044-length*v,-.012+(r+.025)*cos(t)-.017*v)
     }
     const tint=tone(hair).multiplyScalar(.65+.9*k)
     line(tint,sample(17,t=>get(t)),t=>.0121*(.94+.14*sin(t*11+phase))*(1-.96*smooth((t-.69)/.31)),'plain',7)
     for(let j=0;j<2;j++){
       const p=sample(14,t=>get(t,(.0107+j*.001)*(.4+.56*sin(PI*t))).add(V(.0023*j*cos(a),.001,-.0028*j*sin(a))))
       line(tint.clone().multiplyScalar(1.68),p,t=>.00158*(1-.89*t),'plain',3)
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
   for(let j=0;j<6;j++)line(0xaf874b,sample(24,t=>cap(j/6,.171+.745*t,.0012)[0]),.0017,'twill')
   grid(0xd6b77b,72,7,(u,v)=>cap(u,.026+v*.125,.0016+.0024*sin(v*PI)),{width:.65,height:.024,wrap:true})
   grid(0xa37a43,72,4,(u,v)=>{
     const [p]=cap(u,.001)
     return [p.lerp(V(0,.025,-.012),v*.394),.897-.396*v]
   },{width:.642,height:.037,wrap:true,flip:true})
   line(trim,sample(72,u=>cap(u,.019,.001)[0]),.0023,'twill')
 }else if(maya){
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
   const scale=city?.9:egypt?1:.81
   const centre=city?.086:egypt?.091:.081
   const radii=city?[.111,.092,.129]:egypt?[.118,.091,.134]:[.092,.071,.111]
   const shade=egypt?0xfff1d7:0xffebc5
   bead(shade,V(0,centre,-.014),...radii,'twill',32)
   // Individual sweeps of cloth wind across each other. Each wrap is
   // flattened into the preceding layer rather than a circular cord.
   for(let j=0;j<8;j++){
     const axis=(j<5?1:-1)*(city?-1:1)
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
     grid(colour,57,11,(u,v)=>band(TAU*u,v),{wrap:true,width:.76,height:.047})
   }
 }
 if(egypt||india&&!friar||beardType){
   // Sample the jaw in the local face coordinates. Facial hair roots follow
   // the same cheek and chin surface as the individual beneath the beard.
   const raw=patches.head
   const surface=new T.BufferGeometry(),idx=[]
   surface.setAttribute('position',new T.Float32BufferAttribute(skull.map(x=>x*.00001),3))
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
     const root=(pointed?-.088-.012*k:-.084+.013*dist(k-.426,.227)+.057*smooth((k-.352)/.67))+.0021*sin(35*u)+.0013*cos(59*u)
     const tip=(pointed?-.102-.051*beardType*(1-k**1.65):beardType?-.108-.05*beardType+(.02+.041*beardType)*k**2:city?-.128+.037*k**2:egypt?-.153+.068*k**2:-.13+.048*k**2)+.0026*sin(28*u)
     const y=lerp(root,tip,v)
     const key=Math.round(1000*u)*1024+Math.round(1000*v)
     if(!cache.has(key)){
       const angle=a*(pointed?.421:city?1.096:1.28)
       const dir=V(sin(angle),0,cos(angle))
       const oy=max(-.096,y)
       ray.set(dir.clone().multiplyScalar(.128).add(V(0,oy,.008)),dir.clone().negate())
       const found=ray.intersectObject(face,false)
       const anchor=found.length?found[0].point:V(.059*a,oy,.095-.053*a*a)
       // Turn in below the chin. The root follows the jaw, not a plane
       // projected in front of the face.
       const under=smooth((-y-.099)/.055)
       const x=lerp(anchor.x,(pointed?.015:city?.024:.037)*a,under)
       const z=lerp(anchor.z,.076-.036*k**2,under)
       cache.set(key,V(x,y,z))
     }
     const p=cache.get(key).clone()
     const grow=.00035+(city?.005:egypt?.012:.008)*smooth(v*2.3)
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
   const strands=pointed?47:103
   for(let i=0;i<strands;i++){
     const t=.031+.938*(i+.36)/strands,q=random()
     const c=tone(hair).multiplyScalar(.65+q*1.22)
     if((egypt&&!city||name==='aksum'||name==='wudang')&&q>.66)c.lerp(tone(0xaf9b8a),.287)

     const path=sample(9,v=>{
       const p=beard(t,v,.0008+.0013*sin(v*7+12*q))[0]
       p.z-=.004*dist(v,.13)
       p.x+=.0012*cos(14*v+t*17)
       p.y+=.003*cos(v*8+t*70)-(pointed?.013:.004)*v*q
       return p
     })
     line(c,path,v=>.00026+.00123*sin(v*PI)**.6,'plain',4)
   }
   for(const s of [-1,1]){
     for(let j=0;j<24;j++){
       const a=j/23,q=random()
       const path=sample(7,t=>{
         const x=s*(.001+.0037*a+((pointed?.024:.031)+.008*a)*t)
         const y=-.052-.0085*a-.008*t-(pointed?.024:.009)*t*t+.0014*cos(t*5+a*26)+.0016*q
         const z=hit(x,y)+.00025+.0033*sin(PI*t)+.00077*sin(a*41+t*9)
         return V(x,y,z)
       })
       line(tone(hair).multiplyScalar(.67+1.64*random()),path,u=>.00018+.00088*sin(u*PI)**.41,'plain',4)
     }
   }
   surface.dispose();face.material.dispose()
 }
 parent=group
 // Place the weight over the supporting foot, counter-rotate the shoulders
 // and hips, and incline the pelvis. Transform the assembled layers together
 // to preserve seams, overlaps and the grip of each foot on the ground.
 group.updateMatrixWorld(true)
 group.traverse(o=>{
   if(!o.isMesh)return
   const matrix=o.matrixWorld,local=matrix.clone().invert()
   const g=o.geometry.attributes.position,p=V()
   for(let i=0;i<g.count;i++){
     p.fromBufferAttribute(g,i).applyMatrix4(matrix)
     const t=smooth((p.y-.162)/.758),u=smooth((p.y-.968)/.426)
     const a=weight*(-1.37*t+3.88*u),x=p.x,z=p.z
     p.x=x*cos(a)+z*sin(a)+weight*(t-.621*u)
     p.z=z*cos(a)-x*sin(a)-.014*t+.021*u
     p.y+=x*weight*1.41*(t-u)
     p.applyMatrix4(local);g.setXYZ(i,p.x,p.y,p.z)
   }
   o.geometry.boundingBox=null
 })
 const bounds=new T.Box3().setFromObject(group,true)
 group.scale.setScalar(1.70/(bounds.max.y-bounds.min.y))
 group.position.y=-bounds.min.y*group.scale.y
 return group
}
