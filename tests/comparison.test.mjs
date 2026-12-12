import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {layout,comparisonGuide} from '../src/compareGuide.js'
import {sites} from '../src/sites.js'

// Use the measured heights, including fractions of a metre. Integer fixtures
// miss the rounding error that used to hide the topmost number at 161 px.
function buildings(){
  let left=0
  return sites.map((site,i)=>({...site,number:i+1})).sort((a,b)=>b.height-a.height).map(site=>{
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

test('Fitted comparisons retain every number in short and portrait plots',()=>{
  const items=buildings()
  for(const [w,h] of [[900,161],[300,122],[370,157],[568,295],[300,376],[390,530],[1320,645]]){
    for(const mode of ['front','plan','3d','detail']){
      const view=layout(w,h,items,mode)
      const labels=[...marks(w,view,mode).matchAll(/data-label="([^"]+)" style="left:([^p]+)px;top:([^p]+)px"/g)]
      const message=mode+' '+w+'×'+h
      assert.deepEqual(labels.map(m=>m[1]),items.map(item=>item.site.id),message)
      for(const [,id,x,y] of labels){
        assert.ok(+x>=8&&+x<=w-8&&+y>=(view.height<130?15:18.2)&&+y<=h,message+' '+id)
      }
    }
  }
})

test('Panning a magnified two-row chart generates only visible grid lines',()=>{
  const w=390,view=layout(w,530,buildings(),'front')
  assert.equal(view.rows.length,2)
  for(const pan of [-18000,18000]){
    const html=marks(w,view,'front',100,pan)
    const ticks=[...html.matchAll(/<div style="top:([^p]+)px/g)]
    assert.ok(ticks.length<=view.height/30+2)
    assert.ok(ticks.every(([,top])=>+top>=10&&+top<=view.height))
  }
})
