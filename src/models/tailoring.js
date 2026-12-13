// Parametric dress patterns used by the atlas figures. Each point is in
// metres. The cloth is shaped around the posed body before height scaling.
import {Vector3} from 'three'
const {sin,cos,abs,max,min,PI}=Math,TAU=PI*2
const V=(...v)=>new Vector3(...v)
const mix=(a,b,t)=>a+(b-a)*t
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const dist=(x,s)=>Math.exp(-(x*x)/(s*s))
const around=(a,b)=>Math.atan2(sin(a-b),cos(a-b))
const light=0xffefcf
const project=(v,n)=>v.addScaledVector(n,-n.dot(v)).normalize()
const feet={tonga:.314,trowulan:.101,borobudur:.161,thanjavur:.154,
  nanmadol:.343,zimbabwe:.242,tulum:.577,cahokia:.189,angkor:.213,gyantse:.132,
  uxmal:.254,raqchi:.125,sanchi:.146,andria:.043,strasbourg:.069,samarkand:.119,
  gao:.093,kaifeng:.179,wudang:.107,moscow:.147,istanbul:.128,marrakesh:.169,
  aksum:.132,gonbad:.22}
const clothOnly=new Set(['wrap','waist','tassels','saffron','anaku','mantle','cape'])
// Estimate where the underlying sleeves, arms and dress lift a loose cloak.
// A quadratic envelope covers projecting knuckles and individual pleats.
function envelope(group){
  const cols=104,rows=91,n=new Float32Array(cols*rows)
  const key=(x,y)=>((x+cols)%cols)+max(0,min(rows-1,y))*cols
  const angle=p=>(Math.atan2(p.x,p.z)/TAU+1)*cols%cols
  const level=p=>(p.y-.44)*86
  group.updateMatrixWorld(true)
  group.traverse(o=>{
    if(!o.isMesh)return
    const p=V(),pos=o.geometry.attributes.position
    for(let i=0;i<pos.count;i++){
      p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
      if(p.y<.404||p.y>1.418)continue
      const d=Math.hypot(p.x,p.z),u=angle(p),v=level(p)
      for(let a=Math.round(u)-4;a<=Math.round(u)+4;a++)for(let b=Math.round(v)-6;b<=Math.round(v)+6;b++){
        const i=key(a,b)
        n[i]=max(n[i],d+.012-.0021*(a-u)**2-.0017*(b-v)**2)
      }
    }
  })
  return (p,r)=>{
    const u=angle(p),v=level(p),x=Math.floor(u),y=Math.floor(v)
    const row=j=>mix(n[key(x,j)],n[key(x+1,j)],u-x)
    const q=mix(row(y),row(y+1),v-y),d=Math.hypot(p.x,p.z)
    const rise=.5*(q-d+Math.hypot(q-d,.014))+r
    const f=1+rise/max(.013,d)
    p.x*=f;p.z*=f
    return p
  }
}
export function dress(k){
 const {grid,bead,line,sample,interp,tone,suit,name,cloth,trim,lining,slope,weight,random,limb}=k
 const {cut,woman,fit}=suit,[sw,wa,hp]=fit
 const hem=feet[name]
 const robe=!clothOnly.has(cut)
 const gown=['gown','apron'].includes(cut)
 const full=['official','scholar','kaftan','fur','priest','burnous'].includes(cut)
 const belt=['coat','kurta','official','kaftan','beltcoat','anaku','patchwork'].includes(cut)
 const woven=(width,height,flip=false,wrap=false)=>({width,height,flip,wrap})
 const shoulder=(y,a)=>smooth((y-1.201)/.185)*(slope*sin(a)-.011*cos(a))
 const stripe=(c,f,t,h,r=.002,nu=84)=>grid(c,nu,3,(u,v)=>f(TAU*u,t+h*v,r+.001*sin(v*PI)),woven(1.43,h*1.11,false,true))
 // Cloth borders woven on the same coordinates as the underlying fabric.
 // A repeating diamond is used only as an illustrative textile pattern.
 function patterned(f,a,h,c1,c2,count=32){
   stripe(c1,f,a,h,.0024)
   for(const t of [.098,.841])stripe(c2,f,a+h*t,h*.048,.0043)
   for(let i=0;i<count;i++)grid(c2,3,3,(u,v)=>{
     const x=(i+.5+.321*(u-v))*TAU/count
     return f(x,a+h*(.185+.313*(u+v)),.0048)
   },woven(h*.58,h*.58))
 }
 const sleeves=robe&&!['huipil'].includes(cut)
 // The two axes defining the sleeve section rotate with the arm. The
 // underside sags near each cuff, with gathers at the crook of the elbow.
 for(const s of [-1,1])limb(s,({held,shoulder:joint,elbow,wrist})=>{
   const broad=['scholar','kaftan','official','patchwork','burnous','priest'].includes(cut)
   const puffy=['gown','apron'].includes(cut)
   const seam=joint.clone().add(V(-.048,.031,.001))
   const start=wrist.clone().lerp(elbow,sleeves?-.031:.169)
   const points=[start,wrist.clone().lerp(elbow,.28),wrist.clone().lerp(elbow,.68),
    elbow.clone().lerp(wrist,.089).lerp(joint,.027),elbow.clone().lerp(joint,.115),
    elbow.clone().lerp(joint,.483),elbow.clone().lerp(joint,.799),joint,seam]
   const cuff=broad?.081:puffy?.048:cut==='fur'?.063:.052
   const widths=sleeves?[cuff,cuff*1.08,puffy?.077:.073,broad?.094:.079,.079,puffy?.093:.078,.08,.074,.054]:
     [.028,.036,.044,.043,.046,.052,.059,.06,.042]
   const rows=points.map((p,i)=>[...p.toArray(),widths[i]])
   const station=v=>{
     const [x,y,z,width]=interp(rows,v)
     const axis=V().fromArray(interp(rows,v+.052)).sub(V().fromArray(interp(rows,v-.052))).normalize()
     const side=project(V(1,0,held?.517:0),axis)
     return {origin:V(x,y,z),width,side,forward:V().crossVectors(side,axis),axis}
   }
   const shape=(a,v,r=0)=>{
     const {origin,width,side,forward}=station(v)
     const pleat=.004*sin(7*a+v*6+.89*sin(4*a-v*7))+.0024*sin(5*a-v*9)
     const elbowFold=.0084*sin(46*v+2*cos(a-.78)+sin(4*a-v*11))*dist(v-.4,.173)
     const strips=dist(v-.59,.221)*.0063*sin(9*a+v*4)
     const f=sleeves?pleat+elbowFold+(puffy?strips:0)+.0037*sin(51*v-3*sin(a))*dist(v-.114,.087):
         .0014*cos(3*a+v*4)+.004*dist(v-.637,.099)*sin(a+1.23)
     const size=(width*(woman?.935:1)*(sleeves?1:1.068)+r+f)
     const p=origin.addScaledVector(side,size*sin(a)).addScaledVector(forward,size*cos(a)*1.059)
     const sag=(.5-.5*(sin(a)*side.y+cos(a)*forward.y))*(1-smooth((v-.31)/.17))
     if(sleeves&&held)p.y-=(broad?.124:.039)*sag
     if(!sleeves&&v<.245)p.z+=.004*smooth(v/.17)
     return [p,1+f*9-.114*dist(v-.436,.071)]
   }
   if(!sleeves){
     if(cut==='huipil'){
       grid(cloth,35,12,(u,v)=>shape(TAU*u,.621+.379*v,.033-.011*v),woven(.57,.27,false,true))
       stripe(trim,(a,v,r)=>shape(a,v,.035+r),.631,.025,.0019,35)
     }
     if(name==='zimbabwe'||cut==='wrap'&&held)for(let j=0;j<3;j++)line(
       j===1?0x47617a:0xf3c686,sample(32,u=>shape(TAU*u,.05+.03*j,.0021)[0]),.0038,'plain')
     return
   }
   const sleeveColour=cut==='gown'||cut==='kaftan'?lining:cloth
   grid(sleeveColour,39,36,(u,v)=>shape(TAU*u,v),woven(.6,.64,false,true))
   grid(lining,39,4,(u,v)=>{
     const [p]=shape(TAU*u,0)
     return [p.lerp(wrist,v*.991),.81-.53*v]
   },woven(.526,.093,true,true))
   const edge=cut==='fur'?lining:gown?light:trim
   stripe(edge,shape,0,cut==='fur'?.073:.046,.002,39)
   if(cut==='gown'||cut==='kaftan'){
     for(let i=0;i<9;i++){
       const path=t=>shape(TAU*i/9+.055*sin(t*PI),.516+.326*t,.0018+.004*sin(t*PI))[0]
       line(cut==='gown'?light:trim,sample(9,path),t=>.0017+.0023*sin(t*PI),'twill',6)
     }
   }
   if(['coat','kurta','beltcoat','official','kaftan','gown','fur'].includes(cut))
     for(const t of [.058,.087])line(trim,sample(36,u=>shape(TAU*u,t,.003)[0]),.0018,'twill')
 })
 // The width at the hem, waist and shoulder depends on the cut. Lower
 // drapery hangs from the hips. The upper folds follow the shoulder line.
 const flare=gown?.353:cut==='anaku'?.234:full?.276:cut==='mantle'?.212:.247
 const beltY=gown?1.111:cut==='official'?1.046:.978
 const jacket=robe||cut==='anaku'
 const plain=full||cut==='huipil'
 const tight=cut==='wrap'||gown
 const activeWaist=plain?.199:gown?.151:cut==='wrap'?.152:.163
 const skirt=[
   [hem,flare,.186,.023],[hem+.058,flare*.993,.175,.022],
   [mix(hem,.813,.51),mix(flare,.195,.43),.166,.018],[.716,.211,.156,.013],
   [.816,.201,.145,.013],[.912,plain?.207:.185,.136,.011],
   [.981,activeWaist,.124,.009]
 ]
 if(jacket||cut==='wrap')skirt.push(
   [1.059,plain?.198:tight?.154:.164,.124,.009],
   [1.139,plain?.206:tight?.157:.179,.132,.008],
   [1.232,plain?.212:.191,woman?.156:.134,.009],
   [1.293,plain?.218:.196,woman?.137:.121,.008])
 if(jacket)skirt.push([1.349,.217,.115,.007],[1.389,.179,.109,.006],[1.409,.126,.085,.004],
   [1.42,.047,.055,.002])
 const top=skirt.at(-1)[0],scale=skirt.length-1
 function yParam(y){
   let i=0
   while(i<scale-1&&skirt[i+1][0]<y)i++
   return (i+(y-skirt[i][0])/(skirt[i+1][0]-skirt[i][0]))/scale
 }
 const folds=gown?23:cut==='tassels'?31:cut==='waist'?9:full?14:12
 function garment(a,v,r=0){
   const [y,width,depth,amp]=interp(skirt,v)
   const low=1-smooth((y-.52)/.48),upper=smooth((y-1.18)/.212)
   const shift=.041*sin(3*a+2*y)+.031*sin(5*a-y*4)+.051*low*cos(2*a-.321)
   const pleat=folds*(a+shift)+.342*sin(8*a+.57*y)
   const lightFold=.47*sin(pleat)+.174*cos(2*pleat+.61)+.242*sin(7*a+1.9*y)+.173*cos(5*a-5*y)
   const tuck=.79*sin(39*y+4*a+1.8*cos(3*a+8*y))+.33*sin(67*y-3*a)
   const diagonal=.35*cos(13*a-19*y+1.08*sin(4*a+.36))
   const ridge=.014*dist(y-.52,.18)*dist(around(a,-Math.sign(weight)*.473),.431)
   const gather=dist(y-1.265,.116)*(.0044*cos(8*a+39*y+sin(6*a+5*y))+.003*sin(15*a-25*y))
   const f=amp*(lightFold+diagonal*(1-low)+.38*tuck*dist(y-beltY,.121))+ridge+gather
   const factor=mix(hp,wa,smooth((y-.726)/.255))
   const x=mix(factor,sw,smooth((y-1.14)/.168))*(width+f+r)*sin(a)
   const z=(depth+f+r)*mix(factor,1,upper)*cos(a)
   const edge=.008*cos(5*a+.141)+.006*sin(7*a)-.013*cos(a+weight*22)
   const h=y+edge*(1-smooth(v*3))+.006*tuck*dist(y-beltY,.152)+shoulder(y,a)
   const bias=cut==='wrap'?.016*sin(a-.36)*upper:0
   return [V(x+.01*upper-.012*low,h+bias,z+.009+.008*upper-.012*low*cos(a+.55)),
     .988+f*6-.068*(1-smooth(v*13))+.028*sin(a*4+6*y)]
 }
 const at=(a,y,r)=>garment(a,yParam(y),r)
 const columns=gown?144:101
 grid(cloth,columns,jacket?55:39,(u,v)=>garment(TAU*u,v),woven(1.51,top-hem,false,true))
 grid(lining,columns,3,(u,v)=>{
   const [p]=garment(TAU*u,v*.022,-.006*smooth(v))
   p.y-=.0031*sin(PI*v)
   return [p,.904-.42*v]
 },woven(1.53,.039,true,true))
 if(jacket&&cut!=='anaku'){
   // Follow the opening into the neck. Leave a narrow underside visible
   // through the fold when looking down from above.
   grid(gown?light:cloth,94,8,(u,v)=>{
     const a=TAU*u,[p]=garment(a,1-.042*(1-v),.004)
     const neck=V(.011+.04*sin(a),1.424-.017*cos(a),.007+.041*cos(a))
     p.y+=.003+.007*sin(v*PI)
     return [p.lerp(neck,smooth((v-.48)/.52)),1-.316*v]
   },woven(.613,.091,false,true))
   if(!gown)stripe(lining,garment,.942,.018,.0039)
 }

 // A second edge wraps past the first and turns over at the waist. Small
 // changes of angle produce a different closure on each individual.
 if(['waist','wrap','anaku','saffron'].includes(cut)){
   const phi=weight<0?-.76:.35,stop=cut==='anaku'?yParam(1.352):1
   const overlap=(u,v,r=0)=>{
     const a=phi+u*TAU-.51*(1-v)+.106*cos(v*3.28)
     const [p,g]=garment(a,v*stop,.003+.012*u+.0031*sin(2*PI*u)*sin(v*TAU)+r)
     p.y+=.004+.042*cos(a+.19)*(1-v)**3
     return [p,g]
   }
   grid(cloth,108,33,(u,v)=>overlap(u,v),woven(1.45,top-hem))
   const side=turn=>grid(trim,4,29,(u,v)=>overlap(1-turn*.02-.019+.015*u,v,.0022),woven(.025,.848))
   if(name!=='tonga'){
     side(0)
     if(cut!=='wrap')side(1)
     for(const t of [.027,.063])grid(trim,101,3,(u,v)=>overlap(u,t+v*.012,.0029),woven(1.49,.014))
   }
   if(name==='borobudur')for(let i=0;i<8;i++){
     const step=.084+i*.102
     patterned((a,v,r)=>overlap(a/TAU,v,r),step,.053,i%2?lining:trim,i%2?trim:cloth,25)
   }
   if(cut==='wrap'){
     for(const t of [.951,.979])grid(trim,98,3,(u,v)=>overlap(u,t+.012*v,.0021),woven(1.42,.021))
     // Hold the cloth against the upper torso.
     grid(cloth,88,6,(u,v)=>{
       const [p]=overlap(u,1)
       return [p.lerp(V(0,1.244,.006),.573*v),.97-.48*v]
     },woven(1.4,.075))
   }
   if(cut==='waist'||cut==='saffron'){
     grid(cloth,112,13,(u,v)=>{
       const a=TAU*u,[p,g]=garment(a,.848+.152*v,.017+.007*sin(PI*v)+.003*sin(22*v+sin(4*a))-.025*smooth((v-.8)*5))
       p.y+=.01*cos(a+.116)+.007*sin(a*3)
       return [p,g-.1*sin(v*PI*3)]
     },woven(1.12,.113,false,true))
     if(name==='thanjavur'){
       // Fold the loose end back up between the legs.
       const end=(u,v,r=0)=>{
         const a=(u-.5)*.966+.134*v
         const [p,g]=garment(a,.036+.891*v,.019+r+.009*sin(17*PI*u+.54*v)*sin(v*PI))
         p.y+=.036*cos(u*PI)+.011
         return [p,g]
       }
       grid(light,49,35,(u,v)=>end(u,v),woven(.256,.83))
       grid(trim,41,3,(u,v)=>end(u,.031+.017*v,.0026),woven(.25,.017))
     }
   }
 }
 if(cut==='tassels'){
   // Interlaced strips curve away from the hip. The unpatterned band carries
   // no clan motifs or insignia.
   for(let i=0;i<263;i++){
     const phi=TAU*(i+.467*random())/263,len=.115*random(),wave=random()*PI*2
     const tint=tone(i%4===0?lining:cloth).multiplyScalar(.72+.63*random())
     grid(tint,2,12,(u,v)=>{
       const a=phi+.048*sin(3*v+wave)*(1-v)+.043*(u-.5)
       const [p,g]=garment(a,.937*v,.007+.018*(1-v)+.009*sin(7*v+wave)+.003*sin(PI*u))
       p.y-=len*(1-v)**2
       return [p,g-.096*cos(TAU*u)]
     },woven(.009,.618))
   }
   stripe(trim,garment,.826,.166,.016)
   for(const t of [.843,.889,.923,.962])stripe(lining,garment,t,.017,.019)
 }
 if(designBorder(cut))patterned(garment,.031,.044,trim,lining,cut==='huipil'?29:39)
 else if(robe&&!gown)stripe(trim,garment,.018,.011,.002)
 if(cut==='huipil')for(const v of [.826,.91])stripe(trim,garment,v,.014,.003)
 if(cut==='mantle'){
   const project=envelope(k.group)
   const drape=(u,v,r=0)=>{
     const a=u*(TAU+.31)-.142
     const centre=-.032-.024*v
     const x=centre+(.269-.142*v**5)*sin(a)
     const z=.006+(.162-.102*v**4)*cos(a)
     const y=.79+v*.436+(.044-.186*v)*sin(a+.213)+.041*v*v+.016*cos(4*a+v*3)*(1-v)
     return [project(V(x,y,z),r+.004+.005*sin(14*a+v*7)),.989+.081*sin(13*a+2*v)]
   }
   grid(lining,84,42,(u,v)=>drape(u,v),woven(1.36,.62))
   for(const t of [.028,.075])grid(cloth,84,3,(u,v)=>drape(u,t+v*.019,.003),woven(1.36,.014))
   bead(lining,V(-.129,1.407,.047),.043,.037,.039,'twill',16)
   for(let j=0;j<3;j++)line(cloth,sample(18,t=>V(-.143+.022*j+.023*sin(t*4+j),1.414-.123*t,.071+.065*t)),.011,'twill',6)
   grid(cloth,30,21,(u,v)=>{
     const [p,g]=garment((u-.5)*.823,.001+v*.94,.009)
     p.y-=.148*(1-v)
     return [p,g]
   },woven(.214,.543))
 }
 if(gown){
   const seam=(sign,r)=>t=>at(sign*(.067+.441*t**1.34),1.101+.259*t,r)[0]
   for(const sign of [-1,1])line(trim,sample(22,seam(sign,.0042)),.0047,'twill',7)
   // Narrow chemise between the two edges of the fitted bodice.
   grid(light,32,18,(u,v)=>{
     const a=(u-.5)*(.163+.846*v**1.34)
     return at(a,1.101+.256*v,.003)
   },woven(.121,.269))
   const tie=(v)=>{
     const x=.08+.43*v**1.34
     line(lining,sample(10,u=>at((u-.5)*x*2,1.099+.251*v+.011*u,.006)[0]),.0026,'twill',4)
   }
   for(let i=0;i<11;i++)tie(.053+.056*i)
   stripe(lining,garment,yParam(beltY)-.017,.022,.006)
   if(cut==='apron'){
     const panel=(u,v,r=0)=>{
       const a=(u-.5)*mix(2.285,1.87,v)
       const [p,g]=garment(a,mix(.112,yParam(beltY),v),.008+.007*sin(v*PI)+r)
       return [p,g]
     }
     grid(lining,56,37,(u,v)=>panel(u,v),woven(.791,.995))
     grid(trim,56,3,(u,v)=>panel(u,.022+.008*v,.0027),woven(.79,.012))
   }else{
     // A pale silk shoulder covering follows the high, square opening of
     // the gamurra. Gathers lie along the edge above the front lacing.
     const shawl=(a,v)=>{
       const opening=.838+.052*smooth((abs(around(a,0))-.592)/.244)
       const y=mix(opening,.972,v)
       return garment(a,y,.0053+.0022*sin(37*a+6*v)+.0021*sin(19*a-5*v))
     }
     grid(light,119,16,(u,v)=>shawl(TAU*u,v),woven(1.18,.126,false,true))
     line(trim,sample(114,u=>shawl(u*TAU,0)[0]),.0027,'twill',5)
     for(let i=0;i<33;i++){
       const a=i*TAU/33
       bead(i%4?light:trim,shawl(a,.032)[0],.0054,.0066,.0054,'plain',7)
     }
   }
 }
 if(belt||cut==='fur'){
   const dense=['official','beltcoat','fur'].includes(cut)
   const width=dense?.039:.077
   const leather=dense?tone(0x492b22):cut==='anaku'?tone(0xc58959):tone(trim)
   const band=(a,v,r=0)=>{
     const y=beltY+width*(v-.5)+.013*sin(a+.345)
     const f=.002*cos(8*a+v*3.81)*sin(v*PI)+.003*sin(17*v+2*cos(a))*sin(v*PI)
     const [p]=at(a,y,r+.024+f)
     return [p,.984+f*22]
   }
   grid(leather,88,12,(u,v)=>band(TAU*u,v),woven(1.09,width,false,true))
   if(dense){
     for(let i=0;i<17;i++){
       const a=TAU*i/17
       grid(trim,5,4,(u,v)=>band(a+.127*(u-.5),.101+.798*v,.0019+.0011*sin(PI*v)),woven(.029,.03))
       bead(trim,band(a,.5,.003)[0],.0057,.0057,.0057,'plain',6)
     }
   }else if(cut==='anaku')patterned(band,.05,.91,lining,trim,27)
   else if(cut!=='patchwork'){
     const angle=weight>0?-.78:.676
     bead(trim,band(angle,.5,.003)[0],.039,.032,.031,'twill',14)
     for(const side of [-1,1]){
       grid(trim,16,23,(u,v)=>{
         const a=angle+(u-.5)*.301+.2*side*(1-v)+.15*sin(2*(1-v))
         const [p,g]=at(a,beltY-(.26+side*.044)*(1-v),.027+.008*sin(u*7+v*4)+.004*side)
         return [p,g+.08*sin(u*8-v)]
       },woven(.075,.33))
     }
   }
 }
 if(['robe','scholar','coat','official','beltcoat','kaftan','kurta','fur'].includes(cut)){
   const cross=['scholar','kurta'].includes(cut)
   const y1=yParam(beltY)
   const edge=v=>cross?.86-.966*smooth((v-y1)/(1-y1)):cut==='coat'?.144+.077*(1-v):0
   const window=(u,v,r=0)=>garment(edge(v)+(u-.5)*(cross?.217:.193),v,.007+r)
   if(cut==='coat'){
     grid(lining,15,37,(u,v)=>garment((u-.5)*edge(v)*2,v,.003),woven(.123,1.38))
     for(const sign of [-1,1])line(trim,sample(52,t=>garment(sign*edge(t),t,.0046)[0]),.0043,'twill',5)
   }else{
     grid(cut==='fur'?lining:trim,8,56,(u,v)=>window(u,v),woven(.071,1.38))
     line(lining,sample(55,v=>window(.92,v,.0014)[0]),.0021,'twill')
   }
   if(['fur','beltcoat','kaftan'].includes(cut)){
     const n=cut==='fur'?6:9
     for(let i=0;i<n;i++){
       const y=beltY+.065+i*.287/(n-1),length=cut==='fur'?.339:.12
       line(trim,sample(10,t=>at((t-.5)*length*2,y-.012*sin(PI*t),.012)[0]),.0028,'twill',5)
       bead(trim,at(-.127,y-.008,.014)[0],.0067,.0071,.0061,'plain',8)
     }
   }
   if(cut==='fur'){
     const facing=(u,v,r=0)=>{
       const opening=.032+.381*smooth(v)
       const a=mix(opening,TAU-opening,u)
       const loose=dist(around(a,0),.746)
       const wave=.003*sin(15*a+v*4)+.0027*cos(31*a-v*13)
       const cut=.906-.14*loose
       const [p]=garment(a,mix(cut,.982,v),.006+wave+r+.011*sin(PI*v))
       p.y+=.006*sin(v*PI)+.019*v*(1-loose)+.01*sin(a*3+v*2)
       return [p,.916+.093*sin(a*51+v*17)]
     }
     grid(lining,106,17,(u,v)=>facing(u,v),woven(1.12,.156))
     for(let i=0;i<249;i++){
       const u=random(),v=.164+random()*.814
       const points=sample(4,t=>facing(u-.005*t,v-.15*t,.003*sin(PI*t))[0])
       line(tone(lining).multiplyScalar(.67+.9*random()),points,t=>.0024*(1-.91*t),'plain',3)
     }
   }
   if(cut==='kaftan')for(let j=0;j<9;j++){
     for(let i=0;i<13;i++){
       const a=(i+.25+.5*(j%2))*TAU/13
       const v=.073+j*.091
       grid(trim,4,3,(u,w)=>garment(a+(u-w)*.073,v+(w+u-1)*.014,.0035),woven(.021,.036))
     }
   }
 }

 // Shoulder mantles are open down the front. A return underneath the hem
 // and a hanging edge make each layer visible from either side.
 if(['cape','anaku','priest','burnous','robe'].includes(cut)){
   const project=envelope(k.group)
   const long=cut==='priest'||cut==='burnous'||cut==='robe'
   const height=cut==='anaku'?.954:cut==='cape'?.731:cut==='robe'?.81:cut==='priest'?.507:.349
   const sections=[[height,.357,.224],[mix(height,1.075,.437),.342,.203],
     [1.075,.322,.19],[1.234,.296,.167],[1.315,.263,.153],[1.372,.225,.132],
     [1.403,.177,.106],[1.428,.097,.089],[1.439,.048,.063]]
   const cover=(u,v,r=0)=>{
     const [h,x,z]=interp(sections,v)
     const gap=cut==='cape'?-.029:cut==='anaku'?-.022:.067
     const opening=gap+(1-v)**2*(long?.513:cut==='cape'?.019:.021)
     const a=mix(opening,TAU-opening,u)+.101*sin(PI*v)
     const tension=smooth(v)*sin(9*a+v*4+.71*cos(4*a-11*v))
     const f=.009*sin(12*a+v*3)+.005*cos(23*a+sin(5*a)+3*v)+.005*sin(6*a-12*v)+.009*tension
     const front=cos(a)
     const y=h+(.036*sin(3*a+.411)+.069*cos(a)+.019*sin(5*a-.7))*(1-v)**2+.008*tension
     const ease=cut==='anaku'?.028*(1-smooth(v/.57)):0
     const p=V((x+f+ease)*sin(a)+.008*v,y+shoulder(y,a),.008+(z+f+ease)*front)
     const edge=project(p,r+.005+.0027*sin(11*a+5*v)+.004*u)
     const neck=V(.01+.038*sin(a),1.428-.012*cos(a)+.004*sin(2*a),.005+.039*cos(a))
     edge.lerp(neck,smooth((v-.886)/.114))
     return [edge,.968+f*10-.065*(1-smooth(min(u,1-u)*32))-.172*smooth((v-.911)/.089)]
   }
   grid(lining,118,34,(u,v)=>cover(u,v),woven(1.93,1.434-height))
   for(const edge of [0,1])grid(trim,4,34,(u,v)=>cover(edge?1-u*.009:u*.009,v,.003),woven(.016,.681,!!edge))
   grid(trim,99,4,(u,v)=>cover(u,.009+.025*v,.003),woven(1.91,.041))
   if(cut==='anaku'){
     for(let i=0;i<39;i++)grid(light,4,3,(u,v)=>cover((i+.5+.35*(u-v))/39,.036+.031*(u+v),.004),woven(.049,.059))
     for(const t of [.101,.134,.151])grid(trim,98,2,(u,v)=>cover(u,t+.009*v,.003),woven(1.81,.007))
     const disc=cover(0,.493,.014)[0]
     disc.x=.008
     bead(0xb79f79,disc,.035,.035,.007,'plain',23)
     bead(0x9d855e,disc.clone().add(V(0,0,.007)),.019,.019,.003,'plain',19)
     line(0xb99c69,[disc,disc.clone().add(V(-.102,-.109,.026))],.0036,'plain',8)
   }
   if(cut==='cape')for(let i=0;i<99;i++){
      const p=cover((i+.23)/99,.044,.004)[0]
      bead(i%4?0xf0d9ac:0x654e3c,p,.0073,.0082,.0071,'plain',7)
   }
   if(cut==='burnous'){
     const hood=(u,v)=>{
       const a=(u-.5)*PI,t=sin(v*PI)
       const x=.133*sin(a)*(.28+.72*v)
       const y=1.092+.29*v+.023*sin(a)**2
       const z=-.108-.041*cos(a)-.078*t+.017*sin(19*u+v*5)
       return [project(V(x,y,z),.014+.007*sin(19*u+v*5)),.93+.15*cos(19*u+v*5)]
     }
     grid(lining,42,33,hood,woven(.476,.416))
     line(trim,sample(42,t=>hood(t,1)[0]),.0048,'twill')
   }
 }
 if(cut==='saffron'||cut==='patchwork'){
   const tibet=cut==='patchwork',project=envelope(k.group)
   const draped=(u,v,r=0)=>{
     const a=TAU*u-.212
     const high=dist(around(a,1.56),1.35)
     const top=1.134+.282*high
     const low=tibet?.779:.672
     const y=mix(low+.089*cos(a-.981),top,v)
     const x=mix(.24,.203,smooth((y-.84)/.26))+.079*high
     const depth=mix(.187,.145,smooth((y-.78)/.44))+(tibet?.093:.066)*smooth(cos(a))*dist(y-1.026,.199)
     const crease=.0043*sin(4*a+v*11)+.0068*sin(13*a-3*v)+.005*sin(26*v+2*cos(a*2+1))
     const w=1-.587*smooth((y-1.276)/.151)
     const p=V((x+crease)*sin(a)*w+.009,y+shoulder(y,a),.016+(depth+crease)*cos(a))
     const q=project(p,.005+r+crease*.41)
     const corner=smooth((v-.929)/.071)*smooth((high-.902)/.098)
     q.lerp(V(.096,1.391,.008+.074*cos(a)),corner)
     return [q,.982+crease*8]
   }
   grid(lining,112,44,(u,v)=>draped(u,v),woven(1.61,.794,false,true))
   for(const t of tibet?[.018,.33,.623,.941]:[.019,.936])grid(trim,112,3,(u,v)=>draped(u,t+.029*v,.0035),woven(1.61,.027,false,true))
   if(tibet)for(let i=0;i<9;i++){
     grid(trim,4,37,(u,v)=>draped((i+u*.071)/9,v,.003),woven(.021,.77))
   }
 }
 if(name==='zimbabwe')for(let j=0;j<2;j++)for(let i=0;i<66;i++){
   const a=TAU*i/66,r=.074+.016*j
   const y=1.401-.061*(.6+.4*cos(a))*cos(a)-.009*j
   const p=V(.009+r*sin(a),y,.003+(.091+.011*j)*cos(a))
   bead(i%3?0x2b5471:0xe4d4ad,p,.0057,.0059,.0056,'plain',8)
 }
}
function designBorder(cut){return ['huipil','kurta','coat'].includes(cut)}
// Headdress geometry is in the moving coordinate system of the head. A
// hanging scarf gradually returns to the vertical under its own weight.
export function headwear(k){
 const {name,suit,grid,bead,line,sample,interp,tone,hair,cloth,lining,trim,random,head}=k
 const style=suit.hair
 const woven=(width,height,flip=false,wrap=false)=>({width,height,flip,wrap})
 if(['knot','bun','nape','braid'].includes(style)){
   const high=style==='knot'||style==='bun'
   const root=V(.003,high?.067:-.046,high?-.078:-.099)
   const d=high?.045:.034
   for(let j=0;j<13;j++){
     const angle=TAU*j/13
     const path=sample(23,t=>{
       const a=t*TAU
       return root.clone().add(V(d*cos(a),d*sin(a)*sin(angle),d*sin(a)*cos(angle)))
     })
     line(tone(hair).multiplyScalar(.67+.72*random()),path,.0092,'plain',5)
   }
   if(style==='braid'){
     for(const side of [-1,1]){
       const plait=(t,r=0,shift=0)=>{
         const z=-.097-.079*smooth(t*2.8)
         const a=t*TAU*7+shift
         return V(.051*side+.022*side*sin(3*t)+r*cos(a),-.006-.437*t,z+.012*sin(t*5)+r*sin(a))
       }
       for(let j=0;j<3;j++)line(tone(hair).multiplyScalar(.846+.271*j),sample(53,t=>plait(t,.0087,j*TAU/3)),t=>.0117*(1-.49*t),'plain',6)
       line(trim,[plait(.933),plait(.966)],.0146,'twill',10)
     }
   }
 }
 if(['shaved','crop','nape','knot','bun','braid'].includes(style))return
 const scarf=['veil','scarf','gao','coif','wimple'].includes(style)
 const fur=style==='fur',brim=style==='brim',taj=style==='taj',wings=style==='wings'
 const shade=scarf?['coif','wimple'].includes(style)?light:style==='gao'?cloth:lining:
   fur?cloth:brim?0x623d3a:taj?0xa93e2e:style==='cap'?lining:0x262329
 const cap=[
   [.008,.086,.103],[.027,.092,.115],[.049,.096,.115],[.082,.092,.104],
   [.109,.076,.091],[.122,.063,.073],[.13,.048,.051],[.138,.023,.026],[.139,.0004,.0004]
 ]
 const top=(u,v,r=0)=>{
   const a=TAU*u
   const [h,w,d]=interp(cap,v)
   const rise=(fur?.049:brim?.059:wings?.047:taj?.067:style==='scholar'?.017:scarf?-.014:0)*smooth(v*2.21)
   const f=(taj?.0027:.0019)*sin((taj?28:9)*a+v*1.71)+.0018*sin(6*a+v*4)
     +(scarf?.003*sin(13*a+v*7)+.0028*sin(5*a-v*6):0)
   const flare=(fur?.017:brim?.011:wings?.005:scarf?.007:0)*Math.sin(v*PI)
   const y=h+rise+(.038*cos(a)+.006*sin(2*a))*(1-v)**2+(scarf?.01*sin(a+.28)*sin(PI*v):0)
   return [V((w+r+f+flare)*sin(a)-.009*v-(style==='scholar'?.031*v:0),y,-.013+(d+r+f+flare)*cos(a)-.018*v),.968+f*42]
 }
 grid(shade,80,24,(u,v)=>top(u,v),woven(.694,.196,false,true))
 const band=(u,v,r=0)=>top(u,.01+v*(fur?.263:scarf?.076:.174),r+.0023+.0024*sin(PI*v))
 grid(fur?lining:brim?0x4d312c:shade,74,10,(u,v)=>band(u,v),woven(.68,.053,false,true))
 grid(shade,72,4,(u,v)=>{
   const [p]=band(u,0)
   return [p.lerp(V(0,.031,-.012),.436*v),1-.67*v]
 },woven(.68,.044,true,true))
 if(fur||brim){
   const rim=(a,v,r=0)=>{
     const d=.111+r+.008*sin(v*PI)+.0016*cos(41*a+v*5)
     const y=.012+.061*v+.023*cos(a)+.004*sin(a*3+.54)
     return [V(sin(a)*d,y,cos(a)*(d+.016)-.017),.945+.123*cos(57*a+12*v)]
   }
   grid(lining,124,18,(u,v)=>rim(TAU*u,v),woven(.81,.085,false,true))
   for(const t of [0,1])grid(lining,92,4,(u,v)=>{
     const [p,g]=rim(TAU*u,t)
     return [p.lerp(V(0,p.y,-.013),v*.292),g-.227*v]
   },woven(.81,.044,!t,true))
   if(brim)for(let i=0;i<6;i++){
     line(trim,sample(18,v=>top(i/6,.37+.62*v,.001)[0]),.0018,'twill')
   }
   if(fur)for(let i=0;i<162;i++){
     const a=TAU*random(),b=.23+.739*random()
     line(tone(lining).multiplyScalar(.51+random()),sample(5,t=>rim(a-.043*t,b-.224*t,.0023*sin(PI*t))[0]),t=>.0021*(1-.859*t),'plain',3)
   }
 }
 if(wings)for(const s of [-1,1]){
   const wing=(u,v)=>{
     const a=u*TAU,d=.024+.016*v-.032*smooth((v-.846)/.154)
     return [V(s*(.064+.178*v),.061+sin(a)*d-.034*v,-.066+.006*cos(a)-.102*v)]
   }
   grid(shade,13,17,wing,woven(.091,.242,s>0,true))
 }
 if(taj){
   for(let j=0;j<9;j++){
     grid(j%3?light:0xe5d6bc,74,9,(u,v)=>{
       const a=TAU*u,sgn=j<6?1:-1
       const y=.048+.013*(j%6)+.028*sin(a)*sgn+.042*(v-.5)+.021*cos(a)
       const d=.126+.004*sin(3*a+v*4)+.003*sin(PI*v*3)-.065*(y-.088)**2*46+.008*(j>5)
       return [V(d*sin(a),y,-.016+(d+.016)*cos(a)),.941+.069*sin(v*PI*3)]
     },woven(.781,.063,false,true))
   }
 }
 if(scarf){
   const loose=['veil','gao','wimple'].includes(style)
   const length=loose?name==='samarkand'?.719:style==='gao'?.421:.235:style==='coif'?.089:.129
   const inv=head.quaternion.clone().invert()
   const veil=(u,v,r=0)=>{
     const gap=style==='gao'?.602:loose?.957:style==='coif'?1.776:1.269
     const a=mix(gap,TAU-gap,u)+.071*(1-v)+.063*sin(PI*v)
     const f=.005*sin(a*8-v*3)+.0042*cos(a*19+sin(v*3))+.0024*sin(31*a+v*3)
     const broad=.089+(loose?.036:.009)*(1-v)+.009*sin(v*PI)+f
     const y=.051-length*(1-v)+.024*cos(a)+.009*sin(a*3+.89)+.017*sin(a+.18)*(1-v)
     const z=(broad+.021+r)*cos(a)-.02-.012*(1-v)
     const p=V((broad+r)*sin(a),y,z)
     if(style==='veil'||style==='wimple'){
       const h=head.position.y+y
       const t=smooth((1.528-h)/.135)
       const b=mix(1.62,TAU-1.62,u)+.084*cos(u*TAU)
       const span=.127+.041*smooth((1.458-h)/.107)
       const x=(span+r+f)*sin(b)
       const back=.083+.067*smooth((1.451-h)/.124)
       const q=V(x,h,-.019-(back+r+f)*(.639-.361*cos(b)))
       q.sub(head.position).applyQuaternion(inv)
       p.lerp(q,t)
     }
     return [p,.961+f*11]
   }
   grid(shade,81,31,(u,v)=>veil(u,v),woven(.745,length))
   for(const edge of [0,1])line(style==='veil'?trim:shade,sample(36,t=>veil(edge,t,.0018)[0]),.0038,'twill',6)
   if(style==='gao')grid(cloth,48,23,(u,v)=>{
     const a=(u-.5)*2.46
     const w=.108+.029*(1-v)+.003*cos(12*a+v*3)
     const y=-.019-.013*cos(a)-(.139+.032*sin(a))*(1-v)+.008*sin(v*6+2*a)
     return [V(w*sin(a),y,.014+w*cos(a)),.98+.084*sin(v*17-2*cos(a))]
   },woven(.295,.191))
   if(style==='scarf'||style==='wimple'||loose){
     // Several biased folds cross at the temple. Each tucks underneath
     // the next so the wrapped edges follow the head rather than a hoop.
     const folds=style==='wimple'?1:style==='scarf'?2:name==='sanchi'?1:4
     for(let i=0;i<folds;i++){
       const reverse=i===3?-1:1
       grid(shade,76,7,(u,v)=>{
         const a=TAU*u,t=.084+.059*i+.103*v+.079*sin(a+.63)*reverse
         const [p,g]=top(u,t,.002+.0014*i+.003*sin(PI*v))
         return [p,g-.097*cos(PI*v*2)]
       },woven(.587,.041,false,true))
     }
     bead(shade,V(-.013,.029,-.141),.048,.034,.031,'twill',16)
   }
 }
}
