// A Constantinopolitan brick and lime bed each take about half the rise.
// Integrate subpixel joints to their mean coverage at a distance.
export const byzantine=`
  vec2 bond=vec2(faceNormal.x>faceNormal.z?atMetres.z:atMetres.x,atMetres.y);
  vec2 span=max(fwidth(bond),vec2(.0001));
  float ripple=.01*(pocket-.48)+.014*(erosion-.44)+.022*(sediment-.5)+.005*(reliefH-.5);
  float lift=(bond.y+ripple+.006*sin(bond.x*.64+erosion))/.098;
  float j=floor(lift);
  vec2 rowRand=slip(vec2(j,1.77));
  float width=.373+.042*rowRand.x;
  float along=(bond.x+.063*sin(.79*bond.x+j)+ripple*.84)/width+.5*mod(j,2.)+.23*rowRand.y;
  vec2 kiln=slip(vec2(floor(along),j));
  float a=.098*abs(fract(lift)-.49)-.022+.005*(kiln.x-.5);
  float b=width*abs(fract(along)-.5)-.5*width+.013;
  float upright=1.-smoothstep(.43,.89,faceNormal.y);
  float perp=mix(smoothstep(-.003-span.x*.5,.004+span.x*.5,b),.067,smoothstep(.024,.14,span.x));
  float across=mix(smoothstep(-.003-span.y*.5,.004+span.y*.5,a),.55,smoothstep(.033,.086,span.y));
  float lime=mix(.59,max(perp,across),upright);
  float firing=(kiln.x-.5)*upright*(1.-smoothstep(.027,.104,span.y));
  float crust=smoothstep(.498,.685,.35*erosion+.25*freckles+.18*cloud+.16*grain+.17*sediment);
  vec3 terracotta=vec3(.88,.716,.68)+firing*vec3(.41,.39,.34);
  vec3 joint=vec3(1.115,1.27,1.32)*(.78+.43*runoff);
  vec3 bondTint=mix(terracotta,joint,lime);
  diffuseColor.rgb*=mix(bondTint,vec3(1.31,1.59,1.67),crust*.69);
  diffuseColor.rgb*=.79+.39*sediment+.22*(streak-.48);
  gritH+=upright*fine*(1.-crust*.72)*(.44*kiln.y-2.18*lime);
`
export const leadSheet=`
  // Broad, chalky oxidation and much finer runnels cross the bays.
  float bloom=smoothstep(.19,.68,.39*erosion+.24*runoff+.25*streak+.12*pocket);
  float oxide=smoothstep(.36,.67,.52*sediment+.23*freckles+.25*cloud);
  diffuseColor.rgb*=mix(vec3(.59,.665,.76),vec3(1.092,1.132,1.154),bloom);
  diffuseColor.rgb*=.81+.31*oxide+.13*grain;
  gritH+=.61*(bloom-.5)+.37*(oxide-.5);
`
