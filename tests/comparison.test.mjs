import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {layout,comparisonGuide} from '../src/compareGuide.js'
import {sites} from '../src/sites.js'

function buildings(){
  let left=0
  return [...sites].sort((a,b)=>b.height-a.height).map(site=>{
    const {front,plan}=JSON.parse(readFileSync(new URL('../public/plates/'+site.id+'.json',import.meta.url)))
    const radius=Math.hypot(plan.width,plan.height)/2
    const item={site,height:front.height,radius,rings:[radius],x:left+radius}
    left+=2*radius+25
    return item
  })
}

function marks(w,view,mode,zoom=1,pan=0){
  const layer={},ruler={style:{}}
  const draw=comparisonGuide({clientWidth:w,querySelector:s=>s==='.comparison-marks'?layer:ruler})
  const centre=view.height/2,ppm=view.ppm*zoom
  const rows=view.rows.map(r=>({...r,x:view.mid-(r.centre||0)*ppm,y:centre+pan+(r.base-centre)*zoom}))
  draw(view,rows,ppm,mode,false)
  return layer.innerHTML
}

test('Fitted comparisons retain every monument in short and portrait plots',()=>{
  const items=buildings()
  for(const [w,h] of [[900,161],[300,122],[370,157],[568,295],[300,376],[390,530],[1320,645]]){
    for(const mode of ['front','plan','3d']){
      const view=layout(w,h,items,mode)
      assert.ok(view.ppm>0)
      assert.deepEqual(view.rows.flatMap(r=>r.entries.map(m=>m.site.id)),items.map(m=>m.site.id))
      assert.ok(!marks(w,view,mode).includes('compare-number'))
      let last=0
      for(const r of view.rows){
        assert.ok(r.base-r.top*view.ppm>=last-.01)
        assert.ok(r.span*view.ppm<=view.width+.001)
        last=r.base+r.bottom*view.ppm
        assert.ok(last<=h)
      }
    }
  }
})

test('Panning a magnified multi-row chart generates only visible grid lines',()=>{
  const w=390,view=layout(w,530,buildings(),'front')
  assert.ok(view.rows.length>=2)
  for(const pan of [-18000,18000]){
    const html=marks(w,view,'front',100,pan)
    const ticks=[...html.matchAll(/<div style="top:([^p]+)px/g)]
    assert.ok(ticks.length<=view.height/30+2)
    assert.ok(ticks.every(([,top])=>+top>=10&&+top<=view.height))
  }
})
