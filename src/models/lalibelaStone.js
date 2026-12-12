// A red, pitted stone. Sparse lichen follows the streaks of runoff and
// rough upper ledges. Detail uses the viewer's existing, mipmapped patina.
export const lalibelaStone=`
  {
    vec3 face=cross(dFdx(atMetres),dFdy(atMetres));
    float horiz=smoothstep(.31,.81,abs(face.y)*inversesqrt(max(1e-20,dot(face,face))));
    vec2 run=mix(vec2(atMetres.x+atMetres.z,atMetres.y),vec2(atMetres.x+.18*atMetres.z,atMetres.z*4.68),horiz);
    vec2 uv=vec2(vMapUv.x*.93-vMapUv.y*.39,vMapUv.x*.39+vMapUv.y*.93);
    float pores=texture2D(patina,uv*2.37+.031*grain).r;
    float flakes=texture2D(patina,uv*5.19+.012*grain).r;
    float pit=smoothstep(.21,.365,.78*pores+.22*flakes);
    float damp=texture2D(patina,run*vec2(.31,.069)+.037*grain+.083*erosion).r;
    float wash=smoothstep(.32,.74,damp+.17*(grain-.52));
    diffuseColor.rgb*=mix(vec3(.53,.53,.51),vec3(1.15,1.1,1.08),pit);
    diffuseColor.rgb*=mix(vec3(.68,.69,.73),vec3(1.12,1.07,1.06),wash);
    float mask=.34*wash+.205*grain+.25*flakes+.205*pores;
    float crown=smoothstep(8.16,10.43,atMetres.y);
    float ochre=smoothstep(.727,.781,mask+.057*crown-.031*horiz-.102*low+.123*(streak-.59));
    float grey=smoothstep(.734,.789,.67*flakes+.33*pores)*crown;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.52,1.85,.75),.52*ochre);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.64+.413,grey*.81);
    diffuseColor.rgb*=1.+.32*horiz*(.6-variation);
  }
`
