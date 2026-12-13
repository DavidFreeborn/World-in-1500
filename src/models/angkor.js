// Angkor Wat. The west entrance is local +z. Gallery axes are offset
// along the approach. See Glaize pp. 62–65 and Nafilyan's sections.
import {atelier,PI,sin,abs,mix,round} from './carving.js'

export function build({mat}){
  const {material,rnd,face,box,rect,rod,orb,lathe,local,around,boss,flower,finish}=atelier(mat,1123)
  const sandstone=material('stone',2.612)
  const recess=sandstone(0x393733),dark=sandstone(0x61594b),earth=sandstone(0x78654c)
  const soot=sandstone(0x504c40),dull=sandstone(0x86775c),tan=sandstone(0xa6997c)
  const honey=sandstone(0xc3af85),cream=sandstone(0xb0a186),grey=sandstone(0x928c78)
  const oldWood=material('wood',2.4)(0x483128)
  const shade=(r=1)=>sandstone([0x9e9075,0x827c6c,0x93836a,0x988e78,0xac9878,0x9b8564][Math.floor(6*rnd())],r*(.85+.23*rnd()))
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
        boss(tan,[[x-r*.496,y],[x,y-r*.714],[x+r*.496,y],[x,y+r*.714]],z+.871*r,r*.11)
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
  function gallery(len,type,rich=false){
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
        // Recessed fields mark the relief band. Geometric ornament
        // takes the place of the narrative carving.
        rect(earth,x,h*.492,-w*.5+.223,d-.088,2.285)
        for(let k=-1;k<=1;k++){
          const X=x+k*d*.276,Y=1.803+(j%2)*.15
          boss(tan,[[X-.359,Y],[X,Y-.631],[X+.359,Y],[X,Y+.622]],-w*.5+.239,.103)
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
  function pediment(w,y,z,h,rich){
    const P=(k,t,d)=>[k*w*.5*(1-t**1.44)*(1-.232*t),y+h*(t-.118*sin(t*PI*1.864)),z+d]
    const n=rich?12:7
    for(const k of both)for(let j=0;j<n;j++){
      const a=(j+(k<0?1:0))/n,b=(j+(k>0?1:0))/n
      const p=P(k,a,0),q=P(k,b,0)
      face(shade(),p,q,[0,y,z])
      const rim=(point,t,d)=>[point[0]*(1+t),point[1]+h*t,point[2]+d]
      face(cream,p,rim(p,.085,.101),rim(q,.085,.101),q)
      face(earth,rim(p,.085,.101),rim(p,.113,.055),rim(q,.113,.055),rim(q,.085,.101))
      const [x,v]=P(k,(j+.5)/n,0)
      if(j%2===0)boss(tan,[[x-.144,v+.063],[x+.138,v+.091],[x+k*.196,v+h*.244]],z+.083,.136)
    }
    box(honey,0,y-.124,z-.101,w+.483,.272,.588)
    if(rich){
      flower(tan,0,y+h*.414,z+.061,h*.289,10)
      for(const k of both){
        const x=w*.247*k
        flower(cream,x,y+h*.219,z+.057,h*.143,6)
        for(let j=0;j<6;j++){
          const u=j/6
          boss(honey,[[x-.114,y+h*.27],[x+.089,y+h*.26],[x+k*w*.193*u,y+h*(.219+.152*sin(u*PI))]],z+.103,.066)
        }
      }
    }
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
          local(0,k*(gap+run*.5),height,z,()=>gallery(run,type,rich))
          if(major){
            local(0,k*9.235,height,z,()=>gallery(10.17,type,rich))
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
        pediment(w*.466,base*.668,scale+3.034,base*.373,true)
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
      const core=[.892,.867,.793,.708,.617,.485,.337,.162]
      const levels=[.227,.377,.517,.643,.746,.832,.911,.971]
      for(let i=0;i<7;i++){
        const a=height*levels[i],b=height*levels[i+1],h=b-a
        const r=scale*core[i],s=scale*core[i+1]
        const profile=[[0,.963,dark],[.047,1.027,tan],[.124,1.057,honey],[.159,1.024,dark],[.201,.941,grey],[.361,.902,earth],[.411,.933,tan],[.473,.916,earth],[1,s/r]]
        for(let j=1;j<profile.length;j++){
          const [v,l,m]=profile[j-1],[u,k]=profile[j]
          band(a+h*v,a+h*u,r*l,r*k,m)
        }
        if(i<4)around(4,()=>{
          const z=1.181*r
          box(shade(),0,a+h*.568,z,r*.633,h*.732,.291*r,r*.522,r*.248)
          const w=r*.405
          // Carved false doors continue back into the tower. Even high
          // on the spire a gable has solid masonry behind its ornament.
          box(shade(),0,a+.911*h,1.124*r,.629*r,.549*h,.473*r,.048*r,.473*r)
          box(soot,0,a+.521*h,1.24*r,.419*r,.393*h,.203*r)
          for(let k=-1;k<=1;k++)box(grey,w*.3*k,a+h*.541,z+.177*r,.054*r,.482*h,.089*r)
          pediment(r*.641,a+.662*h,z+.187*r,h*.474,false)
        })
        const leaves=i<4?20:16
        around(leaves,j=>{
          if(i<4&&j%(leaves/4)===0)return
          const k=i<4?.244:.312
          const sx=t=>r*k*Math.sin(PI*t)**.593*(.972-.509*t)
          const z=t=>mix(r,s,t)*(.878+.43*sin(PI*t)+.142*t)
          const point=(u,t)=>[u*sx(t),a+h*(.133+1.111*t),z(t)-abs(u)*r*.166]
          const m=shade(1.078)
          for(let k=0;k<4;k++)for(const sign of both){
            const u=k*.25,v=u+.25
            const l=sign===1?0:-1,R=l+1
            face(m,point(l,u),point(R,u),point(R,v),point(l,v))
          }
          if(!small&&i<6){
            for(const sign of both){
              const p=point(0,.48),q=point(.69*sign,.407),l=point(0,.996)
              const v=[p[0],p[1]-.136*h,p[2]+.068*r]
              if(sign>0)face(honey,v,q,l)
              else face(honey,q,v,l)
            }
          }
        },i%2?PI/leaves:0)
      }
      lathe(tan,0,0,[[.231*scale,.961*height],[.231*scale,.974*height],[.176*scale,.98*height],[.156*scale,.986*height],[.076*scale,.999*height],[0,height]],24)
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
      box(earth,0,.32,0,1.17,.64,.974)
      box(tan,0,.619,0,1.292,.153,1.044)
      for(let i=-3;i<=3;i++){
        const t=i/3,h=2.703-.587*abs(t),u=1.201*t
        rod(shade(),[.273*t,.663,-.148],[u,h,.113],.139,.189,7)
        orb(cream,u,h,.132,.222,.293,.149,7,4)
        orb(tan,u,h-.026,.335,.187,.124,.217,7,4)
        for(const k of both)orb(soot,u+k*.121,h+.068,.353,.043,.036,.031,5,3)
        rod(tan,[u,h+.177,.075],[u*1.154,h+.491,-.176],.119,.019,6)
      }
    })
  }
  local(0,0,0,117.284,()=>{
    box(earth,0,1.652,0,17.77,3.304,24.993)
    box(dark,0,1.499,0,41.34,2.998,10.948)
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
