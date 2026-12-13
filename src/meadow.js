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
   float swale=texture2D(patina,axis*p*.012+vec2(.042*cover,.052*blades)).r;
   float tufts=texture2D(patina,p*.53+vec2(.21*wet,.086*basin)).r;
   grass=mix(vec3(.067,.113,.041),vec3(.215,.192,.089),smoothstep(.21,.72,.52*swale+.48*hue));
   float heath=smoothstep(.52,.78,.42*cover+.25*blades+.33*tufts);
   return mix(grass,vec3(.207,.155,.082),heath)*(.19+grain*2.35+stalk*.92+.34*cover+.38*tufts);

 }
`
export const pastureNormal=ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv ).xyz','normals(normalMap,vNormalMapUv)')
export function turf(m,stain,straw){
 m.userData.occupied={value:0}
 m.customProgramCacheKey=()=> 'earthwork'
 m.onBeforeCompile=s=>{
   s.uniforms.occupied=m.userData.occupied
   s.uniforms.stain={value:stain}
   s.uniforms.straw={value:straw}
   s.vertexShader='varying vec3 localPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPoint=position;')
   s.fragmentShader=meadow+'uniform float occupied; uniform sampler2D stain; varying vec3 localPoint;\n'+s.fragmentShader
    .replace('#include <map_fragment>','diffuseColor.rgb=pasture(map,stain,localPoint.xz);')
    .replace('#include <color_fragment>','diffuseColor.rgb*=mix(vec3(1.),vColor.rgb,smoothstep(.12,1.8,localPoint.y)*.76);vec2 q=abs(localPoint.xz-vec2(26.,-42.));float dry=texture2D(stain,localPoint.xz*.26).r;float yard=1.-smoothstep(0.,3.6,max(q.x-17.,q.y-9.)+dry*2.);float trail=1.-smoothstep(.5,4.,q.x+dry+.27*sin(q.y*.73));float path=trail*smoothstep(-37.,-30.,localPoint.z)*(1.-smoothstep(-24.,-8.,localPoint.z));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.266,.181,.102)*(.49+.84*dry),occupied*max(yard,path));')
    .replace('#include <normal_fragment_maps>',pastureNormal.replaceAll('vNormalMapUv','localPoint.xz/2.51'))
 }
}
