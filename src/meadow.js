// The earthwork and its surroundings share one projection. Draw distant
// meadow patches in metres, with the grass scan for the individual tufts.
export const meadow=`
 vec3 pasture(sampler2D grasses,sampler2D patina,vec2 p){
   mat2 axis=mat2(.8,.6,-.6,.8);
   float l=texture2D(patina,axis*p*.0054).r;
   float blades=texture2D(patina,p*.22).r;
   float wet=texture2D(patina,p*.032+.12*l+.025*blades).r;
   vec3 tuft=texture2D(grasses,p/2.51).rgb;
   vec3 coarse=texture2D(grasses,axis*p*.034+.1*wet).rgb;
   float grain=dot(tuft,vec3(.26,.65,.09));
   float coarseGrain=dot(coarse,vec3(.26,.65,.09));
   float hue=smoothstep(.21,.78,.66*wet+.19*l+.15*blades);
   vec3 grass=mix(vec3(.147,.188,.053),vec3(.305,.258,.097),hue);
   return grass*(.45+grain*2.8+coarseGrain*1.42+.27*wet+.16*blades);
 }
`
export function turf(m,stain){
 m.customProgramCacheKey=()=> 'earthwork'
 m.onBeforeCompile=s=>{
   s.uniforms.stain={value:stain}
   s.vertexShader='varying vec3 localPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPoint=position;')
   s.fragmentShader=meadow+'uniform sampler2D stain; varying vec3 localPoint;\n'+s.fragmentShader
    .replace('#include <map_fragment>','diffuseColor.rgb=pasture(map,stain,localPoint.xz);')
    .replace('#include <color_fragment>','diffuseColor.rgb*=mix(vec3(1.),vColor.rgb,smoothstep(.12,1.8,localPoint.y)*.48);')
 }
}
