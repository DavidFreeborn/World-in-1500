// Angkor Wat. The west entrance is local +z. Gallery axes are offset
// along the approach. See Glaize pp. 62–65 and Nafilyan's sections.
import {atelier,PI,sin,cos,abs,mix,round} from './carving.js'

import {relief} from './stonework.js'

export function build({mat}){
  const shop=atelier(mat,1123),{leaf,scroll,ribbon,volume}=relief(shop)
  const {material,rnd,face,box,rect,rod,orb,lathe,local,around,flower,finish,grid}=shop
  const sandstone=material('stone',2.612)
  const recess=sandstone(0x393733),dark=sandstone(0x61594b),earth=sandstone(0x766d5d)
  const soot=sandstone(0x49483e),dull=sandstone(0x817869),tan=sandstone(0x9d9481)
  const honey=sandstone(0xb6a584),cream=sandstone(0xaba38e),grey=sandstone(0x918c7c)
  const oldWood=material('wood',2.4)(0x483128)
  const shade=(r=1)=>sandstone([0x978d74,0x807c71,0x8e8673,0x939081,0xa89b84,0x938669][Math.floor(6*rnd())],r*(.85+.23*rnd()))
  const both=[-1,1],front=3.73,middle=9.77,top=21
  const Z=-15
  function blocks(w,h,z,x,y,dx=1.884,dy=.608){
    const rows=round(h/dy)||1
    for(let i=0;i<rows;i++){
      const low=y+h*i/rows+.012,high=y+h*(i+1)/rows-.012
      let a=x-.5*w
      while(a<x+w*.5-.008){
        let b=a+dx*(.71+.556*rnd())
        if(b>x+w*.5-dx*.351)b=x+w*.5
        const d=z+rnd()*.028
        face(shade(),[a+.013,low,d],[b-.013,low,d],[b-.013,high,d],[a+.013,high,d],a,low)
        a=b
      }
    }
  }
  function terrace(w,d,y,h,batter){
    const levels=[[0,0,dark],[.052,0,grey],[.078,.029,tan],[.122,.032,earth],[.183,.193,recess],[.443,.356,dark],
      [.479,.35,cream],[.519,.306,tan],[.541,.335,dark],[.58,.446,soot],[.844,.895,grey],[.874,.919,earth],
      [.896,.882,tan],[.924,.856,cream],[.955,.831,dark],[.982,.798,honey],[1,.836]]
    around(4,i=>{
      const span=(i%2?d:w),z=(i%2?w:d)/2
      const point=([a,k],u,offset=0)=>[(u-.5)*(span-batter*2*k),y+h*a,z-batter*k+offset]
      for(let j=0;j<levels.length-1;j++){
        const a=levels[j],b=levels[j+1]
        face(a[2],point(a,0),point(a,1),point(b,1),point(b,0))
        if(j===4||j===9){
          const n=round(span/1.312)
          for(let k=0;k<n;k++){
            const l=k/n,r=(k+.983)/n,dr=.012+.047*rnd()
            face(shade(),point(a,l,dr),point(a,r,dr),point(b,r,dr),point(b,l,dr),span*l,a[0]*h)
          }
        }
      }
      const n=round(span/.786)
      for(let i=0;i<n;i++){
        const x=(span-1.72*batter)*((i+.5)/n-.5)
        if(h>8){
          box(earth,x,y+.546*h,z-.473*batter,.46,.362,.756,.554,.481)
          box(tan,x,y+.877*h,z-.874*batter,.553,.392,.428,.362,.531)
        }
      }
    })
    box(tan,0,y+h-.077,0,w-1.643*batter,.154,d-1.643*batter)
  }
  // A four-sided shaft embedded in the base and abacus needs no caps.
  function pier(m,x,y,z,h,w,u){
    const at=(k,t)=>{
      const s=(t?u:w)/2
      return [x+[-1,1,1,-1][k]*s,y+h*(t-.5),z+[1,1,-1,-1][k]*s]
    }
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      face(m,at(i,0),at(j,0),at(j,1),at(i,1))
    }
  }
  function pillar(x,z,h,r,rich=false){
    const m=shade()
    pier(m,x,h*.48,z,.832*h,r*1.771,r*1.634)
    pier(earth,x,.106*h,z,.166*h,r*2.321,r*1.82)
    box(cream,x,h*.053,z,r*2.556,h*.096,r*2.556)
    box(dark,x,h*.842,z,r*1.989,h*.057,r*1.989)
    pier(tan,x,h*.902,z,h*.107,r*1.833,r*2.716)
    box(m,x,h*.978,z,r*3.003,h*.077,r*3.003)
    if(rich){
      box(honey,x,h*.188,z,2.08*r,.126,2.08*r)
      for(const k of both)rect(cream,x+k*r*.621,h*.511,z+.877*r,.046,.526*h)
      for(const q of [.287,.736]){
        const y=h*q
        leaf(tan,x,y-r*.769,z+.863*r,.919*r,1.483*r,.193*r,0,4,3)
      }
    }
  }
  function window(x,z,w,h,rich=false){
    const y=.826
    rect(recess,x,y+h*.5,z,w,h)
    for(const k of both){
      box(tan,x+k*(w*.5+.082),y+h*.5,z+.053,.163,h,.281)
      box(k>0?cream:dull,x,y+(k+1)*h*.5,z+.126,w+.477,.154,.532)
    }
    const n=rich?7:5
    for(let j=0;j<n;j++){
      const u=x+w*((j+.5)/n-.5)
      if(rich)lathe(shade(),u,z+.116,[[.096,y],[.132,y+.134],[.078,y+h*.271],[.106,y+h*.424],[.129,y+h*.51],[.069,y+h*.76],[.096,y+h]],6)
      else{
        const p=(dx,dy,d)=>[u+dx,y+dy,z+d]
        for(const k of both){
          const a=k<0?-.092:0,b=k>0?.092:0
          face(shade(),p(a,0,a?.071:.149),p(b,0,b?.071:.149),p(b,h,b?.071:.149),p(a,h,a?.071:.149))
        }
      }
    }
  }
  // Khmer roof courses are corbelled. The shallow channels imitate
  // separate rows of earthenware tiles across the sandstone vaults.
  function roof(length,width,y,h,lean=false,rich=false){
    const a=length*.5,r=width*.5
    const profile=lean?[[1,0],[.987,.127],[.411,.462],[-.051,.586],[-.511,.754],[-1,1]]:
      [[1,0],[.979,.128],[.856,.231],[.672,.436],[.516,.711],[.26,.911],[0,1],[-.26,.911],[-.516,.711],[-.672,.436],[-.856,.231],[-.979,.128],[-1,0]]
    const p=(x,[t,q],v=0)=>[x,y+h*q+v,r*t]
    for(let j=1;j<profile.length;j++){
      const c=profile[j-1],b=profile[j]
      face(soot,p(-a,c),p(a,c),p(a,b),p(-a,b))
      const n=round(length/(rich?.543:.833))||1
      for(let k=0;k<n;k++){
        const x=-a+length*(k+.021)/n,u=-a+length*(k+.977)/n
        const v=.041+.023*rnd()
        face(shade(.796),p(x,c,v),p(u,c,v),p(u,b,v),p(x,b,v),x,r*c[0])
      }
      for(const k of both){
        const q=[k*a,y,lean?-r:0]
        if(k>0)face(shade(),p(a,c),q,p(a,b))
        else face(shade(),p(-a,b),q,p(-a,c))
      }
    }
    box(dull,0,y-.083,0,length,.178,width)
    if(!lean){
      box(dark,0,y+h-.046,0,length,.244,width*.129)
      box(tan,0,y+h+.097,0,length+.037,.166,width*.094)
      if(rich){
        const n=round(length/.611)
        for(let j=0;j<n;j++){
          const x=length*((j+.5)/n-.5)
          box(shade(),x,y+h+.284,0,.372,.406,.249,.181,.149)
        }
      }
    }
  }
  // A gallery runs along local x. Modes distinguish the open outer
  // aisle, the enclosed second gallery and the galleries at the summit.
  function gallery(len,type,rich=false,cut=true){
    const outer=type===0,enclosed=type===1,upper=type===2,cloister=type===3
    const h=outer?4.127:cloister?4.53:3.94
    const w=outer?3.284:upper?2.824:cloister?3.9:3.36
    const fields=round(len/(outer?3.186:3.003))||1
    const d=len/fields
    const wall=(z,m)=>box(m,0,h*.5,z,len,h,.412)
    if(outer||enclosed||upper)wall(-w*.5,dark)
    if(enclosed)wall(w*.5,shade())
    for(let j=0;j<fields;j++){
      const x=-len/2+d*(j+.5)
      if(outer){
        // Indicate the carved fields with scrolling ornament. At the
        // northeast corner the two late stretches are left in reserve.
        const z=-w*.5+.224,Y=1.939
        rect(earth,x,Y,z,d-.04,2.057)
        if(cut){
          for(const k of both){
            scroll(shade(1.092),x+k*d*.214,Y,z+.027,d*.187,k,.723,9)
            for(let i=0;i<3;i++)leaf(grey,x+k*d*.197,Y-.429,z+.016,.254,.626,.093,k*(.342+i*.666),2,4)
          }
          leaf(tan,x,Y-.727,z+.037,.421,1.367,.093,0,4,4)
        }
      }
      if(!cloister){
        local(PI,x,0,-w*.5-.22,()=>window(0,0,d*.556,h*.496))
        if(enclosed)window(x,w*.5+.214,d*.522,h*.514)
      }
      if(!enclosed){
        pillar(x,w*.5,h,.356,rich)
        pillar(x,w*.5+2.276,h*.683,.304,rich)
        if(cloister){
          pillar(x,-w*.5,h,.356)
          pillar(x,-w*.5-2.276,h*.683,.304)
        }
      }
    }
    // The orange layer survives in protected parts of the cruciform
    // gallery. Limit the indication to petals beneath that inner vault.
    if(cloister&&len>20){
      const pigment=sandstone(0xae693b)
      for(const k of both)local(k>0?0:PI,0,0,0,()=>{
        for(let i=0;i<fields*3;i++){
          const u=len*((i+.5)/(fields*3)-.5)
          const z=-w/2+.37
          box(dull,u,h-.103,z,d/3,.236,.176)
          for(let j=0;j<5;j++)leaf(rnd()<.52?pigment:tan,u,h-.126,z+.087,.068,.11,.033,j*PI*.4,2,3)
        }
      })
    }
    box(earth,0,h+.081,0,len,.342,w+.824)
    box(tan,0,h+.349,0,len,.241,w+1.176)
    for(const k of both)box(honey,0,h+.26,k*(w*.5+.574),len,.092,.203)
    roof(len,w+1.337,h+.51,2.39,false,rich)
    if(!enclosed)for(const k of cloister?both:[1])local(k>0?0:PI,0,0,k*(w*.5+1.441),()=>{
      box(dark,0,h*.683+.057,0,len,.204,3.04)
      roof(len,3.206,h*.683+.235,h*.322+.242,true)
    })
  }
  // The ridged, curling border of a pediment projects in front of its
  // relief field. Small pointed antefixes follow both sloping edges.
  function pediment(w,y,z,h,rich,spire=false){
    const n=rich?16:8
    const P=(k,t,d)=>[k*w*.5*(1-t**1.424)*(1-.226*t),y+h*(t-.107*sin(t*PI*1.824)),z+d]
    const base=spire?.023*h:.119
    for(const k of both){
      const crest=[]
      for(let j=0;j<n;j++){
        const a=(j+(k<0?1:0))/n,b=(j+(k>0?1:0))/n
        const p=P(k,a,0),q=P(k,b,0)
        face(tan,p,q,[0,y,z])
        const back=p=>[p[0],p[1],p[2]-.167*w]
        face(dull,q,p,back(p),back(q))
        const t=j/n,[x,v]=P(k,t,0)
        crest.push([x,v,z,h*(.082-.039*t)])
        if(j%2===0){
          leaf(grey,x,v,z+base*.07,h*.139,h*(.219-.08*t),base*.99,k*(.951-.786*t),rich?4:2,rich?4:3,k*.053*h)
        }
      }
      crest.push([0,y+1.06*h,z,h*.025])
      ribbon(dull,crest,1.041,rich?6:3)
      ribbon(cream,crest.map(([x,y,z,r])=>[x,y,z+.81*r,r*.401]),1.218,3)
      scroll(tan,k*w*.474,y+h*.083,z+h*.066,h*.115,k,.169,rich?12:6)
      if(rich){
        for(let j=0;j<4;j++){
          const t=j/4
          const x=w*(.163+.073*t)*k
          leaf(cream,x,y+.137*h,z+.022,h*.137,h*.369,.128,k*(.28+t*1.7))
        }
        scroll(cream,k*.229*w,y+.283*h,z+.041,.133*h,k,-.811)
      }
    }
    const b=spire?h*.107:.272
    box(dull,0,y-b*.511,z-.073*w,w*1.096,b,w*.258)
    box(tan,0,y-b*.111,z-.071*w,w*1.119,b*.319,w*.261)
    if(rich){
      for(let j=0;j<9;j++)leaf(grey,0,y+h*.433,z+.011,h*.171,h*.307,.166,j*2*PI/9)
      orb(tan,0,y+h*.433,z+.046,h*.083,h*.078,.121,9,4)
      for(let k=-4;k<=4;k++)leaf(cream,k*w*.107,y-.168*b,z+.052*w,.098*w,b*.847,.048,PI,4,3)
    }else flower(grey,0,y+h*.414,z+.003,h*.273,7)
  }
  function doorway(w,h,z,rich){
    rect(recess,0,h*.5,z,w,h)
    for(const k of both){
      for(let j=0;j<4;j++)rect(oldWood,k*(j+.5)*w/8,h*.477,z+.033,w/8-.026,h*.946)
      pillar(k*(w*.5+.278),z+.182,h,.293,rich)
      box(tan,k*(w*.5+.014),h*.457,z+.064,.127,h*.926,.245)
    }
    box(earth,0,h+.098,z+.067,w+1.232,.321,.694)
    box(cream,0,h+.348,z+.105,w+1.52,.186,.896)
  }
  // Standing reliefs on the piers of the gateways. The long skirt,
  // sash and three points of the headdress are modelled separately.
  function devata(x,z,k){
    const m=shade(1.18),b=1.067+.107*rnd()
    const at=(a,y,d)=>[x+k*a,b+y,z+d]
    const curve=(a,y,d,s,t,r)=>orb(m,...at(a,y,d),s,t,r,6,4)
    box(earth,x,b+.948,z,.653,2.071,.093)
    box(m,x,b+.445,z+.127,.301,.796,.191,.368,.224)
    for(const j of both){
      curve(j*.086,.043,.149,.087,.051,.144)
      rod(m,at(j*.238,1.141,.13),at(j*.322,1.01,.179),.066,.054,5)
      rod(m,at(j*.322,1.01,.179),at(j*.142,j===1?.891:1.24,.232),.054,.048,5)
      curve(j*.153,1.389,.148,.037,.086,.046)
    }
    curve(0,.89,.146,.211,.135,.121)
    curve(0,1.087,.122,.18,.264,.149)
    curve(0,1.211,.142,.243,.136,.123)
    curve(0,1.45,.14,.144,.176,.131)
    curve(0,1.59,.129,.185,.063,.173)
    for(let i=-1;i<=1;i++)rod(m,at(.106*i,1.614,.138),at(.117*i,1.957-.108*abs(i),.141),.076,.009,6)
    rod(tan,at(-.156,.921,.238),at(.121,.211,.232),.039,.025,6)
  }
  function pavilion(width,high,cross=true,rich=false){
    const a=width/2
    box(dark,0,high*.5,0,width,high,width)
    around(4,j=>{
      if(cross||j%2===0){
        doorway(width*.313,high*.87,a+.053,rich)
        if(rich&&!j)for(const k of both)devata(k*width*.413,a+.061,k)
        for(const k of both)pillar(k*width*.349,a+1.286,high,.446,rich)
        box(tan,0,high+.177,a+.446,width+.513,.486,3.214)
        local(PI*.5,0,0,a*.766,()=>roof(a*.997+2.367,width+.902,high+.458,width*.446,false,rich))
        pediment(width+.153,high+.442,a*1.265+1.279,width*.451,rich)
      }else window(0,a+.057,width*.392,high*.512,rich)
    })
  }
  function stair(width,h,run,n){
    for(let j=0;j<n;j++){
      const height=h*(j+1)/n
      box(shade(),0,height*.5,run*(1-(j+.5)/n),width,height,run/n+.002)
      box(tan,0,height-.048,run*(1-j/n),width,.089,.107)
    }
    for(const k of both){
      const x=k*(width*.5+.23)
      rod(cream,[x,.45,run],[x,h+.338,0],.241,.241,4,true)
      for(let j=0;j<n;j++){
        const u=h*(j+.5)/n+.062
        box(shade(),x,Math.max(u,.342),run*(1-(j+.5)/n),.471,.684,run/n)
      }
    }
  }
  function platform(w,d,y,height,offset,type){
    local(0,0,y,offset,()=>{
      terrace(w,d,0,height,type===2?4.133:.992)
      const midX=w*.5-(type===2?7.5:5.891),midZ=d*.5-(type===2?7.5:5.891)
      const size=type===0?7.34:type===1?6.769:5.9
      around(4,side=>{
        const length=side%2?midZ:midX,z=side%2?midX:midZ
        const end=side%2?w/2:d/2,major=side%2===0&&type<2
        const gap=major?19.29:4.22
        const rich=(!side&&type===0)||type===2
        for(const k of both){
          const run=length-3.049-gap
          local(0,k*(gap+run*.5),height,z,()=>gallery(run,type,rich,!(side===2&&k>0||side===3&&k<0)))
          if(major){
            local(0,k*9.235,height,z,()=>gallery(10.17,type,rich,!(side===2&&k>0)))
            local(0,k*16.319,height,z,()=>pavilion(5.387,4.71,false,rich))
            if(!(type===1&&side===0))local(0,k*16.319,0,end-1.104,()=>stair(3.792,height,1.092+height*1.074,round(height/.197)))
          }
        }
        local(0,0,height,z,()=>pavilion(size,5.446,true,true))
        if(type===0){
          local(0,length,height,z,()=>pavilion(7.106,4.817,true))
          for(const k of both)local(0,k*length,0,end-1.083,()=>stair(3.268,height,5.46,19))
        }
        if(side||type===2){
          const count=type===2?3:1
          for(let i=0;i<count;i++){
            const run=type===2?(!side&&i===1?9.526:5.73):height*1.147
            const foot=type===2?end-2.976:end-.747
            local(0,(i-(count-1)*.5)*length,0,foot,()=>stair(type===2?3.203:4.068,height,run,round(height/(type===2?.318:.211))))
          }
        }
      })
    })
  }
  platform(187,215,0,front,0,0)
  platform(100,115,front,middle-front,-8,1)
  platform(75,75,middle,top-middle,Z,2)
  // The principal shrine and corner prasats carry multiple returns,
  // four receding storeys and three high crowns of overlapping petals.
  function tower(x,y,z,height,scale,small=false){
    local(0,x,y,z,()=>{
      const w=scale*2,base=height*.261
      box(earth,0,base/2,0,w,base,w)
      around(4,j=>{
        blocks(w,base,scale+.052,0,0,1.022,.47)
        for(const k of both){
          const u=k*scale*.778
          box(shade(),u,base*.46,scale+.393,scale*.376,base*.919,1.455)
          pillar(u,scale+1.125,base*.892,scale*.117,true)
          const a=scale*.491
          box(tan,k*a,base*.466,scale+.927,scale*.272,base*.96,2.201)
          if(!small)window(u,scale+1.453,scale*.281,base*.461,true)
        }
        box(dull,0,base*.454,scale+1.02,w*.445,base*.921,3.46)
        doorway(w*.278,base*.626,scale+2.779,true)
        pediment(w*.466,base*.668,scale+3.034,base*.373,!small)
        if(!small){
          for(const k of both)pillar(k*scale*.434,scale+3.948,base*.656,.448,true)
          local(PI*.5,0,0,scale+2.593,()=>roof(4.035,scale*1.133,base*.656,base*.227,false,true))
          pediment(scale*1.138,base*.656,scale+4.676,base*.231,true)
        }
      })
      const outline=(j,r)=>[[-.386,1.27],[.386,1.27],[.386,1.164],[.635,1.164],[.635,1],[.859,1],[.859,.859],[1,.859],[1,.635],[1.164,.635],[1.164,.386],[1.27,.386]][j].map(d=>d*r)
      function band(a,b,r,s,m){
        around(4,()=>{
          for(let j=0;j<11;j++){
            const at=(k,u,h)=>{
              const [x,z]=outline(k,u)
              return [x,h,z]
            }
            face(m,at(j,r,a),at(j+1,r,a),at(j+1,s,b),at(j,s,b))
          }
        })
      }
      const central=x===0
      const core=[.892,.838,.767,.671,.564,.463,.336,.161]
      const levels=[.227,.377,.517,.643,.746,.832,.911,.971]
      // At each return of the tower, the small shrine projects forward
      // from its own base. The central rib splits near the foot, where
      // carved leaves wrap around the sides of the stone.
      function antefix(r,s,a,h,upper,phase,dx){
        const finish=shade(.978+rnd()*.168),wide=upper?.218:.166
        const V=central?18:small?7:8,U=central?20:8
        const extent=upper?1.156:.923
        const f=upper?.294:.238
        // Section from the squared foot through the hollow waist,
        // rolled shoulders and tapering point, aligned to a redent.
        const station=t=>{
          const k=Math.min(1,t*extent)
          const flare=sin(PI*t)**.642
          const crown=sin(PI*Math.min(1,1.462*t))**2
          const L=(.813+.311*flare-.514*t)*(1-t**2.06)**.711
          const cx=mix(r,s,k)*dx
          const cy=a+h*(.101+t*extent)
          const cz=mix(r,s,k)*(1.194+.082*t)-r*.134*t
          return [cx,cy,cz,r*wide*L,r*(f*L+.014*crown)]
        }
        const point=(v,t)=>{
          const [x,y,z,rx,rz]=station(t)
          const facet=.967+.063*cos(v*4+phase)+.032*cos(v*8)
          const roll=.862+.138*sin(PI*t)**.58
          return [x+sin(v)*rx*facet,y,z+cos(v)*rz*roll*facet,.901+.096*cos(8*v)-.114*cos(12*PI*t)]
        }
        grid(finish,U,V,(u,t)=>point(u*PI*2,t),1.55*r,h*extent,dx*r,a)
        // The projecting base carries the full width of the return.
        // A closed underside matters when the tower is seen from below.
        const rr=r*(upper?.184:.17),zz=r*1.189,depth=r*(upper?.228:.201)
        grid(dull,10,1,(u,t)=>[r*dx+sin(u*PI*2)*rr*t,a+.104*h,zz+depth*cos(u*PI*2)*t],rr*6,depth)
        grid(finish,10,1,(u,t)=>[r*dx+sin(u*PI*2)*rr*(1-.231*t),a+h*(.103+.125*t),zz+depth*cos(u*PI*2)*(1-.127*t)],rr*6,.13*h)
        if(central){
          for(const k of both){
            const pts=[]
            for(let i=0;i<=7;i++){
              const t=i/7,[x,y,z]=point(k*(1.833-t*.683),.126+.698*t)
              pts.push([x,y,z-.009*r,r*(.044+.023*sin(PI*t)-.034*t)])
            }
            ribbon(grey,pts,1.35,4)
            for(let j=0;j<4;j++){
              const [x,y,z]=point(k*.913,.109+j*.146)
              leaf(finish,x,y,z-.023*r,.103*r,.223*h,.052*r,k*.327,4,5)
            }
          }
        }
        // A second curved surface forms a projecting cusped border.
        // Its relief wraps the bud. The tips point back up the spire.
        for(const sign of both){
          const line=(u,t)=>{
            const T=.135+.789*t
            const v=sign*(.867*(1-t)**.56+.177*cos(PI*t))+.128*(2*u-1)
            const [x,y,z]=point(v,T)
            const e=(.061*sin(PI*u)-.028)*r*(1-t)
            return [x+sin(v)*e,y,z+cos(v)*e]
          }
          grid(tan,central?4:2,central?10:4,line,r*.083,h*.779)
        }
        if(!small){
          const [u,b,d,X,D]=station(.31)
          for(const k of both){
            const size=central?.084*r:.061*r
            scroll(finish,u+k*X*.522,b,d+D*.833,size,k,.124,central?12:4)
          }
          if(central){
            const pts=[]
            for(let k=0;k<=10;k++){
              const [a,b,d]=point(0,.139+k*.079)
              pts.push([a,b,d-.009*r,.056*r*(1-.063*k)])
            }
            ribbon(cream,pts,1.158,5)
            for(let k=0;k<4;k++){
              const [a,b,d]=point(0,.169+k*.103)
              leaf(finish,a,b,d+.021*r,.099*r,.166*h,.046*r,0,4,5)
            }
          }
        }
      }
      for(let i=0;i<7;i++){
        const a=height*levels[i],b=height*levels[i+1],h=b-a
        const r=scale*core[i],s=scale*core[i+1]
        const profile=[[0,.969,dark],[.023,1.002,grey],[.051,1.036,tan],[.083,1.043,cream],
          [.109,1.028,dull],[.128,1.063,tan],[.159,1.051,earth],[.183,1.016,grey],
          [.207,.971,soot],[.247,.942,dull],[.342,.911,earth],[.359,.924,grey],
          [.392,.941,cream],[.423,.939,dull],[.447,.917,dark],[.47,.908,earth],[1,s/r*.969]]
        if(small)for(const j of [14,11,9,7,4,2])profile.splice(j,1)
        for(let j=1;j<profile.length;j++){
          const [v,l,m]=profile[j-1],[u,k]=profile[j]
          band(a+h*v,a+h*u,r*l,r*k,m)
        }
        if(i<4)around(4,()=>{
          // Small false doors, set back between turned colonnettes.
          const z=1.309*r
          if(central){
            for(const side of both){
              local(0,side*r*.509,a+h*.407,r*1.151,()=>{
                blocks(.223*r,.564*h,0,0,0,.415,.957)
              })
            }
          }
          box(shade(),0,a+h*.593,1.113*r,r*.678,h*.679,.379*r,r*.536,r*.374)
          box(dull,0,a+.952*h,1.067*r,.686*r,.546*h,.494*r,.039*r,.494*r)
          rect(soot,0,a+.449*h,z,.452*r,.423*h)
          for(const k of both){
            box(shade(),k*.099*r,a+.444*h,z+.022*r,.172*r,.421*h,.064*r)
            for(const j of [.316,.45,.586]){
              box(grey,k*.099*r,a+j*h,z+.053*r,.138*r,.112*h,.032*r)
              rect(dull,k*.099*r,a+j*h,z+.071*r,.099*r,.079*h)
            }
            if(central){
              for(let i=0;i<3;i++){
                const q=a+(.316+i*.135)*h
                const X=k*.099*r
                for(let j=0;j<5;j++)leaf(grey,X,q-.026*h,z+.074*r,.029*r,.069*h,.011*r,.658*(j-2),2,4)
              }
              for(let i=0;i<9;i++){
                const q=a+h*(.275+.039*i)
                orb(cream,k*.033*r,q,z+.084*r,.012*r,.012*r,.012*r,6,3)
              }
            }
            const A=small?[[.066,0],[.048,.23],[.037,.74],[.061,1]]:
              [[.061,0],[.061,.133],[.042,.18],[.046,.269],[.038,.345],[.034,.436],
                [.044,.558],[.035,.641],[.035,.789],[.049,.824],[.043,.88],[.063,.951],[.062,1]]
            lathe(tan,k*.247*r,z+.042*r,A.map(([d,t])=>[r*d,a+(.196+t*.45)*h]),central?10:6)
            box(shade(),k*.339*r,a+h*.449,1.238*r,r*.096,.463*h,r*.216)
          }
          for(const q of [.209,.231,.624,.644,.699]){
            box(q===.644?dark:grey,0,a+h*q,z+.043*r,r*(q>.6?.787:.686),.029*h,r*.196)
          }
          pediment(r*.639,a+.721*h,z+.091*r,h*.411,central,1)
        })
        // Corner ornaments on each storey, followed by the
        // three overlapping rows of petals at the top. Keep the angle
        // of the returns fixed in successive courses.
        const count=central&&i<4?20:16
        around(count,j=>{
          if(i<4&&j%(count/4)===0)return
          antefix(r,s,a,h,i>=4,.3*rnd(),.014*(rnd()-.5))
        },i<4?0:i%2?PI/16:0)
      }
      lathe(tan,0,0,[[.231,.953],[.242,.965],[.226,.972],[.216,.974],[.19,.977],
        [.198,.981],[.169,.984],[.133,.991],[.096,.995],[0,1]].map(([r,y])=>[r*scale,y*height]),32)
      around(16,()=>{
        grid(cream,4,4,(u,v)=>{
          const angle=(u-.5)*.48*sin(PI*v)**.55,t=.97+v*.029
          const d=scale*(.197*(1-v)**.504+.056*sin(PI*u)*sin(PI*v))
          return [d*sin(angle),t*height,d*cos(angle)]
        },.115*scale,.029*height)
      })
    })
  }
  tower(0,top,Z,65-top,6.534)
  for(const x of both)for(const z of both){
    tower(30*x,top,Z+30*z,28.3,4.199)
    tower(44.109*x,middle,-8+51.609*z,18.9,3.777,true)
  }
  // Crossed galleries lead from the upper gateways into four porch
  // sequences. The projecting roofs step up towards the shrine.
  local(0,0,top,Z,()=>around(4,()=>{
    local(PI*.5,0,0,20.563,()=>gallery(15.1,3,true))
    local(0,0,0,12.784,()=>pavilion(6.914,5.581,false,true))
  }))
  // The western cloister has three east-west passages and a crossing
  // aisle. The four spaces between them are left open to the sky.
  const start=43.609,end=101.609,mid=(start+end)/2
  for(const x of [-16.319,0,16.319]){
    const deck=front+2.123
    local(0,x,front,0,()=>{
      box(dull,0,1.0615,mid,x?7.361:8.899,2.123,46.64)
      local(0,0,0,end-6.124,()=>stair(4.345,2.123,6.1,11))
      local(0,0,2.123,start,()=>stair(3.427,middle-deck,6.79,19))
    })
    for(const [a,b,h] of [[start,start+6,2.257],[start+6,start+11.63,1.164],[start+11.63,end-5,.022],[end-5,end,-.893]]){
      local(-PI*.5,x,deck+h,(a+b)/2,()=>gallery(b-a,x?0:3))
      if(h>1)local(0,x,deck+h,b+.055,()=>pediment(4.76,4.872,0,2.167,false))
    }
  }
  local(0,0,front,mid,()=>{
    box(earth,0,1.068,0,34.27,2.136,8.449)
    galleryAt(0,2.142,0,33.678)
    for(const k of both)local(k*PI*.5,k*17.02,0,0,()=>stair(3.31,2.136,4.206,11))
  })
  function galleryAt(x,y,z,len){local(0,x,y,z,()=>gallery(len,3))}
  function library(x,y,z,small=false){
    local(0,x,y,z,()=>{
      const w=small?6.751:9.941,d=small?11.046:20.038,h=small?1.276:2.49
      terrace(w+1.1,d+1.33,0,h,.416)
      box(dull,0,h+1.886,0,w,3.772,d)
      for(const k of both){
        local(k*PI*.5,k*w/2,h,0,()=>{
          const n=small?3:6
          for(let j=0;j<n;j++)window(d*((j+.5)/n-.5),.121,1.675,1.989,true)
          roof(d,3.963,4.054,1.698,true)
        })
        local(k>0?0:PI,0,h,k*d*.5,()=>{
          doorway(2.14,3.802,.071,true)
          for(const a of both)pillar(a*2.127,2.014,4.169,.392,true)
          pediment(5.44,4.341,2.796,2.437,true)
          local(0,0,-h,.317,()=>stair(3.456,h,h*1.369,round(h/.192)))
        })
      }
      local(PI*.5,0,h,0,()=>{
        box(dark,0,4.35,0,d,1.517,w*.637)
        roof(d+5.43,small?5.39:7.389,4.863,2.587,false,true)
      })
    })
  }
  for(const k of both){
    library(k*41.891,front,72.648)
    library(k*16.784,middle,32.26,true)
  }
  // Slab paving. Broad colour changes are deliberately quiet against
  // the much more closely divided sandstone courses of the walls.
  function court(w,d,y,z,skip){
    const n=round(w/2.31),m=round(d/1.36)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=w*((i+.5)/n-.5),u=z+d*((j+.5)/m-.5)
      if(skip(x,u))continue
      const q=w/(2*n)-.026,l=d/(2*m)-.029
      const h=y+.039+.009*rnd()
      const v=.834+.081*rnd()+.062*sin(.119*x+.092*u)+.027*sin(.224*x-.112*u)
      face(sandstone(0xa39477,v),[x-q,h,u+l],[x+q,h,u+l],[x+q,h,u-l],[x-q,h,u-l],x,u)
    }
  }
  court(182,210,front,0,(x,z)=>abs(x)<48&&abs(z+8)<55)
  court(97,112,middle,-8,(x,z)=>abs(x)<36&&abs(z-Z)<36)
  court(67,67,top,Z,()=>false)
  local(0,0,middle,32.26,()=>{
    box(cream,0,.279,0,35.2,.552,3.717)
    box(dull,0,.288,.07,3.64,.573,19.462)
    for(const k of both)for(let i=0;i<7;i++)box(shade(),k*(2.903+i*1.401),.316,1.847,.49,.533,.48)
  })
  // The western approach ends at the projecting cruciform terrace.
  function balustrade(x,z,length,angle){
    local(angle,x,0,z,()=>{
      const n=round(length/1.628)
      for(let i=0;i<=n;i++){
        const x=length*(i/n-.5)
        box(tan,x,.343,0,.422,.674,.404,.286,.282)
        box(earth,x,.679,0,.549,.112,.57)
      }
      rod(tan,[-length/2,.944,0],[length/2,.944,0],.264,.264,10)
    })
  }
  function serpent(x,z){
    local(0,x,0,z,()=>{
      box(earth,0,.328,0,1.189,.656,1.063,1.029,.89)
      for(const [w,h] of [[1.308,.076],[1.223,.168],[1.127,.451],[1.269,.551],[1.369,.663]]){
        box(shade(1.06),0,h,0,w,.112,w*.77)
      }
      // The seven hoods meet in a broad fan. Carved seams radiate from
      // the neck and the scales turn at the edge of the stone.
      const crown=t=>2.763-.588*abs(t)**1.411
      const hood=(t,v)=>[t*(.273+1.123*v),mix(.659,crown(t),v),-.139+.114*v]
      grid(grey,28,9,(u,v)=>[...hood((u-.5)*2,v),.934+.107*cos(u*PI*12)],2.65,1.877)
      grid(dull,14,7,(u,v)=>{const [x,y,z]=hood(1-2*u,v);return [x,y,z-.178]},2.65,1.877)
      for(let i=-3;i<=3;i++){
        const t=i/3,h=crown(t),u=1.222*t
        const m=shade(1.081)
        grid(m,12,8,(s,v)=>{
          const a=2*PI*s,rx=.074+.127*v
          const x=t*(.252+.973*v)+rx*sin(a)
          const y=mix(.675,h,v)-t*.124*sin(a)*v
          const z=.013+.116*v+cos(a)*(.123+.036*v)
          return [x,y,z,.983+.099*cos(8*PI*v)]
        },.929,h-.663)
        for(let j=0;j<7;j++){
          const v=.173+.109*j,x=t*(.252+.973*v),w=.081+.119*v
          ribbon(grey,[[-1,.047],[0,-.053],[1,.047]].map(([a,b])=>
            [x+w*a,mix(.675,h,v)+b-t*.117*a*v,(a?.049:.131)+.155*v,.034]),1.267,3)
        }
        volume(m,[[u*.869,h-.302,.119,.112,.137],[u*.913,h-.193,.136,.188,.183],
          [u,h-.076,.152,.232,.201],[u,h+.037,.161,.228,.218],
          [u*1.012,h+.124,.124,.209,.171],[u*1.039,h+.207,.069,.159,.126],
          [u*1.088,h+.279,.019,.113,.083],[u*1.153,h+.459,-.033,.016,.017]],12)
        orb(dull,u,h-.137,.354,.166,.078,.157,10,5)
        orb(recess,u,h-.084,.414,.137,.031,.093,10,4)
        orb(tan,u,h-.034,.391,.171,.064,.182,10,5)
        leaf(cream,u,h+.054,.323,.172,.298,.073,t*.474,6,7)
        for(const k of both){
          rod(cream,[u+k*.093,h-.044,.484],[u+k*.082,h-.159,.503],.025,.003,7)
          orb(earth,u+k*.123,h+.074,.31,.074,.063,.068,10,5)
          orb(tan,u+k*.124,h+.069,.358,.041,.043,.032,9,5)
          orb(dark,u+k*.058,h+.014,.493,.026,.018,.021,7,4)
          ribbon(cream,[[u+k*.021,h+.106,.341,.027],[u+k*.119,h+.147,.314,.032],
            [u+k*.185,h+.142,.258,.041],[u+k*.217,h+.213,.129,.008]],1.36,4)
          scroll(grey,u+k*.174,h-.074,.29,.082,k,.25)
          leaf(tan,u+k*.076,h+.081,.287,.134,.247,.074,k*.633+t*.211)
        }
      }
    })
  }
  local(0,0,0,117.284,()=>{
    box(earth,0,1.652,0,17.77,3.304,24.993)
    blocks(17.77,3.266,12.513,0,0,1.106,.46)
    box(dark,0,1.499,0,41.34,2.998,10.948)
    for(const k of both)blocks(11.77,2.982,5.488,k*14.77,0,1.104,.466)
    box(cream,0,front-.226,0,20.54,.452,25.669)
    box(tan,0,front-.232,0,43.926,.429,13.128)
    for(const k of both){
      for(let i=0;i<11;i++)pillar(k*9.311,1.247+i,front-.358,.366)
      for(let i=0;i<5;i++){
        const x=k*(11.411+i*2.237)
        pillar(x,5.813,front-.362,.39)
        pillar(x,-5.813,front-.362,.39)
      }
      local(k*PI*.5,k*21.523,0,0,()=>stair(6.96,front,5.776,17))
      local(0,0,front,0,()=>{
        balustrade(k*15.899,6.143,11.715,0)
        balustrade(k*9.814,9.658,6.783,PI/2)
        balustrade(k*7.819,12.56,4.504,0)
        serpent(k*5.614,12.577)
      })
    }
    local(0,0,0,12.538,()=>stair(9.772,front,6.301,18))
  })
  return finish()
}
