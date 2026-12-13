// The granite sanctuary and its two eastern halls. Local +z is east.
// Heights follow Ramachandran, fig. A.6. The individual diminishing
// courses interpolate between the lower cornice and the crown.
import {atelier,tau,PI,sin,cos,mix,abs,round} from './carving.js'

import {relief} from './stonework.js'

export function build({mat}){
  const shop=atelier(mat,1010),{leaf,scroll,volume,ribbon}=relief(shop)
  const {material,rnd,face,rect,grid,box,around,local,orb,rod,lathe,flower,finish}=shop
  const granite=material('stone',2.37)
  const shade=granite(0x615047),dark=granite(0x42362f),light=granite(0xd9b388)
  const buff=granite(0xc49b71),umber=granite(0x946c51),rose=granite(0xb58564)
  const gold=material('gold',.84,{metalness:.73,roughness:.34})(0xe1ae50)
  const wood=material('wood',1.5),door=wood(0x553020),metal=material('bronze',.66)(0xb38e55)
  const randomStone=()=>granite([0xc29a75,0xb99170,0xca9d76,0xad8869,0xcbab85,0xc79672][Math.floor(rnd()*6)],.9+.18*rnd())
  const signs=[-1,1]
  // Flush joints with a small offset for each granite block.
  function blocks(w,h,z,x=0,y=0,dh=.47,l=1.04){
    const n=round(h/dh)||1
    rect(shade,x,y+h/2,z-.016,w,h)
    for(let i=0;i<n;i++){
      let a=-w/2
      const low=y+h*i/n+.006,high=y+h*(i+1)/n-.004
      while(a<w/2-.002){
        let b=a+l*(.62+.63*rnd())
        if(b>w/2-l*.4)b=w/2
        const d=z+.015*rnd()
        face(randomStone(),[x+a+.006,low,d],[x+b-.006,low,d],[x+b-.006,high,d],[x+a+.006,high,d],x+a,low)
        a=b
      }
    }
  }
  // Projecting plinth, intervening shadow bands and curved kapota eaves.
  function belt(w,d,levels){
    for(let i=1;i<levels.length;i++){
      const [h0,x0,c]=levels[i-1],[h,x]=levels[i]
      around(4,k=>{
        const a=(k%2?d:w)/2,b=(k%2?w:d)/2
        const p=(side,y,v)=>[side*(a+v),y,b+v]
        face(c||buff,p(-1,h0,x0),p(1,h0,x0),p(1,h,x),p(-1,h,x))
      })
    }
    const [h,x,c]=levels.at(-1)
    box(c||buff,0,h-.035,0,w+2*x,.07,d+2*x)
  }
  function base(w,d){
    belt(w,d,[[0,0,umber],[.28,0,buff],[.45,-.12,rose],[.57,-.13,shade],[.69,-.35,buff],[1.36,-.35,light],[1.46,-.15,buff],[1.59,-.11,shade],[1.76,-.48,rose],[1.9,-.46,light],[2.08,-.29,buff],[2.28,-.36,shade],[2.42,-.55,buff],[2.93,-.55,rose],[3.05,-.24,light],[3.14,-.13,buff],[3.3,-.13],[3.4,-.22]])
    around(4,i=>{
      const a=(i%2?d:w)-1.33,z=(i%2?w:d)/2
      blocks(a,.619,z-.335,0,.711,.64,1.33)
      blocks(a,.466,z-.536,0,2.439,.45,1.29)
      const n=round(a/.485)
      for(let j=0;j<n;j++){
        const x=a*((j+.5)/n-.5)
        leaf(randomStone(),x,2.929,z-.538,.421,.444,.129,PI,8,7)
        for(const k of signs)leaf(buff,x+.081*k,2.916,z-.53,.124,.253,.063,PI-.504*k,4,4)
      }
    })
  }
  // Raised kudu mouldings. The inner bevel rolls back into the shadow
  // of the opening. The feet curl into scrolls on each side.
  function arch(x,y,z,r,full=false){
    const crown=r>1
    const point=(u,k,d=0)=>{
      const a=(u-.5)*PI*1.342
      return [x+r*sin(a)*k,y+r*(cos(a)*k+.19*Math.exp(-4.9*abs(a))),z+r*d]
    }
    const n=crown?42:full?22:12
    const bands=full?[[1.132,-.192,umber],[1.113,.063,buff],[1.039,.146,rose],[.968,.139,light],[.918,.207,buff],[.872,.248,rose],[.863,.191,umber],[.831,.151,buff],[.787,.169,light],[.737,.254,buff],[.669,.268,umber],[.634,-.028]]:
      [[1.104,-.281,rose],[1.061,.103,buff],[.93,.188,umber],[.811,.125,light],[.766,.248,rose],[.643,.223,umber],[.621,-.032]]
    for(let i=1;i<bands.length;i++){
      const [a,b,m]=bands[i-1],[c,d]=bands[i]
      grid(m,n,1,(u,v)=>point(u,mix(c,a,v),mix(d,b,v)),r*3.86,r*.16)
    }
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n
      face(shade,point(v,.654,-.024),point(u,.654,-.024),[x,y,z-.034*r])
      if(crown){
        face(rose,point(u,1.13,-.172),point(v,1.13,-.172),point(v,1.13,-1.51),point(u,1.13,-1.51))
        face(buff,point(v,1.12,-.174),point(u,1.12,-.174),[x,y,z-.31])
      }
    }
    face(shade,point(1,.651,-.024),[x,y,z-.032*r],point(0,.651,-.024))
    if(!full)for(let i=-1;i<=1;i++)leaf(buff,x,y-.323*r,z-.029*r,.461*r,.809*r,.213*r,.703*i,2,3)
    leaf(buff,x,y+r*.842,z+.128*r,r*.677,r*.633,r*.281,0,full?8:4,full?9:4)
    if(full){
      for(let i=0;i<(crown?12:8);i++){
        leaf(buff,x,y,z-.017*r,r*.315,r*.587,r*.168,i*tau/(crown?12:8))
      }
      orb(rose,x,y,z+.061*r,.161*r,.16*r,.151*r,10,4)
      for(const k of signs){
        scroll(buff,x+.914*r*k,y-.413*r,z+.195*r,r*.258,k,-1.03,16)
        for(let j=0;j<9;j++){
          const [a,b,c]=point(.5+k*(j+.65)*.047,.934,.194)
          orb(buff,a,b,c,.057*r,.061*r,.054*r,6,3)
        }
      }
    }
    if(crown){
      // Paired brows, eyes, curling cheeks and teeth of the crest mask.
      const ell=(m,u,v,d,a,b,c)=>orb(m,x+u*r,y+v*r,z+d*r,a*r,b*r,c*r)
      ell(rose,0,1.017,.22,.457,.33,.156)
      for(const k of signs){
        for(let j=0;j<5;j++){
          const t=j/5
          leaf(buff,x+.263*k*r,y+.982*r,z+.234*r,.288*r,.64*r,.166*r,k*(.15+1.74*t),6,7)
        }
        scroll(buff,x+r*.412*k,y+r*.981,z+.34*r,r*.194,k,.3)
        ell(umber,.197*k,1.079,.36,.153,.116,.055)
        ell(light,.197*k,1.089,.398,.107,.086,.065)
        ell(rose,.197*k,1.094,.451,.042,.044,.038)
        ribbon(buff,[[.041,1.14],[.14,1.207],[.28,1.216],[.42,1.139],[.56,1.16]].map(([u,v])=>[x+r*k*u,y+r*v,z+.382*r,.069*r]),1.714,6)
        ell(buff,.069*k,.976,.413,.115,.072,.106)
        ell(umber,.084*k,.954,.496,.038,.027,.016)
        for(let j=0;j<3;j++)ell(light,k*(.047+j*.074),.819,.405,.038,.062,.034)
        leaf(light,x+k*.249*r,y+.901*r,z+.38*r,.124*r,.229*r,.097*r,PI+.24*k)
        for(let j=1;j<7;j++){
          const [a,b,c]=point(.5+k*(j+1)*.056,1.024,-.031)
          leaf(buff,a,b,c,.319*r,.423*r,.119*r,k*(j+1)*.221,6,6)
        }
      }
      ell(buff,0,.906,.392,.289,.072,.087)
      leaf(light,x,y+1.187*r,z+.316*r,.359*r,.347*r,.124*r)
    }
  }
  function pillar(x,y,z,h,r,rich=false){
    const at=(u)=>y+h*u
    const bands=[[0,1.22,buff],[.061,1.22,light],[.086,.87,umber],[.148,.87,buff],[.17,.99,rose],[.208,.83,randomStone()],[.702,.76,light],[.723,.977,buff],[.751,.991,shade],[.779,.658,buff],[.82,1.086,rose],[.86,.794,light],[.874,1.18]]
    if(rich){
      for(let i=1;i<bands.length;i++){
        const [a,s,m]=bands[i-1],[b,t]=bands[i]
        box(m,x,at((a+b)/2),z,2*r*s,h*(b-a),r*1.66*s,2*r*t,1.66*r*t)
      }
      flower(buff,x,at(.527),z+.677*r,r*.599,8)
      for(const k of signs)rect(light,x+k*.55*r,at(.47),z+.666*r,.033,h*.38)
    }else{
      box(randomStone(),x,at(.45),z,r*1.56,h*.9,r*1.44)
      box(buff,x,at(.12),z,r*2,h*.15,r*1.82)
      box(rose,x,at(.74),z,r*1.98,h*.077,r*1.73)
    }
    box(buff,x,at(.908),z,2.22*r,.105*h,r*1.99,3.67*r,r*2.41)
    box(light,x,at(.981),z,3.97*r,.051*h,r*2.49)
  }
  // Sculptures on the lower walls. A bent knee offsets the hips.
  // Incised folds fan out from the sash and curve over the thighs.
  function carving(x,y,z,h,guard=false){
    const m=randomStone(),r=h/10,n=guard?14:10
    const at=(u,v,d)=>[x+u*r,y+v*r,z+d*r]
    const oval=(m,u,v,d,w,t,b)=>orb(m,...at(u,v,d),w*r,t*r,b*r,n,guard?7:4)
    const shape=(mat,pts)=>volume(mat,pts.map(([u,v,d,a,b])=>[...at(u,v,d),r*a,r*b]),n)
    const braid=(mat,pts,w)=>ribbon(mat,pts.map(q=>[...at(...q),r*w]),1.22,4)
    const side=rnd()>.5?1:-1
    shape(m,[[0,3.481,.42,.33,.377],[-.13*side,3.998,.432,1.02,.721],[-.176*side,4.43,.46,1.129,.873],
      [-.145*side,4.96,.47,.874,.73],[0,5.413,.507,.892,.703],[.088*side,5.812,.555,1.111,.779],
      [.098*side,6.171,.566,1.32,.817],[.059*side,6.471,.5,1.363,.662],[0,6.653,.452,.838,.47],
      [0,6.748,.517,.461,.412],[0,7.076,.604,.456,.477]])
    shape(m,[[0,6.814,.851,.08,.137],[0,6.98,.721,.396,.495],[0,7.317,.657,.594,.642],
      [0,7.54,.667,.619,.635],[0,7.71,.636,.667,.694],[0,8.142,.582,.624,.649],[0,8.427,.57,.371,.464]])
    shape(rose,[[0,7.939,.56,.781,.771],[0,8.103,.56,.86,.846],[0,8.206,.56,.71,.719],
      [0,8.327,.56,.786,.799],[0,8.544,.56,.589,.621],[0,8.872,.56,.55,.559],[0,9.047,.56,.472,.51],
      [0,9.23,.56,.496,.46],[0,9.301,.56,.322,.344],[0,9.504,.56,.286,.311],[0,9.678,.56,.351,.342],[0,9.908,.56,0,0]])
    for(let i=0;i<6;i++){
      const t=(i-2.5)*.305
      braid(buff,[[.657*sin(t),8.216,.579+.718*cos(t)],[.592*sin(t),8.579,.579+.655*cos(t)],
        [.429*sin(t),9.043,.582+.526*cos(t)]],.052)
    }
    leaf(light,...at(0,7.863,1.356),.489*r,.645*r,.19*r)
    oval(buff,0,7.418,1.288,.125,.226,.138)
    oval(rose,0,7.151,1.237,.21,.055,.066)
    oval(buff,0,7.102,1.215,.178,.041,.052)
    for(const k of signs){
      const bent=k===side,foot=k*(bent?1.209:.78),a=k*(bent?.897:.692),b=bent?.813:.567
      shape(m,[[foot,.312,.587,.213,.231],[foot,.676,.535,.236,.253],[k*.903,1.456,b,.35,.367],
        [a,2.118,b+.078,.323,.346],[a,2.354,b+.144,.361,.399],[k*.677,3.358,b,.527,.519],
        [k*.46,4.268,.512,.668,.669]])
      oval(m,foot,.249,.871,.38,.209,.643)
      oval(buff,foot,.635,.532,.289,.107,.303)
      shape(rose,[[a,2.894,b,.549,.559],[k*.713,3.195,b,.598,.641],[k*.492,4.233,.49,.687,.822],[k*.477,4.444,.431,.657,.635]])
      for(let j=0;j<4;j++)braid(buff,[[k*.11,4.127-.223*j,1.187],[k*.576,3.891-.218*j,b+.69],[k*1.099,4.021-.218*j,b+.358]],.047)
      const raised=guard?k<0:bent
      const elbow=k*(1.731+rnd()*.21),v=5.17+rnd()*.237
      const wrist=k*(raised?2.018:.951),height=raised?6.34:4.208
      shape(m,[[elbow,v-.271,.813,0,0],[elbow,v,.814,.31,.332],[k*1.656,5.758,.681,.363,.367],[k*1.317,6.271,.553,.418,.477],
        [k*1.14,6.512,.531,.278,.341],[k*1.057,6.575,.565,0,0]])
      rod(m,at(elbow,v,.799),at(wrist,height,1.277),.319*r,.197*r,n)
      oval(buff,wrist,height,1.267,.274,.138,.278)
      oval(buff,k*1.593,5.888,.667,.421,.109,.406)
      oval(m,wrist,height+(raised?.29:-.21),1.318,.256,.311,.163)
      if(guard)for(let i=0;i<4;i++)oval(m,wrist+(i-1.5)*.104,height+(raised?.521:-.392),1.309,.064,.2-.014*i,.081)
      oval(rose,k*.611,7.321,.725,.139,.326,.14)
      oval(buff,k*.664,6.961,.85,.181,.247,.16)
      oval(umber,k*.248,7.588,1.255,.147,.047,.041)
      braid(buff,[[k*.058,7.647,1.34],[k*.227,7.718,1.324],[k*.47,7.692,1.141]],.046)
      for(let j=0;j<3;j++)braid(j===2?rose:buff,[[k*.698,6.641,1.016],[k*.541,6.306-.117*j,1.311],[k*.298,6.118-.231*j,1.399],[0,6.007-.246*j,1.45]],.069)
      braid(rose,[[k*.729,4.547,1.172],[k*1.276,4.294,.995],[k*1.453,3.447,.891],[k*1.211,2.431,.993]],.121)
    }
    braid(buff,[[-1.177,4.466,.874],[-.63,4.405,1.236],[0,4.339,1.361],[.699,4.412,1.232],[1.154,4.505,.928]],.157)
    for(let j=-2;j<=2;j++)braid(rose,[[j*.083,4.37,1.412],[j*.126,3.961,1.42],[j*.079,3.119,1.412],[j*.14,2.314+.094*abs(j),1.36]],.069)
    flower(buff,x,y+4.39*r,z+1.455*r,.355*r,8)
  }
  function niche(x,y,z,w,h,guard=false){
    rect(dark,x,y+h*.497,z,w*.814,h*.939)
    for(const k of signs)pillar(x+k*w*.477,y,z+.102,h,w*.072,true)
    box(rose,x,y+.176,z+.146,w,.35,.61)
    carving(x,y+.351,z+.036,h-.69,guard)
    box(light,x,y+h,z+.21,w*1.36,.238,.876)
    arch(x,y+h+.294,z+.609,w*.311,true)
  }
  function entrance(x,y,z,w,h){
    rect(dark,x,y+h/2,z,w,h)
    for(const k of signs){
      for(let j=0;j<6;j++){
        const px=x+k*w*(j+.5)/12
        rect(wood(j%2?0x583423:0x69432e),px,y+h*.497,z+.022,w/12-.021,h*.974)
        for(let q=1;q<6;q++)orb(metal,px,y+h*q/6,z+.103,.048,.048,.061,7,4)
      }
      box(door,x+k*w*.254,y+h*.501,z+.055,w*.024,h,.114)
      pillar(x+k*(w*.5+.215),y,z+.153,h,.28,true)
    }
    for(let q=1;q<6;q++)box(door,x,y+h*q/6,z+.059,w,.088,.069)
    box(rose,x,y+h+.129,z+.11,w+1.23,.297,1.076)
  }
  function stair(w,h,n,depth){
    const t=h/n
    for(let i=0;i<n;i++){
      const d=depth/n
      box(randomStone(),0,t*(i+1)/2,depth-(i+.5)*d,w,t*(i+1),d)
      box(buff,0,t*(i+1)-.039,depth-i*d,w,.075,.073)
    }
    for(const k of signs){
      const a=[k*(w*.5+.161),.47,depth],b=[a[0],h+.43,0]
      rod(buff,a,b,.231,.231,4,true)
      box(rose,a[0],.32,depth,.734,.64,.704)
      orb(light,a[0],.706,depth,.266,.259,.329,10,6)
    }
  }
  function facade(side,level){
    const y=3.4+level*5.92,z=12.46
    blocks(24.93,5.65,z,0,y,.535,1.6)
    for(let j=-2;j<=2;j++){
      const x=j*4.868
      box(randomStone(),x,y+2.544,z+.117,4.411,5.088,.27)
      if(!j&&side===0)entrance(0,y,z+.293,3.34,4.4)
      else niche(x,y+.061,z+.278,j===0?3.14:2.495,4.211)
      for(const k of signs)pillar(x+k*1.95,y,z+.292,4.824,.232,true)
    }
    for(let i=-16;i<=16;i++)box(i%2?rose:buff,i*.761,y+4.957,z+.224,.527,.265,.714,.683,.915)
    for(let i=-7;i<=7;i++)arch(i*1.694,y+5.337,z+.821,.277)
  }
  // The upper courses carry alternating corner pavilions and barrel-
  // roofed halls. Corbels, finials and small dormers break the skyline.
  // Small figures under the roofs. The body is cut as an oval section
  // changing through knees, waist, ribs and neck. The arms return to
  // the knee or rise to the shoulder. Some bays retain an empty seat.
  function seated(x,y,z,h,pose){
    const m=randomStone()
    const p=(u,v,d)=>[x+u*h,y+v*h,z+d*h]
    const ell=(u,v,d,a,b,c,n=7,j=3,col=m)=>orb(col,...p(u,v,d),a*h,b*h,c*h,n,j)
    const shape=(levels,n=8,col=m)=>volume(col,levels.map(([a,b,c,d,e])=>[...p(a,b,c),d*h,e*h]),n)
    const band=(col,pts,r)=>ribbon(col,pts.map(q=>[...p(...q),r*h]),1,3)
    box(rose,x,y+.038*h,z+.093*h,.793*h,.072*h,.377*h,.745*h,.352*h)
    if(pose===4){
      for(let i=-2;i<=2;i++)leaf(buff,x,y+.099*h,z,.251*h,.577*h,.103*h,.448*i)
      return
    }
    const bend=(pose-1.5)*.023
    shape([[0,.106,.092,.241,.122],[0,.197,.104,.207,.128],[bend,.31,.089,.129,.101],
      [bend,.438,.082,.187,.131],[0,.528,.08,.211,.108],[0,.567,.074,.171,.102],
      [0,.586,.067,.072,.064],[0,.672,.067,.069,.062]])
    shape([[0,.589,.099,.036,.072],[0,.656,.111,.096,.091],[0,.72,.102,.113,.104],
      [0,.799,.087,.108,.096],[0,.871,.083,.01,.015]])
    shape([[0,.772,.096,.126,.117],[0,.813,.093,.141,.135],[0,.839,.091,.105,.101],
      [0,.908,.088,.071,.078],[0,.923,.083,.083,.075],[0,.978,.08,.028,.026],[0,.993,.079,0,0]],7,rose)
    ell(0,.678,.207,.026,.036,.026)
    for(const k of signs){
      const raised=k>0?pose===1||pose===3:pose===2||pose===3
      ell(k*.194,.148,.116,.164,.088,.139)
      ell(k*.091,.134,.216,.202,.06,.073)
      const elbow=p(k*.251,.342,.151),wrist=p(k*(raised?.277:.19),raised?.501:.218,.243)
      rod(m,p(k*.152,.511,.081),elbow,.077*h,.052*h,6)
      rod(m,elbow,wrist,.054*h,.034*h,6)
      orb(m,...wrist,.041*h,.069*h,.044*h,6,3)
      ell(.102*k,.668,.141,.026,.072,.027,6,3,buff)
      ell(.045*k,.711,.196,.028,.009,.009,5,2,umber)
      band(buff,[[k*.112,.545,.168],[k*.084,.491,.214],[0,.435,.214]],.021)
    }
    band(rose,[[-.154,.289,.169],[0,.271,.216],[.147,.312,.152]],.026)
    band(buff,[[-.199,.205,.247],[-.056,.176,.286],[.144,.115,.289]],.029)
  }
  function shrine(x,y,z,w,h,corner){
    const a=h*.52,f=z+.288*w
    box(randomStone(),x,y+a/2,z,w*.87,a,w*.556)
    const opening=Math.min(w*.484,a*.977)
    rect(shade,x,y+a*.54,f,opening,a*.831)
    for(const k of signs){
      const u=x+k*(opening*.5+w*.067)
      pillar(u,y,f,a,w*.063)
      box(buff,u,y+.313*a,f+w*.051,w*.061,a*.338,w*.047)
      box(rose,u,y+.803*a,f+w*.032,w*.142,a*.068,w*.112)
    }
    const s=Math.min(a*.859,opening*1.189)
    seated(x,y+.039*a,f+.002,s,Math.floor(rnd()*4.56))
    box(buff,x,y+a,z,w,.075*h,w*.699)
    box(umber,x,y+a+.064*h,z,w*.803,.119*h,w*.593)
    box(rose,x,y+a+.104*h,z,w*.911,.043*h,w*.662,w*.892,w*.627)
    const n=12,base=y+.611*h
    // Barrel roofs have half-round gables. Corner pavilions turn back
    // on both axes to form a square cupola with a single finial.
    const p=(i,k,v=0)=>{
      const t=i*PI/n,c=sin(t)
      return [x+k*w*(corner?.427-.291*c*c:.426-.063*c**4),base+h*(.252+v)*c,z+w*(.329+v)*cos(t)]
    }
    const m=randomStone()
    for(let i=0;i<n;i++){
      face(m,p(i,-1),p(i,1),p(i+1,1),p(i+1,-1))
      for(const k of signs){
        const o=[x+k*w*(corner?.429:.404),base,z]
        if(k>0)face(buff,p(i,k),o,p(i+1,k))
        else face(buff,p(i+1,k),o,p(i,k))
      }
    }
    for(const k of signs){
      for(const t of (corner?[.823]:[.553,.89])){
        grid(buff,2,9,(u,v)=>p(v*n,t*k+.112*(u-.5),u===.5?.023:-.014),w*.091,h*.69)
      }
    }
    arch(x,base+.052*h,f+.052*w,.153*h)
    const count=corner?1:3
    box(rose,x,base+.245*h,z+w*.061,corner?.273*w:.763*w,.038*h,.192*w)
    for(let i=0;i<count;i++){
      const px=x+(i-(count-1)/2)*w*.288
      lathe(buff,px,z+w*.061,[[.049,.242],[.041,.281],[.054,.313],[.048,.341],[.019,.368],[0,.405]].map(([r,y])=>[r*h,base+y*h]),6)
    }
  }
  // Recumbent zebu, with legs tucked beneath the flank. The brisket
  // rises to the dewlap in front of the hump. A cord carries the bells.
  function bull(){
    const m=randomStone()
    box(rose,0,.071,0,.807,.142,1.517,.776,1.453)
    box(buff,0,.148,0,.857,.057,1.603)
    volume(m,[[0,.162,-.065,.174,.444],[0,.266,-.055,.343,.61],
      [0,.442,-.071,.379,.632],[0,.623,-.063,.352,.593],[0,.716,-.055,.292,.533],
      [0,.741,.024,.23,.413],[0,.753,.199,.167,.211],[0,.787,.21,0,0]],18)
    volume(m,[[0,.254,.358,.194,.237],[0,.384,.446,.23,.216],[0,.516,.427,.254,.242],
      [0,.72,.432,.201,.217],[0,.946,.478,.167,.184],[0,1.132,.466,.119,.089],[0,1.169,.468,0,0]],16)
    orb(m,0,.772,.216,.216,.254,.197,16,10)
    orb(buff,0,.635,.618,.066,.258,.097,12,6)
    for(const k of signs){
      orb(m,k*.256,.407,-.394,.148,.188,.249)
      orb(m,k*.279,.247,-.272,.147,.103,.293)
      orb(m,k*.217,.295,.45,.116,.114,.264)
      orb(m,k*.205,.236,.246,.106,.072,.237)
      orb(rose,k*.221,.24,.076,.109,.063,.107,9,5)
      for(let j=0;j<3;j++){
        const b=.024*j
        ribbon(j===1?rose:buff,[[k*.231,.798+b,.442,.032],[k*.222,.701+b,.541,.027],
          [k*.164,.618+b,.628,.031],[k*.083,.588+b,.677,.031],[0,.572+b,.688,.029]],1.18,5)
      }
      for(let j=0;j<4;j++){
        const a=(j+.5)*.374
        orb(light,k*.244*sin(a),.57+.119*(1-cos(a)),.47+.247*cos(a),.039,.044,.038,8,4)
      }
    }
    lathe(buff,0,.706,[[.022,.411],[.079,.414],[.075,.447],[.049,.486],[.049,.527],[.031,.545],[.033,.587]],10)
    volume(m,[[0,.823,.762,.073,.097],[0,.917,.697,.134,.199],[0,1.045,.621,.196,.223],
      [0,1.135,.611,.189,.189],[0,1.196,.587,.158,.147],[0,1.246,.588,.091,.109],[0,1.251,.58,0,0]],16)
    orb(rose,0,.849,.853,.127,.069,.104)
    orb(m,0,.903,.858,.144,.071,.131)
    for(const k of signs){
      volume(buff,[[k*.107,1.133,.563,.077,.089],[k*.17,1.245,.548,.051,.06],
        [k*.206,1.324,.522,.042,.043],[k*.199,1.414,.528,.027,.031],[k*.166,1.484,.556,.003,.003]],10)
      ribbon(m,[[k*.133,1.119,.626,.044],[k*.264,1.137,.551,.079],[k*.365,1.123,.529,.075],[k*.42,1.061,.511,.005]],1.611,7)
      ribbon(rose,[[k*.15,1.129,.682,.01],[k*.261,1.134,.659,.037],[k*.374,1.101,.628,.009]],.638,4)
      orb(umber,k*.154,1.065,.755,.041,.031,.046,11,5)
      orb(buff,k*.156,1.071,.775,.028,.023,.031,10,5)
      orb(shade,k*.079,.924,.962,.033,.014,.02,10,5)
      ribbon(buff,[[k*.041,1.123,.809,.021],[k*.147,1.106,.775,.034],[k*.186,1.094,.722,.011]],1.24,6)
    }
    leaf(light,0,1.044,.823,.101,.155,.031)
  }
  function tower(){
    let y=15.24
    for(let i=0;i<13;i++){
      const f=i/13,h=(49.14-15.24)/13*(1.28-.56*i/12)
      const w=mix(25.071,8.476,f)
      box(randomStone(),0,y+h*.38,0,w,h*.76,w)
      belt(w,w,[[y,.166,rose],[y+.112*h,.169,umber],[y+.157*h,.041,buff],[y+.33*h,.041,rose],[y+.39*h,.206,buff],[y+.428*h,.386,light],[y+.487*h,.245]])
      around(4,()=>{
        const unit=w/10
        // A facing of fitted blocks and a string of lotus petals behind
        // the miniature buildings break up the broad face of each tier.
        blocks(w,.164*h,w*.5+.059,0,y+.164*h,h,1.149)
        for(const q of [.187,.319])box(rose,0,y+q*h,w*.5+.081,w,.028*h,.109)
        for(let j=-4;j<=4;j++){
          const x=j*unit
          for(const k of signs)leaf(buff,x+k*unit*.234,y+.304*h,w*.5+.082,unit*.2,.109*h,.063,PI,4,3)
        }
        for(let i=-4;i<=4;i++){
          pillar(i*unit,y,w/2+.117,h*.37,h*.048)
          arch((i+.0)*unit,y+.412*h,w/2+.377,.103*h)
        }
        const n=w>16?7:5
        for(let j=0;j<n;j++){
          const k=j-(n-1)*.5,corner=!j||j===n-1
          shrine(k*w/n,y+h*.454,w*.5-w*.206/n,w/n*(corner?.924:abs(k)%2?.795:1.05),h*.586,corner)
        }
      })
      box(rose,0,y+h*.861,0,w-1.04,h*.278,w-1.04)
      y+=h
    }
    belt(8.52,8.52,[[49.14,.11,rose],[49.38,.24,light],[49.587,.222],[49.78,0]])
    // Eight seated bulls in pairs, facing out from the four corners.
    around(4,()=>{for(const k of signs){
      const x=k*2.368,z=3.572
      local(0,x,49.784,z,bull)
    }})
    const section=[[3.572,49.67],[3.462,49.949],[3.219,50.122],[3.219,51.351],[3.508,51.489],[3.701,51.569],[3.959,51.803],[4.122,52.152],[4.118,52.528],[3.916,53.182],[3.41,53.899],[2.64,54.612],[1.593,55.182],[1.241,55.384],[1.155,55.671],[.851,56.01]]
    around(8,()=>{
      const p=([r,h],k)=>[k*r*sin(PI/8),h,r*cos(PI/8)]
      for(let i=1;i<section.length;i++){
        const a=section[i-1],b=section[i]
        face(randomStone(),p(a,-1),p(a,1),p(b,1),p(b,-1))
        rod(light,p(a,-1),p(b,-1),.066,.066,6)
      }
      for(const k of signs){
        const path=section.slice(4).map(([r,y])=>[k*r*.348,y,r*cos(PI/8),.044])
        ribbon(buff,path,1.47,5)
        for(let j=0;j<4;j++){
          const angle=(j+.31)*.094
          const pts=[]
          for(let i=6;i<=14;i++){
            const [r,h]=section[i]
            pts.push([k*r*angle,h,r*cos(PI/8),r*.043])
          }
          ribbon(buff,pts,.364,5)
        }
      }
      arch(0,52.671,3.822,1.123,true)
      box(rose,0,53.809,3.104,.556,.993,1.663,.144,1.56)
      for(const k of signs)pillar(k*.94,49.864,3.064,1.704,.144,true)
      carving(0,49.961,3.014,1.516)
    })
    around(24,()=>{
      const petals=[[.55,56.522],[.718,56.8],[.832,57.01],[.873,57.284],[.855,57.384],[.823,57.442]]
      grid(gold,6,5,(u,t,i,j)=>{
        const [r,h]=petals[j],q=u*2-1,v=sin(PI*t)**.6,a=.131*q*v
        const s=r-.024+.082*v*(1-abs(q)**.71)
        return [sin(a)*s,h,s*cos(a)]
      },.213,.925)
    })
    lathe(gold,0,0,[[.996,56.01],[.909,56.21],[.718,56.3],[.746,56.433],[.571,56.52],[.655,56.743],[.842,57.08],[.873,57.312],[.756,57.59],[.43,57.91],[.331,58.07],[.481,58.116],[.489,58.216],[.383,58.297],[.411,58.46],[.365,58.618],[.208,58.796],[.165,59.12],[.217,59.214],[.143,59.357],[0,59.82]],48)
  }
  function hall(width,length,upper,count,end){
    base(width+.97,length+.72)
    box(shade,0,5.311,0,width,3.822,length)
    around(4,side=>{
      const w=side%2?length:width,z=(side%2?width:length)/2
      const n=side%2?count:7
      if(!side&&end){
        blocks(w,4.07,z+.035,0,3.4)
        entrance(0,3.4,z+.068,3.74,3.826)
        for(const k of signs){
          niche(k*3.91,3.47,z+.074,2.369,3.994,true)
          niche(k*7.193,3.47,z+.074,2.222,3.994)
        }
        local(0,0,0,z+.215,()=>stair(4.79,3.4,18,5.803))
      }else if(side%2){
        blocks(w,4.2,z+.047,0,3.4)
        for(let j=0;j<n;j++){
          const x=w*((j+.5)/n-.5)
          if(j===Math.floor(n/2)&&upper){
            entrance(x,3.4,z+.116,2.424,3.911)
            local(0,x,0,z+.166,()=>stair(3.2,3.4,18,6.26))
          }else{
            for(const k of signs)pillar(x+k*w*.387/n,3.44,z+.234,4.026,.19,true)
            rect(dark,x,5.726,z+.061,w*.461/n,2.15)
            for(let r=-2;r<=2;r++)box(buff,x+r*w*.089/n,5.73,z+.148,.072,2.15,.128)
            for(let i=-3;i<=3;i++)box(rose,x,5.73+i*.261,z+.199,w*.461/n,.057,.108)
          }
        }
      }
      for(let i=0;i<round(w/.758);i++)box(rose,-w/2+.413+i*.758,7.591,z+.26,.419,.35,.662,.64,.843)
      for(let i=0;i<round(w/1.46);i++)arch(-w/2+.71+i*1.46,8.134,z+.747,.277)
    })
    belt(width,length,[[7.343,.18,rose],[7.555,.204,shade],[7.767,.446,light],[7.913,.712,buff],[8.166,.726,rose],[8.389,.494,buff],[8.692,.354]])
    if(upper){
      box(rose,0,9.393,0,width*.641,1.446,length)
      belt(width*.683,length,[[9.922,.176,umber],[10.17,.492,buff],[10.626,.539],[10.94,.32]])
      around(4,i=>{
        if(i%2)for(let j=-1;j<=1;j++)shrine(j*length/3,8.697,width*.361,2.99,1.867,false)
      })
    }
    const a=upper?width*.68:width,b=length
    const rows=round(b/.936)
    for(let i=0;i<rows;i++){
      let x=-a/2
      while(x<a/2){
        const end=Math.min(a/2,x+1.103+rnd()*.69)
        if(end-x>.04)box(randomStone(),(end+x)/2,upper?10.947:8.7,b*((i+.5)/rows-.5),end-x-.023,.032+.017*rnd(),b/rows-.017)
        x=end
      }
    }
    const awning=upper?width*.51:width*.46
    for(const k of signs)for(let j=0;j<count;j++){
      const z=length*((j+.5)/count-.5)
      local(k*PI/2,k*awning,8.652,z,()=>shrine(0,0,0,2.427,1.456,j===0||j===count-1))
    }
  }
  local(0,0,0,-13.5,()=>{
    base(30.18,30.18)
    box(shade,0,9.312,0,24.86,11.824,24.86)
    for(let i=0;i<2;i++){
      const h=3.4+5.92*i
      around(4,k=>facade(k,i))
      belt(24.93,24.93,[[h+4.777,.268,rose],[h+4.997,.327,shade],[h+5.137,.637,light],[h+5.235,.807,buff],[h+5.44,.779,rose],[h+5.682,.542,buff],[h+5.92,.397]])
    }
    tower()
    local(0,0,0,18.286,()=>hall(12.94,11.72,true,3,false))
    local(0,0,0,31.919,()=>hall(18.166,15.546,false,5,true))
  })
  return finish()
}
