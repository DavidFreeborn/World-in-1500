import {visage} from './visage.js'
// Profiles use the height of an individual sculpture as their unit.
// Stations on the limbs follow the bone, then roll into the adjacent
// joint. Extra sections are inserted over short bends such as the thumb.
import {Vector3} from 'three'
import {atelier,PI,tau,sin,cos,abs,mix,min,max} from './carving.js'
import {relief} from './stonework.js'
import {addHand} from './hand.js'
const sides=[-1,1]
const sq=x=>x*x
function between(rows,t){
  const u=(rows.length-1)*t,i=min(rows.length-2,Math.floor(u)),q=u-i
  const a=rows[max(i-1,0)],b=rows[i],c=rows[i+1],d=rows[min(rows.length-1,i+2)]
  return b.map((v,j)=>v+.5*q*((c[j]-a[j])+q*(2*a[j]-5*v+4*c[j]-d[j]+q*(3*(v-c[j])+d[j]-a[j]))))
}
export function sculptureGeometry(type,variant,lod){
  const high=lod===2,far=lod===0,medium=lod===1
  const shop=atelier(()=>null,83+variant)
  const {orb,local,around}=shop
  const seams=[]
  function grid(m,n,k,...args){
    const a=m.data.p.length/3
    shop.grid(m,n,k,...args)
    for(let j=0;j<=k;j++){
      const i=a+j*(n+1)
      seams.push(i,i+n)
    }
  }
  const {leaf}=relief(shop)
  const paint=shop.material()
  const stone=paint(0xffffff,.937),raised=paint(0xffffff,1.09),faded=paint(0xfffaf4,.829)
  const warm=paint(0xfff7ed,.94)
  const n=high?26:medium?12:7
  const chola=type==='chola'||type==='guardian',gothic=type==='saint',khmer=type==='devata'
  const marble=chola?warm:stone
  function oval(m,x,y,z,rx,ry=rx,rz=rx,count=high?14:8){
    orb(m,x,y,z,rx,ry,rz,count,Math.ceil(count*.625))
  }
  function swell(m,rows,N=n,steps=high?3:1,map=null,warp=null){
    // Stations are y, radius x, radius z, centre z, centre x.
    const R=(rows.length-1)*steps
    const stations=Array.from({length:R+1},(_,i)=>between(rows,i/R))
    const start=m.data.uv.length
    grid(m,N,R,(u,v,i,j)=>{
      const a=u*tau
      let row=stations[j]
      if(warp){
        const y=warp(a,v)
        let low=0,upper=R
        while(upper>low+1){
          const mid=(upper+low)>>1
          if(stations[mid][0]<y)low=mid
          else upper=mid
        }
        const from=stations[low],to=stations[upper]
        const t=(y-from[0])/(to[0]-from[0])
        row=from.map((x,i)=>mix(x,to[i],t))
      }
      const [y,rx,rz,z,x]=row
      const p=[x+max(0,rx)*sin(a),y,z+max(0,rz)*cos(a)]
      return map?map(p,a,y,v):p
    },tau*max(...rows.map(q=>q[1])),rows.at(-1)[0]-rows[0][0])
    // The texture follows physical height even where geometry follows a fold.
    if(warp)for(let j=0;j<=R;j++)for(let i=0;i<=N;i++)
      m.data.uv[start+2*(j*(N+1)+i)+1]=warp(i*tau/N,j/R)-rows[0][0]
  }
  function tube(m,curve,N=high?12:7,steps=high?3:1,fold=null){
    const points=curve.map(([x,y,z,r,s=r])=>[x,y,z,r,s])
    const R=(curve.length-1)*steps
    const stations=Array.from({length:R+1},(_,i)=>between(points,i/R))
    const frames=[]
    let width=new Vector3(1,0,0),len=0
    for(let i=0;i<=R;i++){
      const o=new Vector3().fromArray(stations[i])
      const right=new Vector3().fromArray(stations[min(R,i+1)])
      const left=new Vector3().fromArray(stations[max(0,i-1)])
      const tangent=right.sub(left).normalize()
      if(i)len+=o.distanceTo(left)
      if(abs(width.dot(tangent))>.978)width.set(0,1,0)
      const front=width.clone().cross(tangent).normalize()
      width=tangent.clone().cross(front).normalize()
      frames.push([o,width,front])
    }
    grid(m,N,R,(u,_,i,j)=>{
      const [o,X,Z]=frames[j],a=tau*u
      const f=fold?fold(a,j/R):0
      const s=sin(a)*max(stations[j][3]+f,0),t=cos(a)*max(stations[j][4]+f,0)
      return [o.x+s*X.x+t*Z.x,o.y+s*X.y+t*Z.y,o.z+s*X.z+t*Z.z]
    },curve[0][3]*tau,len)
  }
  function band(m,x,y,z,w,d,r,tilt=0,N=high?32:14){
    grid(m,N,high?7:4,(u,t)=>{
      const q=tau*t,a=tau*u
      return [x+sin(a)*(w+r*cos(q)),y+tilt*sin(a)+r*sin(q),z+cos(a)*(d+r*cos(q))]
    },tau*w,tau*r)
  }
  function chain(m,points,count,r){
    tube(faded,points.map(p=>[...p,r*.61]),6,2)
    for(let i=0;i<count;i++)oval(m,...between(points,i/(count-1)),r,r,r,high?8:6)
  }
  function portrait(x,y,z,r,turn=0){
    const buddha=type==='buddha'
    local(turn,x,y,z,()=>{
      const p=(a,b,c)=>[a*r,b*r,c*r]
      const line=(m,rows,N=8,k=3)=>tube(m,rows.map(q=>q.map(a=>a*r)),N,k)
      const lump=(m,a,b,c,d,e,f,g=12)=>oval(m,...p(a,b,c),d*r,e*r,f*r,g)
      const form=(m,rows,N,K,map)=>swell(m,rows.map(row=>row.map(v=>v*r)),N,K,map)
      visage(grid,marble,type,variant,lod,r)
      if(!far){
        for(const k of sides){
          // Helix, hollow of the ear and a pendant lobe.
          const e=buddha?.989:.596
          grid(marble,high?36:15,high?17:6,(u,v)=>{
            const a=-k*u*tau,w=v*sin(a)
            const z=.077+.141*Math.exp(-sq((v-.744)/.148))-.089*sin(PI*v)-.171*v**15
            const rim=.93+.171*v*cos(a)*(.931+.339*w)-.089*w+.049*sin(w*PI)
            const y=-e*.397+e*.613*w+.03*v*cos(a)
            return [...p(k*rim,y,z-.083*w),.784+z]
          },r*1.09,r*.287)
          lump(marble,k*.937,-.307,.003,.127,.347,.121)
          if(high){
            line(stone,[[.862*k,.122,.146,.033],[.96*k,.041,.151,.044],[.99*k,-.121,.113,.048],[.924*k,-.276,.101,.036],[.891*k,-.308,.147,.008]])
            lump(raised,k*.962,-e*.832,.159,.099,e*.197,.096)
            if(buddha)line(marble,[[k*.967,-.317,.093,.041],[k*.959,-.564,.158,.043],[k*.951,-.818,.16,.047],[k*.994,-e,.138,.029]])
          }
          if(chola||khmer){
            lump(raised,k*.982,-.593,.179,.092,.093,.082)
            lump(faded,k*.991,-.804,.168,.122,.157,.13)
            if(high){
              grid(raised,26,7,(u,v)=>p(k*.988+(.183+.043*cos(tau*v))*cos(tau*u),-.829+(.224+.043*cos(tau*v))*sin(tau*u),.205+.043*sin(tau*v)),r*1.38,r*.267)
              lump(raised,k*.984,-1.096,.206,.073,.111,.071)
            }
          }
        }
        if(buddha)lump(raised,0,.303,.977,.047,.047,.069)
      }
      if(buddha){
        form(faded,[[.49,.929,.947,-.096,0],[.668,1.014,1.065,-.114,0],[.975,.908,.982,-.126,0],
          [1.231,.659,.774,-.137,0],[1.369,.448,.551,-.143,0],[1.551,.348,.447,-.142,0],[1.673,.183,.242,-.139,0],[1.693,0,0,-.139,0]],high?30:14,2)
        if(high){
          const levels=[[.621,1.005,24],[.791,.992,23],[.967,.931,22],[1.113,.829,19],[1.241,.691,17],[1.377,.477,11],[1.501,.396,10],[1.631,.267,7]]
          levels.forEach(([v,radius,count],j)=>{
            for(let i=0;i<count;i++){
              const a=tau*(i+.5*(j%2))/count
              // Each lock rolls inwards, on a tangent plane which
              // follows the turn of the skull up to the ushnisha.
              const slope=[-.07,.14,.47,.66,.793,.59,.517,.86][j]
              const c=Math.sqrt(1-slope*slope),pitch=.105-j*.004
              grid(faded,11,8,(u,v)=>{
                const q=-u*tau,H=v*1.486
                const cut=sin(q-9.764*v+.33)*sin(PI*v)
                const z=.088*cos(H)+.022*cut-.021*v**9
                const x=pitch*sin(H)*cos(q),y=.105*sin(H)*sin(q)
                const R=radius+z*c-slope*y
                return [...p(R*sin(a)+x*cos(a),levels[j][0]+z*slope+c*y,-.101+R*1.061*cos(a)-x*sin(a)),.91+.16*cut-.101*v]
              },.546*r,.139*r)
            }
          })
        }
      }else if(chola||khmer){
        const levels=[[.613,.94,.975,-.071,0],[.726,1.178,1.197,-.052,0],[.86,1.202,1.208,-.038,0],
          [.914,1.116,1.1,-.031,0],[1.023,1.113,1.109,-.034,0],[1.105,.99,.973,-.018,0]]
        if(!khmer)levels.push([1.256,1.069,1.054,-.022,0],[1.404,.936,.951,-.006,0],[1.832,.799,.793,-.005,0],
          [2.082,.61,.619,0,0],[2.184,.688,.681,0,0],[2.289,.473,.496,0,0],[2.389,.437,.434,0,0],
          [2.448,.229,.234,0,0],[2.614,.311,.308,0,0],[2.927,.013,.013,0,0])
        form(warm,levels,high?32:12,high?3:1)
        if(khmer){
          for(let i=-1;i<=1;i++){
            const height=2.126-(variant?.658:.46)*abs(i),splay=variant?.257:.412
            const X=t=>i*(.729+splay*t),Y=t=>1.013+height*t
            const R=t=>.367*(1-t)**.654+.031
            const path=Array.from({length:8},(_,j)=>{
              const t=j/7
              return [X(t),Y(t),.013,R(t)]
            })
            line(stone,path,high?18:8,high?3:1)
            if(!far){
              for(let j=0;j<6;j++){
                const t=.079+.151*j
                band(j%2?raised:warm,r*X(t),r*Y(t),r*.013,r*R(t),r*R(t),r*(.057-.021*t),-r*i*.049)
              }
              if(high)for(let j=0;j<5;j++){
                const t=.104+.151*j,w=R(t)
                for(let k=-1;k<=1;k++)leaf(raised,r*(X(t)+k*w*.59),r*Y(t),r*w*(k?.746:.964),
                  r*w*.713,r*.404,r*.119,k*.554+i*.082,7,8)
              }
              lump(raised,X(.931),Y(.931),.013,.114,.108,.114)
            }
          }
        }
        if(!far){
          for(const [h,w] of [[.685,1.17],[.96,1.121],...(!khmer?[[1.104,1.091],[1.426,.917],[2.038,.693],[2.286,.515],[2.445,.323]]:[])]){
            band(raised,0,r*h,-.028*r,w*r,w*r,.058*r)
          }
          around(high?17:10,()=>{
            lump(raised,0,.832,1.164,.125,.111,.076)
            if(!khmer){
              line(raised,[[0,1.337,.985,.071],[.096,1.672,.883,.067],[.14,1.871,.791,.054],[.122,2.047,.661,.034]],high?8:5,2)
              if(high)for(const k of sides)leaf(raised,k*.014*r,1.436*r,.86*r,.166*r,.489*r,.117*r,.298*k)
            }
          })
          if(high)for(let j=-3;j<=3;j++)leaf(raised,0,.672*r,1.175*r,.298*r,.547*r,.144*r,j*.523,6,6)
          lump(raised,0,.723,1.281,.18,.237,.173)
          if(chola&&high){
            for(const k of sides){
              line(stone,[[.867*k,.609,.436,.096],[.937*k,.412,.354,.101],[.924*k,.256,.336,.081],[.945*k,.147,.281,.012]])
              for(let j=0;j<5;j++){
                const q=.192*j
                line(raised,[[k*(.02+q),.549,.973-.32*q,.044],[k*(.146+q),.514,1.046-.412*q,.061],
                  [k*(.28+q),.561,1.013-.618*q,.037],[k*(.321+q),.699,.92-.746*q,.031]])
              }
            }
            for(let j=0;j<8;j++){
              const a=tau*j/8
              lump(raised,.176*cos(a),.723+.209*sin(a),1.347,.05,.052,.05,7)
            }
            lump(stone,0,.73,1.407,.121,.144,.067)
          }
        }
      }else{
        // A centre part sweeps into the temples. Carve a continuous
        // surface along the whole hairline. Smaller striations follow
        // the curl of the larger locks, changing with each head.
        const beard=variant%3===0,veil=variant%3===2
        const phase=.73*variant
        grid(stone,high?160:far?20:52,high?36:far?6:13,(u,v)=>{
          const a=(u-.5)*tau,w=sin(a),f=max(0,cos(a)),c=cos(a)
          const side=abs(w),t=1-v
          const hairline=(veil?.673:beard?.565:.629)+.152*sin(PI*side)-.271*side**4+.038*cos(6*a+phase)
          const y=mix(mix(hairline,-1.124+.234*sin(9*a+phase),min(1,(1-f)**3*1.36)),1.487,v)
          const shape=1.016*Math.sqrt(max(0,1-(max(0,y-.667)/.82)**2))
          const lock=21*a+.93*sin(y*5.4+phase)+.45*sin(a*4)+1.1*y
          const lobes=cos(lock)+.482*cos(2*lock+.76)+.319*cos(3*lock+.21)
          const d=shape*(1.056+.071*(1-f)+.034*lobes+.162*max(0,-y)+.045*cos(a*9+phase))
          const R=d*(1-.214*t**15)
          return [...p(R*w,y,R*c-.032),.866+.119*lobes]
        },r*6.456,r*2.671)
        for(const k of sides){
          // A change of direction over each ear. Keep both edges under
          // the adjacent face, even where the wave meets the temples.
          const L=veil?1.19:beard?1.477:1.24
          grid(stone,high?50:far?8:21,high?53:far?8:18,(u,v)=>{
            const a=k*u*tau,t=1-v,b=sin(a)
            const x=mix(.844,1.037,min(1,t*3))+.095*sin(11*t+phase)*t
            const section=.113+.112*sin(t*PI*.78)+.031*sin(21*t)
            const groove=cos(9*a+1.131*sin(t*11+phase)+t*5)
            const d=section*(1+.132*groove+.06*sin(19*a+9*t))*(1-.89*t**13)
            return [...p(k*(x+d*b),.794-(.79+L)*t,.172+.177*cos(8.225*t+phase)+d*1.335*cos(a)),.917+.105*groove]
          },r*1.76,r*2.199)
          if(!far)for(let j=0;j<(veil?3:5);j++){
            const q=j*.108
            const path=[[.034,.728+q,.736-.328*q,.025],[.282,.622+q*.76,1.018-.293*q,.068],
              [.668,.562+q*.52,.867-.317*q,.093],[.909,.263+q*.49,.508-.138*q,.092],
              [1.14,.051+q,.273-q*.6,.032]]
            line(j%2?stone:warm,path.map(([x,y,z,w])=>[x*k,y+.034*k,z,w]),high?11:6,high?5:2)
          }
        }
        if(beard&&!far){
          grid(stone,high?98:28,high?44:16,(u,v)=>{
            const t=1-v,m=u*2-1,q=abs(m)
            const twist=29*m+1.32*sin(t*8-6*q)+.619*sin(11*m)+phase
            const hair=cos(twist)+.358*sin(2*twist)+.289*cos(3*twist)
            const w=.819*(1-.276*t-.258*t**9)
            const d=(.037+.034*t)*hair+.032*cos(12*m+phase)
            const top=-.827+.634*q**2
            const chin=-1.826+.297*q**2+.12*cos(13*m+phase)
            return [...p((m+.036*t*sin(t*7))*w,mix(top,chin,t),
              1.058-.497*t*t-.806*q*q+d-.32*(t**27+v**23+q**14)),.881+.126*hair]
          },r*1.654,r*1.38)
          for(const k of sides)for(let j=0;j<3;j++){
            const h=.037*j
            line(stone,[[k*.017,-.569+h,1.001,.029],[k*.194,-.599+h,1.053,.049],
              [k*.351,-.672+h,1.012,.057],[k*.48,-.744+h,.913,.045],
              [k*.539,-.927+h,.845,.013]],high?12:6,high?5:2)
          }
        }
        if(variant%3===2){
          // The veil frames the temples and gathers on the shoulders.
          grid(marble,high?50:18,high?24:9,(u,t)=>{
            const q=1.071+u*(tau-2.142)-.692*t
            const y=-1.796+3.166*t
            const w=(1.093+.392*(1-t)**2+.084*cos(19*q+4*t)*(1-t))*min(1,2.321*(1-t)**.459)
            return p(w*sin(q),y,-.12+w*cos(q))
          },r*6,r*3)
        }
        if(variant%3===1){
          for(const h of [.919,1.224])band(raised,0,r*h,-.09*r,.988*r,.992*r,r*.071)
          form(warm,[[.91,1.003,1.006,-.09,0],[1.228,.998,1.002,-.095,0]],n,1)
          if(!far)around(10,()=>leaf(raised,0,r*1.171,.91*r,.471*r,.578*r,.174*r))
        }
      }
    })
  }

  function fingers(wrist,k,gesture,scale,path){
    if(far){
      if(path)tube(marble,[...path,[...wrist,.181*scale]],8,2)
      oval(stone,wrist[0],wrist[1],wrist[2],scale*.279,scale*.299,scale*.237,6)
    }else addHand(marble,wrist,k,gesture,scale,high,path,chola)
  }
  function seated(){
    const buddha=type==='buddha',Z=.102
    // Crossed legs and turned soles. A tension fold follows the long
    // diagonal from the bent knee to the ankle on the opposite thigh.
    const X=buddha?.401:.358
    const bias=buddha?0:(variant-1.5)*.013
    const p=(u,v,d,r,b=r)=>[u,v,Z+d,r,b]
    // Fit the actual contour to the grid so both sides of the
    // selvedge have uninterrupted profiles at glancing angles.
    const rim=a=>.342+.226*min(1,max(0,(sin(a)+.722)/1.257))**1.762
    const align=(a,t)=>{
      const y=rim(a)
      return t<.5?mix(.027,y-.049,t*2):t<.75?mix(y-.049,y+.032,t*4-2):mix(y+.032,.703,t*4-3)
    }
    swell(marble,[[.027,.216,.144,Z+.022,0],[.082,.243,.182,Z+.018,0],[.164,.208,.146,Z+.011,0],
      [.238,.151,.116,Z,0],[.311,.145,.116,Z-.011,0],[.382,.171,.127,Z-.008,0],
      [.467,.199,.134,Z-.012,0],[.517,.213,.115,Z-.022,0],[.551,.167,.098,Z-.026,0],
      [.581,.097,.083,Z-.023,0],[.61,.084,.078,Z-.016,0],[.657,.077,.08,Z-.009,0],[.703,.063,.071,Z-.012,0]],high?(buddha?109:56):n,high?(buddha?8:6):1,([x,y,z],a,v)=>{
      const fold=Math.exp(-sq((y-.292)/.047)),t=.022*fold*sin(2*PI*v*4.116)
      const chest=.012*Math.exp(-sq((abs(x)-.102)/.066)-sq((y-.454)/.061))
      const navel=.004*Math.exp(-sq(x/.015)-sq((y-.294)/.009))
      const neck=buddha?.004*Math.exp(-sq((y-.598)/.021))*sin((y-.568)*286):0
      if(chola){
        const bow=cos(a),front=max(0,bow)
        const back=.024*Math.exp(-sq((abs(x)-.112)/.062)-sq((y-.458)/.062))
        const waist=.089*Math.exp(-sq((y-.327)/.074))
        const sternum=.008*Math.exp(-sq(x/.019)-sq((y-.47)/.077))
        const collar=.009*Math.exp(-sq((y-.526-.094*abs(x))/.009)-sq((abs(x)-.099)/.074))
        const throat=.003*sin(y*209)*Math.exp(-sq((y-.601)/.025))
        return [x*(1+t-waist)+bias*(y-.316)*2,y+.139*bias*sin(a),
          z+(back+collar-sternum-navel+throat)*front,.941+.06*cos(3*a)+.89*front*back]
      }
      // Carry the robe on the torso itself. Its edge sweeps up
      // towards the left shoulder, returning round the back.
      const pos=sin(a),front=max(0,cos(a))
      const edge=rim(a)
      const gap=edge-y
      const hem=.009*Math.exp(-sq((gap-.008)/.008))+.003*Math.exp(-sq((gap-.027)/.006))
      const trim=.004*Math.exp(-sq((gap-.02)/.006))
      const cloth=min(1,max(0,gap*69))
      const foldZ=.0032*sin(72*gap+1.648*cos(2*a)+sin(17*y))
      const wrap=.006*cloth+hem-trim+cloth*foldZ
      const r=wrap*min(1,max(0,(y-.139)/.082))+neck
      return [x*(1+t)+r*pos,y,z+.004*sin(a*5)*fold+(chest-navel)*front+r*cos(a),.95+.034*cos(3*a)+(hem-2*trim+cloth*foldZ)*10]
    },buddha&&high?align:null)
    for(const k of sides){
      const b=k>0?(chola?.026:.019):0
      tube(warm,[p(k*.087,.135,-.022,.095,.088),p(k*.213,.112,.054,.121,.096),
        p(k*(X-.101),.087,.099,.088,.081),p(k*(X-.074),.099,.163,.069,.066),
        p(k*.195,.074+b,.208,.062,.055),p(k*.039,.081+b*2,.228,.043,.039),
        p(-k*.108,.089+b*2,.207,.029,.036)],n,high?5:2)
      // The instep crosses the opposite calf and the sole turns
      // upward. Carry each toe out of the broad ball of the foot.
      const sole=(x,y,z,r)=>p(-k*x,.102+b*1.82+y,.206+z,r)
      tube(marble,[sole(.041,-.009,.012,.024),sole(.076,.007,.012,.034),sole(.123,.012,.009,.031),
        sole(.159,.016,.014,.033),sole(.175,.012,.012,.029),sole(.19,.013,.012,.007)],high?22:9,high?5:1)
      if(!far)for(let i=0;i<5;i++){
        const d=.031-.016*i,L=.218-.008*i,r=.0116-.001*i
        tube(marble,[sole(.141,.016,d,.015),sole(.167,.022,d,.014),sole(.186,.025,d,r),
          sole(L-.006,.029,d-.002,r),sole(L,.028,d-.004,.003)],high?10:5,high?3:1)
      }
      if(!far)for(let i=0;i<(high?5:2);i++){
        const t=i*.011
        tube(i%2?faded:marble,[p(k*.119,.191-t,.048,.0047),p(k*.202,.203-t,.121,.006),
          p(k*.261,.177-t,.157,.007),p(k*.299,.141-t,.183,.002)],high?8:5,high?4:1)
      }
      const turn=buddha&&variant===5
      const up=buddha?(k<0&&variant>=3):k<0&&variant!==0
      const front=buddha&&(variant===5||variant===2||k===1&&!up)
      const down=buddha&&k<0&&(variant===0||variant===1)
      const hand=chola?
        up?p(k*(.193+.009*variant),.434+.014*variant,.203,0):p(k*.217,.215-(k<0?.013:0),.197,0):
        turn?p(k*(k<0?.062:.087),k<0?.361:.397,.211,0):
        up?p(k*.234,.449,.228,0):front?p(k*.078,.19+(k>0?.024:0),.182,0):
        down?p(k*.268,variant===1?.197:.174,.267,0):p(k*.239,.205,.201,0)
      const S=up?.312:.276
      const path=[p(k*.143,.492,-.013,.043),p(k*.181,.487,.006,.063),p(k*.201,.448,.021,.059),
        p(k*.22,.395,.035,.055),p(k*.235,.343,.049,.046),p(k*.248,.296,.071,.042),p(k*(S-.014),.269,.103,.04)]
      if(turn)path.push(p(k*.223,.287,.147,.04),p(k*.144,.33,.19,.036))
      else if(up)path.push(p(k*.289,.286,.143,.04),p(k*.281,.366,.191,.039))
      else if(front)path.push(p(k*.224,.246,.129,.046),p(k*.175,.224,.153,.039))
      else path.push(p(k*.273,.236,.154,.039))
      if(chola){
        // Keep the elbow outside the waist. The raised hand turns
        // forward while the other forearm slopes towards the knee.
        if(up)path.splice(5,4,
          p(k*.26,.325,.072,.044),p(k*.274,.316,.107,.042),
          p(k*.268,.335,.151,.042),p(k*.235,.384,.193,.036))
        else path.splice(6,2,p(k*.265,.266,.108,.041),p(k*.256,.238,.162,.036))
      }
      const size=buddha?.139:.148
      const gesture=up?(buddha&&variant>=4?'teach':'raise'):down?(variant===1?'give':'drop'):chola?'rest':'lap'
      fingers(hand.slice(0,3),k,gesture,size,path)
      if(chola&&!far){
        // Cloth drawn around the knee changes direction at the ankle.
        for(let i=0;i<(high?4:2);i++){
          const rise=i*.009
          tube(i%2?warm:stone,[p(k*.322,.081+rise,.192,.002),p(k*.301,.059+rise,.211,.004),
            p(k*.263,.046+rise,.226,.004),p(k*.218,.059+rise,.252,.003),
            p(k*.173,.089+rise,.256,.001)],high?7:4,high?4:1)
        }
        for(const q of [.362,.377,.409]){
          const x=k*(.22+.346*(.409-q))
          band(raised,x,q,Z+.032,.051,.055,.006,k*.021,18)
        }
      }
    }
    if(buddha){
      if(!far)for(const q of [.584,.602])band(warm,0,q,Z-.018,.081,.077,.003)
      portrait(0,.761,Z,.132,.014)
    }else{
      if(!far){
        for(let j=0;j<(high?3:1);j++){
          const length=.073+.036*j
          const path=[[-.122,.552,Z+.033],[-.109,.523,Z+.089],[-.061,.556-.839*length,Z+.131],
            [0,.546-length,Z+.136],[.061,.556-.839*length,Z+.131],[.109,.523,Z+.089],[.122,.552,Z+.033]]
          if(high)chain(j===1?raised:stone,path,23+j*3,.0088)
          else tube(stone,path.map(p=>[...p,.009]),6,2)
        }
        oval(raised,0,.39,Z+.127,.023,.031,.015)
        if(high){
          oval(warm,0,.396,Z+.145,.013,.016,.007)
          for(let j=0;j<11;j++){
            const a=tau*j/11
            oval(raised,.021*cos(a),.39+.03*sin(a),Z+.138,.005,.006,.005,9)
          }
          for(const k of sides){
            tube(raised,[p(.027*k,.379,.132,.003),p(.064*k,.397,.129,.004),
              p(.105*k,.431,.101,.004),p(.136*k,.479,.086,.003)],9,6)
            oval(marble,.233*k,.384,Z+.087,.014,.026,.008)
          }
        }
        // One thread falls from the left shoulder to the right hip.
        for(const offset of [-.004,.004]){
          tube(raised,[p(.139,.533,.016,.003),p(.15,.511,.062,.004),
            p(.136,.465,.102,.004),p(.108,.406+offset,.12,.0045),p(.032,.344+offset,.116,.0045),
            p(-.064,.291+offset,.102,.004),p(-.142,.249+offset,.056,.005),p(-.156,.243+offset,.006,.002)],high?9:5,high?5:2)
        }
        for(const q of [.207,.226,.243])band(marble,0,q,Z,.164,.12,.011,0)
        for(const k of sides){
          for(let j=0;j<3;j++){
            const d=.012*j
            tube(j===2?raised:marble,[p(.014*k,.218-d,.13,.006),p(.081*k,.193-d,.148,.006),
              p(.147*k,.173-d,.166,.006),p(.206*k,.178-d,.154,.005),p(.254*k,.173-d,.106,.002)],high?8:5,high?4:2)
          }
          if(high){
            tube(warm,[p(.238*k,.351,.071,.004),p(.247*k,.385,.09,.012),p(.225*k,.441,.075,.003)],7,3)
            for(let j=0;j<10;j++){
              const a=(j+.5)*.122
              oval(raised,k*.165*sin(a),.224,Z+.122*cos(a),.007,.008,.007,7)
            }
          }
        }
        oval(raised,0,.22,Z+.129,.038,.024,.013)
        oval(warm,0,.22,Z+.142,.019,.017,.009)
        for(let j=-2;j<=2;j++)tube(warm,[p(j*.011,.226,.13,.008),p(j*.017,.19,.169,.008),p(j*.023,.153,.201,.003)],6,3)
      }
      // The halo is carved against the back plate of the shrine.
      // Keep a small gap between its edge and the ends of the crown.
      if(variant>=2&&!far){
        const section=[[.211,-.035,.68],[.204,.018,.89],[.197,.027,.98],
          [.188,.026,1.081],[.182,.015,.864],[.177,.021,1.04],
          [.161,.024,.992],[.155,.028,.95],[.148,.014,.779],[0,-.003,.75]]
        shop.grid(stone,high?120:32,section.length-1,(u,v,i,j)=>{
          const [r,d,g]=section[j],a=tau*u
          const lobe=high&&j>3&&j<7?.005*cos(a*34):0
          return [bias*.749+r*cos(a),.714+r*sin(a),d+lobe,g+lobe*23]
        },1.07,.234)
      }
      portrait(bias*.749,.718,Z,.095,(variant-1.5)*.087)
    }
  }
  function standing(){
    const indian=type==='guardian'
    const sign=variant%2?1:-1,q=indian?.676:.704
    const Z=.065
    const p=(x,y,z,a,b=a)=>[x,y,z+Z,a,b]
    const waist=sign*.016
    // The relief returns to the slab along the spine and down the
    // weight-bearing leg. Shape the front from clavicle to iliac crest.
    if(khmer)swell(faded,[[.024,.07,.051,-.004,0],[.36,.086,.059,-.009,0],[.528,.049,.067,-.012,waist],
      [.63,.087,.072,-.014,0],[.701,.034,.057,-.009,0],[.768,.055,.051,-.006,0],[.845,.037,.042,-.003,0]])
    swell(warm,[[.394,.078,.059,Z,waist],[.444,.097,.068,Z,waist],[.489,.079,.058,Z,waist],
      [.518,.068,.06,Z,.014*sign],[.567,.08,.063,Z,0],[.624,.108,.069,Z,-.006*sign],
      [.65,.12,.054,Z,-.011*sign],[q,.051,.038,Z,-.007*sign],[q+.044,.042,.044,Z,0],[q+.081,.041,.041,Z,0]],
      high?73:23,high?8:3,([x,y,z],a)=>{
        const bell=(X,Y,w,h)=>Math.exp(-sq(X/w)-sq(Y/h))
        const neck=bell(x,y-q-.024,.05,.022)*.0013*cos(365*y)
        const line=.0032*bell(x-.009*sign,y-.493,.005,.007)
        const rib=bell(abs(x)-.045,y-.57,.026,.036)
        const sternum=.005*bell(x,y-.643,.013,.039)
        const chest=(indian?.013:.018)*bell(abs(x+.006*sign)-.046,y-.616,.038,.037)
        const ridge=.004*bell(abs(x)-.048,y-.659-.101*abs(x),.042,.0052)
        const surface=neck+.004*rib+ridge-line+chest-sternum
        return [x,y+.083*x*sign,z+surface*max(0,cos(a)),.956+surface*3.21]
      })
    // Set pleats in the wrapped skirt and open them around the forward
    // knee. A long front fall passes under a short overlapping fold.
    const hem=indian?.281:.036
    swell(stone,[[hem,.126,.074,Z,.007],[hem+.041,.125,.083,Z,.011],[.377,.118,.078,Z,.009],[.423,.112,.073,Z,.015*sign],
      [.466,.084,.065,Z,.017*sign],[.484,.079,.059,Z,.014*sign]],high?125:32,high?7:2,([x,y,z],a,u,v)=>{
        const line=26*a+1.198*sin(a*3+v*2)+.413*sin(a*6-2*v)
        const pleat=sin(line)+.457*sin(2*line+.881)
        const turned=Math.exp(-sq((u-hem-.015)/.004))
        const k=.0061*(1-.59*v)*pleat+.003*turned
        const knee=.018*Math.exp(-sq((x*sign-.055)/.05)-sq((u-.235)/.097))
        return [x+k*sin(a),u+.018*cos(2*a)*(1-v)+.007*sign*sin(a),z+(k+knee)*cos(a),.924+17*k]
      })
    if(!far){
      const fold=(u,v)=>{
        const d=u*2-1
        const width=.048-.02*v+.005*cos(PI*2*v)
        const y=mix((indian?.243:.071)+.032*d*d,.453,v)
        const x=d*width+.012*sign*cos(6*v)+.014*sign
        const creases=.0049*(sin(6.4*PI*d-.648*sin(7*v))+.366*sin(12.8*PI*d))
        const seam=.004*Math.exp(-sq((v-.038)/.028))
        const z=.099+.016*sin(PI*v)+creases+seam-.035*d**10-.034*v**20-.046*(1-v)**19
        return [x,y,Z+z,.939+19*creases+23*seam]
      }
      grid(stone,high?60:20,high?43:12,fold,.114,indian?.211:.391)
    }
    for(const k of sides){
      const j=k===sign
      const foot=k*(j?.106:.078)
      const knee=k*(j?.079:.067)
      if(indian)tube(stone,[p(k*.071,.387,.007,.052),p(knee,.291,.037,.045),p(knee,.254,.051,.035),
        p(knee,.228,.048,.032),p(k*.077,.166,.024,.031),p(foot,.076,.013,.019),p(foot,.027,.013,.024)],n,high?5:2)
      oval(stone,foot,.024,Z+.043,.031,.021,.076)
      if(high)for(let i=0;i<5;i++)oval(raised,foot+.011*k*(i-2),.019,Z+.109-.003*i,.0069,.0077,.017-.0017*i,8)
      band(raised,foot,.054,Z+.011,.023,.024,.005)
      const raisedHand=indian?k===sign:k<0
      const wrist=raisedHand?p(k*.166,.618,.129,0):p(k*.096,.46,.083,0)
      const limb=[p(k*.088,.641,.002,.03),p(k*.114,.608,.012,.04),p(k*.134,.558,.027,.034),p(k*.158,.514,.038,.028),
        p(k*.167,.495,.053,.026),raisedHand?p(k*.179,.52,.093,.029):p(k*.136,.477,.082,.025)]
      fingers(wrist.slice(0,3),k,raisedHand?'raise':'rest',.092,limb)
      if(indian&&variant>=2){
        const outer=p(k*.196,.694,.041,0)
        const second=[p(k*.103,.629,-.018,.033),p(k*.163,.607,-.017,.028),p(k*.203,.61,-.009,.029),p(k*.213,.658,.016,.021)]
        fingers(outer.slice(0,3),k,'raise',.079,second)
      }
      if(!far){
        for(const y of [.548,.566,.578])band(raised,k*(.134+(.559-y)*.453),y,Z+.029,.036,.037,.004,k*.011)
        for(let j=0;j<4;j++){
          const t=.018*j
          tube(j%2?faded:raised,[p(0,.427-t,.091,.004),p(k*.058,.394-t,.077,.006),p(k*.096,.415-t,.061,.007),p(k*.128,.459-t,.024,.005)],7,3)
        }
      }
    }
    if(!far){
      for(let j=0;j<4;j++){
        const t=.024*j
        const a=[[-.074,q-.003,Z+.019],[-.058,.635-t*.267,Z+.067],[0,.62-t,Z+.083],[.058,.635-t*.267,Z+.067],[.074,q-.003,Z+.019]]
        if(high)chain(raised,a,22+j*3,.0054)
        else tube(faded,a.map(p=>[...p,.007]),6,2)
      }
      // The front fall, cord and belt overlap. The knot projects
      // a little further than the raised embroidery on the waistband.
      for(const k of sides){
        tube(raised,[p(.017*k+waist,.451,.096,.007),p(.053*k+waist,.422,.097,.01),
          p(.061*k,.379,.093,.005),p(.041*k,.339,.102,.003)],9,4)
        if(high)for(let j=1;j<=9;j++){
          const a=j*.141
          oval(raised,waist+k*.109*sin(a),.449,Z+.081*cos(a),.0067,.009,.0053,8)
        }
      }
      if(high){
        for(let i=0;i<12;i++){
          const a=i*tau/12
          oval(raised,waist+.023*sin(a),.45+.021*cos(a),Z+.099,.005,.005,.005,9)
        }
        oval(raised,waist,.451,Z+.103,.013,.012,.009)
        tube(raised,[p(.076,.655,.031,.004),p(.079,.616,.072,.004),p(.033,.566,.079,.003),
          p(-.056,.493,.049,.004),p(-.078,.445,-.001,.003)],9,4)
      }
      for(const w of [.436,.452,.465])band(raised,waist,w,Z,.107,.078,.007)
      oval(raised,waist,.452,Z+.084,.023,.022,.013)
    }
    portrait(0,indian?.767:.773,Z,.078-(!indian?.004:0),sign*.154)
  }

  function robed(){
    const lean=variant%2?1:-1
    // Twisted pleats hanging clear of a bent knee, then gathering at
    // the girdle. The knee and the hanging side alternate at the door.
    swell(marble,[[.01,.147,.104,.007,0],[.033,.163,.109,.004,0],[.149,.139,.108,.005,0],
      [.284,.126,.095,.011,-.016*lean],[.441,.103,.081,.009,-.019*lean],[.571,.106,.079,.002,.011*lean],
      [.683,.123,.07,-.002,.018*lean],[.75,.133,.062,-.001,.005*lean],[.791,.104,.056,0,0],
      [.807,.046,.036,0,0],[.863,.042,.044,.008,0]],high?108:medium?40:16,high?6:medium?2:1,([x,y,z],a)=>{
        const knee=Math.exp(-sq((y-.246)/.107)-sq((x*lean+.047)/.052))*max(0,cos(a))
        const q=a+.133*sin(a*4+.618)+lean*(.48*y+.382*sin(y*8+.137*variant))
        const roll=.012*cos(12*q)+.006*sin(6*q+9*y)+.005*sin(24*q+3*y)
        const hem=Math.exp(-sq((y-.032)/.007))
        const f=roll*(1-.795*y)*(1-.896*knee)+.0031*hem
        return [x+f*sin(a),y+.008*cos(12*q)*Math.exp(-sq(y/.08)),z+f*cos(a)+.042*knee,.956+f*9+.053*hem]
      })
    if(!far){
      // A single continuous mantle. The pleats start under tension
      // between the shoulders and fan out towards the unsupported hem.
      const fold=(u,v)=>{
        const t=lean>0?u:1-u,pull=sin(PI*t)
        const end=.435+.059*cos(variant*1.847)
        const bottom=.036+end*t**1.8+.063*t-.029*pull
        const top=.789-.011*t-.083*pull
        const x=lean*mix(-.145+.064*v,.108-.034*v,t)
        const y=mix(bottom,top,v)
        const phase=tau*(5.2*v+.18*pull+.27*t-.333*sin(PI*v)*sin(3.234*t+.3*variant))
        const slack=.313+.687*pull
        const ripple=sin(phase)+.459*sin(2*phase-.921)+.187*cos(3*phase)
        const bunch=(sin(23*t-6*v)+.52*sin(47*t-7*v))
        const billow=(.017*ripple+.008*bunch)*slack*(1-.537*v)
        const piping=Math.exp(-sq((v-.041)/.016))+Math.exp(-sq((v-.966)/.017))
        const edge=Math.exp(-sq((v-.09)/.009))+Math.exp(-sq((v-.912)/.009))
        const seam=(Math.exp(-sq((t-.045)/.021))+Math.exp(-sq((t-.962)/.019)))
        const z=.084-.051*v+.075*pull+billow+.0061*piping-.0031*edge+.011*seam
          -.053*(t**9+(1-t)**10)-.023*v**22-.058*(1-v)**33
        return [x,y,z,.965+billow*8.6+.11*piping-.166*edge+.069*seam]
      }
      grid(stone,high?46:20,high?84:23,fold,.268,.607)
      // The clasp is sunk into a folded collar. A round cabochon is
      // surrounded by a cut rim and a row of little pointed petals.
      for(const k of sides)tube(stone,[[k*.097,.785,.011,.011],[k*.075,.777,.053,.014],[k*.046,.753,.073,.012],
        [k*.021,.743,.096,.011],[0,.738,.103,.008]],high?14:7,high?5:2)
      oval(warm,0,.73,.098,.031,.03,.021)
      oval(raised,0,.73,.118,.013,.013,.008)
      if(high)for(let i=0;i<10;i++){
        const a=tau*i/10
        tube(raised,[[.009,.008,.008],[.017,.006,.012],[.026,.001,.004]].map(([r,d,h])=>[r*sin(a),.73+r*cos(a),.108+h,d]),9,3)
      }
    }
    for(const k of sides){
      const pray=variant%3===2,palm=k===lean
      const hand=pray?[k*.015,.65,.167]:palm?[k*.043,.574,.178]:[k*.052,.669,.158]
      const [x,y,z]=hand
      // A wide sleeve falls below the elbow. The smaller cuff opens
      // before the wrist, leaving a short length of exposed forearm.
      const path=[[k*.077,.749,.001,.034],[k*.123,.711,-.004,.048],[k*.133,.657,.011,.045],
        [k*.142,.583,.033,.052],[k*.132,.548,.069,.048],[k*.107,.568,.111,.044],
        [x+k*.037,mix(.58,y,.647),z-.028,.034],[x+k*.029,mix(.58,y,.741),z-.022,.037],
        [x+k*.025,mix(.58,y,.799),z-.019,.039],[x+k*.021,mix(.58,y,.832),z-.016,.023]]
      tube(marble,path,high?44:16,high?7:2,(a,t)=>{
        const gathering=.008*Math.exp(-sq((t-.448)/.197))*sin(58*t+2*a)
        const pleat=.0041*(sin(8*a+2*t)+.62*cos(13*a-6*t))
        return (gathering+pleat)*sin(PI*t)
      })
      tube(warm,[[x+k*.039,mix(.58,y,.622),z-.029,.024],
        [x+k*.017,mix(.58,y,.846),z-.013,.02],[...hand,.017]],high?16:8,3)
      fingers(hand,k,pray?'prayer':palm?'raise':'lap',.094)
      oval(stone,k*.058,.021,.089,.046,.019,.063,9)
    }
    portrait(0,.894,.012,.064,.183*lean)
  }
  if(type==='saint')robed()
  else if(type==='buddha'||type==='chola')seated()
  else standing()
  const g=shop.finish().children[0].geometry
  // Join the shading around a lathe seam, while retaining independent
  // coordinates for the first and last stone texture sample.
  const {position,normal}=g.attributes
  const v=new Vector3(),w=new Vector3()
  for(let k=0;k<seams.length;k+=2){
    const i=seams[k],j=seams[k+1]
    if(v.fromBufferAttribute(position,i).distanceToSquared(w.fromBufferAttribute(position,j))>1e-10)continue
    v.fromBufferAttribute(normal,i)
    w.fromBufferAttribute(normal,j)
    if(v.dot(w)<.6)continue
    v.add(w).normalize()
    normal.setXYZ(i,v.x,v.y,v.z)
    normal.setXYZ(j,v.x,v.y,v.z)
  }
  g.computeBoundingBox()
  g.translate(0,-g.boundingBox.min.y-.001,0)
  g.computeBoundingSphere()
  return g
}
