import {outletGeometry} from './models/makara.js'
// The plate batch also contains the full list of placements. It stays
// visible at long distance and in the offline illustrations. Nearer
// the camera, draw shared carved models at the size needed on screen.
import {Frustum,Matrix4,InstancedMesh,Vector3,Sphere,Color,DynamicDrawUsage} from 'three'
import {lotusGeometry,tympanumGeometry} from './models/lotus.js'
import {shrineGeometry} from './models/shrine.js'
import {sculptureGeometry} from './models/portrait.js'
import {prepareHands} from './models/hand.js'

export function sculpture(id,main){
  const proxy=main.children.find(mesh=>mesh.material?.name===id+'-reliefs')
  const plan=proxy?.material.userData.instances
  if(!plan?.length)return null
  const cancelPreparation=prepareHands(id)
  const originalMask=proxy.layers.mask,originalShadow=proxy.castShadow,capacities=new Map()
  // A static shadow pass at the distant view must not leave a second
  // silhouette inside a recess when the full carving comes into view.
  proxy.castShadow=false
  const items=plan.map(([type,variant,x,y,z,angle,height,width,hex,roll=0])=>{
    capacities.set(type,(capacities.get(type)||0)+1)
    const matrix=new Matrix4().makeRotationY(angle).setPosition(x,y,z)
    if(roll)matrix.multiply(new Matrix4().makeRotationZ(roll))
    matrix.scale(new Vector3(width,height,width))
    const center=type==='makara'?new Vector3(0,.135,.304).applyMatrix4(matrix):new Vector3(0,.51,type==='lotus'?-.124:.112).applyMatrix4(matrix)
    return {type,variant,matrix,height,hex,bounds:new Sphere(center,.72*Math.max(height,width)),level:0}
  })
  const layers=new Map(),frustum=new Frustum(),clip=new Matrix4(),tint=new Color()
  function get(type,variant,level){
    const pose=level===0&&type!=='lotus'&&type!=='tympanum'?0:variant
    const key=type+'/'+pose+'/'+level
    if(!layers.has(key)){
      const geometry=type==='makara'?outletGeometry(level):type==='lotus'?lotusGeometry(pose,level):
        type==='tympanum'?tympanumGeometry(pose,level):
        (type==='kudu'||type==='colonnette')?shrineGeometry(type,level):sculptureGeometry(type,pose,level)
      const mesh=new InstancedMesh(geometry,proxy.material,capacities.get(type))
      mesh.userData.sculpture=true
      mesh.name='carved/'+key
      mesh.receiveShadow=mesh.castShadow=true
      mesh.frustumCulled=false
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      mesh.count=0
      layers.set(key,mesh)
      main.add(mesh)
    }
    return layers.get(key)
  }
  function update(camera){
    camera.updateMatrixWorld()
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(clip)
    const factor=.5*camera.projectionMatrix.elements[5]
    let needed=false,dirty=false
    for(const item of items){
      const prior=item.level
      const distance=camera.position.distanceTo(item.bounds.center)
      const fraction=item.height*factor/Math.max(.001,distance)
      if(!frustum.intersectsSphere(item.bounds))item.level=-1
      else{
        // A dead band keeps the same mesh while a view settles.
        item.level=fraction>(item.level===2?.152:.18)?2:fraction>(item.level>0?.04:.055)?1:0
        if(item.level>0)needed=true
      }
      if(item.level!==prior)dirty=true
    }
    // Hide the distant shell from shadows, measurement and collision
    // together. Raycaster tests the layer even when a mesh is hidden.
    const changed=proxy.visible===needed
    if(!changed&&(!needed||!dirty))return false
    proxy.visible=!needed
    proxy.layers.mask=needed?0:originalMask
    for(const mesh of layers.values())mesh.count=0
    if(needed)for(const item of items){
      if(item.level<0)continue
      const mesh=get(item.type,item.variant,item.level)
      const i=mesh.count++
      mesh.setMatrixAt(i,item.matrix)
      mesh.setColorAt(i,tint.setHex(item.hex))
    }
    for(const mesh of layers.values()){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor.needsUpdate=true
      mesh.boundingSphere=null
    }
    return changed
  }
  function dispose(){
    cancelPreparation?.()
    proxy.castShadow=originalShadow
    proxy.visible=true
    proxy.layers.mask=originalMask
    for(const mesh of layers.values()){
      main.remove(mesh)
      mesh.dispose()
      mesh.geometry.dispose()
    }
    layers.clear()
  }
  return {update,dispose}
}
