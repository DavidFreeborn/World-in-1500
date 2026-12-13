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
    diffuseColor.rgb*=mix(vec3(.73,.71,.68),vec3(1.08,1.06,1.04),pit);
    diffuseColor.rgb*=mix(vec3(.8,.81,.83),vec3(1.09,1.05,1.04),wash);
    float mask=.34*wash+.205*grain+.25*flakes+.205*pores;
    // Vertical tool marks and shallow, broken bedding in the rock court.
    // World-space grain survives on the returns inside each recess.
    float bank=smoothstep(9.9,11.9,max(abs(atMetres.x),abs(atMetres.z)))*(1.-horiz);
    vec2 wall=vec2(atMetres.x+atMetres.z,atMetres.y);
    float bed=texture2D(patina,wall*vec2(.26,1.84)+.043*pores+.086*erosion).r;
    float score=texture2D(detailHeight,wall*vec2(2.6,.48)+vec2(.013*grain,.067*bed)).r;
    float slag=texture2D(detailHeight,axisV*2.17+.025*grain).r;
    float breakLine=(1.-smoothstep(.235,.36,.76*bed+.24*score))*bank;
    float vesicle=(1.-smoothstep(.23,.377,slag*.68+score*.32))*bank*fine;
    float chalk=smoothstep(.49,.661,bed*.39+score*.18+flakes*.23+erosion*.2)*bank;
    diffuseColor.rgb*=1.+bank*(.56+.58*(bed-.5)+.61*(score-.5))-.34*breakLine-.41*vesicle;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.204,.141)*(.71+.68*score),chalk*.41);
    gritH+=bank*fine*(.67*(score-.5)+.89*(bed-.5))-.78*breakLine-.94*vesicle;
    // A muted mineral wash lifts the red cast in the open court.
    diffuseColor.rgb+=bank*vec3(.041,.029,.021)*(.5+.94*bed+.52*score)*(.58+.69*pores);
    float crown=smoothstep(8.16,10.43,atMetres.y);
    float ochre=smoothstep(.727,.781,mask+.057*crown-.031*horiz-.102*low+.123*(streak-.59));
    float grey=smoothstep(.734,.789,.67*flakes+.33*pores)*crown;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.52,1.85,.75),.24*ochre);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.64+.413,grey*.42);
    diffuseColor.rgb*=1.+.32*horiz*(.6-variation);
  }
`
