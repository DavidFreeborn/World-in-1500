// Continuous carved surface from temple to chin. Measurements use
// half a head width. The profiles belong to each workshop.
const {abs,sin,cos,PI,max,min,exp}=Math
const sq=x=>x*x
const near=(x,w)=>abs(x)>w*3?0:exp(-sq(x/w))
const limit=x=>max(0,min(1,x))
const ease=x=>limit(x)**2*(3-2*limit(x))

export function visage(grid,mat,type,variant,lod,r){
  const gothic=type==='saint',java=type==='buddha',khmer=type==='devata'
  const elder=gothic&&variant%3===0,full=java||khmer
  const symmetry=sin(variant*1.512+.41)
  const length=gothic?(elder?1.127:1.094):khmer?.982:1
  const width=gothic?(elder?.923:.948):1
  const lip=java?.361:khmer?.372:gothic?.296:.328
  const bridge=java?.142:khmer?.159:gothic?.117:.129
  const end=java?-.331:khmer?-.317:elder?-.408:-.354
  const jaw=full?.016:elder?.013:-.021
  // Horizontal sections through the mandibular arch, cheeks and skull.
  const section=[
    [-1.128,.014,.017,.406],[-1.086,.296,.368,.312],
    [-1.011,.473+jaw,.562,.236],[-.879,.639+jaw,.691,.165],
    [-.75,.748+jaw,.784,.114],[-.578,.838+jaw,.835,.071],
    [-.413,.909,.873,.046],[-.256,.961,.918,.012],
    [-.07,.982,.947,-.026],[.132,.974,.975,-.063],
    [.316,.944,.998,-.083],[.61,.948,.993,-.081],
    [.836,.851,.908,-.094],[1.07,.663,.726,-.103],
    [1.23,.239,.41,-.121],[1.268,.01,.01,-.124]]
  // Concentrate vertices around the front. The back of the head usually
  // meets a wall, a veil or the crown at the level of the hairline.
  const arc=lod===2?120:lod===1?38:10,sides=lod===2?18:lod===1?8:3
  const rows=lod===2?[2,3,5,9,14,14,11,15,21,12,8,4,3,3,2]:section.slice(1).map((_,i)=>lod===1&&i>=4&&i<=10?4:1)
  const levels=[]
  for(let i=0;i<rows.length;i++){
    const a=section[max(i-1,0)],b=section[i],c=section[i+1],d=section[min(i+2,section.length-1)]
    for(let j=0;j<rows[i];j++){
      const t=j/rows[i]
      levels.push(b.map((x,k)=>x+.5*t*((c[k]-a[k])+t*((2*a[k]-5*x+4*c[k]-d[k])+t*(3*(x-c[k])+d[k]-a[k])))))
    }
  }
  levels.push(section.at(-1))
  grid(mat,arc+2*sides,levels.length-1,(u,v,i,j)=>{
    const t=(i-sides)*2/arc-1
    const a=abs(t)>1?Math.sign(t)*(1.04+(PI-1.04)*(abs(t)-1)*arc/(2*sides)):1.04*t
    const [y,w,h,c]=levels[j]
    const x=w*sin(a),X=abs(x),k=x>0?1:-1
    const f=max(0,cos(a)),z=c+h*cos(a)
    const output=(d=0,shade=1)=>[x*r*width,y*r*length,(z+d)*r,shade]
    if(lod===0||f<=0||y>.87)return output()
    const g=(cx,cy,rx,ry)=>near(X-cx,rx)*near(y-cy,ry)
    const arch=.257+(java?.04:.016)*symmetry+k*.011*symmetry-.101*sq((X-.357)/.411)+.033*X
    const orbit=g(.372,.043,.341,.178)
    const brow=near(y-arch,.117)*near(X-.374,.426)
    const cheek=g(.475,-.227,.269,.206)
    const hollow=g(.683,-.471,.217,.243)
    let d=.101*brow-.114*orbit+.083*cheek-(elder?.06:.023)*hollow
    d+=.05*g(.095,-.564,.374,.201)+.109*g(.024,-.953,.304,.138)
    let shade=.998+.051*brow-.128*orbit-.12*hollow

    // Arched lids over a recessed oval. The gaze follows the lids in
    // the downcast eyes of the Buddhas and turns out on the prophets.
    const q=(X-.387)/(gothic?.219:java?.253:.249),wedge=max(0,1-q*q)
    const eye=.017+(java?.02:.029)*q+.011*k*symmetry-.026*wedge*(java||khmer?1:.24)
    const open=java?.043:gothic?.072:khmer?.069:.076
    const hi=eye+open*wedge-.018,lo=eye-(java?.033:.051)*wedge-.018
    const rim=ease((1.077-abs(q))/.25)
    d+=.112*g(.378,eye,.228,.101)
    const line=near(y-hi,.018)*rim
    d+=(.048*near(y-hi-.023,.031)-.029*line+.038*near(y-lo+.002,.024)
       -.022*near(y-hi-.082,.018)-.017*near(y-lo+.031,.014))*rim
    shade-=.507*line+.149*rim*near(y-hi-.083,.023)+.19*rim*near(y-lo+.019,.016)
    if(!java){
      const iris=g(.389-.031*k,-.009,.056,.049)
      d-=.043*iris-.024*g(.38,.004,.179,.041)
      shade-=(gothic?.721:.536)*iris
    }
    if(elder){
      d-=.027*near(y-lo+.094+.057*q,.018)*near(q,.91)
      d+=.019*near(y-.424,.161)*cos(71*y-2.43*x*x)*near(X,.55)
      shade-=.083*near(y-.46,.161)*near(X,.52)
    }else if(!java){
      const browCut=near(y-arch-.053,.023)*near(X-.368,.343)
      d+=.024*browCut
      shade-=.088*browCut
    }

    // Narrow the dorsum at the eyes, widen into alae at the tip and
    // undercut the nose just above the philtrum.
    const t0=limit((.246-y)/(.246-end))
    const profile=ease((.372-y)/.304)*ease((y-end+.101-.026*sq(X/.185))/.157)
    const side=bridge*(1.342-.437*sin(PI*t0)-.13*t0)
    d+=profile*(.094+.216*t0)*near(X,side)
    d+=.067*g(.017,end+.05,.113,.108)
    const wing=.142+(full?.021:0)
    d+=.112*g(wing,end+.029,.083,.097)
    const naris=g(wing-.027,end-.026,.051,.024)
    d-=.061*naris
    shade-=.592*naris
    const border=near(X-wing-.087+.07*sq((y-end)/.13),.02)*near(y-end-.018,.089)
    d-=.026*border
    shade-=.111*border
    d+=.023*g(.054,(end-.556)/2,.037,.073)-.011*g(0,(end-.556)/2,.022,.053)
    const fold=near(X-.23+.737*(y-end),.031)*near(y-end+.126,.15)
    d-=(elder?.031:.012)*fold
    shade-=(elder?.22:.068)*fold

    // Upper lip and full lower lip around the same incision, with the
    // turned corners of the Khmer smile.
    const e=X/lip,shape=max(0,1-e*e)**.77
    const smile=khmer?.059:java?.03:elder?-.018:.026
    const seam=(gothic?-.663:-.608)+smile*e*e-.014*near(e,.218)+.008*k*e
    const cupid=.035+.016*near(e-.34,.231)-.017*e
    const cut=shape*near(y-seam,.015)
    d+=shape*((full?.102:.083)*near(y-seam-cupid,.047)
      +.108*near(y-seam+.051,.047)-.033*near(y-seam+.134,.053))
      -.043*cut-.032*g(lip,seam,.061,.053)
    shade-=.52*cut+.139*shape*near(y-seam+.137,.058)
    const fade=ease((f-.026)/.328)
    return output(d*fade,1+(shade-1)*fade)
  },r*PI*2,r*2.38)
}
