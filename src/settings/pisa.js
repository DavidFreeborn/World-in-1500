// Piazza del Duomo. Metres measured west and north of the bell tower,
// with west parallel to the nave. Sources and uncertainties in research/pisa.md.
import * as T from 'three'
import {tilePlane,tileRidge,tileDome} from './pisaTiles.js'

export function pisa({batch,part,block,post,drum,dome,PI,tau,sin,cos,rand,pale}){
  const signs=[-1,1],Q=PI/2,S=Math.sqrt(3)/2
  const plan=(w,n,angle=0)=>[.5*w-S*n,S*w+.5*n,-PI/3+angle]
  const warm=0xddd0b6,white=0xf9f1e3,bone=0xe6decd,milk=0xf3ebdf
  const grey=0xaaa99e,band=0x928f82,green=0x535b50,soot=0x514a43
  const shadow=0x61574b,black=0x251d16,bronze=0x39453d
  const lead=0x777c7e,seam=0xa1a09a,brick=0xae7052,clay=0x9b563b
  const {abs,hypot,atan2}=Math

  // Front of these small meshes faces +z. The precinct builder handles
  // material, weathering and navigation once for all sites.
  function mesh(p,f){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setIndex(f)
    g.computeVertexNormals()
    return g
  }
  function prism(points){
    const p=[],f=[],n=points.length
    for(const z of [.5,-.5]){
      const k=p.length/3
      for(const [x,y] of points)p.push(x,y,z)
      for(let i=2;i<n;i++)z>0?f.push(k,k+i-1,k+i):f.push(k,k+i,k+i-1)
    }
    for(let i=0;i<n;i++){
      const k=p.length/3,a=points[i],b=points[(i+1)%n]
      p.push(...a,.5,...a,-.5,...b,.5,...b,-.5)
      f.push(k,k+1,k+2,k+1,k+3,k+2)
    }
    return mesh(p,f)
  }
  // Arc spring at y=0. 'fill' fits each open gallery to the next floor.
  const templates=new Map()
  function curve(name,n,ratio=0){
    const key=name+'-'+n+'-'+ratio
    if(templates.has(key))return templates.get(key)
    const p=[],f=[],sweep=name==='disc'?tau:PI
    if(name==='window'||name==='disc'){
      if(name==='window')p.push(0,0,0)
      for(let i=0;i<(name==='window'?n+1:n);i++)p.push(cos(i*sweep/n)/2,sin(i*sweep/n)/2,0)
      for(let i=2;i<p.length/3;i++)f.push(0,i-1,i)
    }else{
      function strip(fn,reverse=false){
        for(let i=0;i<=n;i++){
          const a=i*PI/n,x=cos(a)*.5,y=sin(a)*.5,k=p.length/3
          p.push(...fn(x,y))
          if(i)reverse?f.push(k-2,k,k-1,k-1,k,k+1):f.push(k-2,k-1,k,k-1,k+1,k)
        }
      }
      const row=(x,y,z)=>name==='fill'?[x*ratio,y*ratio,z,x,.65,z]:[x*ratio,y*ratio,z,x,y,z]
      strip((x,y)=>row(x,y,.5))
      if(name!=='edge')strip((x,y)=>[x*ratio,y*ratio,.5,x*ratio,y*ratio,-.5],true)
      if(name==='fill'){
        strip((x,y)=>row(x,y,-.5),true)
        for(const s of signs){
          const k=p.length/3
          for(const z of [.5,-.5])p.push(s*ratio*.5,0,z,s*.5,0,z,s*.5,.65,z)
          if(s>0)f.push(k,k+1,k+2,k+3,k+5,k+4)
          else f.push(k,k+2,k+1,k+3,k+4,k+5)
        }
      }else if(name==='rim')strip((x,y)=>[x,y,.5,x,y,-.5])
    }
    const g=mesh(p,f)
    templates.set(key,g)
    return g
  }
  const triangle=prism([[-.5,0],[.5,0],[0,1]])
  const shaft=new T.CylinderGeometry(.46,.5,1,8,1,true)
  const neck=new T.CylinderGeometry(.5,.34,1,6,1,true)
  const finial=new T.CylinderGeometry(0,.5,1,6,1,true)
  const globe=new T.SphereGeometry(.5,6,4)
  const sphere=new T.SphereGeometry(.5,16,11)
  const plate=new T.PlaneGeometry()
  const belt=new T.CylinderGeometry(.5,.5,1,60,1,true)
  const round=curve('disc',12)
  const aperture=curve('window',8)

  // Revolution of a profile in metres. Keeping the sails contiguous gives a
  // clean roof outline where the baptistery's cone meets its outer dome.
  function revolve(rows,n=48,from=0,sweep=tau){
    const p=[],f=[]
    for(let j=0;j<rows.length;j++){
      const [y,r]=rows[j]
      for(let i=0;i<=n;i++){
        const a=from+sweep*i/n,k=p.length/3,l=k-1-n
        p.push(sin(a)*r,y,cos(a)*r)
        if(i&&j)f.push(l-1,l,k-1,l,k,k-1)
      }
    }
    return mesh(p,f)
  }
  // Small level changes keep returning mouldings from sharing a plane.
  function face(x,z,a,level=0){
    const nx=sin(a),nz=cos(a)
    function g(shape,u,y,r,w,h,d,color,roll=0,tilt=0){
      part(shape,x+u*nz+r*nx,y+level,z-u*nx+r*nz,w,h,d,color,a,tilt,roll)
    }
    function b(u,y,r,w,h,d,color,roll=0,tilt=0){
      if(d<.092&&!tilt)g(plate,u,y,r+d/2,w,h,1,color,roll)
      else block(x+u*nz+r*nx,y+level,z-u*nx+r*nz,w,h,d,color,a,tilt,roll)
    }
    function line(u1,y1,u2,y2,r,h,d,color){
      b((u1+u2)/2,(y1+y2)/2,r,hypot(u2-u1,y2-y1)+.04,h,d,color,atan2(y2-y1,u2-u1))
    }
    function col(u,y0,y1,r,w,color=milk,base=true){
      const h=y1-y0
      g(shaft,u,y0+h*.5-w*.16,r,w,h-w*.62,w,color)
      if(base)b(u,y0+w*.155,r,w*1.35,w*.33,w*1.35,bone)
      g(neck,u,y1-w*.53,r,w*1.42,w*.57,w*1.42,pale)
      b(u,y1-w*.12,r,w*1.55,w*.27,w*1.55,white)
    }
    function arch(u,y,r,w,d,color=milk,ratio=.81,kind='rim',n=9,rise=1){
      g(curve(kind,n,ratio),u,y,r,w,w*rise,d,color)
    }
    function disk(u,y,r,w,color){g(round,u,y,r,w,w,1,color)}
    function lozenge(u,y,r,w){
      for(const [i,f,c] of [[0,1,band],[1,.82,white],[2,.6,green],[3,.49,bone],[4,.28,warm]]){
        b(u,y,r+i*.024,w*f,w*f,.089,c,PI*.25)
      }
    }
    // An inset round-headed opening. The stone outer frame stands proud of
    // the dark reveal. Both share the same spring line.
    function lancet(u,y,r,w,h,frame=true){
      const top=y+h-w*.5
      if(frame){
        arch(u,top,r+.08,w*1.44,.22,bone,.72,'rim',8)
        b(u,y-.055,r+.08,w*1.34,.15,.27,warm)
      }
      g(aperture,u,top,r+.074,w,w,1,black)
      b(u,(top+y)*.5,r+.041,w,top-y,.066,black)
      if(frame){
        b(u,top-(top-y)*.5,r+.063,w*.76,(top-y)*.98,.032,0x3a3634)
        for(const s of signs)b(u+s*w*.57,top-(top-y)*.5,r+.06,w*.16,top-y,.19,grey)
      }
    }
    function cornice(y,w,r=0,d=.55){
      b(0,y-.16,r+.065,w+.071,.16,d*.68,band)
      b(0,y,r+.095,w+.12,.21,d,bone)
      b(0,y+.16,r+.14,w+.18,.12,d+.08,white)
    }
    function portal(u,r,w,h,base=.6,color=bronze){
      b(u,base+h*.5,r+.105,w,h,.27,color)
      b(u,base+h*.5,r+.265,.041,h,.074,black)
      for(const s of signs){
        b(u+s*w*.56,base+h*.5,r+.19,w*.13,h+.12,.49,milk)
        col(u+s*w*.704,base,base+h+.8,r+.3,w*.115,warm)
        for(let j=0;j<5;j++){
          const y=base+h*(j+.5)/5
          b(u+s*w*.248,y,r+.267,w*.414,h*.182,.088,soot)
          b(u+s*w*.248,y,r+.315,w*.37,h*.16,.042,color)
        }
      }
      const top=base+h+.55
      b(u,top-.245,r+.21,w*1.31,.61,.52,white)
      b(u,top+.059,r+.27,w*1.52,.23,.65,band)
      g(aperture,u,top+.21,r+.206,w*1.16,w*1.16,1,shadow)
      arch(u,top+.19,r+.28,w*1.51,.54,milk,.8,'rim',12)
      arch(u,top+.19,r+.52,w*1.48,.12,grey,.93,'rim',12)
    }
    function pediment(u,y,r,w,h,depth,color){
      g(triangle,u,y,r,w,h,depth,color)
      for(const s of signs)line(u+s*w*.5,y+.025,u,y+h+.055,r+.13+s*.012,.19,depth+.37,white)
    }
    return {b,g,col,line,arch,disk,lozenge,lancet,cornice,portal,pediment}
  }
  // Actual triangular end walls meet the sloping roof, with separate lead
  // cappings or tile ridges. The gable ends point along local +/- z.
  function gable(x,y,z,w,rise,d,yaw,wall,cover,over=.36){
    const {g,b,line}=face(x,z,yaw)
    g(triangle,0,y-.095,0,w,rise+.09,d,wall)
    for(const s of signs){
      const slope=2*rise/w
      line(0,y+rise,s*(w/2+over),y-slope*over,0,.245,d+over*1.68+s*.038,cover)
    }
    if(cover===lead)b(0,y+rise+.112,0,.33,.24,d+over*1.82,seam)
    else{
      const l=hypot(rise,w/2),run=w/2+over+.1225*rise/l
      const eave=y-2*rise*over/w+.1225*w/(2*l)
      const depth=d+over*1.68+.031
      for(const s of signs){
        const pitch=tilePlane(depth,run,run*2*rise/w)
        part(pitch,x+s*run*cos(yaw),eave,z-s*run*sin(yaw),1,1,1,brick,yaw+s*Q)
      }
      const center=y+rise+.218
      g(tileRidge([0,center,-depth*.5],[0,center,depth*.5]),0,0,0,1,1,1,brick)
    }
  }

  // Cathedral. The crossing, not the centre of the Latin cross, is at 56,28.
  batch(...plan(56,28),()=>{
    const naveEnd=62.7,eastEnd=27.7,side=16.72,wing=10.76,arm=30.4
    const half=7.65,tranHalf=5.9
    // Steps and low plinth. Small differences at the return keep the two
    // perpendicular flights from sharing the same face.
    for(let i=0;i<4;i++){
      const f=1.16-i*.31,h=.22+i*.154
      block((naveEnd+2.02-eastEnd)/2,h*.5-.04-.005*i,0,naveEnd+2.02+eastEnd+2*f,h+.08+.01*i,2*side+2*f,i?bone:grey)
      block(0,h*.5-.052-.005*i,0,2*wing+2*f,h+.08+.01*i,2*arm+2*f,i?bone:grey)
    }
    // Repeated bay units distinguish the blind arcades of the aisles,
    // the square-headed galleries above and the windows of the clerestory.
    function courses(F,width,y0,y1,spacing=1.34){
      for(let y=y0;y<y1;y+=spacing)F.b(0,y,-.008,width+.018,.19,.062,rand()>.4?grey:0xb4ada1)
    }
    const hood=mesh([-.5,0,0,-.5,0,1,0,1,0,  -.5,0,1,.5,0,1,0,1,0,
      .5,0,1,.5,0,0,0,1,0,  -.5,0,0,.5,0,0,.5,0,1,-.5,0,1],
      [0,1,2,3,4,5,6,7,8,9,10,11,9,11,12])
    // Mödlinger et al., fig. 1 and §1.2. The visible panel groups and
    // bosses follow the measured leaves. The narrative reliefs are omitted.
    function ranieri({b,g,disk,arch},u){
      const leaf=0x594f44,frame=0x806c54
      for(const s of signs){
        const c=u+s*.753
        b(c,3.017,.163,1.5,4.7,.295,leaf)
        for(let j=0;j<7;j++){
          const y=.667+4.7*(j+.5)/7,ends=j===0||j===6
          for(const i of ends?[0]:[-1,1]){
            const w=ends?1.159:.507,m=c+i*.334
            b(m,y,.302,w+.094,.541,.071,black)
            b(m,y,.341,w,.451,.052,0x645748)
          }
        }
        b(c,3.018,.371,.049,3.273,.068,frame)
        b(u+s*1.58,3.011,.209,.389,4.733,.547,milk)
        b(u+s*1.58,.895,.254,.505,.523,.636,warm)
        b(u+s*1.58,5.204,.286,.48,.341,.59,bone)
      }
      for(let j=0;j<8;j++){
        const y=.722+j*.655
        b(u,y,.324,2.864,.083,.125,frame)
        for(let i=-4;i<=4;i++)disk(u+i*.338,y,.413,.098,bone)
      }
      b(u,3.023,.33,.061,4.649,.1,frame)
      b(u,5.672,.287,3.624,.675,.583,warm)
      for(let j=-7;j<=7;j++){
        disk(u+j*.224,5.711,.597,.189,band)
        disk(u+j*.224,5.711,.611,.117,bone)
      }
      g(aperture,u,6.004,.203,2.468,2.468,1,warm)
      arch(u,6.006,.282,3.364,.545,milk,.729,'rim',14)
      arch(u,6.005,.543,3.106,.116,green,.822,'edge',14)
      for(let j=1;j<=11;j++){
        const a=j*PI/12
        disk(u+1.4*cos(a),6.01+1.4*sin(a),.622,.134,bone)
      }
    }
    function lower(F,width,bays,door=-1,offset=0){
      const {b,col,arch,lancet,lozenge,cornice,disk,portal,g}=F
      const dx=(width-.51)/bays,spring=10.42-dx*.46
      courses(F,width,1.36,15.24,1.38)
      cornice(10.65,width);cornice(15.28,width)
      b(0,.85,.05,width+.079,.27,.41,grey)
      for(let i=0;i<=bays;i++){
        const u=dx*(i-bays/2)
        col(u,offset===3&&(i===door||i===door+1)?6.047:.92,spring,.114,.52)
        if(i===bays)continue
        const m=u+dx*.5
        arch(m,spring,.118,dx,.53,bone,.81,'rim',11,.95)
        arch(m,spring,.357,dx,.098,white,.94,'edge',11,.95)
        if(i===door){
          if(offset===3)ranieri(F,m)
          else portal(m,.116,1.963,4.033)
          // San Ranieri on the southeast and the opposite transept door.
          if(offset===3||offset===4){
            const top=offset===3?7.915:7.12
            g(hood,m,top,.006,4.46,.798,1.875,lead)
            b(m,top-.076,1.829,4.422,.15,.147,soot)
            for(const s of signs){
              b(m+s*1.929,top-.125,.859,.186,.214,1.832,soot)
              b(m+s*1.926,top-.304,.414,.324,.343,.89,band)
              b(m+s*1.927,top-.665,.105,.283,.395,.323,bone)
            }
            if(offset===4)arch(m,5.414,.428,3.02,.213,green,.918,'edge',11)
          }
          lozenge(m,spring-.11,.081,dx*.31)
        }else if(offset===3?i===2:offset===4?i===3:(i+offset)%3===0){
          lancet(m,spring-1.72,.035,dx*.318,2.72)
          if(offset===2)lancet(m,3.02,.037,dx*.268,2.52,false)
        }else lozenge(m,spring+.05,.045,dx*.332)
      }
      const count=Math.round(width/(bays===5&&width<16?1.412:2.13)),span=(width-.32)/count
      for(let i=0;i<=count;i++){
        const u=(i-count*.5)*span
        b(u,12.99,.094,.235,4.57,.35,milk)
        b(u,14.992,.135,.415,.264,.422,pale)
        if(i===count)continue
        if((i+offset)%2===0)lancet(u+.5*span,12.41,.021,.7,2.27,false)
        else if(i%4===1)lozenge(u+.5*span,14.15,.042,.628)
        else{
          disk(u+.5*span,14.16,.052,.87,grey)
          disk(u+.5*span,14.16,.072,.61,milk)
        }
      }
    }
    function high(F,width,bays,start,top,style=0){
      const {b,lancet,arch,col,lozenge,cornice}=F
      const span=(width-.32)/bays,spring=top-span*.48-.37
      courses(F,width,start-.5,top-.48,1.02)
      cornice(top-.16,width)
      for(let i=0;i<=bays;i++){
        const u=span*(i-bays*.5),m=u+.5*span
        if(style===1)b(u,(start+top)/2,.09,.28,top-start,.37,bone)
        else col(u,start,spring,.085,.318,milk,false)
        if(i===bays)continue
        if(style!==1)arch(m,spring,.097,span,.364,bone,.8,'rim',9)
        if(i%2===0)lancet(m,start+.72,.036,.875,spring-start+.03,style!==1)
        else lozenge(m,spring+.12,.037,.83)
      }
    }
    function ridge(F,width,first,last,rise,low,spacing=1.3){
      const z=(first+last)/2,l=last-first,angle=atan2(rise,l)
      const slope=hypot(l,rise)
      F.b(0,low+rise*.5,z,width+.32,.235,slope+.38,lead,0,angle)
      F.b(0,low-.052,last+.14,width+.45,.155,.26,shadow)
      const n=Math.ceil(width/spacing)
      for(let i=0;i<=n;i++)F.b((i/n-.5)*width,low+.136+rise*.5,z,.06,.074,slope+.27,seam,0,angle)
    }
    function wingWall(west){
      const length=(west?naveEnd:eastEnd)-wing,mid=(west?1:-1)*(wing+length*.5)
      block(mid,7.78,0,length,15.1,2*side,milk)
      // Sloping gable across the full width, behind the two lean-tos.
      part(triangle,mid,15.15,0,side*2,5.86,length-.104,bone,Q)
      for(const s of signs){
        lower(face(mid,s*side,s===1?0:PI),length,west?14:5,-1,west?0:2)
        ridge(face(mid,0,s===1?0:PI),length,half-.1,side+.18,3.22,15.54)
        high(face(mid,s*half,s===1?0:PI),length,west?18:7,18.74,26.2)
      }
    }
    wingWall(true);wingWall(false)
    block(0,7.65,0,2*wing,15.4,2*side,bone)
    block((naveEnd-eastEnd)*.5,20.11,0,naveEnd+eastEnd-.213,11.98,2*half,bone)
    const stations=[[-eastEnd,-8.18],[8.18,naveEnd]]
    for(const [start,end] of stations){
      const length=end-start,x=(end+start)*.5
      gable(x,26.25,0,2*half,4.23,length,Q,bone,lead)
      for(const s of signs){
        const f=face(x,0,s===1?0:PI)
        const n=Math.ceil(length/1.67)
        for(let i=0;i<=n;i++){
          const u=length*(i/n-.5)
          f.b(u,28.43,3.96,.079,.081,9.04,seam,0,.505)
          if(i%2===0)f.b(u,26.48,7.68,.26,.51,.25,bone)
        }
      }
    }
    // Transepts. The parallel ranges terminate at, not through, one another.
    for(const s of signs){
      // The valleys run diagonally from the drum to each re-entrant
      // corner, keeping the lead continuous between the two lean-tos.
      for(const t of signs){
        const x0=t*5.824,x1=t*10.735,z0=s*7.525,z1=s*16.714
        const A=[x0,18.74,z0],B=[x1,18.83,z0],C=[x1,15.625,z1],D=[x0,18.185,z1]
        const f=t*s>0?[0,2,1,3,5,4]:[0,1,2,3,4,5]
        part(mesh([...A,...B,...C,...A,...C,...D],f),0,0,0,1,1,1,lead)
      }
      const l=arm-side,z=s*(side+l*.5),a=s===1?0:PI
      block(0,7.8,z,wing*2,15.15,l,milk)
      part(triangle,0,15.13,z,2*wing,5.71,l-.109,bone)
      for(const h of signs){
        const door=s<0?3:h<0?1:-1
        lower(face(h*wing,z,h*Q,.035),l,5,door,h<0?(s<0?3:4):0)
        ridge(face(0,z,h*Q),l,tranHalf-.1,wing+.14,2.56,15.55)
      }
      const upper=arm-half,uz=s*(half+.5*upper)
      block(0,19.23,uz,2*tranHalf,9.5,upper-.215,milk)
      for(const h of signs)high(face(h*tranHalf,uz,h*Q),upper,10,18.03,24.09,1)
      gable(0,24.13,uz,2*tranHalf,3.1,upper,0,bone,lead)
      for(const t of signs){
        const G=face(0,uz,t*Q)
        for(let i=-6;i<=6;i++){
          const u=i*1.8
          G.b(u,25.756,3.072,.064,.077,6.942,seam,0,.482)
          if(i%2===0)G.b(u,24.367,5.88,.23,.59,.243,bone)
        }
      }
      const end=face(0,s*arm,a)
      for(const t of signs){
        lower(face(t*7.715,s*arm,a),5.99,2,-1,1)
      }
      high(end,2*tranHalf,5,19.28,24.1,1)
      end.pediment(0,24.27,.06,11.94,3.12,.34,bone)
      end.disk(0,25.54,.271,.99,grey)
      end.disk(0,25.54,.293,.718,white)
      end.col(0,27.25,28.65,.06,.303,bone)
      end.g(globe,0,28.78,.06,.33,.38,.33,bone)
    }

    // Eastern gable, seen over the arcade of the apse from the bell tower.
    for(const s of signs)lower(face(-eastEnd,s*12.025,-Q,.036),9.32,3,-1,2)
    const rear=face(-eastEnd,0,-Q,.034)
    high(rear,15.3,5,20.93,26.2)
    rear.pediment(0,26.19,.162,15.62,4.28,.411,milk)
    for(const s of signs){
      rear.disk(s*.737,28.87,.388,.99,grey)
      rear.disk(s*.737,28.87,.405,.61,black)
      rear.lancet(s*2.06,26.47,.36,.67,1.95)
      rear.lozenge(s*3.71,27.1,.373,.762)
      for(let k=1;k<5;k++){
        const u=k*1.456,h=4.01-u*.536
        rear.b(s*u,26.28+h*.5,.409,.198,h,.244,white)
      }
    }
    rear.col(0,26.31,30.52,.379,.27)
    // The original bronze griffin stood on a column above the east end.
    rear.col(0,30.43,32.1,.12,.357)
    rear.g(globe,0,32.49,.17,.58,.54,.95,bronze)
    rear.g(globe,0,32.85,.51,.295,.457,.345,bronze)
    for(const s of signs){
      rear.g(triangle,s*.221,32.48,.004,.14,.55,.63,green)
      for(const r of [-.165,.383])rear.b(s*.164,32.24,r,.092,.37,.11,bronze)
    }
    // Three semicircular apses. Only the eastern gallery has open arches
    // and a second colonnade immediately below the conical roof.
    function apse(x,z,a,r,central){
      const h=central?20.35:17.94,count=central?7:5
      const ring=(y,rr,height,c)=>{
        part(drum,x,y,z,rr*2,height,rr*2,c,a)
      }
      for(let j=0;j<4;j++)ring(.064+j*.155,r+1.13-.28*j,.23,j?bone:grey)
      const low=10.61
      ring(5.62,r,10,bone)
      ring((h+low)/2,r-.608,h-low,central?0xc9b899:warm)
      for(let j=0;j<8;j++)part(belt,x,1.18+j*1.18,z,2*r+.047,.152,2*r+.047,grey,a)
      for(const y of [.8,low,h,...(central?[16.22]:[]) ]){
        ring(y-.115,r+.46,.186,band)
        ring(y+.048,r+.59,.175,white)
        ring(y+.182,r+.511,.095,bone)
      }
      const span=2*Math.tan(Q/count)*r
      for(let i=0;i<count;i++){
        const t=a+((i+.5)/count-.5)*PI,f=face(x,z,t)
        const spring=10.28-span*.47
        f.arch(0,spring,r+.13,span,.466,bone,.79,'rim',11)
        f.arch(0,spring,r+.34,span,.148,white,.93,'edge',11)
        if(i%2===1)f.lancet(0,spring-2.68,r,span*.37,3.51)
        else f.lozenge(0,spring-.058,r+.039,span*.363)
      }
      for(let i=0;i<=count;i++){
        const f=face(x,z,a+(i/count-.5)*PI)
        f.col(0,.897,10.28-span*.47,r+.262,.521,i%3?milk:warm)
      }
      const n=central?17:11,top=central?16.22:h
      const pitch=2*(r+.16)*Math.tan(Q/n)
      for(let i=0;i<=n;i++){
        const t=(i/n-.5)*PI+a,F=face(x,z,t),spring=top-.65*pitch
        F.col(0,low+.175,spring,r+.193,.32,i%4?white:0xb8aa99)
        if(central)F.col(0,16.37,h-.082,r+.19,.292,i%3?milk:grey)
        if(i===n)continue
        const A=face(x,z,t+Q/n)
        A.arch(0,spring,r+.234,pitch,.627,milk,.74,'fill',8)
        A.arch(0,spring,r+.552,pitch,.103,white,.901,'edge',8)
        if(i%4===0)A.lancet(0,low+.39,r-.598,1.06,spring-low-.03)
        else if(!central)A.lozenge(0,spring-1.41,r-.57,.63)
      }
      const rr=r+.71,rise=central?2.88:2.29
      ring(h+.24,rr,.136,shadow)
      part(revolve([[0,rr],[rise,.05]]),x,h+.29,z,1,1,1,lead,a)
      for(let i=0;i<=28;i++){
        const F=face(x,z,a+(i/28-.5)*PI)
        F.b(0,h+.34+rise*.5,rr*.5,.065,.071,hypot(rr,rise),seam,0,atan2(rise,rr))
      }
    }
    apse(-eastEnd,0,-Q,7.33,true)
    for(const s of signs)apse(0,s*arm,s===1?0:PI,4.63,false)

    // Western façade. Four projecting loggias leave actual openings between
    // the marble shafts. The portals stand in for the lost medieval doors.
    {
      const W=face(naveEnd,0,Q)
      const {b,g,col,line,arch,disk,lozenge,lancet,cornice,portal}=W
      b(0,6.027,.706,33.67,10.91,1.519,milk)
      for(let i=0;i<11;i++)b(0,1.123+i*.97,1.463,33.68,.152,.06,grey)
      for(const s of signs){
        b(s*16.31,5.96,1.65,1.24,10.84,.76,white)
        b(s*16.31,8.92,1.59,1.53,.42,1.19,warm)
        b(s*16.31,1.05,1.573,1.61,.67,1.31,bone)
      }
      const spacing=[-15.53,-11.26,-6.54,-2.68,2.68,6.54,11.26,15.53]
      for(let j=0;j<7;j++){
        const left=spacing[j],right=spacing[j+1],u=(left+right)/2,w=right-left
        arch(u,8.86,1.623,w,.623,bone,.885,'rim',14)
        arch(u,8.86,1.933,w,.124,white,.943,'edge',14)
        if(j)col(left,.89,8.86,1.707,.75,j%3?milk:warm)
        if(j%2===0)lozenge(u,9.43,1.523,1.61)
        else{
          const main=j===3
          portal(u,1.513,main?3.073:2.29,main?6.19:4.57,.68,main?bronze:0x4d5044)
          if(!main){
            disk(u,9.81,1.524,1.31,grey)
            disk(u,9.81,1.561,1.08,bone)
            disk(u,9.81,1.591,.39,band)
          }
        }
      }
      // The stepped upper wall behind the galleries is darker in shade.
      b(0,14.16,-.077,33.35,5.94,.735,0xcfc3ae)
      b(0,22.97,.038,14.33,12.11,.693,0xcebea1)
      g(triangle,0,16.99,.06,33.36,9.114,.566,warm)
      g(triangle,0,28.16,.07,14.35,5.21,.68,bone)
      for(let i=0;i<15;i++){
        const y=11.9+i*1.172
        b(0,y,.395,y<17?33.43:y<22?32.7-(y-17)*3.53:14.51,.171,.069,band)
      }
      for(const y of [11.46,16.96,22.11,27.86]){
        const w=y<20?33.82:14.64
        b(0,y,.995,w,.336,2.1,bone)
        cornice(y+.041,w,1.996,.514)
        b(0,y+.18,1.09,w+.17,.094,2.14,warm)
      }
      for(const [y,holes] of [[12.24,[-9.69,-3.23,0,3.23,9.69]],[17.68,[-4.82,0,4.82]],
        [22.83,[-4.19,-.84,.84,4.19]],[28.34,[-.77,.77]]]){
        for(const u of holes)lancet(u,y,.43,.86,y<24?3.01:2.43)
      }
      function row(base,y,span,n,slope=0){
        const w=span/n
        for(let j=0;j<=n;j++){
          const u=(j-.5*n)*w,h=y-abs(u)*slope,next=y-abs(u+.5*w)*slope
          col(u,base+.21,h,1.656,.363,j%6?milk:0xbfb3a2)
          if(j===n)continue
          arch(u+w*.5,next,1.66,w,.635,milk,.763,'fill',10)
          arch(u+w*.5,next,1.974,w,.08,white,.893,'edge',10)
          if(!slope){
            disk(u+w*.5,next+w*.538,2.028,.273,j%3?band:0x8b5342)
            disk(u+w*.5,next+w*.538,2.045,.109,white)
          }
        }
      }
      row(11.48,15.57,30.7,19)
      row(17.02,20.89,14.45,9)
      row(22.16,26.68,13.41,8)
      row(27.93,31.87,12.32,8,.475)
      for(const s of signs){
        for(let j=0;j<5;j++){
          const u=8.47+j*1.401
          col(s*u,17.18,21.76-(u-7.16)*.53,1.657,.337,j%3?milk:grey)
        }
        for(const [u,y,v,z] of [[16.53,17.11,7.124,22.15],[7.16,28.01,0,33.38]]){
          line(s*u,y,s*v,z,1.131+s*.014,.467,2.05,bone)
          line(s*u,y+.312,s*v,z+.312,1.24+s*.014,.182,2.071,white)
          const n=Math.floor(hypot(u-v,z-y)/.72)
          for(let i=1;i<n;i++)g(globe,s*(u+(v-u)*i/n),y+(z-y)*i/n+.541,1.922,.31,.31,.219,bone)
        }
        for(const [u,y,h] of [[16.134,17.28,1.2],[6.551,29,1.47]])figure(W,s*u,y,1.526,h,milk)
      }
      figure(W,0,33.71,1.26,2.45,0xc8ac70)
    }

    // The octagonal drum and its eight blind arches support an elliptical
    // pointed vault. The dome was surveyed at about 45 metres above ground.
    {
      const rx=11,rz=8.89
      const oct=new T.CylinderGeometry(.5,.5,1,8,1,false,PI/8)
      part(oct,0,23.24,0,rx*2,14.6,rz*2,milk)
      for(let j=0;j<8;j++){
        const a=j*PI/4,u=a-PI/8,v=a+PI/8
        const dx=(sin(v)-sin(u))*rx,dz=(cos(v)-cos(u))*rz
        const F=face((sin(v)+sin(u))*rx/2,(cos(v)+cos(u))*rz/2,atan2(-dz,dx))
        const span=hypot(dx,dz),spring=29.987-.44*span
        F.arch(0,spring,.065,span*.954,.34,band,.85,'rim',15,.966)
        F.arch(0,spring,.221,span*.94,.227,bone,.883,'rim',15,.96)
        for(const s of signs)F.b(s*span*.432,spring-1.877,.091,.425,3.82,.337,bone)
      }
      for(const [y,h,k,c] of [[30.21,.19,1.025,band],[30.41,.247,1.04,white]]){
        part(drum,0,y,0,2*rx*k,h,rz*2*k,c)
      }
      const profile=[[30.46,.911],[31.98,.897],[33.68,.876],[35.61,.831],[37.24,.773],
        [38.83,.697],[40.38,.593],[41.8,.471],[43.18,.32],[44.38,.139],[44.96,.025]]
      part(revolve(profile,72),0,0,0,rx,1,rz,lead)
      for(let i=0;i<36;i++){
        const a=tau*i/36
        part(revolve(profile.map(([y,r])=>[y,r+.004]),1,a-.004,.008),0,0,0,rx,1,rz,seam)
        const pitch=2*Math.tan(PI/36)*hypot(cos(a)*rx,sin(a)*rz)
        const t=a+PI/36,A=face(sin(t)*rx,cos(t)*rz,atan2(rz*sin(t),rx*cos(t)))
        const F=face(sin(a)*rx,cos(a)*rz,atan2(rz*sin(a),rx*cos(a)))
        A.col(0,30.53,32.71,0,.232)
        A.g(finial,0,33.74,.026,.308,1.9,.308,white)
        F.arch(0,32.71,.078,pitch,.52,bone,.808,'fill',8,.9)
        F.pediment(0,33.414,.136,pitch,1.19,.37,bone)
        F.disk(0,33.855,.342,.348,green)
        F.g(finial,0,34.98,.209,.267,1.03,.266,milk)
      }
      post(0,45.22,0,.265,.91,shadow)
      part(sphere,0,46.676,0,2.419,2.54,2.419,lead)
    }
  })

  // Small sculptural silhouettes placed on the rooflines.
  function figure(F,u,y,r,h,color){
    F.b(u,y+.066*h,r,.405*h,.137*h,.379*h,band)
    F.g(neck,u,y+.49*h,r,.283*h,.742*h,.317*h,color,0,PI)
    F.g(globe,u,y+.892*h,r,.207*h,.258*h,.21*h,color)
    for(const s of signs)F.line(u+s*.069*h,y+.823*h,u+s*.171*h,y+.467*h,r,.084*h,.112*h,color)
  }

  // San Giovanni. Twenty blind bays, eighty gallery shafts, then the twelve
  // upper windows, offset from the arcades below.
  batch(...plan(193,28),()=>{
    const shell=(y0,y1,r,c)=>part(c===grey||c===band?belt:drum,0,(y0+y1)*.5,0,r*2,y1-y0,r*2,c)
    const radius=16.612
    function lip(y,r){
      shell(y-.197,y-.069,r-.126,band)
      shell(y-.081,y+.134,r,milk)
      shell(y+.13,y+.228,r-.146,bone)
    }
    shell(-.08,.252,17.637,grey)
    shell(.233,.503,17.357,bone)
    lip(.615,17.13)
    shell(.421,13.262,radius,milk)
    for(let j=0;j<9;j++)shell(.923+1.277*j,1.099+1.277*j,radius+.022,grey)
    lip(13.176,17.284)
    shell(13.269,20.538,15.802,0xb4a78e)
    for(let j=0;j<5;j++)shell(14.03+j*1.231,14.246+j*1.231,15.844,band)
    const span=2*radius*Math.tan(PI/20)
    for(let i=0;i<20;i++){
      const a=i*tau/20,F=face(0,0,a),P=face(0,0,a+PI/20)
      P.col(0,.808,9.84,16.72,.704,milk)
      F.arch(0,9.83,16.71,span,.648,milk,.88,'rim',14,1.025)
      F.arch(0,9.83,16.947,span,.294,white,.951,'edge',14,1.053)
      F.arch(0,9.83,16.748,span,.263,grey,.956,'edge',14,1.156)
      if(i%5===0){
        F.portal(0,16.614,2.619,6.279,.703,i===15?bronze:0x594334)
        F.arch(0,7.735,17.021,4.43,.781,bone,.908,'rim',14)
        F.arch(0,7.735,17.398,4.57,.185,white,.958,'edge',14)
        figure(F,0,7.635,16.956,1.59,bone)
      }else{
        F.lancet(0,6.483,16.648,.88,3.977)
        F.arch(0,10,16.688,1.813,.409,milk,.8,'rim',8)
      }
      F.lancet(0,15.54,15.85,1.08,3.873,false)
    }
    const pitch=2*16.79*Math.tan(PI/80)
    for(let i=0;i<80;i++){
      const a=i*tau/80+PI/80,F=face(0,0,a),A=face(0,0,a+PI/80)
      F.col(0,13.42,18.947,16.714,.331,i%9===0?grey:milk)
      A.arch(0,18.944,16.756,pitch,.658,bone,.77,'fill',8,1.34)
      A.arch(0,18.944,17.117,pitch,.124,white,.874,'edge',8,1.171)
      if(i%2)continue
      // Pinnacles alternate with the narrow sculptured pediments.
      F.b(0,21.12,16.714,.396,2.36,.562,bone)
      F.b(0,22.298,16.784,.555,.21,.664,white)
      F.g(finial,0,23.61,16.754,.556,2.596,.581,white)
      F.b(0,19.84,16.85,.509,.177,.734,grey)
      const H=face(0,0,a+PI/40)
      H.pediment(0,20.152,16.473,pitch*1.738,2.596,.591,milk)
      H.g(triangle,0,20.267,16.827,pitch*1.32,1.966,.172,shadow)
      H.g(triangle,0,20.304,16.933,pitch*1.095,1.808,.152,warm)
      H.g(finial,0,23.01,16.755,.373,.932,.374,bone)
      H.g(neck,0,20.819,16.987,.76,1.26,.573,pale)
      H.g(globe,0,21.539,17.03,.41,.461,.4,milk)
    }
    lip(20.168,17.147)
    shell(20.057,24.369,15.937,0xc5baa6)
    lip(24.266,16.56)
    shell(24.204,28.875,16.126,milk)
    for(let j=0;j<3;j++)shell(25.05+j*1.27,25.279+j*1.27,16.17,grey)
    lip(28.91,16.441)
    for(let i=0;i<12;i++){
      const a=tau*i/12,F=face(0,0,a),P=face(0,0,a+PI/12)
      F.lancet(0,24.973,16.182,2.016,3.727)
      F.col(0,24.919,27.368,16.441,.186,milk)
      for(const s of signs)F.arch(s*.493,27.34,16.402,1.014,.429,white,.789,'rim',8)
      F.pediment(0,28.714,16.047,4.236,3.382,.79,bone)
      for(const [r,w,c] of [[16.534,1.09,grey],[16.56,.916,white],[16.581,.693,green],[16.605,.506,warm]])F.disk(0,29.86,r,w,c)
      F.g(finial,0,32.55,16.186,.454,1.361,.464,milk)
      P.b(0,26.668,16.132,.676,4.433,.761,bone)
      P.b(0,29.375,16.178,.936,1.013,.741,bone)
      for(const j of [-1,0,1])P.g(finial,.288*j,30.627-.22*abs(j),16.233,.293,1.585,.391,white)
      if(i%2===0)P.b(0,29.123,16.92,.357,.391,1.825,grey)
    }

    // The two different weathering skins meet on the NW/SE-facing halves.
    const profile=[[28.91,15.957],[30.69,15.849],[32.255,15.543],[34.084,14.883],
      [35.819,13.921],[37.453,12.705],[38.85,11.31],[40.136,9.754],[41.301,8.012],
      [42.337,6.269],[49.116,4.063]]
    for(let i=0;i<12;i++){
      const a=i*tau/12,theta=a-PI/12
      const metal=sin(a)-cos(a)>0
      const F=face(0,0,a),P=face(0,0,theta)
      const skin=revolve(profile,8,theta,tau/12)
      part(metal?skin:tileDome(skin,profile,8),0,0,0,1,1,1,metal?lead:clay)
      for(let j=1;j<5;j++){
        const t=theta+j*tau/60
        const rows=profile.map(([y,r])=>[y+.041,r+.073])
        part(revolve(rows,1,t-.003,.006),0,0,0,1,1,1,metal?seam:brick)
      }
      for(let j=1;j<profile.length;j++){
        const [ya,ra]=profile[j-1],[yb,rb]=profile[j]
        const rise=yb-ya,run=ra-rb
        P.b(0,(ya+yb)/2,(ra+rb)*.5,.305-.006*j,.24,hypot(run,rise)+.078,milk,0,atan2(rise,run))
        if(j>1)P.g(finial,0,yb+.124,rb+.138,.33,.515,.33,warm)
      }
      // Small projecting windows at the base of the stone-ribbed dome.
      F.b(0,31.7,15.326,1.65,3.539,1.193,warm)
      F.lancet(0,30.813,15.934,1.057,2.349)
      F.pediment(0,33.44,15.412,2.322,1.721,1.143,bone)
      F.disk(0,33.993,16.039,.491,green)
      F.g(finial,0,35.35,15.47,.326,.973,.326,milk)
    }
    lip(49.052,4.254)
    part(dome,0,49.204,0,8.1,6.27,8.1,lead)
    figure(face(0,0,-Q),0,52.258,0,2.54,bronze)
  })

  // A hipped roof with one unbroken ridge. Four separate planes retain crisp
  // eaves when the light moves across the square.
  function hip(x,y,z,w,d,rise,c){
    const hw=w*.5,hd=d*.5,h=Math.max(.015,hw-hd)
    const a=[-hw,0,-hd],b=[hw,0,-hd],e=[-hw,0,hd],f=[hw,0,hd]
    const l=[-h,rise,0],r=[h,rise,0]
    part(mesh([...a,...l,...r,...b,...e,...f,...r,...l,...a,...e,...l,...b,...r,...f],
      [0,1,2,2,3,0,4,5,6,6,7,4,8,9,10,11,12,13]),x,y,z,1,1,1,c)
    if(c===lead)block(x,y+rise+.039,z,2*h+.024,.15,.188,seam)
    else{
      const long=tilePlane(w,hd,rise,true),short=tilePlane(d,hd,rise,true)
      const ridge=(a,b)=>part(tileRidge(a,b),x,y,z,1,1,1,brick)
      for(const s of signs){
        part(long,x,y,z+s*hd,1,1,1,brick,s>0?0:PI)
        part(short,x+s*hw,y,z,1,1,1,brick,s*Q)
        for(const t of signs)ridge([s*hw,.093,t*hd],[s*h,rise+.097,0])
      }
      ridge([-h,rise+.112,0],[h,rise+.112,0])
    }
    block(x,y-.068,z,w,.16,d,c===lead?shadow:0x663a24)
  }
  // The long range of the Campo Santo, with the two entrances on its
  // southern wall. The central court is open all the way to the ground.
  batch(...plan(131.6,106.67,-atan2(8.2,124)),()=>{
    const L=124.74,D=48.5,w=105.1,d=20.65
    const h=10.16,y=7.259
    const foil=new T.RingGeometry(.349,.5,10)
    function gallery(F,len,n){
      const pitch=len/n
      F.b(0,1.126,0,len,2.368,.866,bone)
      F.b(0,2.324,0,len+.085,.221,.971,grey)
      F.b(0,9.675,0,len+.101,.968,.871,milk)
      for(let i=0;i<n;i++){
        const u=(i-(n-1)*.5)*pitch
        F.b(u-pitch*.5,4.621,0,.68,5.68,.943,pale)
        F.arch(u,y,0,pitch,.876,milk,.829,'fill',8,.837)
        for(const s of signs){
          F.b(u+s*pitch*.128,4.821,0,.143,4.941,.2,bone)
          F.g(foil,u+s*.178*pitch,y+.724,.059,.658,.658,1,bone)
        }
        F.g(foil,u,y+.978,.082,.821,.821,1,milk)
        for(let j=-1;j<=1;j++)F.arch(u+j*.267*pitch,y-.115,0,.267*pitch,.22,milk,.818,'edge',5,1.19)
      }
      F.b(len*.5,4.688,0,.673,5.636,.943,pale)
    }
    for(const s of signs){
      const outer=s*D*.5
      block(0,5.022,outer-.442*s,L+.09,10.281,.884,milk)
      block(s*(L*.5-.464),5.024,0,.928,10.278,D-1.766,bone)
      block(0,.094,s*(D+d)*.25,L-.486,.31,(D-d)*.5-.438,grey)
      block(s*(L+w)*.25,.101,0,(L-w)*.5-.597,.31,d+.077,grey)
      block(s*(L+w)*.25,10.073,0,(L-w)*.5-.371,.217,d,shadow)
      // The passage behind the tracery retains plain walls. Its medieval
      // frescoes and funerary monuments are beyond the model's scope.
      gallery(face(0,s*d/2,s===1?PI:0),w,26)
      gallery(face(s*w/2,0,-s*Q,.024),d,5)
      hip(0,h+.077,s*(D+d)/4,L+.522,(D-d)*.5+.385,3.118,lead)
      gable(s*(L+w)*.25,h+.022,0,(L-w)*.5,3.047,d+.046,0,bone,lead,.158)
    }
    const F=face(0,-D/2,PI),pitch=(L-.33)/43
    F.cornice(9.908,L)
    F.b(0,.377,.057,L+.114,.82,.501,bone)
    F.b(0,.929,.073,L+.155,.262,.63,white)
    for(let j=0;j<=43;j++){
      const u=(j-21.5)*pitch
      F.b(u,4.51,.07,.365,7.314,.454,white)
      F.b(u,7.949,.155,.493,.26,.527,bone)
      if(j===43)continue
      const m=u+pitch*.5
      F.arch(m,8.075,.114,pitch,.455,bone,.865,'rim',9)
      if(j!==8&&j!==26)continue
      F.b(m,3.334,.078,2.318,5.961,.189,0x45372c)
      F.b(m,3.62,.198,.068,5.939,.059,black)
      F.b(m,6.757,.187,2.75,.895,.395,white)
      F.b(m,6.193,.208,2.803,.194,.473,grey)
      for(let k=0;k<3;k++)F.b(m,.124+k*.147,.26,3.317-.041*k,.273,1.71-k*.383,bone)
      if(j===26){
        F.b(m,10.271,.403,3.107,.309,1.467,white)
        for(let i=-1;i<=1;i++){
          F.col(m+i*1.096,10.312,12.633,.892,.199,milk)
          F.pediment(m+i*1.096,12.471,.729,1.098,1.268,.717,warm)
          F.g(finial,m+i*1.096,14.012,.682,.315,1.597,.315,white)
        }
        for(const s of signs)figure(F,m+s*.498,10.388,.742,1.163,bone)
      }
    }
  })

  // Reuse a low brick cornice and dressed stone foot for the hospital,
  // the canons' lodging and the wall towers.
  function range(x,z,w,d,h,c){
    block(x,h*.5-.056,z,w,h+.115,d,c)
    block(x,.49+(x<0?.023:0),z,w+.129,1.127,d+.13,grey)
    block(x,h-.193,z,w+.233,.275,d+.264,0x885343)
    hip(x,h+.063,z,w+.936,d+.859,d*.19,clay)
  }
  function doorway(F,u,y,w,h){
    F.lancet(u,y,0,w,h,false)
    F.b(u,y+(h-w*.5)*.5,.07,w*.947,h-w*.5,.057,0x583a27)
    F.b(u,y+(h-w*.5)*.5,.096,.061,h-w*.5,.05,black)
    F.arch(u,y+h-w*.5,.041,w*1.4,.227,0xab6946,.741,'rim',9)
    for(const s of signs)F.b(u+s*.59*w,y+(h-w*.5)/2,.043,w*.181,h-w*.5,.169,0xa16a4b)
    F.b(u,.154,.259,w*1.438,.323,1.127,bone)
  }
  // The present hospital front has large windows and eighteenth-century
  // portals. The earlier wall of the infirmary admitted light high up.
  batch(...plan(110,-59,-atan2(14,111)),()=>{
    range(9,0,92,12.49,9.91,0xb37957)
    range(-46.67,0,19.34,13.14,10.984,0xa9694b)
    block(-54.528,5.509,3.16,4.682,11.113,8.442,brick)
    block(-54.528,.87,3.16,4.83,1.899,8.534,grey)
    for(let i=-1;i<=1;i++)block(-54.531+i*1.644,11.32,7.013,.842,.781,.747,brick)
    for(const s of signs){
      const W=face(9,s*6.245,s===1?0:PI)
      for(let i=-9;i<=9;i++){
        const u=4.497*i
        W.lancet(u,5.371,.029,.627,1.966,false)
        W.arch(u,7.017,.1,.998,.248,0x8b563f,.735,'rim',7)
        W.b(u,5.276,.079,.982,.139,.248,warm)
      }
      doorway(W,-11.24,.27,2.415,4.038)
      const F=face(-45.069,s*6.57,s===1?0:PI)
      for(let i=-1;i<=1;i++){
        const u=i*4.58
        F.lancet(u,5.448,.031,2.364,3.75)
        F.col(u,5.431,8.048,.195,.201,milk)
        for(const t of signs)F.arch(u+t*.557,8.04,.229,1.084,.242,warm,.812,'rim',8)
      }
      doorway(F,0,.274,1.958,3.764)
    }
    const T=face(-54.524,7.381,0)
    T.lancet(0,6.276,.009,.74,2.282)
    T.lancet(0,2.08,.009,.852,2.739)
  })


  // Canons' cloister southeast of the tower. The upper covered walk and
  // the open arcades below are legible from the leaning side of the tower.
  batch(...plan(-35,-34),()=>{
    range(0,-15.53,52,13.06,10.598,0xc49568)
    block(-19.46,5.174,6.82,13.08,10.673,31.64,0xc79569)
    block(-19.46,.542,6.82,13.246,1.211,31.628,grey)
    gable(-19.46,10.514,6.82,13.1,2.613,31.68,0,warm,clay,.53)
    const W=face(6.541,-9,0),E=face(-12.92,6.824,Q,.032)
    function cloister(F,length,n){
      const pitch=length/n
      F.b(0,.094,1.947,length,.288,4.121,grey)
      F.b(0,5.644,1.943,length,.274,4.126,band)
      F.b(0,6.081,3.821,length-.102,1.328,.449,0xd4bc9e)
      F.b(0,6.754,3.822,length+.029,.124,.537,0xb49674)
      F.b(0,9.535,2.113,length+.24,.255,4.747,clay,0,.255)
      const run=4.747*cos(.255),rise=4.747*sin(.255)
      F.g(tilePlane(length+.24,run,rise),0,9.535-rise*.5+.1275*cos(.255),
        2.113+run*.5+.1275*sin(.255),1,1,1,brick)
      F.b(0,8.802,3.918,length+.09,.215,.391,0x653e29)
      for(let i=0;i<=n;i++){
        const u=(i-n*.5)*pitch
        F.b(u,1.882,3.784,.654,3.446,.63,brick)
        F.b(u,.454,3.776,.762,.539,.763,grey)
        F.b(u,3.452,3.784,.764,.277,.739,warm)
        F.col(u,6.789,8.816,3.821,.233,warm)
        if(i===n)continue
        const m=u+pitch/2
        F.arch(m,3.585,3.786,pitch,.62,0xdec49c,.861,'fill',9,.717)
        if(i%4===1)doorway(F,m,.281,1.841,3.129)
        else F.lancet(m,1.715,.028,.85,1.999,false)
        F.lancet(m,6.549,.006,.909,1.937,false)
      }
    }
    cloister(W,38.912,9)
    cloister(E,31.579,7)
    const back=face(0,-22.06,PI),outside=face(-26,6.81,-Q)
    for(let i=-5;i<=5;i++){
      back.lancet(i*4.28,6.176,0,.904,2.198)
      if(i%2===0)back.lancet(i*4.28,1.875,0,.721,1.672,false)
    }
    for(let i=-3;i<=3;i++)outside.lancet(i*4.47,6.477,0,.853,1.89)
    const north=face(-19.46,22.64,0),west=face(26,-15.53,Q)
    for(const F of [north,west]){
      doorway(F,0,.218,2.221,3.76)
      for(let i=-1;i<=1;i++)F.lancet(i*3.54,6.109,0,.943,2.321)
    }
    // Low enclosure to the garden, shorter than the present museum wall.
    block(6.387,.756,22.174,38.653,1.699,.678,0xc2926b)
    block(6.413,1.692,22.17,38.772,.171,.799,clay)
    for(const [z,l] of [[-4.81,8.458],[12.91,18.412]]){
      block(25.646,.778,z,.666,1.648,l,0xc0926d)
      block(25.646,1.673,z,.785,.161,l+.098,clay)
    }
  })

  // The earliest stretch west of the baptistery uses yellow coastal
  // stone. The other stretches sit on a lower course of grey limestone.
  let edge=0
  function curtain(x,z,X,Z,yellow=false,gate=false){
    const dx=X-x,dz=Z-z,L=hypot(dx,dz),F=face((x+X)*.5,(z+Z)*.5,atan2(-dz,dx),.031*(edge++%2))
    const lower=yellow?0xb49164:0x938977,upper=yellow?0xc1a074:0xb48c77
    function panel(u,w){
      F.b(u,1.782,0,w,4.113,2.006,lower)
      F.b(u,5.94,0,w-.08,4.253,1.861,upper)
    }
    if(gate){
      const w=(L-4.25)*.5
      for(const s of signs)panel(s*(w/2+2.125),w+.187)
      F.arch(0,4.166,0,5.125,1.896,upper,.824,'fill',11,1.22)
      for(const s of signs)F.arch(0,4.166,s*.947,5.055,.223,grey,.849,'rim',12,1.176)
    }else panel(0,L+.121)
    F.b(0,8.131,0,L+.126,.214,1.915,upper)
    const count=Math.round(L/2.418)
    for(let i=0;i<count;i++)F.b((i-(count-1)*.5)*L/count,8.787,0,1.371,1.144,1.005,upper)
  }
  function tower(x,z,w,h,yaw=0){
    block(x,h/2-.085,z,w,h+.163,w,0xb08e71,yaw)
    block(x,h*.14,z,w+.326,h*.301,w+.311,0x8a7e6b,yaw)
    block(x,h-.286,z,w+.462,.317,w+.462,0xa98164,yaw)
    for(let i=0;i<4;i++){
      const F=face(x,z,yaw+i*Q)
      for(const j of [0,1])F.b(j*w*.41,h+.621,w*.41,w*.181,1.315,w*.181,0xb59270)
      F.lancet(0,h-3.991,w*.5,.435,1.995,false)
    }
  }
  batch(...plan(0,0),()=>{
    curtain(280,-51,285,11)
    curtain(285,11,289,58)
    curtain(289,58,298,59)
    curtain(298,59,297,77,true,true)
    curtain(297,77,296,92,true)
    curtain(296,92,321,170,true)
    tower(285,11,5.527,12.211,.08)
    tower(291,58,6.642,16.269,.07)
    tower(319,167,7.627,17.935,.179)
  })
  batch(...plan(0,0),()=>{
    const line=[[321,170],[272,156],[222,152],[220,148],[119,141],[18,114],[-22,98],[-80,76]]
    for(let i=1;i<line.length;i++)curtain(...line[i-1],...line[i])
    tower(-22,98,6.721,14.52,-.326)
  })
}
