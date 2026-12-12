// Anonymous scale figures. The 1.70 m standard includes clothing and headwear.
// Garment analogies and their geographic limits are documented in the atlas.
import * as T from 'three'

export function build({mat,variant}){
 const id=variant.replace('person-','')
 const group=new T.Group()
 const maya=id==='chichen', japan=id==='kyoto',egypt=id==='giza',italy=id==='pisa',india=id==='delhi'
 const skin={chichen:0x985932,kyoto:0xc08665,giza:0x9d6345,delhi:0x986044,pisa:0xca8766}[id]
 const cloth={chichen:0xe3d6b3,kyoto:0x3e3839,giza:0x466973,delhi:0x984629,pisa:0x78313a}[id]
 const trim={chichen:0x803b2b,kyoto:0x977445,giza:0xb57737,delhi:0xe5b767,pisa:0x322328}[id]
 const hair=0x281c18,shoes=0x492e23
 const fabric=c=>mat('plain',c,.2,{roughness:.94})
 function add(g,c,x=0,y=0,z=0){
   const o=new T.Mesh(g,fabric(c));o.position.set(x,y,z);group.add(o);return o
 }
 function oval(c,x,y,z,w,h,d,r=0){
    const o=add(new T.SphereGeometry(1,16,12),c,x,y,z)
    o.scale.set(w,h,d);o.rotation.z=r;return o
 }
 // Successive elliptical sections: altitude, radii, horizontal offset, depth,
 // amount of cloth fluting, slope of drape across shoulders, slope to front.
 function loft(c,rows,N=36,fold=13){
   const p=[],idx=[],uv=[]
   for(let j=0;j<rows.length;j++){
     const [h,w,d,x=0,z=0,f=0,sl=0,pitch=0]=rows[j]
     for(let i=0;i<=N;i++){
       const t=2*Math.PI*i/N
       const dx=Math.sin(t),dz=Math.cos(t)
       const dr=f*(Math.sin(t*fold+h*2)+.32*Math.cos(t*(fold+3)+h*5)+.31*Math.sin(3*t-h))
       p.push(x+dx*(w+dr),h+dx*sl+dz*pitch,z+dz*(d+dr))
       uv.push(i/N,h)
       if(i<N&&j){
          const k=j*(N+1)+i
          idx.push(k-N-1,k-N,k,k,k-N,k+1)
       }
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);g.computeVertexNormals()
   return add(g,c)
 }
 function pipe(c,a,b,r,s=r){
   const u=new T.Vector3(...a),v=new T.Vector3(...b)
   const m=add(new T.CylinderGeometry(s,r,u.distanceTo(v),12),c)
   m.position.copy(u).lerp(v,.5)
   m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())
 }
 for(const sign of [-1,1]){
    const x=sign*.108,z=sign*.048, bare=maya||japan
    const leg=bare?skin:italy?0x382127:0xcab689
    oval(shoes,x,.025,z+.058,.056,.023,.148,-.03)
    oval(bare?skin:shoes,x,.053,z+.054,.051,.044,.119)
    if(bare)oval(shoes,x,.075,z+.083,.054,.024,.017)
    loft(leg,[
      [.052,.033,.045,x,z],[.127,.033,.041,x,z],[.19,bare?.037:.054,.043,x,z],
      [.36,.057,.063,x,z-.01],[.492,.054,.056,x,z+.01],
      [.59,.059,.067,x,z+.01],[.79,.076,.084,x*.73,.2*z],[.891,.084,.104,x*.72]
    ],20)
 }
 // Undergarment and tunic.
 const hem=maya?.671:italy?.208:india?.265:.14
 loft(cloth,[
   [hem,.25,.194,0,0,.021],[hem+.044,.247,.195,0,0,.021],
   [.76,.208,.158,0,0,.013],[.948,.158,.133,0,0,.01],[1.091,.151,.117,0,0,.005],
   [1.247,.182,.12,0,0,.006],[1.36,.19,.102,0,0,.007],[1.395,.132,.094],[1.434,.069,.069]
 ],64)
 loft(trim,[[hem+.022,.25,.197,0,0,.021],[hem+.041,.249,.197,0,0,.021]],64)
 if(!japan&&!maya){
    loft(italy?0x321f16:trim,[[.937,.171,.14,0,0,.006],[.979,.167,.135,0,0,.005],[1.009,.163,.135,0,0,.006]],64)
    for(let i=0;i<7;i++)oval(trim,.004,1.04+.047*i,.123,.009,.008,.009)
    for(const s of [-1,1])pipe(trim,[s*.074,1.404,.063],[0,1.296,.126],.012)
 }
 for(const s of [-1,1]){
   const arm=maya?0xece4ca:cloth
   const x=s*.179
   const hand=s*.112
   const w=maya?.047:japan?.099:italy?.094:.063
   const d=maya?.042:japan?.132:italy?.131:.076
   loft(arm,[
     [.964,w,d,hand,.154,.001],[1.046,w*1.11,d,hand*1.33,.118,.009],
     [1.114,w*1.1,d,x*1.22,.031,.006],[1.23,.074,.082,x*1.16,.012,.004],
     [1.33,.083,.087,x,.012,.005],[1.38,.047,.058,x*.89],[1.392,.02,.026,x*.82]
   ],32,7)
   if(!maya)loft(trim,[[.965,w+.005,d+.004,hand,.155,.003],[.998,w+.01,d+.007,hand*1.133,.141,.006]],32,7)
   pipe(skin,[hand,1.01,.153],[s*.058,.964,.201],.037,.03)
   oval(skin,s*.041,.951+s*.008,.199,.067,.029,.033,s*.16)
   oval(skin,s*.028,.974,.223,.039,.013,.01,s*.58)
   for(let k=0;k<4;k++)oval(skin,s*.013,.928+.012*k,.218,.036,.007,.012,s*.21)
 }
 if(japan||maya){
   const c=maya?0xece4ca:0x83613e
   loft(c,[
     [.794,.214,.17,0,0,.01,.026,-.005],[1.07,.219,.147,0,0,.008,.08,.028],
     [1.29,.215,.145,0,0,.007,japan?.115:.016],[1.414,.131,.101,0,0,.004,.016]
   ],64)
   loft(trim,[[.811,.218,.176,0,0,.01,.029,-.002],[.832,.218,.175,0,0,.01,.034,-.002]],64)
   pipe(trim,[-.138,1.386,.104],[-.034,1.28,.166],.018)
   pipe(trim,[-.034,1.28,.166],[.094,1.16,.165],.018)
   if(maya){
     for(const s of [-1,1])oval(cloth,s*.163,1.382,.054,.037,.043,.058)
     for(let i=0;i<8;i++)pipe(trim,[-.042+.012*i,.83,.192],[-.043+.012*i,.54,.182],.008)
   }
 }
 // Head, profile, lips and brow line.
 pipe(skin,[0,1.34,0],[0,1.531,.013],.063,.056)
 loft(skin,[
   [1.451,.027,.032,0,.052],[1.465,.052,.059,0,.042],[1.492,.068,.074,0,.024],
   [1.53,.077,.089,0,.012],[1.57,.079,.095,0,.006],[1.617,.077,.088,0,0],
   [1.646,.065,.073],[1.667,.039,.05],[1.674,.001,.002]
 ],32)
 oval(skin,0,1.536,.101,.013,.031,.016)
 oval(skin,0,1.519,.109,.018,.012,.012)
 oval(0x844a39,0,1.495,.098,.023,.004,.005)
 for(const s of [-1,1]){
    oval(skin,.078*s,1.532,.008,.014,.023,.013)
    oval(0x3c2922,.033*s,1.551,.093,.015,.004,.004)
    oval(hair,.033*s,1.562,.093,.018,.0035,.004,-s*.105)
 }
 if(!japan){
   oval(hair,0,1.61,-.014,.085,.076,.097)
   oval(hair,0,1.571,-.038,.081,.076,.076)
 }
 if(india||egypt){
   oval(0xf7f1e1,0,1.642,-.012,.122,.086,.126)
   for(let i=0;i<5;i++){
     const a=add(new T.TorusGeometry(.099-i*.002,.025,9,32),i%2===0?0xe2d6be:0xfaf0dc,0,1.608+i*.017,-.008)
     a.rotation.set(Math.PI/2+.122,.13*(i%2?1:-1),0)
   }
   oval(hair,0,1.468,.06,.065,.056,.049)
   for(const s of [-1,1]){
     oval(hair,.056*s,1.49,.055,.023,.038,.023,-s*.33)
     oval(hair,.017*s,1.504,.098,.023,.007,.008,-s*.23)
   }
 }else if(italy){
   for(let i=0;i<18;i++){
      const theta=1.1+4.1*i/17
      oval(hair,.074*Math.sin(theta),1.523,.08*Math.cos(theta)-.012,.021,.056,.02)
   }
   oval(0x3d2227,0,1.638,0,.116,.059,.119,.103)
   oval(0x352322,0,1.605,0,.094,.029,.11)
 }else if(maya){
   oval(hair,0,1.684,-.041,.037,.05,.047)
   oval(trim,0,1.609,-.003,.088,.02,.106)
 }
 const bounds=new T.Box3().setFromObject(group,true)
 group.scale.setScalar(1.70/(bounds.max.y-bounds.min.y))
 group.position.y=-bounds.min.y*group.scale.y
 return group
}
