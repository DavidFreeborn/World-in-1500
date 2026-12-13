import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unpack} from '../src/decode.js'
import {build,profile} from '../src/models/sanchi.js'
import {addHand} from '../src/models/hand.js'

test('Sanchi has one paving surface at each sample around the path, stair and terrace',()=>{
  // Index horizontal triangle projections in quarter-metre cells.
  const B=profile.terrace,T=profile.at(B)+1.753,F=T+B*.2,G=F+2.9,land=.071,end=land+25*.4318/(F+1.112)
  const cells=new Map()
  const key=(x,z)=>Math.floor(x*4)*1e4+Math.floor(z*4)
  build({mat:()=>null}).traverse(o=>{
   if(!o.geometry)return
   const g=o.geometry,p=g.attributes.position.array,a=g.index.array
   for(let i=0;i<a.length;i+=3){
     const A=a[i]*3,M=a[i+1]*3,C=a[i+2]*3
     const x=p[A],z=p[A+2],y=p[A+1]
     if(Math.hypot(x,z)<16.3||Math.hypot(x,z)>25.5||y>B+.13)continue
     const u=p[M]-x,v=p[M+2]-z,w=p[C]-x,t=p[C+2]-z
     const D=v*w-u*t
     if(Math.abs(D)<1e-8)continue
     const tri={x,z,u,v,w,t,D,y,h:p[M+1]-y,k:p[C+1]-y}
     for(let px=Math.floor(4*(x+Math.min(u,w,0)));px<=4*(x+Math.max(u,w,0));px++)
      for(let pz=Math.floor(4*(z+Math.min(v,t,0)));pz<=4*(z+Math.max(v,t,0));pz++){
       const i=px*1e4+pz
       if(!cells.has(i))cells.set(i,[])
       cells.get(i).push(tri)
      }
   }
  })
  let rays=0,clashes=0,holes=0,clear=1e6
  function ray(X,Z,goal){
    ++rays
    const ys=[]
    for(const {x,z,u,v,w,t,D,y,h,k} of cells.get(key(X,Z))??[]){
      const dx=X-x,dz=Z-z
      const a=(w*dz-t*dx)/D,b=(v*dx-u*dz)/D
      if(a<0||b<0||a+b>1)continue
      const height=y+a*h+b*k
      if(Math.abs(height-goal)<.062)ys.push(height)
    }
    if(ys.length>1){
      ys.sort((a,b)=>b-a)
      if(ys[0]-ys[1]<.003)clashes++
    }else if(!ys.length)holes++
    if(goal===.066&&ys.length)clear=Math.min(clear,ys[0]+.005)
  }
  for(let i=0;i<2048;i++){
   const a=2*Math.PI*((i+.419)/2048-.5),c=Math.cos(a),s=Math.sin(a)
   for(let j=0;j<13;j++){
     const f=(j+.472)/13
     const r=Math.abs(a)<end?F+2.29:F+.054
     const q=r+(G-r-.17)*f
     const top=T-1.706+1.587*f
     ray(q*s,q*c+1.524*Math.max(0,c)**2*f,.066)
     ray(top*s,top*c,B)
     if(Math.abs(a)<end){
       const h=B*(25-Math.max(0,Math.floor((Math.abs(a)-land)*25/(end-land))))/25
       // Select only the exposed step, outside the rising inner masonry.
       const start=F-.2*h+.095
       const k=start+(F+2.096-start)*f
       ray(k*s,k*c,h)
     }
   }
  }
  assert.equal(rays,58123)
  assert.equal(clashes,0)
  assert.equal(holes,0)
  assert.ok(clear>=.049)
})

test('The sculpted hands have one open wrist and a continuous surface through every finger',()=>{
  for(const pose of ['teach','raise','give','drop','rest','lap','prayer'])for(const k of [-1,1])for(const detail of [false,true]){
   const data={p:[],uv:[],colour:[],indices:[]}
   addHand({data,c:{r:1,g:1,b:1}},[0,0,0],k,pose,1,detail,[[.1,-.7,0,.21]])
   const ix=data.indices,P=data.p,edges=new Map(),V=P.length/3
   assert.ok(P.every(Number.isFinite))
   const edge=(a,b)=>{ const id=Math.min(a,b)*V+Math.max(a,b); const n=edges.get(id)||[0,0];edges.set(id,[n[0]+1,n[1]+Math.sign(a-b)]) }
   for(let j=0;j<ix.length;j+=3){
     const [a,b,c]=ix.slice(j,j+3)
     edge(a,b); edge(b,c); edge(c,a)
   }
   const open=[...edges].filter(([,a])=>a[0]===1)
   const reversed=[...edges].filter(([,a])=>a[0]===2&&a[1]!==0)
   const broad=[...edges].filter(([,a])=>a[0]>2)
   const boundary=open.filter(([j])=>Math.floor(j/V)<V-open.length)
   const triangles=Array.from({length:V},()=>[])
   for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++)triangles[ix[i+j]].push([ix[i+(j+1)%3],ix[i+(j+2)%3]])
   let isolated=[]
   for(let i=0;i<V-open.length;i++){
    const fan=triangles[i],seen=new Set([fan[0][0]])
    let next=fan[0][1]
    while(!seen.has(next)){seen.add(next);next=fan.find(p=>p[0]===next)?.[1];if(next===undefined)break}
    if(seen.size!==fan.length)isolated.push(i)
   }
   assert.equal(isolated.length,0,pose+' isolated singularities')
   assert.equal(boundary.length,0,pose+' open contours')
   assert.equal(reversed.length,0,pose+' inconsistent orientation')
   assert.equal(broad.length,0,pose+' nonmanifold edges')
   assert.equal((2*V-ix.length/3-open.length)/2,pose==='teach'?-1:1,pose+' genus')
  }
})

test('Gonbad has continuous masonry across the junction of the two entrance vaults',async()=>{
  const parts=await unpack(readFileSync('public/models/gonbad.bin'))
  // Look through a 2.37 m wide rectangle at the rear of the outer arch.
  // Exclude the rest of the tower so the opposite wall cannot hide a gap.
  const scale=400,width=948,height=618
  for(const slope of [0,-.35,.35]){
    const seen=new Uint8Array(width*height)
    for(const {pos:p,index} of parts){
      const X=i=>(p[i]+(p[i+2]-6.462)*slope+1.185)*scale-.5
      const Y=i=>(p[i+1]-4.235)*scale-.5
      for(let i=0;i<index.length;i+=3){
        const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
        if(Math.min(p[a+2],p[b+2],p[c+2])<5.78)continue
        const x=X(a),u=X(b)-x,w=X(c)-x,y=Y(a),v=Y(b)-y,t=Y(c)-y
        const d=u*t-v*w
        if(Math.abs(d)<1e-9)continue
        const left=Math.max(0,Math.ceil(x+Math.min(0,u,w)))
        const right=Math.min(width-1,x+Math.max(0,u,w))
        const bottom=Math.max(0,Math.ceil(y+Math.min(0,v,t)))
        const top=Math.min(height-1,y+Math.max(0,v,t))
        for(let j=bottom;j<=top;j++)for(let k=left;k<=right;k++){
          const l=((k-x)*t-(j-y)*w)/d,m=((j-y)*u-(k-x)*v)/d
          if(l>=-1e-8&&m>=-1e-8&&l+m<=1+1e-8)seen[j*width+k]=1
        }
      }
    }
    assert.equal(seen.indexOf(0),-1,'Light through vault at slope '+slope)
  }
})
