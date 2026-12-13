// Expand the five delta-coded 16-bit coordinates, three signed normal
// bytes and three colour channels. Both colour differences wrap modulo 256.
// Counts, order, and every original vertex byte survive this transform.
export function restoreVertices(target,planes,count){
 if(planes.length!==count*16)throw Error('Incomplete vertex planes')
 const words=new Uint16Array(target.buffer,target.byteOffset,count*8)
 for(let j=0;j<5;j++){
   const first=2*j*count
   let value=0
   for(let i=0;i<count;i++){
     value+=planes[first+i]|planes[first+i+count]<<8
     words[i*8+j]=value
   }
 }
 for(let j=10;j<14;j++){
   const first=j*count
   for(let i=0;i<count;i++)target[i*16+j]=planes[first+i]
 }
 for(let i=0;i<count;i++){
   const j=i*16
   target[j+14]=planes[count*14+i]+target[j+13]
   target[j+15]=planes[count*15+i]+target[j+13]
 }
}
