// Assemble photographed leaves and needle clusters round lateral twigs.
// The browser bends these patches over the tips of branching 3D trees.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import sharp from 'sharp'
import {random} from '../src/models/masonry.js'
const r=random(290),atlas=createCanvas(1024,1024),g=atlas.getContext('2d')
async function cutout(name,left,top,width,height){
 const read=map=>sharp('.cache/'+name+'_'+map+'_1k.jpg').extract({left,top,width,height})
 const alpha=await read('alpha').greyscale().raw().toBuffer()
 const data=await read('diff').joinChannel(alpha,{raw:{width,height,channels:1}}).png().toBuffer()
 return loadImage(data)
}
const leaves=await Promise.all([[16,16,134,399],[160,13,188,407],[533,28,135,372],[708,13,134,416]].map(a=>cutout('island_tree_03_leaves',...a)))
const twig=await cutout('pine_tree_01_twig',34,42,195,411)
for(let n=0;n<4;n++){
 g.save();g.translate((n%2)*512+256,Math.floor(n/2)*512+256)
 const needles=n===2
 // Different lengths and sides of the leader break up the silhouette.
 const arms=needles?11:n%2===0?10:8
 for(let i=0;i<arms;i++){
    const phi=i*2.3999+r()*.61,t=127+r()*73
    const bend=(r()-.5)*79
    const point=u=>[Math.cos(phi)*t*u+Math.sin(phi)*bend*(1-u)*u,Math.sin(phi)*t*u-Math.cos(phi)*bend*(1-u)*u]
    g.globalAlpha=1
    g.strokeStyle='#5d4933';g.lineWidth=1.89
    g.beginPath();g.moveTo(0,0)
    g.quadraticCurveTo(...point(.53),...point(1));g.stroke()
    for(let j=0;j<14;j++){
       const u=(j+1)/14,[x,y]=point(u)
       const a=phi+(j%2===0?1:-1)*(.49+r()*.77)
       const length=(25+28*r())*(1.42-.65*u)
       g.globalAlpha=1;g.strokeStyle='#543b25';g.lineWidth=1.01
       g.beginPath();g.moveTo(x,y)
       g.lineTo(x+length*Math.cos(a),y+length*Math.sin(a));g.stroke()
       const count=needles?4:7
       for(let k=0;k<count;k++){
           const orientation=a+(k%2===0?1:-1)*(.33+r()*.93)
           const d=(k+1)*length/count
           const h=needles?32+r()*27:12+r()*16
           const w=h*(.34+.34*r())
           g.save()
           g.translate(x+d*Math.cos(a),y+d*Math.sin(a));g.rotate(orientation+Math.PI*.5)
           g.globalAlpha=.75+.25*r()
           g.drawImage(needles?twig:leaves[(4*r())|0],-w/2,-h,w,h*1.1)
           g.restore()
       }
    }
 }

 g.restore()
}
await sharp(atlas.toBuffer('image/png')).webp({quality:91,alphaQuality:92}).toFile('public/textures/sprigs.webp')
