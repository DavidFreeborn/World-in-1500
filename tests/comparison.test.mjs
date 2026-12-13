import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {entry,layout,frame,ticks,labels} from '../src/compareGuide.js'
import {sites} from '../src/sites.js'

const catalogue=[...sites].sort((a,b)=>b.height-a.height)
const plates=new Map(catalogue.map(site=>[site.id,JSON.parse(readFileSync(new URL('../public/plates/'+site.id+'.json',import.meta.url)))]))
const items=(list=catalogue)=>list.map(s=>entry(s,plates.get(s.id)))
const modes=['front','plan','3d']
const sizes=[[900,161],[300,122],[370,157],[568,295],[300,376],[390,530],[945,389],[1320,645],[1920,540]]

test('Fit all puts every rotated envelope on the same unbroken baseline',()=>{
  for(const [w,h] of sizes)for(const mode of modes){
    const view=layout(w,h,items(),mode)
    const pose=frame(view,view.fit)
    assert.equal(view.items.length,catalogue.length)
    assert.ok(Number.isFinite(pose.ppm)&&pose.ppm>0)
    assert.ok(pose.scroll<.001)
    let last=view.left-.001
    for(const [i,m] of view.items.entries()){
      assert.equal(m.site.id,catalogue[i].id)
      assert.ok(m.radius>=Math.hypot(m.plate.plan.width,m.plate.plan.height)/2-.0001)
      const centre=pose.x+m.x*pose.ppm
      assert.ok(centre-m.radius*pose.ppm>=last)
      last=centre+m.radius*pose.ppm
      assert.ok(last<=view.left+view.width+.001)
      assert.ok(pose.y-m.top*pose.ppm>=view.pad-.001)
      assert.ok(pose.y+m.bottom*pose.ppm<=view.pad+pose.height+.001)
    }
  }
})

test('A desktop overview gives every model its name and height in height order',()=>{
  for(const [w,h] of [[865,350],[945,389],[1320,453],[1700,460]])for(const mode of modes){
    const view=layout(w,h,items(),mode)
    assert.ok(view.long)
    const pose=frame(view,view.fit)
    const names=labels(view,pose)
    assert.deepEqual(names.map(n=>n.name),catalogue.map(s=>s.name))
    assert.deepEqual(names.map(n=>n.site.height),catalogue.map(s=>s.height))
    assert.ok(names.every((n,i)=>i===0||n.anchor-names[i-1].anchor>=23.99))
    assert.ok(names.every((n,i)=>Math.abs(n.centre-(pose.x+view.items[i].x*pose.ppm))<.001))
    assert.ok(names.every(n=>Math.abs(n.anchor-n.centre)<46))
    assert.ok(names[0].anchor>=view.left+11.99)
    assert.ok(names.at(-1).anchor<=w-view.right-11.99)
    if(mode!=='plan'&&pose.ppm>=.18)assert.ok(ticks(view,pose,mode).some(t=>t.value===100))
  }
})

test('Paging the enlarged row reaches every caption, including the end stops',()=>{
  for(const [w,h] of [[300,330],[370,290],[568,295],[800,192],[1320,490]])for(const mode of modes){
    const view=layout(w,h,items(),mode)
    const first=frame(view,view.ppm,-Infinity)
    const last=frame(view,view.ppm,Infinity)
    assert.equal(first.offset,0)
    assert.equal(last.offset,last.scroll)
    assert.ok(view.ppm>view.fit)
    const seen=new Set()
    for(let d=0;d<last.scroll+view.width;d+=view.width*.835){
      const pose=frame(view,view.ppm,d)
      const names=labels(view,pose)
      for(const [i,label] of names.entries()){
        seen.add(label.site.id)
        const before=names[i-1]
        if(before)assert.ok(label.centre-label.width/2>=before.centre+before.width/2-.01)
      }
    }
    assert.deepEqual([...seen],catalogue.map(s=>s.id),mode+' at '+w+'px')
  }
})

test('At high zoom the smallest monuments stay close enough to compare',()=>{
  const view=layout(370,335,items(),'3d')
  const pose=frame(view,10,Infinity)
  const names=labels(view,pose)
  assert.deepEqual(names.slice(-2).map(n=>n.site.id),['wudang','tonga'])
  for(const m of view.items.slice(-2)){
    assert.ok(m.slot*pose.ppm>=2*m.radius*pose.ppm)
    assert.ok(m.slot*pose.ppm<view.width/2)
  }
})

test('Turning or overlaying a subset preserves its common scale',()=>{
  const subset=catalogue.filter(s=>['chichen','pisa','andria'].includes(s.id))
  for(const [w,h] of sizes)for(const mode of modes){
    const row=items(subset)
    const view=layout(w,h,row,mode)
    const original=frame(view,view.ppm)
    const centres=row.map(m=>m.x)
    row[0].angle=Math.PI/4
    const after=layout(w,h,row,mode)
    assert.deepEqual(row.map(m=>m.x),centres)
    assert.equal(after.ppm,original.ppm)
    const over=frame(after,after.ppm,120,0,true)
    assert.equal(over.ppm,original.ppm)
    assert.equal(over.scroll,0)
    assert.equal(over.x,view.mid)
    assert.equal(labels(after,over).length,0)
  }
})

test('The metre scale displays only visible ticks at every pan and zoom',()=>{
  for(const [w,h] of sizes)for(const mode of modes){
    const view=layout(w,h,items(),mode)
    for(const zoom of [view.fit,view.ppm,view.maxZoom])for(const pan of [-18000,0,18000]){
      const pose=frame(view,zoom,0,pan)
      const marks=ticks(view,pose,mode)
      assert.ok(marks.length<=pose.height/30+2)
      for(const mark of marks){
        assert.ok(mark.y>=view.pad-.01&&mark.y<=view.pad+pose.height+.01)
        const unit=mode==='plan'?zoom:zoom*Math.cos(view.tilt)
        assert.ok(Math.abs(mark.y-(pose.y-mark.value*unit))<.01)
      }
    }
  }
})
