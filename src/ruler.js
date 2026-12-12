import {Raycaster,Vector2} from 'three'

// Pick visible mesh intersections in scene coordinates. The line is an
// annotation, so it remains visible even if the object rotates in front of it.
export function ruler(canvas,camera,signal,targets){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('class','ruler')
  svg.setAttribute('aria-hidden','true')
  svg.innerHTML='<g stroke="#fffef0" stroke-width="4"><line/><line stroke="#6f1e0b" stroke-width="2"/><circle r="5"/><circle r="5"/></g>'
  canvas.after(svg)
  const notice=document.querySelector('#measureText')
  const ray=new Raycaster()
  let points=[],active=false,pointer,anchor=new Vector2()
  const message=()=>{
    if(!active)return
    notice.textContent=points.length===0?'Choose two points on the model. Shift + arrows and Enter also work.':points.length===1?'Choose the second point.':
      '≈ '+Number(points[0].distanceTo(points[1]).toPrecision(3))+' m in the model · Select again to restart'
  }
  function draw(){
    if(!active)return
    const projected=points.map(p=>p.clone().project(camera))
    const good=projected.every(v=>Math.abs(v.z)<1)
    svg.style.visibility=good&&points.length?'visible':'hidden'
    for(let i=0;i<2;i++){
      const v=projected[i],dot=svg.querySelectorAll('circle')[i]
      dot.style.display=v?'':'none'
      if(!v)continue
      const x=(v.x+1)*canvas.clientWidth/2,y=(1-v.y)*canvas.clientHeight/2
      dot.setAttribute('cx',x);dot.setAttribute('cy',y)
      for(const line of svg.querySelectorAll('line')){
        line.setAttribute('x'+(i+1),x);line.setAttribute('y'+(i+1),y)
      }
    }
    for(const line of svg.querySelectorAll('line'))line.style.display=points.length===2?'':'none'
  }
  function pick(x,y){
    if(!active)return
    ray.setFromCamera({x,y},camera)
    const hit=ray.intersectObjects(targets(),true)[0]
    if(!hit){
       notice.textContent='Choose a point on the building or figure.'
       return
    }
    if(points.length===2)points=[]
    points.push(hit.point)
    message();draw()
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!active)return
    pointer=e.isPrimary&&e.button===0?e.pointerId:null
    anchor.set(e.clientX,e.clientY)
  },{signal})
  canvas.addEventListener('pointerup',e=>{
    if(!active||pointer!==e.pointerId||anchor.distanceTo(new Vector2(e.clientX,e.clientY))>5)return
    const b=canvas.getBoundingClientRect()
    pick(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height)
  },{signal})
  // Keyboard users position a cursor with Shift + arrows.
  let u=0,v=0
  const cross=document.createElement('div')
  cross.className='cross';cross.hidden=true
  cross.setAttribute('aria-hidden','true')
  canvas.after(cross)
  canvas.addEventListener('keydown',e=>{
    if(!active)return
    if(e.key==='Escape'){
      e.preventDefault();e.stopPropagation();document.querySelector('#tape').click()
    }
    if(e.key==='Enter'){e.preventDefault();pick(u,v);return}
    if(!e.shiftKey||!e.key.startsWith('Arrow'))return
    e.preventDefault()
    if(e.key==='ArrowLeft')u-=.02
    if(e.key==='ArrowRight')u+=.02
    if(e.key==='ArrowDown')v-=.02
    if(e.key==='ArrowUp')v+=.02
    u=Math.max(-.99,Math.min(.99,u));v=Math.max(-.99,Math.min(.99,v))
    cross.hidden=false
    cross.style.left=(u+1)*50+'%';cross.style.top=(1-v)*50+'%'
  },{signal})
  return {
    draw,get active(){return active},
    enable(on){
      active=on;points=[];pointer=null;u=v=0
      notice.hidden=!on
      svg.style.visibility='hidden';cross.hidden=true
      canvas.classList.toggle('measuring',on)
      message()
    },
    clear(){if(active){points=[];draw();message()}}
  }
}
