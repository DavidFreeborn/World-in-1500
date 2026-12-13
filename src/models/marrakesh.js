import * as T from 'three'
import {workshop,tau} from './workshop.js'

// The two square stages, with a different sequence of blind and open
// arches on each face. Local z points out from the plane of the masonry.
export function build({mat}){
 const {root,box,cylinder,wall,group,arch,frame,panel,mesh,rand}=workshop(mat,1184)
 const clay=0xcd976c,cut=0xe3b689,shade=0x513426,ivory=0xf5dbb2
 const gold=mat('bronze',0xeab14b,1,{roughness:.32,metalness:.72})
 const faience=[0x2c6461,0x37827d,0x397570,0x286163].map(c=>mat('plain',c,1,{roughness:.3}))
 const brass=mat('bronze',0x9c6330)
 function edge(g,y,r,w){
   for(const [off,extra,h,col] of [[0,.12,.14,clay],[.12,.21,.1,cut],[.31,.27,.26,cut],[.49,.14,.12,clay]])box(g,0,y+off,r,w+2*extra,h,extra*2,col)
 }
 function merlons(g,r,w,n,base,h){
   const step=w/n
   for(let i=0;i<n;i++){
     const x=-w*.5+step*(i+.5)
     const q=(u,v)=>[u*step,h*v]
     const shape=[q(-.39,0),q(.39,0),q(.39,.28),q(.29,.28),q(.29,.56),q(.19,.56),q(.19,.79),q(.09,.79),q(.09,1)]
     panel(g,x,base,r-.42,[...shape,...shape.slice(2).reverse().map(([a,b])=>[-a,b])],.43,cut,.015)
   }
 }
 function grille(g,x,y,r,h,z,open=true){
   arch(g,x,y,z,r,h,.16,cut,open?0x382b21:0xab7149,.22)
   if(open){
     for(let i=-2;i<=2;i++)box(g,x+i*r*.32,y+(h-r)*.5,z+.048,.04,h-r,.05,0x4e3220)
     for(let i=1;i<5;i++)box(g,x,y+i*(h-r)/5,z+.055,2*r,.034,.028,0x5a402e)
   }
   for(const a of [-1,1]){
     const u=x+(r+.092)*a
     cylinder(g,u,y+(h-r*1.22)*.5,z+.135,.092,h-r*1.22,mat('marble',ivory,1.1))
     box(g,u,y+h-r*1.22,z+.14,.3,.22,.26,ivory)
   }
 }
 function fret(g,x,y,z,w,h,n,rows){
   const u=w/n,v=h/rows
   for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
     const s=x-w/2+(i+.5)*u,t=y+j*v
     for(let a of [-1,1]){
       const outline=[[0,0],[.34,.27],[.26,.31],[.48,.49],[.35,.63],[.39,.67],[0,1]]
       const pts=outline.map(([b,c])=>[b*u*a,c*v])
       panel(g,s,t,z,[...pts,...pts.slice().reverse().map(([b,c])=>[b+.079*a,c])],.091,cut,0)
     }
   }
 }
 for(let k=0;k<4;k++){
   const g=group(root,k*tau/4)
   wall(g,12.8,54.91,0,6.4,clay,.39,1.08)
   if(k===0){
     grille(g,0,.02,.93,3.44,6.427)
     box(g,0,1.1,6.525,1.84,2.2,.09,mat('wood',0x603625,1.9))
     for(let i=0;i<15;i++)box(g,-.85+i*.121,1.09,6.58,.016,2.17,.02,0x36251a)
     for(let y of [.3,1,1.9])box(g,0,y,6.6,1.78,.063,.04,brass)
   }
   for(let row=0;row<3;row++){
     const y=[8.4,18.7,29.7][row]
     const variant=(k+row)%4
     const count=[1,2,1,2][variant],x0=(row===0&&k%2)?.81:0
     const w=count===1?4.65:6.42
     frame(g,x0,y+3.23,6.465,w,6.84,.145,.174,cut)
     frame(g,x0,y+3.24,6.44,w+.56,7.38,.085,.11,0xb27853)
     arch(g,x0,y,6.414,w*.429,6.31,.198,cut,0xb57c58,.24)
     for(let i=0;i<count;i++){
       const x=x0+(i-(count-1)/2)*2.44
       grille(g,x,y+.18,.755,count===1?3.8:3.17,6.54)
       if(variant>=2)grille(g,x,y+3.65,.31,1.25,6.54,false)
     }
     if(variant===1||variant===3)for(const side of [-1,1]){
       frame(g,side*4.623,y+3.2,6.45,2.09,6.92,.13,.12,cut)
       fret(g,side*4.623,y+.09,6.449,1.76,6.43,2,4)
     }
   }
   edge(g,38.84,6.4,12.8)
   frame(g,0,44.37,6.46,11.7,8.78,.17,.168,cut)
   for(let i=-1;i<=1;i++){
     const x=i*3.68
     grille(g,x,40.32,1.52,6.77,6.435,false)
     for(let j=-1;j<=1;j+=2)grille(g,x+.73*j,40.5,.51,4.14,6.583,i===0||k===2)
     for(let j=0;j<13;j++){
       const a=j*Math.PI/12
       const o=box(g,x+1.34*Math.cos(a),45.16+1.68*Math.sin(a),6.618,.21,.26,.117,cut)
       o.rotation.z=a
     }
   }
   edge(g,49.41,6.4,12.8)
   box(g,0,51.67,6.414,12.8,2.71,.126,ivory)
   for(let row=0;row<5;row++)for(let j=0;j<24;j++){
     const x=(j-11.5)*12.8/24,y=50.61+row*.532
     const t=box(g,x,y,6.49,.358,.358,.043,faience[Math.floor(rand()*4)])
     t.rotation.z=Math.PI/4
     if((row+j)%2)box(g,x,y,6.523,.135,.135,.027,ivory).rotation.z=Math.PI/4
   }
   edge(g,53.34,6.4,12.8)
   merlons(g,6.4,12.8,10,54.76,1.62)
   wall(g,7,11.56,54.67,3.5,clay,.32,.88)
   frame(g,0,60.48,3.53,6.29,9.32,.137,.18,cut)
   for(let i=-1;i<=1;i++)grille(g,i*1.84,56.13,.67,2.8,3.54,i===0)
   fret(g,0,59.03,3.555,5.86,5.85,5,4)
   edge(g,65.52,3.5,7)
   merlons(g,3.5,7,8,66.06,1.09)
 }
 box(root,0,54.73,0,12.65,.32,12.65,clay)
 box(root,0,66.14,0,6.92,.19,6.92,clay)
 const dome=new T.SphereGeometry(1,192,28,0,tau,0,Math.PI/2)
 const p=dome.attributes.position
 for(let i=0;i<p.count;i++){
   const a=Math.atan2(p.getX(i),p.getZ(i)),r=2.85+.073*Math.cos(24*a)
   p.setXYZ(i,r*p.getX(i),3.47*p.getY(i),r*p.getZ(i))
 }
 dome.computeVertexNormals()
 mesh(root,dome,mat('stone',ivory,1.22),0,66.2,0)
 cylinder(root,0,73.16,0,.076,7.68,brass)
 for(const [y,r] of [[70.92,1.14],[73.025,.81],[74.61,.61],[75.75,.335]]){
   mesh(root,new T.SphereGeometry(r,40,25),gold,0,y,0)
   for(let a of [-1,1])cylinder(root,0,y+a*r*.915,0,r*.46,.085,gold)
 }
 return root
}
