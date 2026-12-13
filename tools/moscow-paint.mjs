// Original drawings for the optional Moscow portal study. See research/moscow.md.
// Coordinates are in painted panels. Their borders are cut against the stone
// in src/models/moscow-paint.js rather than masked with transparent pixels.
import sharp from 'sharp'
import {random} from '../src/models/masonry.js'
const rand=random(1643)
const out='public/textures/'
const gold='#b18c56',pale='#eed49a',earth='#814830',blue='#304454',ink='#3b251f'
const ochre='#c78747',wine='#803a32',cream='#dfc69c',green='#547367'
const elements=[]
const add=s=>elements.push(s)
const edge=(c,w)=>' stroke="'+c+'" stroke-width="'+w+'"'
function path(d,fill='none',stroke=ink,width=2){
 add('<path d="'+d+'" fill="'+fill+'"'+edge(stroke,width)+'/>')
}
const line=(d,c,w=2)=>path(d,'none',c,w)
const fill=(d,c)=>path(d,c,'none')
const circle=(x,y,r,c='none',s=ink,w=2)=>add('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"'+edge(s,w)+'/>' )
const rect=(x,y,w,h,c,s='none',v=1)=>add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"'+edge(s,v)+'/>' )
function local(x,y,k,rotation,fn,flip=1){
 add('<g transform="translate('+x+' '+y+') rotate('+rotation+') scale('+(k*flip)+' '+k+')">')
 fn();add('</g>')
}
function halo(r,x=0,y=-12){
 circle(x,y,r,gold,ink,3)
 circle(x,y,r-4,'none',pale,2)
 circle(x,y,r-9,'none',earth,1.8)
}
function star(x,y,k=1){
 local(x,y,k,0,()=>{
   path('M-12 0L-3 -3L0 -15L3 -3L12 0L3 3L0 15L-3 3Z',pale,gold,1)
   circle(0,0,1.7,ochre,'none')
 })
}
// Faces follow the small layered lights over a warm, dark underpainting
// visible in icon painting. Mirroring gives the opposite three-quarter turn.
function head(style='angel',gaze=1){
 const hair=style==='bishop'?'#b49972':style==='child'?'#976235':'#503329'
 if(style!=='veil'){
    path('M-41 22Q-73 -1 -52 -48L-58 -55L-31 -57Q-14 -78 22 -59Q57 -46 45 -6L35 23L6 49L-27 41Z',hair)
    for(let j=0;j<=7;j++){
      const a=3.13+j*.398
      local(47*Math.cos(a),-11+48*Math.sin(a),.76,65+j*22,()=>{
        line('M-14 6C-19 -14 11 -15 9 -2C7 10 -6 7 -4 1',ink,2.8)
        line('M-11 3Q-15 -6 -1 -8',gold,1.8)
      })
    }
 }
 path('M-39 -21Q-22 -29 -12 -47Q20 -36 34 -46Q44 -33 39 -16L42 6L35 30Q29 44 14 53Q2 57 -17 43L-36 24L-39 5Q-55 -8 -50 8Q-49 22 -38 22',earth,ink,2.5)
 fill('M-25 -19L-10 -41Q23 -32 34 -42L39 -18L23 -14L13 -6Q-3 -18 -25 -19M-33 -2L-25 5L6 5L9 24L0 38L-16 33L-29 19M32 7L39 5L30 30L22 31L21 17Z','#cb8c53')
 fill('M-9 -35Q18 -29 27 -35L32 -22L17 -12Q-3 -24 -16 -24M-25 10Q-12 16 1 10L-6 23L-19 20M25 15L34 9L28 20Z','#dda364')
 line('M-30 6Q-13 12 -3 5M-11 23Q-20 20 -25 14M-5 12L-2 19M-21 -17Q-7 -17 3 -13M28 -15L36 -19','#e1b272',2.4)
 line('M-26 -5Q-15 -12 -1 -6M20 -5Q32 -15 36 -11M-16 6Q-6 8 3 5M31 4L36 0M18 9L23 17M8 25L14 27M-37 -16Q-34 10 -31 12Q-24 30 -6 41','#744029',1.12)
 line('M-16 8Q-9 10 2 7M18 40L23 37M-12 -33L1 -28',pale,.89)
 line('M-19 -26Q-9 -18 7 -17M-27 9L-17 13L4 10M-21 16L-13 19M35 9L30 15M-43 8Q-44 14 -39 16',pale,1.4)
 line('M-30 -10Q-13 -21 7 -7Q11 -4 12 7L14 19Q18 24 23 20M19 -7Q31 -20 40 -13',ink,2.8)
 path('M-21 0Q-10 -8 4 1Q-8 6 -21 0M22 -1Q30 -10 36 -4Q34 1 22 -1Z','#c8a77d',ink,1.4)
 circle(-9+gaze*4,.3,3.4,ink,ink,1)
 circle(27+gaze*2,-2.6,2.75,ink,ink,1)
 line('M-22 0Q-10 -8 4 1M21 -1Q30 -10 37 -4',ink,2.05)
 line('M15 -5L19 18L16 18M15 43L21 41',pale,2)
 line('M9 18Q5 25 15 23M2 33Q11 31 15 32L23 31',ink,1.7)
 fill('M5 34L21 33L13 37Z','#aa4936')
 line('M13 38L18 37','#edae72',1.5)
 if(style==='bishop'||style==='saviour'){
   const grey=style==='bishop'
   path('M-42 4Q-24 24 -5 31L7 28L-1 38Q21 56 32 21L40 7Q46 56 13 '+(grey?'133':'97')+'Q-35 86 -42 4',hair,ink,2)
   for(let i=-4;i<=4;i++)line('M'+(-2+i*8)+' '+(43-Math.abs(i)*6)+'Q'+(i*7)+' 62 '+(11+i*3)+' '+((grey?121:91)-Math.abs(i)*10),i%2?ink:grey?pale:'#94603a',1.56)
   line('M-15 37Q5 24 13 28L30 31',hair,6)
 }
}
function wing(){
 path('M-64 240Q-136 208 -184 98L-218 -133Q-173 -88 -117 -50Q-52 -14 -46 124Z','#775847')
 for(let j=0;j<10;j++){
   const x=-210+j*10,y=-122+j*8
   path('M'+x+' '+y+'Q'+(x+27)+' '+(y+130)+' -64 '+(243-j*15)+'Q'+(x+47)+' '+(y+88)+' '+x+' '+y,j%2?'#978064':'#c4a374',ink,1.55)
 }
 for(let i=0;i<6;i++)line('M-134 '+(12+i*18)+'q15 24 43 26',cream,3)
}
function hand(x,y,k=1,a=0,flip=1){
 local(x,y,k,a,()=>{
   path('M0 0Q15 -29 49 -25L75 -36L77 -30L59 -20L97 -24Q109 -19 72 -11Q135 -17 79 -3Q121 -3 71 6Q85 11 60 13L46 19L0 13Z','#c89155',ink,2.5)
   line('M22 8L47 5L72 -3M37 -7L58 -15',pale,1.8)
 },flip)
}
// Winged attendants. The south and north lower figures carry scrolls.
function angel(x,y,k,side,robe,scroll=false){
 local(x,y,k,0,()=>{
   wing();halo(87)
   path('M-59 77L-89 182L-50 352Q-59 465 -76 531L-29 525L25 514L75 531L48 293L85 204Q88 103 39 89L15 36L-22 22Z',robe)
   path('M-42 67Q-83 58 -109 103L-94 191L-52 349L-86 483L-111 523L-21 507L-13 290L20 182L-7 54Z','#9c4536')
   for(let i=0;i<5;i++){
      line('M'+(-51+23*i)+' 243L'+(-42+13*i)+' 334L'+(-53+29*i)+' 483',ink,3)
      line('M'+(-50+23*i)+' 263L'+(-39+13*i)+' 337L'+(-48+29*i)+' 478',gold,3)
   }
   path('M-54 517L-34 547L8 546L-16 515M20 514L41 545L94 546L46 511',wine)
   path('M-15 54L49 112L67 517L35 514L14 132L-43 85Z',gold)
   for(let j=0;j<7;j++)star(36+j*2.25,151+j*53,.61)
   path('M8 68L72 82L108 157L87 182L33 157L5 125Z',robe)
   path('M-84 100Q-121 164 -43 224L40 175L26 143L-42 163Z',robe)
   line('M-92 107L-75 179L-47 193L24 160M-81 197L-56 209L-22 189',cream,3)
   // Folded lengths of linen, cuffs and a jewelled border.
   fill('M-103 229L-66 283L-37 241L-28 300L-49 318L-40 363L-81 492L-36 358L-1 238L-58 260Z','#723c39')
   line('M-94 222L-57 273L-20 238M-81 248L-58 282L-46 270M-73 262L-57 288L-40 277M-46 293L-21 261L-51 319L-49 330L-31 309L-44 339L-57 352',gold,2.4)
   line('M-54 376L-77 460L-54 460L-83 501M-40 390L-23 483L-6 406M-13 507L1 446L11 496L26 453L32 482',cream,1.7)
   line('M-72 507L-21 511L22 499L66 510M-58 62L-23 94L34 125L51 512',gold,4)
   line('M-71 514L-21 518L22 506L66 517M-54 60L-19 89L38 123L56 507',cream,1.5)
   path('M-15 36L35 58L61 93L29 87L-23 59Z',earth,gold,3)
   for(let t=0;t<8;t++)circle(-16+9*t,49+5*t,2,pale,gold,1)
   line('M-85 95L-55 134L-14 153L-67 145L-41 159M-72 114L-82 138L-58 154M-79 174L-50 197L-24 177M42 111L55 123L73 115L71 133L83 107M-65 71Q-21 111 -9 116L-67 98',gold,2)
   path('M4 152L33 141L49 175L18 191Z',gold)
   line('M11 152L23 181M26 146L40 173',earth,2)
   hand(95,148,.56,-72)
   if(scroll){
     path('M56 104Q137 7 205 -18L220 22Q151 38 82 134Z',cream)
     for(let j=0;j<3;j++)line('M'+(76+j*5)+' '+(89+j*9)+'q55 -65 121 -89',earth,1.8)
     hand(32,153,.69,-27)
   }else{
     hand(32,153,.69,-27)
     circle(119,96,38,'#9ca889',gold,4)
     star(119,96,2.1)
   }
   local(0,0,1,17,()=>head())
 },side)
}
// The Mother of God and Child, in the embrace of the Vladimir image.
function mother(){
 halo(194,653,306)
 path('M303 923L322 655Q342 537 473 471L514 337Q505 173 648 169Q770 162 791 314L828 471Q933 531 940 678L981 923Z','#632f34',ink,8)
 path('M761 224Q832 300 796 455L860 571L741 465L803 596L615 497L690 371Z','#903a35')
 path('M668 324Q705 413 862 467L687 430Z','#463647')
 line('M483 489L527 381Q544 160 695 201Q827 248 715 390Q688 427 839 474L712 442L664 512L413 676',gold,14)
 line('M491 488L537 372Q558 180 698 212Q807 251 707 379Q666 429 798 462',pale,4)
 halo(105,531,391)
 line('M435 392L620 391M530 295L531 465',earth,7)
 local(639,319,2.22,27,()=>head('veil'),-1)
 line('M442 624Q383 565 459 495L401 547L433 478M751 357L743 402L769 423L753 397L790 410L747 379M835 505L902 579L879 518L929 597L940 684L855 601M678 510L706 460L736 461L798 481',gold,3)
 for(let j=0;j<5;j++){
   line('M'+(819+17*j)+' '+(596+j*9)+'Q'+(853+9*j)+' '+(690+j*5)+' '+(745+45*j)+' '+(843+8*j),j%2?earth:'#c58551',3)
 }
 line('M835 485L858 512L824 493L806 490M904 743L889 799L872 753L907 857L873 821M679 504L744 481L721 499L798 545L763 539M597 464L669 489L653 504L609 483',ochre,4)
 star(692,211,1.34)
 star(822,510,1.45)

 path('M352 859L384 539L471 466L550 500L582 585L693 716L646 834L489 851Z',ochre,'#5d341f',6)
 path('M389 538Q351 713 430 763L599 819L655 781L514 738L437 643L469 497Z','#ecc082')
 for(let i=0;i<5;i++){
   line('M'+(397+16*i)+' 539Q'+(380+17*i)+' 725 '+(542+21*i)+' 704',earth,5)
   line('M'+(412+16*i)+' 531Q'+(390+17*i)+' 725 '+(538+21*i)+' 695',pale,3)
 }
 path('M443 524Q492 494 494 412L538 415L561 507L533 529Z',ochre)
 path('M457 480L498 463L559 507L535 526L506 485L451 519',pale,gold,3)
 local(529,396,1.26,-23,()=>head('child'))
 path('M442 521Q482 490 545 517L629 477L638 509L536 563L473 576Z','#de9b52')
 hand(616,490,.74,-41)
 path('M835 541L771 511L718 633L585 501L533 568L772 878L873 724L943 885L931 629Z','#963d32')
 line('M570 551L768 798L831 642L800 773L860 670M621 565L729 727L710 617M782 589L824 634L814 552',gold,6)
 path('M551 577L604 508L651 557L601 629Z',blue,gold,8)
 path('M487 713Q533 708 581 738L619 774Q648 787 675 765L719 785Q725 801 695 805L644 809L585 788L528 792Z','#bb7a49')
 line('M389 588L405 679Q466 710 532 701L515 714L562 722L603 768M473 851L539 819L620 834L555 796M516 799L576 753L503 722',cream,4)
 line('M599 570L613 568L604 579L590 577L603 596M564 562L612 529L633 550L599 608Z',gold,4)
 hand(586,565,1.09,-140)
 path('M341 891L384 850L398 801L444 802L463 893Z',wine,gold,6)
 hand(422,840,1.48,-9)
 line('M335 911L521 851L611 889L701 818L765 906',ink,9)
}
// Front-facing Mandylion on the white cloth.
function holyFace(){
 path('M538 16Q612 43 713 14L722 173Q636 155 524 172Z',cream)
 for(const k of [-1,1])local(625,87,1,0,()=>{
    line('M-94 76L-84 -63L-66 -19M-46 -19L-84 -63L-58 25L-81 51',gold,4)
 },k)
 local(625,79,.774,0,()=>{
   halo(82)
   line('M-74 -9L74 -9M-7 -81L-6 20',earth,9)
   head('saviour')
 })
}
function cross(x,y,s,c){
 local(x,y,s,0,()=>path('M-4 -17H4V-5H17V4H4V17H-4V4H-17V-5H-4Z',c,'none'))
}
// Episcopal robes, white omophoria and book covers. The pair on the
// west is differentiated by the patterns of the phelonia in fig. 4/5.
function bishop(x,y,k,i){
 local(x,y,k,0,()=>{
   const priest=[wine,green,blue,earth,green,wine][i%6]
   halo(99)
   path('M-37 59L-111 111L-136 275L-97 335L-116 596Q-21 613 124 598L112 346L138 289L108 119L34 52Z',priest)
   for(let j=0;j<8;j++)for(let a=0;a<4;a++){
      const X=58*(a-1.5),Y=142+j*58
      if(i%2)circle(X,Y,24,'none',gold,4)
      cross(X,Y,.756,i%2?gold:cream)
   }
   path('M-110 100L-81 76L-47 109L20 133L98 79L114 108L50 173L22 573L-38 565L-36 160Z',cream,earth,5)
   for(let j=0;j<7;j++)cross(5-j*2,192+j*55,1.03,priest)
   rect(-108,563,224,29,gold,earth,3)
   for(let j=0;j<7;j++)circle(-92+30*j,577,9,priest,cream,2)
   path('M-94 594L-83 633L-8 625L-36 599M44 598L67 627L132 631L95 595',earth)
   path('M-109 208L-84 218L-46 196L-17 255L-84 315L-134 307Z',priest,gold,6)
   hand(-49,229,.694,-46)
   local(76,219,.87,7,()=>{
     rect(-53,-72,116,161,earth,pale,6)
     rect(-39,-58,86,130,priest,gold,5)
     circle(4,7,34,gold,cream,4)
     cross(4,7,1.5,earth)
     for(let j=0;j<5;j++)circle(54,27*j-49,4,cream)
   })
   hand(128,276,.82,14,-1)
   head('bishop',i%3-1)
   if(i%3!==2){
     path('M-43 -17L-52 -46Q-1 -96 51 -44L42 -18Z',cream,earth,3)
     line('M-50 -42Q4 -56 42 -31',gold,5)
     cross(5,-48,.51,priest)
   }
 })
}
function scene(x,y,w,h,fn){
 add('<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" overflow="hidden">')
 rect(0,0,w,h,blue)
 fn()
 add('</svg>')
}
function night(w,h){
 for(let i=0;i<167;i++){
   const x=rand()*w,y=rand()*h
   if(i%3===0)star(x,y,.22+rand()*.37)
   else circle(x,y,.82+rand()*1.93,'#c8985e','none')
 }
}
add('<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="2048" stroke-linejoin="round" stroke-linecap="round">')
rect(0,0,2048,2048,blue)
scene(14,14,1250,920,()=>{
 night(1250,908)
 rect(0,769,1250,141,'#6b735c')
 angel(187,293,1.085,1,wine)
 angel(1066,299,1.071,-1,green)
 mother()
 rect(0,894,1250,26,earth)
 line('M0 900H1250',gold,5)
})
scene(14,950,1250,949,()=>{
 rect(0,836,1250,113,'#657065')
 angel(143,174,1.33,1,'#a85d3d',true)
 angel(1096,171,1.35,-1,'#71847a',true)
 holyFace()
 rect(0,931,1250,18,wine)
 line('M0 932H1250',gold,4)
})
for(let i=0;i<2;i++)scene(1280+360*i,16,350,1024,()=>{
 rect(6,8,338,1008,green,gold,5)
 rect(19,22,312,955,ochre,ink,4)
 rect(28,41,294,899,'#92734a',pale,3)
 bishop(175,197,1.077,i)
})
for(let i=0;i<6;i++)scene(1280+124*i,1060,119,608,()=>{
 rect(0,510,119,98,earth)
 rect(0,593,119,9,gold)
 local(59,100,.642,0,()=>{
   add('<g transform="scale(.61 1)">')
   bishop(0,0,1,i)
   add('</g>')
 })
})
// The outermost roll and its three neighbours have repeating floral
// painting in photographs. These turns and medallions are interpretive.
scene(1280,1720,234,232,()=>{
 rect(0,0,234,232,'#486264')
 for(const y of [0,212]){
   rect(0,y,234,20,ochre)
   line('M0 '+(y+5)+'H234M0 '+(y+15)+'H234',wine,3)
 }
 circle(117,116,92,wine,gold,6)
 circle(117,116,78,green,pale,3)
 for(let i=0;i<8;i++)local(117,116,1,i*45,()=>{
    path('M9 0Q31 -24 65 0Q31 24 9 0',i%2?cream:gold,earth,3)
    line('M15 0Q27 -3 48 0',earth,3)
    circle(78,0,5,pale,ink,1)
 })
 circle(117,116,26,wine,gold,6)
 star(117,116,1.22)
 for(const x of [6,228])for(const y of [53,188])local(x,y,1,0,()=>{
    path('M0 -27Q-55 0 0 27Q55 0 0 -27Z',ochre,pale,3)
    circle(0,0,6,wine,earth,1)
 })
})
add('</svg>')
// Modulate the mineral palette with lime plaster. Fine mottling is
// independent of the motifs and follows the relief of the same surface.
const target=2048
const raw=()=>({raw:{width:target,height:target,channels:3}})
const [paint,stone]=await Promise.all([
 sharp(Buffer.from(elements.join('')),{density:144}).resize(target,target).removeAlpha().raw().toBuffer(),
 sharp(out+'plaster.webp').resize(target,target).removeAlpha().raw().toBuffer()
])
const N=target*target
const avg=stone.reduce((a,b)=>a+b,0)/(3*N)
const coarse=new Float32Array(128*128).map(()=>rand()-.5)
const field=(x,y,k)=>{
 const u=x/k,v=y/k,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
 const val=(ix,iy)=>coarse[(ix&127)+128*(iy&127)]
 return (1-a)*((1-b)*val(i,j)+b*val(i,j+1))+a*((1-b)*val(i+1,j)+b*val(i+1,j+1))
}
for(let i=0;i<N;i++){
 const x=i%target,y=Math.floor(i/target)
 const light=((stone[i*3]+stone[i*3+1]+stone[i*3+2])/3-avg)
 const grain=field(x,y,5)*8+field(x+53,y,21)*11+(rand()-.5)*12
 const veil=Math.max(.09,.208+.113*field(x,y,13)+.168*field(x,y,202)+.052*(rand()-.5)+Math.max(0,-light*.0025))
 for(let j=0;j<3;j++){
   const v=paint[3*i+j]*(1-veil)+stone[i*3+j]*veil+grain+.39*light
   paint[i*3+j]=Math.min(255,Math.max(0,Math.round(v)))
 }
}
await sharp(paint,raw()).webp({quality:88,effort:5}).toFile(out+'fresco.webp')
await sharp(out+'plaster-n.webp').resize(1024,1024).webp({quality:82}).toFile(out+'fresco-n.webp')
