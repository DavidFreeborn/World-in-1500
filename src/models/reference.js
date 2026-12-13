// A 1.70 m scale sculpture in plain clothes. No regional costume or
// attributes. Preserve the low relief of the folds in a single bronze.
import {build as person} from './people.js'
import {DoubleSide} from 'three'
export function build({mat}){
 const figure=person({mat,variant:'person-reference'})
 const surface=mat('bronze',0x9d805f,1,{metalness:.32,roughness:.49,side:DoubleSide})
 figure.traverse(o=>{
   if(!o.isMesh)return
   const cloth=o.material.userData.kind==='twill'
   o.material=surface
   if(!cloth)o.geometry.deleteAttribute('color')
   else{
     const c=o.geometry.attributes.color
     if(c)for(let i=0;i<c.count;i++){
       const t=Math.min(1.11,.47+.51*c.getX(i))
       c.setXYZ(i,t,t,t)
     }
   }
 })
 return figure
}
