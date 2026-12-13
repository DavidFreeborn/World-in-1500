// The small colonnettes and arched projections on the storeys of the
// vimana recur at decreasing scales. Form the mouldings on one profile
// and let the leaf carvings follow the turned surface of the capital.
import {atelier,PI,tau,cos,sin,abs,mix} from './carving.js'
import {relief} from './stonework.js'

export function shrineGeometry(type,level){
  const shop=atelier(()=>null,163),{grid,orb,face,around}=shop
  const tone=shop.material(),{leaf,scroll}=relief(shop)
  const body=tone(0xffffff,.984),light=tone(0xfff8ec,1.11),warm=tone(0xffeddf,.942)
  const shade=tone(0xeecab1,.721),deep=tone(0xdbc4b3,.439)
  const high=level===2,far=level===0
  const decorate=(m,x,y,z,w,h,d,a,s=0)=>leaf(m,x,y,z,w,h,d,a,high?12:4,high?12:5,s)
  if(type==='colonnette'){
    const n=high?44:far?8:16
    const bands=far?[[.188,.244],[.226,.244],[.293,.17],[.612,.17],[.689,.244],[.721,.173],[.824,.285]]:
      [[.159,.013],[.166,.211],[.181,.257],[.195,.26],[.207,.242],[.211,.201],[.22,.195],[.226,.208],
       [.231,.209],[.238,.176],[.244,.189],[.248,.216],[.257,.222],[.265,.216],[.273,.192],[.293,.174],
       [.308,.175],[.313,.181],[.322,.18],[.327,.166],[.571,.157],[.59,.16],[.609,.173],[.617,.192],
       [.624,.206],[.632,.203],[.641,.193],[.652,.197],[.666,.229],[.676,.244],[.684,.246],[.689,.221],
       [.694,.18],[.708,.17],[.714,.187],[.721,.197],[.736,.24],[.743,.25],[.758,.256],[.771,.249],
       [.78,.227],[.792,.214],[.809,.232],[.823,.277],[.833,.283],[.839,.28],[.846,.237],[.848,.001]]
    // The grooves fade under the ring beneath each leaf.
    grid(body,n,bands.length-1,(u,v,i,j)=>{
      const [t,r]=bands[j],a=u*tau
      const grooves=t>=.327&&t<=.571?.008*(cos(12*a)-.52):0
      return [(r+grooves)*sin(a),t,(r+grooves)*cos(a),.94+grooves*9.8+.069*cos(j*1.47)]
    },1.23,.69)
    if(!far){
      for(const [y,r,h,w] of [[.216,.193,.009,.024],[.298,.17,.006,.021],[.574,.161,.007,.02],
        [.646,.186,.006,.016],[.704,.173,.01,.031],[.796,.216,.008,.023]]){
        grid(warm,n,high?9:5,(u,v)=>{
          const q=tau*v,a=u*tau,b=r+w*cos(q)
          return [b*sin(a),y+h*sin(q),b*cos(a),.854+.2*cos(q)]
        },r*tau,.02)
      }
      around(high?12:8,()=>{
        decorate(body,0,.714,.182,.16,.079,.115,0)
        decorate(warm,0,.659,.155,.12,.078,.073,PI)
        decorate(light,0,.241,.168,.139,.063,.086,0)
        if(high){
          decorate(body,0,.272,.165,.08,.119,.026,0)
          orb(light,0,.687,.237,.031,.009,.029,10,6)
          orb(body,0,.227,.209,.021,.007,.028,10,6)
        }
      })
      // Each side of the capital curls back towards the shaft.
      for(const k of [-1,1]){
        decorate(body,k*.119,.687,.138,.203,.215,.13,k*.731,k*.049)
        decorate(warm,k*.088,.682,.219,.106,.201,.088,k*.407,k*.01)
        if(high){
          scroll(light,k*.216,.786,.216,.062,k,-1.84,25)
          decorate(light,k*.126,.689,.243,.055,.135,.045,k*.438)
        }
      }
    }
  }else{
    const n=high?70:far?12:25
    const point=(u,k,d)=>{
      const a=(u-.5)*PI*1.342
      return [.5*sin(a)*k,.3+.5*(cos(a)*k+.19*Math.exp(-4.9*abs(a))),d*.5]
    }
    const bands=far?[[1.106,-.35,warm],[1.068,.169,body],[.824,.233,shade],[.648,.136,warm],[.595,-.084]]:
      [[1.104,-.406,warm],[1.102,.086,body],[1.095,.156,light],[1.069,.197,warm],[1.041,.204,body],[.999,.127,shade],
       [.97,.123,body],[.963,.149,warm],[.947,.168,body],[.91,.187,light],[.852,.184,warm],[.81,.117,shade],
       [.786,.115,body],[.782,.165,warm],[.756,.231,light],[.719,.244,body],[.69,.241,warm],[.628,.186,shade],[.609,.041]]
    for(let i=1;i<bands.length;i++){
      const [a,b,m]=bands[i-1],[c,d]=bands[i]
      grid(m,n,1,(u,v)=>point(u,mix(c,a,v),mix(d,b,v)),1.89,.079)
    }
    for(let i=0;i<n;i++)face(deep,point((i+1)/n,.624,.041),point(i/n,.624,.041),[0,.3,.021])
    face(deep,point(1,.623,.041),point(0,.623,.041),[0,.3,.021])
    if(!far){
      for(let j=0;j<8;j++){
        const a=j*PI/4
        if(high)decorate(warm,0,.308,.016,.137,.278,.062,a+.369,-.014)
        decorate(body,0,.308,.015,.164,.291,.086,a,.021)
        if(high)decorate(light,.073*sin(a),.308+.073*cos(a),.076,.069,.163,.039,a,.016)
      }
      orb(warm,0,.308,.086,.085,.085,.062,high?28:9,high?16:5)
      if(high){
        grid(light,44,9,(u,v)=>{
          const r=.084+.013*cos(v*tau)
          return [r*cos(u*tau),.308+r*sin(u*tau),.112+.013*sin(v*tau)]
        },.582,.079)
        for(let i=0;i<12;i++){
          const a=i*PI/6
          orb(body,.061*sin(a),.308+.061*cos(a),.134,.014,.014,.015,10,6)
        }
      }
      decorate(light,0,.726,.076,.268,.286,.141,0)
      for(const k of [-1,1]){
        decorate(body,k*.052,.741,.086,.117,.189,.076,k*.819)
        scroll(warm,k*.46,.101,.099,.126,k,-.469,high?36:16)
        if(high){
          for(let i=0;i<13;i++){
            const [x,y,z]=point(.5+k*(i+1)*.0349,.885,.171)
            orb(body,x,y,z,.031,.031,.033,9,6)
          }
          for(let i=0;i<5;i++){
            const [x,y,z]=point(.5+k*(i+1)*.055,1.027,-.062)
            decorate(body,x,y,z,.16,.188,.078,k*(i+1)*.275)
          }
        }
      }
    }
  }
  const g=shop.finish().children[0].geometry
  g.computeBoundingSphere()
  return g
}
