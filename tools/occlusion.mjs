// Parallel-ray visibility over a Fibonacci sphere. The temporary depth buffers
// live only on the build machine. Accumulate cosine-weighted sky at every vertex.
export function bakeLight(batches,extent,centre,samples=48){
 const width=1152,depth=new Float32Array(width*width),scale=(width-6)/extent
 for(const b of batches){
   b.screen=new Float32Array(b.pos.length)
   b.lit=new Float32Array(b.pos.length/3)
   b.total=new Float32Array(b.lit.length)
 }
 for(let k=0;k<samples;k++){
   const t=k*Math.PI*(3-Math.sqrt(5)), h=1-2*(k+.5)/samples
   const r=Math.sqrt(1-h*h), a=Math.cos(t), d=Math.sin(t), nx=a*r,nz=d*r
   depth.fill(-Infinity)
   for(const {pos,screen:q,index} of batches){
     for(let i=0;i<pos.length;i+=3){
        const x=(pos[i]-centre.x)*scale,y=(pos[i+1]-centre.y)*scale,z=(pos[i+2]-centre.z)*scale
        q[i]=d*x-a*z+width/2
        q[i+1]=y*r-h*(a*x+d*z)+width/2
        q[i+2]=nx*x+h*y+nz*z
     }
     for(let i=0;i<index.length;i+=3){
       const A=index[i]*3,B=index[i+1]*3,C=index[i+2]*3
       const x=q[A],y=q[A+1],z=q[A+2]
       const bx=q[B],by=q[B+1],cx=q[C],cy=q[C+1]
       let u=bx-x,v=by-y,s=cx-x,w=cy-y
       const det=u*w-v*s
       if(Math.abs(det)<.00001) continue
       const left=Math.ceil(Math.min(x,bx,cx)),right=Math.floor(Math.max(x,bx,cx))
       const top=Math.ceil(Math.min(y,by,cy)),bottom=Math.floor(Math.max(y,by,cy))
       u/=det;v/=det;s/=det;w/=det
       const dz=q[B+2]-z,ez=q[C+2]-z
       for(let py=top;py<=bottom;py++){
         let du=(left-x)*w-(py-y)*s,dv=(py-y)*u-(left-x)*v
         for(let px=left,p=py*width+left;px<=right;px++,p++,du+=w,dv-=v){
           if(du<0||dv<0||du+dv>1)continue
           const value=z+dz*du+ez*dv
           if(value>depth[p])depth[p]=value
         }
       }
     }
   }
   for(const {screen:q,normal,lit,total} of batches){
     for(let i=0,j=0;i<q.length;i+=3,j++){
       const weight=normal[i]*nx+normal[i+1]*h+normal[i+2]*nz
       if(weight<=0)continue
       const w=weight*(h<0?.32:1)
       total[j]+=w
       const p=Math.round(q[i])+Math.round(q[i+1])*width
       if(depth[p]-q[i+2] < 1.1+.52/weight)lit[j]+=w
     }
   }
 }
 for(const b of batches){
   for(let i=0;i<b.lit.length;i++){
     const amount=b.total[i]>0?b.lit[i]/b.total[i]:1
     const occ=.28+.72*amount**.84
     for(let j=0;j<3;j++)b.rgb[i*3+j]*=occ
   }
   delete b.screen;delete b.lit;delete b.total
 }
}
