import * as T from 'three'
import {workshop,tau} from './workshop.js'

// The east portal faces the viewer. The north side has three lights.
export function build({mat}){
 const {root,group,wall,rock,box,panel,cylinder,arch,frame}=workshop(mat,1240)
 const stone=0xeadac1,trim=0xd5b491,red=0xb67960
 const ivory=mat('marble',0xeedebe,2.4),dark=0x312923
 const outer=20.6,inside=8.93,tower=3.72
 const t=Math.tan(tau/16),rr=outer/Math.cos(tau/16)
 function band(g,r,y,d,w,c=trim){box(g,0,y,r-d*.41,2*t*(r+d*.19),d,d*1.34,c)}
 function window(g,x,y,z,n,w){
   const archH=n===1?2.51:3.38
   arch(g,x,y,z,w*.5,archH,.18,trim,dark,.42)
   arch(g,x,y,z+.099,w*.5+.23,archH+.29,.09,stone,null,.42)
   if(n>1){
     for(let j=0;j<n;j++)arch(g,x+w*((j+.5)/n-.5),y+.13,z+.06,w/(2*n)-.09,archH-1.22,.072,stone,0x2f241e)
     for(let i=1;i<n;i++){
       const b=x+w*(i/n-.5)
       cylinder(g,b,y+.88,z+.186,.081,1.64,ivory)
       for(let v of [.105,1.68])box(g,b,y+v,z+.18,.23,.135,.25,stone)
     }
     for(const [r,d,c] of [[.281,.16,ivory],[.185,.187,rock(dark)]]){
       cylinder(g,x,y+2.63,z+d,r,.08,c,20).rotation.x=tau/4
     }
   }
   for(const a of [-1,1]){
     const u=x+a*(w*.5+.36)
     cylinder(g,u,y+.86,z+.131,.091,1.72,ivory)
     box(g,u,y+1.73,z+.13,.29,.15,.33,trim)
   }
   box(g,x,y-.087,z+.12,w+.98,.18,.43,stone)
 }
 for(let i=0;i<8;i++){
   const side=group(root,i*tau/8)
   const back=group(side,Math.PI)
   wall(side,outer*t*2,20.5,0,outer,stone,.43,1.101)
   wall(back,inside*t*2,20.5,0,-inside,0xe7d7bb,.427,1.04)
   for(const s of [side,back]){
     const out=s===side,z=out?outer:-inside,r=Math.abs(z)
     for(let [y,d] of [[9.47,.19],[9.65,.12],[20.04,.16],[20.29,.23]])box(s,0,y,z,r*t*2+.05,d,d*1.77,trim)
     window(s,0,12.4,z+.015,out&&i===2?3:2,out&&i===2?3.11:2.39)
     if(out&&i!==0&&i!==4)window(s,0,4.03,z+.021,1,1.14)
     if(!out){
       for(let sign of [-1,1])box(s,sign*2.64,7.61,z+.02,.25,.42,.66,trim)
       if([0,2,5].includes(i))arch(s,0,.02,z+.02,1.4,4.54,.27,red,dark,.41)
       else window(s,0,3.4,z+.02,1,1.21)
     }
   }
   // The top walk is an annular octagon, open to the court.
   for(let j=0;j<9;j++){
     const z=inside+(j+.5)*(outer-inside)/9,d=(outer-inside)/9
     const m=panel(side,0,20.5,0,[[-(z-d/2)*t,z-d/2],[(z-d/2)*t,z-d/2],[(z+d/2)*t,z+d/2],[-(z+d/2)*t,z+d/2]],.11,0xcab297,0)
     m.rotation.x=tau/4
   }
   const turret=group(side,tau/16,outer,outer*t)
   for(let j=0;j<8;j++){
      const f=group(turret,j*tau/8)
      wall(f,tower*t*2,24,0,tower,stone,.438,1.06)
      for(const [y,d] of [[3.49,.28],[3.74,.23],[9.47,.19],[9.65,.12],[23.68,.13],[23.86,.22]])band(f,tower,y,d,tower*t*2)
      for(let q=0;q<10;q++)band(f,tower+(10-q)*.039,.175+q*.34,.348,0,stone)
      if([0,1,7].includes(j)){
        for(let k=0;k<3;k++){
          const y=5.75+6.41*k+(j===0?0:j===1?1.2:-1.18)
          frame(f,0,y,tower,.43,1.49,.115,.14,trim)
          box(f,0,y,tower+.021,.222,1.267,.059,dark)
        }
      }
   }
   cylinder(turret,0,23.912,0,tower/Math.cos(tau/16),.165,rock(0xcdb799),8).rotation.y=tau/16
   if(i===4)arch(side,0,.04,outer+.02,1.37,4.63,.37,trim,dark,.4)
 }
 const z=outer
 arch(root,0,1.17,z+.018,1.76,5.67,.38,red,dark,.46)
 box(root,0,2.99,z+.069,3.12,3.62,.13,mat('wood',0x533827,2))
 frame(root,0,3,z+.22,3.74,4.21,.23,.38,red)
 for(let j=-6;j<7;j++)box(root,.235*j,2.99,z+.14,.019,3.5,.029,0x251d18)
 for(let s of [-1,1]){
   const x=s*2.71
   cylinder(root,x,4.01,z+.39,.432,5.4,rock(red),28)
   for(let j=0;j<18;j++)cylinder(root,x+.425*Math.cos(j*tau/18),4.02,z+.39+.425*Math.sin(j*tau/18),.04,5.18,rock(trim),8)
   for(let y of [1.37,6.7])for(let k=0;k<3;k++)box(root,x,y+.15*k,z+.25,1.01+.115*k,.161,1.17,red)
 }
 for(let j=0;j<4;j++)box(root,0,7.16+.14*j,z+.26,6.58+.09*j,.15,.88,red)
 panel(root,0,7.62,z,[[0,2.09],[-3.41,0],[3.41,0]],.54,trim)
 for(const sign of [-1,1])box(root,sign*1.72,8.74,z+.48,4.29,.32,.76,red).rotation.z=-sign*.54
 for(let i=0;i<7;i++)box(root,0,(i+.5)*.172,z+1.79-.16*i,5.38,.172,3.62-.32*i,stone)
 return root
}
