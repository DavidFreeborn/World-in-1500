import * as T from 'three'

// Low relief carved directly against a flared bell. In the profile
// stations the three numbers are height, half width and projection.
// The two cuts in each margin separate the lobes of the vine leaf.
const vine=[
 [0,.22,0],[.19,.28,.09],[.31,.84,.16],[.415,1,.19],
 [.445,.59,.16],[.58,.95,.22],[.69,.82,.29],[.689,.44,.24],
 [.814,.62,.38],[.88,.41,.44],[.868,.16,.43],[.88,.018,.025]
]
const palm=[
 [0,.41,0],[.17,.7,.09],[.31,.87,.14],[.49,.92,.19],
 [.67,.84,.249],[.796,.58,.31],[.834,.39,.276],[.847,.02,.007]
]
export function foliateBell(r,h,mode='vine'){
 const profile=mode==='vine'?vine:palm
 const radius=t=>.965+.174*t+.229*t*t,turn=Math.PI*2
 const positions=[],uv=[],index=[]
 function point(theta,y,d,col,stride){
   const k=positions.length/3
   positions.push(r*d*Math.sin(theta),h*y,r*d*Math.cos(theta))
   uv.push(r*theta*1.2,h*y)
   if(col&&stride)index.push(k-stride-1,k-stride,k,k-stride-1,k,k-1)
 }
 // The rear of each leaf terminates inside the bell so the stone
 // continues behind its lobes and rolled-over tip in raking views.
 const rings=[[-.018,.952],[.001,.983],[.261,radius(.261)],[.54,radius(.54)],
   [.765,radius(.765)],[.924,radius(.924)],[.937,1.387],[.974,1.408],[1.01,1.326]]
 for(let j=0;j<rings.length;j++){
   const [y,d]=rings[j]
   for(let i=0;i<=20;i++)point(i*turn/20,y,d,i,j&&21)
 }
 const blades=8,across=[-1,-.852,-.489,-.14,0,.14,.489,.852,1]
 for(let b=0;b<blades;b++){
   const centre=turn*b/blades
   for(let j=0;j<profile.length;j++){
     const [y,width,projection]=profile[j]
     for(let i=0;i<across.length;i++){
       const t=across[i],u=Math.abs(t),lift=Math.sin(y*Math.PI)
       const s=y+u*width*lift*.086
       const theta=centre+t*width*.376+.022*Math.sin(b*5.3)*lift
       const rib=u===0?.055:u<.18?-.031:u<.45?.006:.042
       const vein=mode==='vine'?.024*Math.sin((s-u*.126)*Math.PI*12):.03*Math.cos(u*Math.PI*4)
       const d=radius(s)-.029+(projection+lift*(rib+vein))*(u===1?0:u<.83?1:.69)
       point(theta,s,d,i,j&&across.length)
     }
   }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geom.setIndex(index);geom.computeVertexNormals()
 return geom
}
