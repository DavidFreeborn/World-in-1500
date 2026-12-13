import {ShaderChunk} from 'three'
import {stones} from './ground.js'

// Anchor pasture and plain in the same metre grid. Each lattice point picks
// a different portion of the grass scan. The relief follows the same rotation.
export const meadow=stones+`
 uniform sampler2D straw;
 vec3 pasture(sampler2D grasses,sampler2D patina,vec2 p){
   mat2 axis=mat2(.8,.6,-.6,.8);
   float basin=patchwork(patina,axis*p*.0039).r;
   float blades=patchwork(patina,p*.26).r;
   float wet=patchwork(patina,p*.018+basin*.26+.025*blades).r;
   float cover=patchwork(patina,axis*p*.067+.23*wet).r;
   vec3 tuft=patchwork(grasses,p/2.51);
   vec3 reed=patchwork(straw,p*.56);
   float grain=dot(tuft,vec3(.26,.65,.09));
   float stalk=dot(reed,vec3(.26,.65,.09));
   float hue=smoothstep(.23,.77,.25*wet+.48*basin+.16*cover+.11*blades);
   vec3 grass=mix(vec3(.048,.136,.047),vec3(.192,.203,.085),hue);
   return grass*(.4+grain*2.5+stalk*.77+.32*cover+.31*blades);
 }
`
export const pastureNormal=ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv ).xyz','normals(normalMap,vNormalMapUv)')
export function turf(m,stain,straw){
 m.customProgramCacheKey=()=> 'earthwork'
 m.onBeforeCompile=s=>{
   s.uniforms.stain={value:stain}
   s.uniforms.straw={value:straw}
   s.vertexShader='varying vec3 localPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPoint=position;')
   s.fragmentShader=meadow+'uniform sampler2D stain; varying vec3 localPoint;\n'+s.fragmentShader
    .replace('#include <map_fragment>','diffuseColor.rgb=pasture(map,stain,localPoint.xz);')
    .replace('#include <color_fragment>','diffuseColor.rgb*=mix(vec3(1.),vColor.rgb,smoothstep(.12,1.8,localPoint.y)*.76);diffuseColor.rgb*=mix(vec3(1.),vec3(1.34,1.14,.84),smoothstep(0.,6.,localPoint.y));')
    .replace('#include <normal_fragment_maps>',pastureNormal.replaceAll('vNormalMapUv','localPoint.xz/2.51'))
 }
}
