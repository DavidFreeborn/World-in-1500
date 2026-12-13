// A monochrome cast of a standing scale figure, 1.70 m including hair.
// Retain the underlying form and omit colour, embroidery and skin textures.
import {build as person} from './people.js'
export function build({mat}){
 const figure=person({mat,variant:'person-chichen'})
 const surface=mat('bronze',0x896b48,1,{metalness:.42,roughness:.51})
 figure.traverse(o=>{
   if(!o.isMesh)return
   o.material=surface
   o.geometry.deleteAttribute('color')
 })
 return figure
}
