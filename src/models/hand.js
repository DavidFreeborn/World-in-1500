// Normalise one hand to the length of its middle finger and palm.
// The pads and the phalanges are blended in a signed distance field.
// One indexed surface passes from the wrist to all five fingertips,
// including the closed loop of the teaching gesture at Borobudur.
import {Quaternion,Vector3} from 'three'

const cache=new Map()
// Populate only the shared hand surfaces for the open monument, one
// at a time while the browser is idle. The first view needs none of
// these arrays. An early zoom can still build one immediately.
export function prepareHands(id){
  const idle=globalThis.requestIdleCallback,cancel=globalThis.cancelIdleCallback
  if(!idle||!cancel)return
  const poses=id==='borobudur'?['lap','raise','teach']:id==='strasbourg'?['raise','lap','prayer']:['raise']
  const queue=poses.flatMap(p=>[[p,false],[p,true]])
  let handle,misses=0
  function step(deadline){
    if(deadline.timeRemaining()>32)palm(...queue.shift())
    else if(++misses>8)return
    if(queue.length)handle=idle.call(globalThis,step)
  }
  const start=setTimeout(()=>{handle=idle.call(globalThis,step)},1050)
  return ()=>{
    clearTimeout(start)
    if(handle!=null)cancel.call(globalThis,handle)
  }
}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const sq=x=>x*x
function palm(pose,high){
  if(pose==='drop'||pose==='rest')pose='raise'
  if(pose==='give')pose='lap'
  const key=pose+(high?'/near':'/middle')
  if(cache.has(key))return cache.get(key)
  const teach=pose==='teach',offer=pose==='lap'||pose==='give',straight=pose==='prayer'
  const h=high?.0162:.044
  const start=[-.448,-.228,-.261]
  const [nx,ny,nz]=[1.07,1.407,.763].map(l=>1+Math.ceil(l/h))
  const plane=nx*ny,N=plane*nz
  const field=new Float32Array(N)
  field.fill(1)
  const region=(a,b,pad,soft,sdf)=>{
    const lo=a.map((x,i)=>Math.max(0,Math.floor((Math.min(x,b[i])-pad-start[i])/h)))
    const hi=a.map((x,i)=>Math.min([nx,ny,nz][i]-1,Math.ceil((Math.max(x,b[i])+pad-start[i])/h)))
    for(let k=lo[2];k<=hi[2];k++){
      const z=k*h+start[2]
      for(let j=lo[1];j<=hi[1];j++){
        const y=j*h+start[1]
        let p=k*plane+j*nx+lo[0]
        for(let i=lo[0];i<=hi[0];i++,p++){
          const d=sdf(i*h+start[0],y,z),q=field[p]
          const w=Math.max(0,soft-Math.abs(q-d))
          field[p]=Math.min(q,d)-.25*w*w/soft
        }
      }
    }
  }
  function oval(x,y,z,r,s,t,soft=.041){
    const b=[x,y,z],w=Math.min(r,s,t)
    region(b,b,Math.max(r,s,t)+soft+.013,soft,(X,Y,Z)=>
      (Math.sqrt(sq((X-x)/r)+sq((Y-y)/s)+sq((Z-z)/t))-1)*w)
  }
  const tips=[]
  function finger(path){
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],d=b.map((v,k)=>v-a[k])
      const f=1/(sq(d[0])+sq(d[1])+sq(d[2]))
      const soft=i===1?.024:.0097
      region(a.slice(0,3),b.slice(0,3),Math.max(a[3],b[3])+soft+.017,soft,(x,y,z)=>{
        x-=a[0];y-=a[1];z-=a[2]
        const q=clamp((d[0]*x+d[1]*y+d[2]*z)*f,0,1)
        return Math.sqrt(sq(x-d[0]*q)+sq(y-d[1]*q)+sq(z-d[2]*q))-(a[3]+q*d[3])
      })
    }
    tips.push(path)
  }
  // Carpus, central palm, heel of the thumb and hypothenar pad.
  oval(0,.002,-.006,.17,.181,.134)
  oval(-.003,.228,.002,.218,.244,.102)
  oval(0,.392,.011,.246,.138,.106,.031)
  oval(.121,.206,.054,.102,.171,.08,.037)
  oval(-.128,.257,.042,.089,.183,.07,.043)
  for(let j=0;j<4;j++){
    const x=.161-j*.112
    oval(x,.441-.012*j,.022,.073,.118,.087,.019)
    if(j===0&&teach){
      // The pads of the thumb and forefinger touch. Leave the centre
      // open so the teaching gesture also reads against the dark niche.
      finger([[.161,.411,.032,.067],[.173,.549,.051,.06],[.183,.688,.086,.054],
        [.234,.742,.117,.051],[.311,.766,.151,.05],[.384,.732,.192,.048],
        [.419,.683,.211,.045],[.418,.627,.226,.045]])
      continue
    }
    const length=[.974,1.043,.992,.876][j],a=.464-.013*j
    const bend=(offer?.131:straight?.028:.082)+j*(offer?.039:.013)
    const spread=(straight?.163:.219)*(1.34-j)*.149
    const w=1-j*.049
    const P=(v,r,q=0)=>[x+spread*v+.005*Math.sin(v*6),a+(length-a)*v-.55*bend*v**3,
      .026+.009*j+.02*v+bend*(.216*v+.784*v*v)+q,w*r]
    finger([P(-.063,.069),P(.129,.057),P(.337,.053),P(.422,.056),P(.526,.05),
      P(.685,.046),P(.769,.048),P(.873,.045),P(.959,.045,.004),P(1,.039)])
  }
  if(teach){
    finger([[.119,.155,.043,.096],[.221,.246,.079,.09],[.279,.335,.119,.071],
      [.359,.406,.161,.069],[.408,.491,.19,.061],[.421,.559,.223,.055],[.417,.618,.226,.049]])
  }else{
    const bend=straight?.079:offer?.101:.048
    finger([[.113,.159,.061,.098],[.199,.236,.089,.088],[.263,.318,.116,.074],
      [.326,.394,.121,.071],[.37,.463,.116+bend*.44,.062],[.399,.524,.114+bend*.71,.056],
      [.419,.583,.122+bend,.051]])
  }
  // Surface nets. Each cell with a crossing contributes one vertex.
  // Its neighbours share that vertex, including across the finger webs.
  // Leave a circular section open at the forearm. Pin the last
  // few rows to cylinders so every arm can continue from that rim.
  for(let y=0;y<ny;y++){
    const q=start[1]+h*y
    if(q>0)break
    const t=clamp(-q/.128,0,1),s=t*t*(3-2*t)
    for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){
      const i=x+y*nx+z*plane
      const d=Math.sqrt(sq(start[0]+h*x)+sq(start[2]+h*z))-.169
      field[i]+=s*(d-field[i])
    }
  }
  // On a checkerboard of signs the two adjacent cells would share
  // the same edge twice. Resolve the saddle on the side of its mean.
  const intervals=[[1,nx],[nx,plane],[plane,1]]
  const corners=[0,1,nx,nx+1,plane,plane+1,plane+nx,plane+nx+1]
  for(let pass=0;pass<4;pass++){
    let cuts=0
    for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
      const i=x+y*nx+z*plane
      if(Math.abs(field[i])>h*1.3)continue
      for(let j=0;j<3;j++){
        const dx=intervals[j][0],dy=intervals[j][1]
        const a=field[i],b=field[i+dx],c=field[i+dy],d=field[i+dx+dy]
        if((a<0)===(b<0)||(a<0)===(c<0)||(a<0)!==(d<0))continue
        const inside=a+b+c+d<0
        const target=(a<0)===inside?(Math.abs(b)<Math.abs(c)?dx:dy):(Math.abs(a)<Math.abs(d)?0:dx+dy)
        field[i+target]=(inside?-1:1)*.061*h
        cuts++
      }
      // Opposite corners touching across a body diagonal would
      // otherwise pinch two separate finger surfaces at one vertex.
      let mask=0
      for(let j=0;j<8;j++)if(field[i+corners[j]]<0)mask|=1<<j
      const inverted=(mask&15)>0&&((mask&15)&((mask&15)-1))!==0
      const form=inverted?255-mask:mask
      if(form===129||form===66||form===36||form===24){
        const j=form===129?0:form===66?1:form===36?2:3
        const A=i+corners[j],B=i+corners[7-j]
        field[Math.abs(field[A])<Math.abs(field[B])?A:B]=(inverted?-1:1)*.061*h
        cuts++
      }
    }
    if(!cuts)break
  }
  const vertices=[],index=[],rim=[]
  const cells=new Int32Array(N)
  const step=[1,nx,plane]
  for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
    const i=z*plane+y*nx+x,v=field[i],inside=v<0
    let skip=true
    for(let j=1;j<8;j++)if((field[i+corners[j]]<0)!==inside){skip=false;break}
    if(skip)continue
    let X=0,Y=0,Z=0,count=0
    for(let j=0;j<7;j++){
      const b=i+corners[j],d=field[b]
      for(let t=0;t<3;t++)if(!(j&(1<<t))){
        const e=field[b+step[t]]
        if((d<0)===(e<0))continue
        const l=d/(d-e)
        X+=(j&1)+(t===0?l:0)
        Y+=((j&2)>>1)+(t===1?l:0)
        Z+=((j&4)>>2)+(t===2?l:0)
        count++
      }
    }
    const ix=cells[i]=vertices.length/4
    if(!y)rim.push(ix)
    const u=start[0]+h*(x+X/count),v0=start[1]+h*(y+Y/count),w=start[2]+h*(z+Z/count)
    vertices.push(u,v0,w,.978)
    for(let t=0;t<3;t++){
      if((!y&&t!==1)||inside===(field[i+step[t]]<0))continue
      const a=step[(t+1)%3],b=step[(t+2)%3]
      const A=cells[i-a],B=cells[i-a-b],C=cells[i-b]
      if(inside)index.push(ix,A,B,ix,B,C)
      else index.push(ix,C,B,ix,B,A)
    }
  }
  // Average the edge neighbourhood once to remove the sampling grid
  // from the fingertips. Keep the wrist ring circular.
  if(high){
    const sums=new Float32Array(vertices.length)
    for(let i=0;i<index.length;i+=3){
      for(let j=0;j<3;j++){
        const a=index[i+j]*4,b=index[i+(j+1)%3]*4
        for(let n=0;n<3;n++)sums[a+n]+=vertices[b+n]
        sums[a+3]++
      }
    }
    for(let a=0;a<vertices.length;a+=4)if(vertices[a+1]>-.18&&sums[a+3]){
      for(let n=0;n<3;n++)vertices[a+n]+=.541*(sums[a+n]/sums[a+3]-vertices[a+n])
    }
  }
  if(high){
    // Carve in each finger's local frame, after smoothing the hand.
    // Preserve a single indexed surface through the nail beds, creases
    // and the tendons which run back from the metacarpal heads.
    const bell=(x,w)=>Math.abs(x)>w*3?0:Math.exp(-sq(x/w))
    for(let i=0;i<vertices.length;i+=4){
      const x=vertices[i],y=vertices[i+1],z=vertices[i+2]
      let gain=.986,cut=0
      if(y<.515&&y>-.12){
        if(z>.036){
          const edge=bell(x,.209)
          const wrist=bell(y-.044-.43*x*x,.009)+.41*bell(y-.068-.41*x*x,.008)
          const life=bell(x-.049+1.17*sq(y-.294)-.19*(y-.214),.008)*bell(y-.216,.11)
          const head=bell(y-.292-.311*x+.491*x*x,.009)*bell(x,.145)
          const heart=bell(y-.388-.132*x+.917*x*x,.008)*edge
          const fold=.71*edge*wrist+.77*life+.714*head+heart
          cut+=.006*fold+.003*bell(y-.448,.017)*edge
          gain-=.137*fold
        }else if(z<-.042){
          for(let j=0;j<4;j++){
            const axis=(.165-.113*j)*(.44+1.24*y)
            const sinew=bell(x-axis,.016)*bell(y-.261,.221)
            const head=bell(x-axis,.048)*bell(y-.418+.013*j,.039)
            cut+=.0082*sinew+.009*head
            gain+=.045*head+.031*sinew
          }
        }
      }
      if(y>.339)for(let n=0;n<tips.length;n++){
        const path=tips[n],last=path.length-1,tip=path[last]
        const thumb=n===4,loop=teach&&n===0
        if(!thumb&&!loop&&Math.abs(x-tip[0])>.104)continue
        if(y>tip[1]+.075&&!loop)continue
        for(const a of loop?[2,4]:thumb?[2,4]:[3,6]){
          const [u,v,w,r]=path[a]
          const edge=bell(x-u,r*.781)
          const fold=(z>w?.0058:-.0043)*edge
          const ridge=bell(y-v+.71*sq(x-u),.008)+.546*bell(y-v-.021,.006)
          cut+=ridge*fold
          gain-=.162*ridge*edge
        }
        if(Math.abs(x-tip[0])>.093||Math.abs(y-tip[1])>.157)continue
        const [tx,ty,tz]=path[last-1]
        const dx=tip[0]-tx,dy=tip[1]-ty,dz=tip[2]-tz
        const len=Math.sqrt(dx*dx+dy*dy+dz*dz)
        const plane=Math.sqrt(dx*dx+dy*dy)
        const u=x-tip[0],v=y-tip[1],w=z-tip[2]
        const s=(dx*u+dy*v+dz*w)/len
        const d=(dy*u-dx*v)/plane
        const normal=(dz*(dx*u+dy*v)-plane*plane*w)/(len*plane)
        if(normal<.011||s<-.129)continue
        const width=thumb?.044:.033-n*.001
        const nail=(Math.abs(d/width)**3.6+Math.abs((s+.032)/.054)**3.6)**.278
        const rim=bell(nail-1,.167)
        const bed=clamp((.894-nail)*4.5,0,1)
        const engrave=(.0071*rim-.0048*bed)*clamp((normal-.01)/.022,0,1)
        vertices[i]-=engrave*dx*dz/(plane*len)
        vertices[i+1]-=engrave*dy*dz/(plane*len)
        cut-=engrave*plane/len
        gain+=.06*bed-.208*rim
      }
      vertices[i+2]-=cut
      vertices[i+3]=gain
    }
  }
  const angle=i=>Math.atan2(vertices[4*i],vertices[4*i+2])
  rim.sort((a,b)=>angle(a)-angle(b))
  const data={vertices:new Float32Array(vertices),index:new Uint32Array(index),rim}
  cache.set(key,data)
  return data
}

export function addHand(m,origin,k,gesture,scale,high,arm,cuffs=false){
  const {vertices,index,rim}=palm(gesture,high)
  const up=gesture==='teach'||gesture==='raise'
  const a=up?[.104*k,.981,.153]:gesture==='prayer'?[-k*.053,.998,.025]:
    gesture==='drop'?[-.073,-.97,.236]:gesture==='give'?[-.217,-.91,.348]:
    gesture==='rest'?[-.918*k,-.186,.35]:[-.971*k,.074,.214]
  const b=gesture==='prayer'?[-k*.999,.02,.048]:gesture==='drop'?[0,-.19,-.98]:gesture==='give'?[.013,.31,.961]:
    gesture==='lap'?[0,.978,.201]:gesture==='rest'?[0,-.868,-.51]:[0,-.124,.992]
  const D=new Vector3(...a).normalize(),X=D.clone().cross(new Vector3(...b)).normalize().multiplyScalar(-k)
  const Z=X.clone().cross(D).multiplyScalar(-k)
  const {data,c}=m,base=data.p.length/3
  const wrist=new Vector3(...origin)
  const tangent=arm?wrist.clone().sub(new Vector3().fromArray(arm.at(-1))).normalize():D
  // Blend between the metacarpal and forearm frames over a short
  // radius. Cross sections stay normal to the axis even at a bend.
  const bend=new Quaternion().setFromUnitVectors(D,tangent)
  const radial=new Vector3(),rot=new Quaternion()
  const direction=tangent.clone().sub(D)
  const r0=-vertices[4*rim[0]+1]
  for(let i=0;i<vertices.length;i+=4){
    const u=vertices[i]*scale,v=vertices[i+1]*scale,w=vertices[i+2]*scale,t=vertices[i+3]
    const y=v/scale
    if(y<.15){
      const d=scale*(y<-.15?y:-sq(.15-y)/.6)
      rot.identity().slerp(bend,clamp((.15-y)/.3,0,1))
      radial.copy(X).multiplyScalar(u).addScaledVector(Z,w).applyQuaternion(rot)
      radial.addScaledVector(direction,d).addScaledVector(D,v).add(wrist)
      data.p.push(radial.x,radial.y,radial.z)
    }else data.p.push(origin[0]+u*X.x+v*D.x+w*Z.x,origin[1]+u*X.y+v*D.y+w*Z.y,origin[2]+u*X.z+v*D.z+w*Z.z)
    data.uv.push(u,v)
    data.colour.push(c.r*t,c.g*t,c.b*t)
  }
  for(let i=0;i<index.length;i+=3){
    if(k<0)data.indices.push(base+index[i],base+index[i+1],base+index[i+2])
    else data.indices.push(base+index[i],base+index[i+2],base+index[i+1])
  }
  if(!arm){
    for(let i=1;i<rim.length-1;i++){
      if(k<0)data.indices.push(base+rim[0],base+rim[i+1],base+rim[i])
      else data.indices.push(base+rim[0],base+rim[i],base+rim[i+1])
    }
    return
  }
  // Sweep the exact edge loop back along the forearm, through the
  // elbow and into the shoulder. Every seam here shares indexed vertices.
  const path=arm.map(row=>row.slice(0,4)).reverse()
  const start=wrist.clone().addScaledVector(tangent,-r0*scale)
  path.unshift([...start.toArray(),.169*scale])
  const B=X.clone().applyQuaternion(bend),E=Z.clone().applyQuaternion(bend)
  const loop=rim.map(i=>{
    const a=Math.atan2(vertices[i*4],vertices[i*4+2])
    return [Math.sin(a),Math.cos(a)]
  })
  let previous=rim.map(i=>base+i)
  let position=start,heading=tangent,length=0
  for(let j=0;j<path.length-1;j++){
    const p=path[Math.max(j-1,0)],q=path[j],s=path[j+1],t=path[Math.min(j+2,path.length-1)]
    const count=high?(cuffs&&j===0?22:5):2
    for(let n=1;n<=count;n++){
      const v=n/count,b=1-v
      const row=q.map((value,i)=>value+v*(s[i]-value)+.5*b*v*(b*(2*value-p[i]-s[i])-v*(t[i]+value-2*s[i])))
      const centre=new Vector3().fromArray(row)
      const dir=position.clone().sub(centre).normalize()
      length+=position.distanceTo(centre)
      rot.setFromUnitVectors(heading,dir)
      B.applyQuaternion(rot)
      E.applyQuaternion(rot)
      heading=dir
      position=centre
      const ix=data.p.length/3
      const next=[]
      const peak=u=>Math.exp(-sq((u-v)/.061))
      const raised=cuffs&&j===0&&high?.279*(peak(.231)+peak(.405)+peak(.579)):0
      const r=row[3]*(1+raised)
      for(let i=0;i<loop.length;i++){
        const [dx,dz]=loop[i]
        radial.copy(centre).addScaledVector(B,dx*r).addScaledVector(E,dz*r)
        data.p.push(radial.x,radial.y,radial.z)
        data.uv.push(i/loop.length*.245,length)
        const s=.979+raised*.29
        data.colour.push(c.r*s,c.g*s,c.b*s)
        const a=previous[i],b=previous[(i+1)%loop.length],u=ix+i,w=ix+(i+1)%loop.length
        if(k<0)data.indices.push(a,u,b,b,u,w)
        else data.indices.push(a,b,u,b,w,u)
        next.push(u)
      }
      previous=next
    }
  }
}
