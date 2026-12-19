import * as T from 'three'
import {painted} from './figure-mesh.js'
// Each visible joint still uses the actor's own animated transform. The
// batch borrows geometry for a single render and releases unused buffers.
export function crowd(scene){
 const pool=new Map(), inverse=new T.Matrix4(), relative=new T.Matrix4()
 const restore=[], matching=new Map()
 const shadows=new T.PlaneGeometry(1,1), size=new T.Vector3()
 function collect(m,key){
   let a=matching.get(key)
   if(!a)matching.set(key,a=[])
   if(a.length<64)a.push(m)
 }
 function begin(actors){
   for(const batch of pool.values())batch.count=0
   if(actors.size>=3){
     scene.updateWorldMatrix(true,false)
     inverse.copy(scene.matrixWorld).invert()
     for(const o of actors.values()){
       if(!o.base.visible)continue
       // Updating the whole landscape here caused a second traversal before
       // the renderer. The actor's subtree is all we need for instancing.
       o.base.updateMatrixWorld(true)
       const shadow=o.unitShadow
       if(shadow?.visible && shadow.layers.isEnabled(0))collect(shadow,shadows)
       if(!o.body.visible||o.person)continue
       for(const m of o.pieces){
         if(!m.visible||!m.userData.sharedPart||m.material!==painted||!m.layers.isEnabled(0))continue
         collect(m,m.geometry)
       }
     }
     for(const [geometry,items] of matching){
       if(items.length<3)continue
       let b=pool.get(geometry)
       if(!b){
         b=new T.InstancedMesh(geometry,items[0].material,64)
         b.frustumCulled=false
         b.instanceMatrix.setUsage(T.DynamicDrawUsage)
         pool.set(geometry,b)
         scene.add(b)
       }
       b.count=items.length
       for(let i=0;i<items.length;i++){
          const m=items[i]
          relative.multiplyMatrices(inverse,m.matrixWorld)
          if(geometry===shadows){
            const p=m.geometry.parameters
            relative.scale(size.set(p.width,p.height,1))
          }
          b.setMatrixAt(i,relative)
          m.layers.disable(0)
          restore.push(m)
       }
       b.instanceMatrix.clearUpdateRanges()
       b.instanceMatrix.addUpdateRange(0,16*b.count)
       b.instanceMatrix.needsUpdate=true
     }
     matching.clear()
   }
   for(const [key,b] of pool)if(!b.count){
      scene.remove(b)
      b.dispose()
      pool.delete(key)
   }
 }
 function end(){
   for(const m of restore)m.layers.enable(0)
   restore.length=0
 }
 return {begin,end}
}
