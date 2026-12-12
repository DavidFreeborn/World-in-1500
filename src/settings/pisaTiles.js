// Curved terracotta covers bridge the edges of adjacent flat pans.
// Geometry runs from the eave to the ridge. A second coordinate follows
// distance up the slope so the joins stay perpendicular to the fall.
import * as T from 'three'

const {cos,sin,hypot,abs}=Math
const step=.344,course=.39

function fabric(){
  const p=[],uv=[],idx=[],kind=[]
  function put(x,y,z,u,v,k){
    const i=kind.length
    p.push(x,y,z)
    uv.push(u,v)
    kind.push(k)
    return i
  }
  function rect(a,b,c,d){idx.push(a,b,c,a,c,d)}
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('tile',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('cover',new T.Uint8BufferAttribute(kind,1))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  return {put,rect,finish}
}

export function tilePlane(width,run,rise,hip=false){
  const {put,rect,finish}=fabric()
  const n=Math.ceil(width/step),w=width/n
  const l=hypot(run,rise),s=rise/l,c=run/l
  const a=width/2
  // A flat tile between neighbouring ridges. The edge of each curved
  // piece has a narrow lip and a shaded hollow underneath at the eave.
  const profile=[[0,0],[.244,0],[.26,.033],[.351,.069],[.5,.083],
                 [.649,.069],[.74,.033],[.756,0],[1,0]]
  for(let i=0;i<n;i++){
    let prev
    const r=(.5+.5*sin(67.44*i+12.89))*.013
    for(const [t,h] of profile){
      const x=w*(i+t)-a
      const length=hip?l*Math.min(1,(a-abs(x))/run):l
      function point(d,depth,mode=1){
        const u=depth+.036
        return put(x,u*c+d*s,u*s-d*c,i+t,d/course,mode)
      }
      const vertex=[
        point(-r,h),point(length,h),
        point(-r,h,3),point(-r,h-.028,3),
        point(.083,-.025,4),point(-r,h-.028,4)
      ]
      if(prev){
        rect(prev[0],vertex[0],vertex[1],prev[1])
        rect(prev[3],vertex[3],vertex[2],prev[2])
        rect(prev[4],vertex[4],vertex[5],prev[5])
      }
      prev=vertex
    }
  }
  return finish()
}

// Round capping on the hip, continuing up to the ridge.
export function tileRidge(a,b,r=.121){
  const {put,rect,finish}=fabric()
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz)
  const d=hypot(dx,dz),sx=dz/d,sz=-dx/d
  let prev
  for(let j=0;j<=7;j++){
    const angle=(j/7-.5)*3.83
    const x=r*(sx*sin(angle)-dx/d*dy/l*cos(angle))
    const z=r*(sz*sin(angle)-dz/d*dy/l*cos(angle))
    const y=r*d/l*cos(angle)
    const m=put(a[0]+x,a[1]+y,a[2]+z,j/7,0,3)
    const n=put(b[0]+x,b[1]+y,b[2]+z,j/7,l/course,3)
    if(prev)rect(prev[1],n,m,prev[0])
    prev=[m,n]
  }
  return finish()
}

// Follow each of the curved roof sectors of the baptistery. These
// terracotta rows narrow towards the lantern, between the stone ribs.
export function tileDome(g,profile,n){
  const uv=[],kind=[]
  let l=0
  for(let i=0;i<profile.length;i++){
    if(i)l+=hypot(profile[i][0]-profile[i-1][0],profile[i][1]-profile[i-1][1])
    for(let j=0;j<=n;j++){
      uv.push(j*21/n,l/course)
      kind.push(2)
    }
  }
  g.setAttribute('tile',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('cover',new T.Uint8BufferAttribute(kind,1))
  return g
}

export const tileSurface=`
  // Coordinates are in courses. Fade narrow joints and isolated colour
  // changes at distance before they become smaller than a screen pixel.
  vec2 grid=vMapUv/vec2(.12728,.1443);
  vec2 span=fwidth(grid);
  if(tileKind>.5){
    float x=abs(fract(grid.x)-.5);
    float cover=1.-smoothstep(.21,.257,x);
    float piece=floor(grid.x+.5*(1.-cover));
    vec2 seed=slip(vec2(piece,18.715));
    float v=grid.y+.121*seed.y+.078*cover+.013*(grain-.5);
    vec2 fired=slip(vec2(piece,floor(v)+.341));
    float retain=1.-smoothstep(.245,.824,max(span.x,span.y));
    float row=fract(v);
    float lap=1.-smoothstep(.003,.039+span.y*.55,min(row,1.-row));
    float edge=1.-smoothstep(.005,.045+span.y*.38,1.-row);
    float shade=1.-smoothstep(.016,.075+span.x*.34,abs(x-.247));
    vec3 wash=mix(vec3(.81,.62,.57),vec3(1.29,1.44,1.47),fired.x);
    wash*=.936+.149*fired.y;
    wash*=1.-.41*lap+.244*edge;
    if(tileKind<2.5)wash*=1.-.347*shade;
    if(tileKind>1.5&&tileKind<2.5)wash*=1.+cover*(.211-.664*(x*2.));
    if(tileKind>3.5)wash*=.225;
    diffuseColor.rgb*=mix(vec3(.986,.961,.958),wash,retain);
  }
`
