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
  const warm=paint(0xfff7ed,.94),recess=paint(0xeee7df,.524),deep=paint(0xede9e3,.267)
  const n=high?26:medium?12:7
  const chola=type==='chola'||type==='guardian',gothic=type==='saint',khmer=type==='devata'
  const marble=chola?warm:stone
  function oval(m,x,y,z,rx,ry=rx,rz=rx,count=high?14:8){
    orb(m,x,y,z,rx,ry,rz,count,Math.ceil(count*.625))
  }
  function swell(m,rows,N=n,steps=high?3:1,map=null){
    // Stations are y, radius x, radius z, centre z, centre x.
    const R=(rows.length-1)*steps
    const stations=Array.from({length:R+1},(_,i)=>between(rows,i/R))
    grid(m,N,R,(u,v,i,j)=>{
      const [y,rx,rz,z,x]=stations[j],a=u*tau
      const p=[x+max(0,rx)*sin(a),y,z+max(0,rz)*cos(a)]
      return map?map(p,a,y,v):p
    },tau*max(...rows.map(q=>q[1])),rows.at(-1)[0]-rows[0][0])
  }
  function tube(m,curve,N=high?12:7,steps=high?3:1){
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
      const s=sin(a)*max(stations[j][3],0),t=cos(a)*max(stations[j][4],0)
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
      // The nose, chin and cheek planes grow out of a single face.
      const head=[[-1.125,.063,.188,.369,0],[-1.058,.351,.482,.277,0],[-.935,.566,.643,.184,0],
        [-.723,.767,.771,.095,0],[-.411,.911,.851,.037,0],[-.167,.978,.937,-.021,0],
        [.157,.973,.974,-.046,0],[.473,.945,.981,-.066,0],[.779,.864,.914,-.072,0],
        [1.039,.643,.759,-.091,0],[1.23,.262,.44,-.134,0],[1.261,.002,.008,-.126,0]]
      form(marble,head,high?56:medium?20:10,high?5:1,([X,Y,Z],a)=>{
        if(far||cos(a)<0)return [X,Y,Z]
        const u=abs(X/r),v=Y/r
        const g=(cx,cy,wx,wy)=>Math.exp(-sq((u-cx)/wx)-sq((v-cy)/wy))
        const eye=g(.38,.045,.267,.136),brow=g(.372,.241,.354,.122)
        const nose=g(0,-.106,.121,.428)
        const d=.118*brow-.104*eye+.18*nose+.115*g(.469,-.224,.263,.192)
          +.066*g(.285,-.544,.358,.289)+.075*g(.01,-.931,.273,.153)
        return [X,Y-r*.045*cos(a)**2,Z+r*d,.981-.179*eye+.055*brow]
      })
      if(!far){
        const bridge=gothic?.138:.159
        form(stone,[[-.429,.032,.043,1.026,0],[-.364,bridge,.107,1.091,0],[-.309,.148,.125,1.114,0],
          [-.191,.128,.171,1.048,0],[.046,.101,.137,.987,0],[.254,.141,.079,.876,0],[.303,.144,.061,.79,0]],high?22:10,high?3:1)
        for(const k of sides){
          // A narrow carved slit separates two convex almond-shaped lids.
          const lid=(t,b)=>{
            const w=sin(PI*t),s=.142+.518*t
            return [k*s,.033+.033*t-(buddha?.048:.012)*w+w*b,.936-.246*t*t+.042*w]
          }
          const rim=(a,s)=>Array.from({length:8},(_,i)=>[...lid(i/7,a),.007+s*sin(i*PI/7)])
          line(deep,rim(-.023,buddha?.011:.023),high?8:5,1)
          line(stone,rim(.031,.052),high?10:5,high?2:1)
          if(high){
            if(!buddha)lump(warm,k*.359,.021,.886,.194,.042,.052,15)
            line(raised,rim(-.067,.023),7,2)
            line(faded,rim(.122,.017),7,2)
            line(faded,[[.063*k,.148,1.061,.009],[.194*k,.234,1.004,.034],[.401*k,.256,.966,.04],[.603*k,.226,.811,.04],[.768*k,.145,.613,.003]])
            lump(recess,.144*k,-.396,1.141,.054,.025,.029)
            line(faded,[[k*.069,-.43,1.016,.024],[k*.073,-.508,1.012,.019],[k*.076,-.56,1.01,.008]])
          }
          lump(marble,k*.184,-.341,1.053,.096,.072,.093)
          // Helix, hollow of the ear and a pendant lobe.
          const e=buddha?.826:.553
          lump(marble,k*.942,-.206,.033,.167,e*.742,.171)
          if(high){
            lump(faded,k*1.021,-.16,.173,.083,.237,.043)
            line(stone,[[k*.9,.046,.18,.046],[k*1.096,.131,.137,.069],[k*1.142,-.054,.151,.066],[k*1.039,-.334,.157,.054],[k*.987,-e,.156,.053],[k*.907,-e+.082,.166,.04]])
            line(raised,[[k*1.003,-.305,.213,.017],[k*.98,-.137,.211,.037],[k*1.043,-.002,.19,.027]])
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
        for(const [offset,width,m] of [[-.021,.018,recess],[.025,.047,marble],[-.084,.049,raised]]){
          const pts=[]
          for(let i=-5;i<=5;i++){
            const t=i/5,u=abs(t),lip=.972-.149*u*u
            pts.push([t*.357,-.593+.033*u*u+offset*(1-u*u)+.016*sin(PI*u*1.483)*(offset>0?1:.375),lip,.006+(1-u*u)*width])
          }
          line(m,pts,high?10:5,high?2:1)
        }
        if(buddha)lump(raised,0,.297,.998,.043,.048,.031)
      }
      if(buddha){
        form(faded,[[.49,.929,.947,-.096,0],[.668,1.014,1.065,-.114,0],[.975,.908,.982,-.126,0],
          [1.231,.659,.774,-.137,0],[1.369,.448,.551,-.143,0],[1.551,.348,.447,-.142,0],[1.673,.183,.242,-.139,0],[1.693,0,0,-.139,0]],high?30:14,2)
        if(high){
          const levels=[[.621,1.005,24],[.791,.992,23],[.967,.931,22],[1.113,.829,19],[1.241,.691,17],[1.377,.477,11],[1.501,.396,10],[1.631,.267,7]]
          levels.forEach(([v,radius,count],j)=>{
            for(let i=0;i<count;i++){
              const a=tau*(i+.5*(j%2))/count
              const u=radius*sin(a),w=-.108+radius*1.071*cos(a)
              lump(stone,u,v,w,.13,.114,.131,8)
              lump(raised,u+.079*sin(a),v+.053,w+.086*cos(a),.069,.072,.067,6)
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
        const beard=variant%3===0
        form(faded,[[.47,1,.999,-.097,0],[.833,.964,.961,-.133,0],[1.171,.698,.685,-.152,0],
          [1.348,.417,.408,-.151,0],[1.377,0,0,-.143,0]],n,2)
        for(let i=-5;i<=5;i++){
          const a=i*PI/10,c=cos(a),s=sin(a)
          const rows=[[s*.535,1.301,.428*c,.091],[s*.836,1.009,.698*c,.154],[s,.719,.833*c,.148],[s*1.058,.546+.097*cos(i*4.661),.721*c,.125]]
          if(abs(i)>=3)rows.push([s*1.088,.187,.391*c,.148],[s*1.022,-.309,.301*c,.167],[s*1.172,-.812,.284*c,.206],[s*.969,-1.378,.111*c,.159],[s*.927,-1.478,.156*c,.022])
          line(stone,rows,high?10:6,high?3:1)
          if(high&&beard){
            const x=.125*i,L=1.715-.329*abs(x)
            line(i%2?warm:faded,[[x,-.707+.315*x*x,.976-.352*x*x,.08],[x*.871,-.952,.969-.348*x*x,.088],
              [x*.781+.038*cos(i),-1.149,.893+.033*cos(i),.093],[x*.735,-1.307,.843,.096],
              [x*.621+.076*sin(i),-L+.11,.77,.069],[x*.591+.087*cos(i),-L,.719,.016]],9,3)
            if(abs(i)===1)line(raised,[[.031*i,-.465,1.052,.041],[.226*i,-.489,1.063,.052],
              [.413*i,-.541,.994,.061],[.556*i,-.747,.947,.049],[.539*i,-.858,.918,.007]],10,4)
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
    swell(marble,[[.027,.216,.144,Z+.022,0],[.082,.243,.182,Z+.018,0],[.164,.208,.146,Z+.011,0],
      [.238,.151,.116,Z,0],[.311,.145,.116,Z-.011,0],[.382,.171,.127,Z-.008,0],
      [.467,.199,.134,Z-.012,0],[.517,.213,.115,Z-.022,0],[.551,.167,.098,Z-.026,0],
      [.581,.097,.083,Z-.023,0],[.61,.084,.078,Z-.016,0],[.657,.077,.08,Z-.009,0],[.703,.063,.071,Z-.012,0]],high?56:n,high?6:1,([x,y,z],a,v)=>{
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
      return [x*(1+t)+neck*sin(a),y,z+.005*sin(a*5)*fold+(chest-navel+neck)*max(0,cos(a)),.953+.06*cos(3*a)]
    })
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
      // Drapery rises over the left shoulder. A doubled, rolled edge
      // follows the chest and descends into the bare right underarm.
      grid(warm,high?32:12,high?18:8,(u,t)=>{
        const x=mix(-.15,.163,u)
        const top=.314+.263*(u**1.368)-.073*sq(max(0,(u-.729)*3.69))
        const y=mix(.164+.023*u,top,t)
        const r=.165+.052*sq((y-.302)/.262)
        const z=.126*Math.sqrt(max(0,1-sq(x/r)))-.021*sq((y-.308)/.241)-.051*sq(max(0,(u-.808)*5.21))
        const crease=.004*sin(29*t+5*u+.386*sin(6*t))
        const tuck=-.044*Math.exp(-sq(t/.17))
        return [x,y,Z+z+crease+tuck,.926+crease*9]
      },.277,.252)
      for(let i=0;i<(high?6:2);i++){
        const t=.006*i
        tube(i===0?raised:marble,[p(.061,.583-t,.025,.007),p(.081,.533-t,.089,.009),p(.057,.478-t,.119,.012),
          p(-.064,.382-t,.108,.009),p(-.149,.344-t,.026,.003)],high?9:5,high?4:1)
      }
      for(const q of [.581,.601])band(warm,0,q,Z-.018,.081,.077,.0045)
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
    swell(warm,[[.394,.078,.059,Z,waist],[.444,.097,.068,Z,waist],[.489,.079,.058,Z,waist],
      [.518,.068,.06,Z,.014*sign],[.567,.08,.063,Z,0],[.624,.108,.069,Z,-.006*sign],
      [.65,.12,.054,Z,-.011*sign],[q,.051,.038,Z,-.007*sign],[q+.044,.042,.044,Z,0],[q+.081,.041,.041,Z,0]],n,high?4:2)
    // A fitted waistband and several courses of beads lie over a
    // single continuous, pleated skirt.
    const hem=indian?.295:.045
    swell(stone,[[hem,.132,.074,Z,.007],[hem+.037,.128,.083,Z,.011],[.377,.122,.078,Z,.009],[.423,.114,.073,Z,.015*sign],
      [.466,.084,.065,Z,.017*sign],[.484,.079,.059,Z,.014*sign]],high?70:24,high?5:2,([x,y,z],a,u,v)=>{
        const k=.008*(1-.49*v)*sin(23*a+v*4)
        return [x+k*sin(a),y+.019*cos(2*a)*(1-v),z+k*cos(a),.921+14*k]
      })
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
      for(let j=-3;j<=3;j++)tube(warm,[p(.013*j,.458,.078,.005),p(.012*j,.392,.098,.006),
        p(.007*j,.328,.116,.006),p(.015*j,indian?.239:.061,.107,.003)],7,3)
      for(const w of [.436,.452,.465])band(raised,waist,w,Z,.107,.078,.007)
      oval(raised,waist,.452,Z+.084,.023,.022,.013)
    }
    portrait(0,indian?.767:.773,Z,.078-(!indian?.004:0),sign*.154)
  }

  function robed(){
    const lean=variant%2?1:-1
    const drape=(a,t)=>{
      const f=(.016-.011*t)*(sin(11*a+2*t+.386*sin(4*a))+.5*cos(19*a+2.704*t))
      const pull=.011*sin(7*a+3.801*t)*sin(PI*t)
      return f+pull
    }
    swell(marble,[[.01,.147,.111,.007,0],[.033,.161,.117,.004,0],[.149,.141,.109,.005,0],
      [.284,.115,.107,.008,-.017*lean],[.441,.098,.083,.009,-.014*lean],[.571,.097,.076,.002,.011*lean],
      [.683,.12,.071,-.002,.018*lean],[.75,.133,.061,-.001,.005*lean],[.791,.104,.056,0,0],
      [.807,.046,.036,0,0],[.863,.042,.044,.008,0]],high?104:medium?44:14,high?6:medium?2:1,([x,y,z],a,v,t)=>{
        const f=drape(a,t)
        return [x+f*sin(a),y+.009*cos(11*a)*Math.exp(-sq(y/.055)),z+f*cos(a),.946+f*8]
      })
    if(!far){
      // Deep transverse folds gather at the opposite hip and at the
      // wrists, with a narrower raised roll where the cloth turns.
      for(let j=0;j<4;j++){
        const t=j/4
        const p=[[-.107,.754,-.005],[-.091,.641-.117*t,.054],[-.047,.581-.198*t,.069],
          [.034,.586-.224*t,.075],[.088,.637-.164*t,.056],[.118,.689-.11*t,.027]]
        tube(j%2?marble:raised,p.map(([x,y,z],i)=>[x*lean,y,z+.005*j,[.013,.016,.012,.013,.014,.005][i]]),high?10:6,high?5:1)
      }
      // One corner of the cloak is carried over the opposite arm.
      grid(stone,high?58:27,high?29:14,(u,v)=>{
        const t=lean>0?u:1-u,tension=sin(PI*t)
        const x=lean*mix(-.126+.047*v,.069+.017*v,t)
        const c=.016*(1-v)*sin(8.6*PI*t+.51*sin(PI*v))
        const top=.672+.066*t-.072*tension
        const bottom=.41*t+.096-.097*tension
        const y=mix(bottom,top,v)
        const z=mix(.119,.086,v)-.059*(2*t-1)**2+.021*tension+c
        return [x,y,z,.92+5*c]
      },.237,.452)
      const hem=[[-.111,.757,.041,.016],[-.124,.591,.043,.025],[-.11,.468,.088,.027],[-.041,.237,.147,.018],[.031,.044,.144,.014]]
      tube(warm,hem.map(([x,y,z,r])=>[lean*x,y,z,r]),n,high?6:1)
      for(let j=0;j<3;j++)tube(stone,[[-.077,.783,.038,.009],[-.049,.751-j*.022,.071,.011],[0,.749-.028*j,.079,.011],[.077,.781,.043,.01]],high?11:6,high?4:1)
      oval(raised,0,.734,.081,.021,.018,.013)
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
      tube(marble,path,n,high?5:2)
      tube(warm,[[x+k*.039,mix(.58,y,.622),z-.029,.024],
        [x+k*.017,mix(.58,y,.846),z-.013,.02],[...hand,.017]],high?16:8,3)
      if(!far){
        for(let j=0;j<5;j++){
          const a=(j-2)*.593,dx=.037*sin(a),dz=.034*cos(a)
          tube(j%2?marble:stone,[[k*(.115+dx),.716,.012+dz,.007],[k*(.127+dx),.621,.024+dz,.008],
            [k*(.133+dx),.569+.019*sin(a),.062+dz,.01],[k*(.103+dx*.74),.559+.024*sin(a),.109+dz,.011],
            [x+k*.03+dx*.41,mix(.58,y,.697)+.018*sin(a),z-.021+dz,.004]],high?9:6,high?4:1)
        }
      }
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
