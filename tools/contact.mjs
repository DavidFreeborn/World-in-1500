import sharp from 'sharp'

// Rasterise the lower and upper envelope of the entire building. The
// underside controls the contact term so balconies cast no false outlines.
// Use three radii of diffusion for joints, walks and the surrounding court.
export async function contactMap(name,batches,box){
 if(name.startsWith('person-')||['kyoto','miyakami','lalibela','lalibela-court','cahokia'].includes(name))return
 const w=768,half=Math.max(...[box.min.x,box.max.x,box.min.z,box.max.z].map(Math.abs))*1.3
 const min=new Float32Array(w*w).fill(Infinity),max=new Float32Array(w*w)
 const scale=w*.5/half
 for(const {pos:p,index} of batches){
   for(let i=0;i<index.length;i+=3){
     const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
     const x=p[a]*scale+w/2,y=p[a+2]*scale+w/2,z=p[a+1]
     const X=p[b]*scale+w/2,Y=p[b+2]*scale+w/2,Z=p[b+1]
     const u=p[c]*scale+w/2,v=p[c+2]*scale+w/2,t=p[c+1]
     const det=(X-x)*(v-y)-(Y-y)*(u-x)
     if(Math.abs(det)<1e-8)continue
     const right=Math.max(x,X,u),bottom=Math.max(y,Y,v)
     for(let j=Math.ceil(Math.min(y,Y,v));j<=bottom;j++){
       for(let k=Math.ceil(Math.min(x,X,u));k<=right;k++){
         const U=((k-x)*(v-y)-(j-y)*(u-x))/det,V=((j-y)*(X-x)-(k-x)*(Y-y))/det
         if(U<0||V<0||U+V>1)continue
         const n=k+j*w,h=z+(Z-z)*U+(t-z)*V
         min[n]=Math.min(min[n],h)
         max[n]=Math.max(max[n],h)
       }
     }
   }
 }
 const raw={width:w,height:w,channels:1}
 const value=Buffer.alloc(w*w)
 for(const [sigma,weight,height] of [[3,.47,.15],[12,.32,1.6],[40,.21,6]]){
   const mask=Buffer.from(min.map((y,i)=>255*Math.exp(-Math.max(0,y)/height)*Math.min(1,max[i]/height)))
   const blur=await sharp(mask,{raw}).greyscale().blur(sigma).raw().toBuffer()
   for(let i=0;i<value.length;i++)value[i]+=weight*blur[i]
 }
 await sharp(value,{raw}).webp({quality:88}).toFile('public/textures/'+name+'-contact.webp')
}
