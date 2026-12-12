// Distant reference architecture in metres. See research/settings.md.
// Each group batches into one draw, with a projected ground shadow. These
// estimates stay out of the survey tool and the scale comparison.
import * as T from 'three'
import {random} from './models/masonry.js'
const {PI,sin,cos}=Math
const tau=PI*2
export async function surroundings(scene,site,res,terrain){
 if(site.id==='kyoto')return
 const {own}=res
 const rand=random(6305),egypt=site.id==='giza'
 const wall=await res.surface('stone',{roughness:.91,side:T.DoubleSide})
 const patina=await res.texture('patina')
 const records=[]
 let p,n,c,uv,idx
 const cube=new T.BoxGeometry(1,1,1)
 const tmp=new T.Vector3(),normal=new T.Vector3(),m=new T.Matrix4(),nm=new T.Matrix3()
 const tone=new T.Color()
 const o=new T.Object3D()
 function batch(x,z,yaw,build,level=0){
   p=[];n=[];c=[];uv=[];idx=[]
   build()
   const g=own(new T.BufferGeometry())
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx)
   const surface=own(wall.clone())
   const fade={value:1}
   surface.onBeforeCompile=shader=>{
     shader.uniforms.visibility=fade
     shader.uniforms.deposit={value:patina}
     shader.vertexShader='varying vec3 metres; varying vec3 orientation;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       metres=position;
       orientation=normal;
     `)
     shader.fragmentShader='varying vec3 metres; varying vec3 orientation; uniform sampler2D deposit; uniform float visibility;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec2 v=abs(orientation.x)>.7?metres.zy:metres.xy;
       if(abs(orientation.y)>.62)v=metres.xz;
       vec2 f=vec2(v.x*1.4,v.y*2.93)*${egypt?'.47':'1.'};
       float erosion=texture2D(deposit,.14*v).r;
       float blotch=texture2D(deposit,.031*v+.07*erosion).r;
       float grain=texture2D(deposit,1.31*v).r;
       float chip=grain*.41+blotch*.25+erosion*.34;
       f+=(grain-.5)*.072;
       vec2 px=fwidth(f);
       f.x+=mod(floor(f.y),2.)*.5;
       vec2 joints=.5-abs(fract(f)-.5);
       vec2 line=(1.-smoothstep(vec2(0.),.022+px*.36,joints))*(1.-smoothstep(.017,.28,px));
       vec2 b=floor(f);
       vec3 h=fract(b.xyx*vec3(.1031,.103,.0973));
       h+=dot(h,h.yzx+19.19);
       float mineral=fract((h.x+h.y)*h.z);
       float tint=mix(mineral,.5,smoothstep(.24,.9,px.x+px.y));
       diffuseColor.rgb*=.76+.48*tint-.46*max(line.x,line.y);
       diffuseColor.rgb*=.48+.67*chip+.42*blotch;
       diffuseColor.rgb*=mix(vec3(.5,.48,.35),vec3(1.),smoothstep(.12,1.65,metres.y+chip-.37));
       diffuseColor.rgb*=mix(vec3(.58,.61,.54),vec3(1.),smoothstep(.23,.44,chip));
     `).replace('#include <clipping_planes_fragment>',`
       #include <clipping_planes_fragment>
       if(visibility<1.&&visibility<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
     `)
   }
   const a=new T.Mesh(g,surface)
   a.receiveShadow=true
   a.position.set(x,level,z);a.rotation.y=yaw
   a.updateMatrixWorld();g.computeBoundingBox()
   const inv=a.matrixWorld.clone().invert()
   records.push({a,inv,fade,b:g.boundingBox.clone().expandByScalar(.7)})
   scene.add(a)
 }
 function part(g,x,y,z,w,h,d,col,yaw=0,tilt=0,roll=0){
    const k=p.length/3,att=g.attributes
    tone.setHex(col).multiplyScalar(.86+.16*rand())
    o.position.set(x,y,z);o.rotation.set(tilt,yaw,roll,'YXZ')
    o.scale.set(w,h,d);o.updateMatrix();m.copy(o.matrix);nm.getNormalMatrix(m)
    const u=rand(),v=rand()
    for(let j=0;j<att.position.count;j++){
      tmp.fromBufferAttribute(att.position,j).applyMatrix4(m)
      normal.fromBufferAttribute(att.normal,j).applyNormalMatrix(nm)
      p.push(tmp.x,tmp.y,tmp.z);n.push(normal.x,normal.y,normal.z)
      const shade=(tmp.y<.1?.52:1)*(normal.y<-.1?.62:1)
      c.push(tone.r*shade,tone.g*shade,tone.b*shade)
      uv.push((Math.abs(normal.x)>.7?tmp.z:tmp.x)*.37+u,(Math.abs(normal.y)>.7?tmp.z:tmp.y)*.37+v)
    }
    for(const j of g.index.array)idx.push(k+j)
 }
 const block=(...args)=>part(cube,...args)
 const cyl=new T.CylinderGeometry(.5,.5,1,12)
 const drum=new T.CylinderGeometry(.5,.5,1,60)
 const post=(x,y,z,w,h,col)=>part(w>4?drum:cyl,x,y,z,w,h,w,col)
 const dome=new T.SphereGeometry(.5,36,12,0,tau,0,PI*.5)
 function pitched(x,y,z,w,rise,d,col,along=false){
    const half=(along?w:d)/2
    const angle=Math.atan2(rise,half)
    const l=Math.hypot(rise,half)
    for(const s of [-1,1])block(x+(along?s*half/2:0),y+rise/2,z+(along?0:s*half/2),along?l:w,.25,along?d:l,col,0,along?0:s*angle,along?-s*angle:0)
    for(let j=0;j<16;j++){
      const f=1-(j+.5)/16
      block(x,y+rise*(1-f),z,along?w*f:w-.71,rise/16+.013,along?d-.71:d*f,0xc9bfad)
    }
 }
 const pale=0xede3cf,gray=0x847b6d,dark=0x372d23,roof=0x786964
 if(site.id==='pisa'){
   // In the portal reference frame, +x here points west, +z north.
   const transform=(w,n)=>[w*.5-n*.866,w*.866+n*.5,-PI/3]
   batch(...transform(55,27),()=>{
     block(17,.42,0,94,.84,35,gray)
     block(0,.41,0,23,.82,65,gray)
     block(18,7.25,0,92,13.6,32.8,pale)
     block(0,7.35,0,22,13.44,63,pale)
     block(18,17,0,92,16,14.2,pale)
     block(0,17,0,12.6,15,63,pale)
     for(const s of [-1,1]){
        block(18,16.1,11.9*s,92.6,.36,11.42,roof,0,s*.38)
        block(8.54*s,15.17,0,5.71,.37,63.4,roof,0,0,-s*.40)
        for(const y of [1.2,3.65,5.9,8.1,11,13.51,18.98,23.52,24.76]){
           block(18,y,(y<14?16.43:7.14)*s,92.12,.2,.23,gray)
           block((y<14?11.05:6.33)*s,y,0,.24,.2,63.24,gray)
        }
        for(let i=0;i<=24;i++){
           const x=-27+i*3.548
           if(Math.abs(x)<11.6)continue
           post(x,4.99,s*16.58,.66,8.4,pale)
           block(x,9.15,s*16.63,.94,.43,.83,pale)
           block(x+1.81,21.5,s*7.18,.79,2.58,.24,dark)
           block(x+1.81,5.4,s*16.45,.97,3.7,.19,dark)
           for(let k=0;k<9;k++){
              const a=(k+.5)*PI/9
              block(x+1.774+1.774*cos(a),9.4+1.71*sin(a),s*16.62,.62,.32,.49,pale,0,0,a-PI/2)
           }
        }
        for(let i=0;i<16;i++){
          const z=-29+i*3.84
          if(Math.abs(z)<16)continue
          post(s*11,5,z,.68,9,pale)
          for(let k=0;k<9;k++){
             const a=(k+.5)*PI/9
             block(s*11.06,9.4+1.77*sin(a),z+1.92+1.92*cos(a),.68,.31,.57,pale,0,-a+PI/2)
          }
          block(s*11.12,5.8,z+1.91,.23,3.41,.92,dark)
          block(s*11.16,9.5,z+1.91,.33,.97,.97,gray,0,PI/4)
          block(s*6.33,21.5,z,.2,2.65,.94,dark)
        }
     }
     pitched(18,25.01,0,93,4.52,16,roof)
     pitched(0,24.47,0,13.84,4.9,64,roof,true)
     // East apse and the two smaller transept apses
     for(const [x,z,r,h] of [[-28,0,7.16,21],[0,-31,5.89,18],[0,31,5.89,18]]){
       post(x,h/2,z,r*2,h,pale)
       for(let j=0;j<11;j++)post(x,.9+1.59*j,z,r*2+.08,.14,0x91938c)
       for(const f of [.09,.38,.53,.66,.82,.98])post(x,h*f,z,r*2+.27,.3,gray)
       for(let n=0;n<36;n++){
         const a=n*tau/36,X=x+sin(a)*r,Z=z+cos(a)*r
         post(X,h*.751,Z,.28,h*.425,pale)
         block(X,.71*h,Z,.81,.31*h,.17,0x998f80,a)
         for(const f of [.54,.82,.95]){
            post(X,h*f,Z,.48,.33,pale)
            post(X,h*f-.26,Z,.33,.21,gray)
         }
         if(n%3===0){
           block(X,h*.295,Z,.75,h*.206,.24,dark,a)
           block(X,h*.434,Z,.81,.87,.34,gray,a,0,PI/4)
           block(X,h*.434,Z,.56,.56,.42,pale,a,0,PI/4)
           for(let j=0;j<9;j++){
              const b=(j+.5)*PI/9,bx=1.53*cos(b)
              block(X+cos(a)*bx,.4*h+1.53*sin(b),Z-sin(a)*bx,.59,.33,.38,pale,a,0,b-PI/2)
           }
         }else if(n%3===1){
           const b=a+PI/36
           post(x+sin(b)*r,.245*h,z+cos(b)*r,.47,h*.39,pale)
         }
       }
       part(dome,x,h,z,r*2.08,6,r*2.08,roof)
     }
     // Elliptical crossing drum and dome. A parapet surrounds the springing.
     part(cyl,0,28.6,0,20.8,7.9,16.2,pale)
     for(const y of [28.2,30.5,32.35])part(cyl,0,y,0,21.3,.29,16.6,gray)
     part(dome,0,32,0,20.6,24.5,16.2,0x827d72)
     for(let i=0;i<52;i++){
       const a=tau*i/52,x=10.26*sin(a),z=8.07*cos(a)
       post(x,33,z,.32,3.3,pale)
       block(x,34.47,z,1.18,.29,.56,pale,a)
       if(i%2===0)post(x,34.8,z,.18,1.8,pale)
       if(i%4===0)block(x,30.11,z,1.04,1.97,.4,dark,a)
     }
     post(0,44.92,0,1.12,1.3,gray)
     block(0,46.41,0,.21,3.8,.23,0x544d36)
     block(0,47.05,0,1.72,.18,.18,0x544d36)
     // West galleries
     for(let level=0;level<4;level++){
       const y=14+level*3.25,w=level<2?16.14:7.05
       block(64.38,y+1.43,0,.8,3.25,w*2,gray)
       block(65.05,y,0,1.26,.37,w*2+.56,pale)
       for(let j=-w;j<w+.06;j+=1.39)post(65.36,y+1.51,j,.26,3.13,pale)
     }
   })
   batch(...transform(187,27),()=>{
     post(0,12.3,0,34.5,24.64,pale)
     for(let j=0;j<75;j++){
       const a=tau*j/75,x=sin(a)*17.4,z=cos(a)*17.4
       post(x,16.24,z,.43,8,pale)
       if(j%3===0){
         post(x,6.22,z,.69,12,pale)
         block(x,23.14,z,1.6,2.95,1.21,pale,a)
         part(new T.ConeGeometry(.7,4,5),x,26,z,1,1,1,pale)
       }
     }
     for(const h of [1,12,18,22,24])post(0,h,0,35.8,.6,gray)
     part(dome,0,23,0,34.1,40,34.1,roof)
     part(new T.ConeGeometry(12,19,36),0,42,0,1,1,1,roof)
   })
 }
 if(egypt){
   // Petrie, ch. XIII. The second pyramid stands on the higher terrace.
   batch(334.41,-353.86,0,()=>{
     block(0,-4,0,216,18.2,216,0xad9176)
     for(let i=0;i<155;i++){
        const f=i/155,w=215.2*(1-f)
        const g=new T.CylinderGeometry(Math.max(0,w-(i>121?1.38:.14))/Math.SQRT2,w/Math.SQRT2,.927,4)
        part(g,0,5.47+i*.925,0,1,1,1,i>121?0xefe3c9:rand()>.4?0xd2b68e:0xc5a583,PI*.25)
     }
   })
   for(const side of [-1,1]){
     batch(side*184,0,0,()=>{
       if(side===-1)for(const z of [-85,-31,24]){
          for(let k=0;k<20;k++){
            const w=22-k*.78
            block(30,k*.77-2,z,2*w,.83,2*w,0xc8ae8a)
          }
       }
       for(let i=0;i<6;i++)for(let j=0;j<9;j++){
         const x=side*(i*24-13)+rand()*4,z=(j-4)*26+rand()*7
         if(rand()<.24)continue
         const h=1+5.1*rand(),floor=terrain(x+side*184,z)
         const w=8+rand()*11,d=11+rand()*10
         for(let k=0;k<7;k++)block(x+rand()*.39,floor-.68+h*k/7,z+rand()*.39,w-k*.37,k===0?3.6:h/7+.05,d-k*.31,rand()<.4?0xa78e6e:0xb59c77)
         for(let k=0;k<8;k++)block(x+(rand()-.5)*w,floor+rand()*.48,z+(rand()>.5?1:-1)*(d*.5+rand()*.9),1+rand()*2,1+rand(),1+rand(),0xb59c77,rand(),rand(),rand())
       }
     })
   }
 }
 if(site.id==='chichen'){
   // Large terrace. Sides run with the north stair. Locations from INAH.
   const stairs=(w,h,d,n,col=0xb8ad95)=>{
     for(let i=0;i<n;i++){
        const a=w-i*h/n*1.24,b=d-i*h/n*1.24
        block(0,(i+.48)*h/n,0,a,h/n+.03,b,col)
        block(0,(i+.95)*h/n,0,a+.36,.17,b+.36,0xd9c7a8)
     }
   }
   batch(1,91,0,()=>{
     stairs(23,4.15,23,3)
     for(const sign of [-1,1])for(let j=0;j<11;j++){
        block(0,.19+j*.355,sign*(15-.48*j),5,.39,1.2,pale)
        block(sign*(15-.48*j),.19+j*.355,0,1.2,.39,5,pale)
     }
   })
   batch(163,170,.11,()=>{
     for(const sign of [-1,1]){
       block(sign*27,3.65,0,19,7.8,93,0xb1a38c)
       block(sign*27,7.95,0,19.62,.58,94,pale)
       block(sign*17.5,.86,0,4,1.96,94,0xa89779)
       block(0,1.7,sign*68,41,3.6,23,0xbba688)
     }
     block(-24,10.61,-35,12,5,14,0xc6b598)
     block(-24,13.68,-35,13,1.24,15,pale)
   })
   batch(-143,45,0,()=>{
     stairs(42,11.6,41,4)
     for(let i=0;i<31;i++)block(28-i*.61,.2+i*.367,0,.94,.42,9,pale)
     block(-1,14.45,0,15,5.9,21,0xd5c5a1)
     block(-1,17.84,0,16,1.2,22,pale)
     for(let i=0;i<3;i++)for(let j=0;j<5;j++)post(9+i*2,13.95,-8+j*4,.64,5,0xb7a490)
   })
   batch(-105,-14,0,()=>{
     block(0,.74,0,13,1.68,123,0xb4a084)
     for(let i=0;i<4;i++)for(let j=0;j<32;j++){
       const h=rand()<.18?rand()*3.72:3.72
       post(-5+i*3.31,1.54+h*.5,-60+j*3.81,.89,h,0xb8ad92)
       if(h===3.72)block(-5+i*3.31,5.37,-60+j*3.81,1.1,.32,1.1,pale)
     }
   })
 }
 if(site.id==='delhi'){
   const red=0x945944,sand=0xb5866b
   // The 45.72 m five-arch screen and later lateral extensions.
   batch(61,43,0,()=>{
     function arch(z,w,h){
       for(const sign of [-1,1]){
          const rise=h*.36,d=w*.372
          for(let j=0;j<19;j++){
             const t=(j+.5)/19,l=d*Math.sqrt(1-t),k=h-rise+rise*t
             block(0,k,z+sign*(l+w*.5)*.5,2.42,rise/19+.03,w*.5-l,sand)
             block(-1.24,k,z+sign*l,.39,rise/19+.04,.38,red)
          }
          block(0,(h-rise)*.5,z+sign*(w*.5+d)/2,2.42,h-rise,w*.5-d,sand)
          block(-1.25,(h-rise)*.5,z+sign*d,.47,h-rise,.36,red)
       }
       block(0,h+.45,z,2.44,1,w,sand)
       block(0,h+1.08,z,2.6,.35,w,red)
     }
     arch(0,12.5,14)
     for(const s of [-1,1])for(let i=0;i<6;i++)arch(s*(10.4+i*8.3),8.31,i<2?8.9:7.8)
   })
   function arcade(length){
     block(0,.39,0,8.36,.84,length,red)
     const bays=Math.round(length/2.9)
     for(const s of [-1,1])for(let i=0;i<=bays;i++){
       const z=(length-.84)*(i/bays-.5)
       block(s*2.7,2.95,z,.53,4.46,.55,sand)
       for(const y of [1.18,4.58,5.1])block(s*2.7,y,z,.88,.26,.92,red)
       block(s*2.7,5.35,z,1.12,.32,1.41,pale)
     }
     block(0,5.66,0,7.8,.42,length,sand)
     block(0,6.13,0,7.56,.51,length,red)
     for(const s of [-1,1]){
        block(s*3.84,5.96,0,.34,.16,length,pale)
        block(s*3.66,6.48,0,.33,.3,length,sand)
        for(let j=0;j<bays;j++)block(s*3.2,5,(length-.84)*((j+.5)/bays-.5),.33,.37,2.81,red)
     }
   }
   for(const s of [-1,1])batch(34,43+s*21.8,PI/2,()=>arcade(52))
   batch(9.3,43,0,()=>arcade(38))
   batch(-11,44,0,()=>arcade(115))
   batch(26,-15,PI/2,()=>arcade(71))
   batch(-20,-27,0,()=>{
      for(const x of [-6,6])for(const z of [-6,6])block(x,6.5,z,5.6,13,5.6,red)
      for(let i=0;i<4;i++){
         const a=i*PI/2
         const face=(x,y,z,w,h,d,c,roll=0)=>block(cos(a)*x+sin(a)*z,y,cos(a)*z-sin(a)*x,w,h,d,c,a,0,roll)
         for(const sign of [-1,1]){
            for(const x of [3.85,7.89,8.58])face(sign*x,6.75,8.86,.19,12.02,.19,pale)
            for(const y of [.23,.75,1.24,7.62,11.65,12.24,13.2])face(sign*6,y,8.92,5.84,.21,.31,y<1?red:pale)
            for(const y of [3.76,9.39]){
               face(sign*5.94,y,8.83,2.25,3.06,.14,0x5a372c)
               for(let k=-3;k<=3;k++)face(sign*5.94+.34*k,y,8.94,.092,3.15,.22,sand)
               for(let k=-5;k<=5;k++)face(sign*5.94,y+.29*k,8.97,2.33,.088,.22,sand)
               for(const s of [-1,1])face(sign*5.94+s*1.28,y,8.94,.26,3.62,.29,pale)
               for(const s of [-1,1])face(sign*5.94,y+s*1.73,8.97,2.81,.25,.29,pale)
            }
            for(let j=0;j<30;j++){
               const t=(j+.5)/30,span=3.2*Math.sqrt(1-t),y=6.74+4.67*t
               face(sign*(span+3.22)*.5,y,6.08,3.23-span,.19,5.46,red)
               face(sign*span,y,8.9,.33,.194,.35,pale)
            }
            face(sign*3.22,3.38,8.94,.35,6.78,.37,pale)
            face(sign*3.54,6.31,8.94,.2,12.62,.28,red)
         }
         face(0,11.62,6.25,6.47,.57,5.2,red)
         face(0,12.11,8.92,7.62,.26,.24,pale)
         for(let k=-15;k<=15;k++)face(k*.565,13.43,9.03,.21,.51,.32,red)
      }
      for(const y of [12.21,13.21,14.16])block(0,y,0,17.81,1.07,17.81,y===13.21?sand:red)
      for(const y of [13.06,13.87,14.55])block(0,y,0,18.31,.21,18.31,y===13.87?red:pale)
      post(0,15,0,13.6,1.85,red)
      part(dome,0,15,0,14,12.6,14,0xb88868)
      for(const y of [15.5,15.81,16.11])post(0,y,0,14.15,.21,y===15.81?pale:sand)
   })
 }
 // Baking this small plan mask once per light direction preserves the
 // near shadow map's resolution for the building being inspected.
 const span={pisa:590,chichen:643,delhi:565,giza:1590}[site.id]
 let patches=[],visibleMask=-1
 const pixels=new Uint8Array(1024*1024),forest=new Uint8Array(pixels.length)
 const map=own(new T.DataTexture(pixels,1024,1024,T.RedFormat))
 map.generateMipmaps=true
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 // A cast shadow follows the actual position, size and orientation
 // of each spray. Preserve some transmitted light through the leaves.
 function canopy(x,y,z){
   forest.fill(255)
   const m=1024/span
   for(let k=0;k<patches.length;k+=4){
      const u=512+m*(patches[k]-x/y*patches[k+1])
      const v=512+m*(patches[k+2]-z/y*patches[k+1])
      const r=patches[k+3]*m
      if(u< -r||v< -r||u>1023+r||v>1023+r)continue
      for(let j=Math.max(0,Math.ceil(v-r));j<=Math.min(1023,v+r);j++){
         const dx=Math.sqrt(Math.max(0,r*r-(v-j)**2))
         const end=Math.min(1023,u+dx)
         for(let i=Math.max(0,Math.ceil(u-dx));i<=end;i++){
            const f=j*1024+i
            forest[f]=Math.max(134,forest[f]-49)
         }
      }
   }
 }
 function projectTriangle(x,y,u,v,a,b){
    if(y>v){[x,u]=[u,x];[y,v]=[v,y]}
    if(v>b){[u,a]=[a,u];[v,b]=[b,v]}
    if(y>v){[x,u]=[u,x];[y,v]=[v,y]}
    if(b-y<.0001||y>1023||b<0)return
    const i=(a-x)/(b-y),j=(u-x)/(v-y||1),k=(a-u)/(b-v||1)
    const last=Math.min(1023,Math.floor(b))
    for(let r=Math.max(0,Math.ceil(y));r<=last;r++){
       const l=x+(r-y)*i,h=r<v?x+(r-y)*j:u+(r-v)*k
       const first=Math.max(0,Math.ceil(Math.min(l,h)))
       const end=Math.min(1024,Math.floor(Math.max(l,h))+1)
       if(end>first)pixels.fill(113,r*1024+first,r*1024+end)
    }
 }
 const uniforms={siteShadow:{value:map},extent:{value:span},nearby:{value:1}}
 let previous=''
 const sun=scene.children.find(o=>o.isDirectionalLight)
 function light(){
    const {x,y,z}=sun.position.clone().sub(sun.target.position).normalize()
    const key=[x,y,z].join()
    if(previous===key)return
    previous=key
    visibleMask=-1
    canopy(x,y,z)
    for(const record of records){
       pixels.fill(255)
       const {a}=record
       const g=a.geometry,k=g.index.array,data=g.attributes.position
       const coords=new Float32Array(2*data.count)
       for(let i=0;i<data.count;i++){
         tmp.fromBufferAttribute(data,i).applyMatrix4(a.matrixWorld)
         coords[2*i]=512+(tmp.x-x/y*Math.max(0,tmp.y))*1024/span
         coords[2*i+1]=512+(tmp.z-z/y*Math.max(0,tmp.y))*1024/span
       }
       for(let j=0;j<k.length;j+=3){
         const u=k[j]*2,v=k[j+1]*2,w=k[j+2]*2
         projectTriangle(coords[u],coords[u+1],coords[v],coords[v+1],coords[w],coords[w+1])
       }
       const spans=[]
       for(let i=0;i<pixels.length;i++){
          if(pixels[i]===255)continue
          const start=i
          while(pixels[i]===113)i++
          spans.push(start,i)
       }
       record.spans=new Uint32Array(spans)
    }
 }
 function shade(){
    let mask=0
    for(const {a} of records)mask=mask*2+Number(a.visible)
    if(mask===visibleMask)return
    visibleMask=mask
    pixels.set(forest)
    for(const {a,spans} of records){
       if(!a.visible)continue
       for(let i=0;i<spans.length;i+=2)pixels.fill(113,spans[i],spans[i+1])
    }
    map.needsUpdate=true
 }
 const local=new T.Vector3(),to=new T.Vector3(),sample=new T.Vector3()
 function update(camera,orbit){
   light()
   // When passing behind a structure or through the surrounding model,
   // clear the line of sight to the selected monument.
   for(const {a,inv,b,fade} of records){
      local.copy(camera.position).applyMatrix4(inv)
      to.copy(orbit||camera.position).applyMatrix4(inv)
      let gap=b.distanceToPoint(local)
      if(orbit)for(let k=1;k<24&&gap>.3;k++){
        gap=Math.min(gap,b.distanceToPoint(sample.lerpVectors(local,to,k/24)))
      }
      fade.value=T.MathUtils.smoothstep(gap,.26,orbit?1.37:.91)
      a.visible=uniforms.nearby.value===1&&fade.value>0
   }
   shade()
 }
 return {uniforms,update,leaves(points){patches=points},set(show){uniforms.nearby.value=+show}}
}
