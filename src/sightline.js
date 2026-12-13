import {Ray,Vector3,Matrix4,Matrix3,Box3} from 'three'

// Meshopt already clusters adjacent triangles. Keep one box for each
// contiguous run, so a wheel gesture only tests the faces along its ray.
// A weak key releases the index with the parent mesh.
const pages=new WeakMap(),stride=72*3
function boxes(g){
 let list=pages.get(g)
 if(list)return list
 list=[]
 const ix=g.index.array,p=g.attributes.position.array
 // Two levels limit the number of bounds touched by each wheel event.
 // Build once, directly from the unpacked three-component positions.
 for(let first=0;first<ix.length;first+=32*stride){
   const range={box:new Box3(),parts:[],first}
   const limit=Math.min(first+32*stride,ix.length)
   for(let start=first;start<limit;start+=stride){
     const box=new Box3(),{min,max}=box
     const end=Math.min(start+stride,limit)
     for(let i=start;i<end;i++){
       const j=3*ix[i],x=p[j],y=p[j+1],z=p[j+2]
       min.x=Math.min(x,min.x);min.y=Math.min(y,min.y);min.z=Math.min(z,min.z)
       max.x=Math.max(x,max.x);max.y=Math.max(y,max.y);max.z=Math.max(z,max.z)
     }
     range.box.union(box)
     range.parts.push(box)
   }
   list.push(range)
 }
 pages.set(g,list)
 return list
}

// Count either side of a face so the camera also stops when backing
// up to a wall or a narrow ledge. Most atlas geometry is at 1:1 scale.
// A carving is shared between niches of different widths and heights.
export function sightline(){
 const inverse=new Matrix4(),ray=new Ray(),a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3()
 const direction=new Vector3(),local=new Matrix4(),world=new Matrix4(),linear=new Matrix3(),d=new Vector3()
 function nearest(roots,eye,unit,max=Infinity){
   let best=max
   function intersect(g,transform,scaled=false){
     inverse.copy(transform).invert()
     ray.set(eye,unit).applyMatrix4(inverse)
     if(g.boundingSphere&&!ray.intersectsSphere(g.boundingSphere))return
     const metres=scaled?d.copy(ray.direction).applyMatrix3(linear.setFromMatrix4(transform)).length():1
     const ix=g.index.array,p=g.attributes.position
     for(const {box:bounds,parts:ranges,first} of boxes(g)){
       if(!ray.intersectBox(bounds,hit))continue
       if(hit.distanceToSquared(ray.origin)*metres*metres>best*best&&!bounds.containsPoint(ray.origin))continue
       for(let page=0;page<ranges.length;page++){
         const box=ranges[page]
         if(!ray.intersectBox(box,hit))continue
         if(hit.distanceToSquared(ray.origin)*metres*metres>best*best&&!box.containsPoint(ray.origin))continue
         const start=first+page*stride,end=Math.min(start+stride,ix.length)
         for(let i=start;i<end;i+=3){
           a.fromBufferAttribute(p,ix[i])
           b.fromBufferAttribute(p,ix[i+1])
           c.fromBufferAttribute(p,ix[i+2])
           if(ray.intersectTriangle(a,b,c,false,hit))best=Math.min(best,ray.origin.distanceTo(hit)*metres)
         }
       }
     }
   }
   function test(object){
     const g=object.geometry
     if(!object.isMesh||!g?.index||object.userData.passThrough)return
     if(!object.isInstancedMesh)return intersect(g,object.matrixWorld)
     if(!object.userData.sculpture)return
     for(let i=0;i<object.count;i++){
       object.getMatrixAt(i,local)
       intersect(g,world.multiplyMatrices(object.matrixWorld,local),true)
     }
   }
   for(const root of roots)root?.traverseVisible(test)
   return best
 }
 function stop(roots,eye,next,pad=.32){
   direction.subVectors(next,eye)
   const distance=direction.length()
   if(distance<.000001)return false
   direction.divideScalar(distance)
   const safe=nearest(roots,eye,direction,distance+pad)-pad
   if(safe>=distance-1.e-7)return false
   next.copy(eye).addScaledVector(direction,Math.max(0,safe))
   return true
 }
 return {nearest,stop}
}

// Project along the ray through the pointer. Both the viewing direction
// and the position of the picked feature on the screen stay fixed.
export function magnify(camera,orbit,rig,ray,focus,factor,reach){
 const forward=camera.getWorldDirection(new Vector3())
 const cosine=Math.max(.15,ray.direction.dot(forward))
 const from=camera.position
 const depth=Math.max(.2,focus*cosine)
 const after=Math.max(.22,Math.min(Math.max(reach,depth),depth*factor))
 rig.position.copy(from).addScaledVector(ray.direction,(depth-after)/cosine)
 orbit.target.copy(rig.position).addScaledVector(forward,after)
 return after/cosine
}
