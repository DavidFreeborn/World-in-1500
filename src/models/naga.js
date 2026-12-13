import {PI,cos,sin,mix,abs} from './carving.js'
import {relief} from './stonework.js'

// Shared by the cruciform terrace and the breaks in the long balustrade.
export function naga(shop,{earth,grey,dull,cream,tan,dark,recess,shade},near=true){
  const {volume,leaf,ribbon,scroll}=relief(shop)
  const {box,grid,orb,rod}=shop
  const both=[-1,1]
  box(earth,0,.328,0,1.189,.656,1.063,1.029,.89)
  for(const [w,h] of [[1.308,.076],[1.223,.168],[1.127,.451],[1.269,.551],[1.369,.663]]){
    box(shade(1.06),0,h,0,w,.112,w*.77)
  }
  // The seven hoods meet in a broad fan. Carved seams radiate from
  // the neck and the scales turn at the edge of the stone.
  const crown=t=>2.763-.588*abs(t)**1.411
  const hood=(t,v)=>[t*(.273+1.123*v),mix(.659,crown(t),v),-.139+.114*v]
  grid(grey,near?28:10,near?9:3,(u,v)=>[...hood((u-.5)*2,v),.934+.107*cos(u*PI*12)],2.65,1.877)
  grid(dull,near?14:10,near?7:3,(u,v)=>{const [x,y,z]=hood(1-2*u,v);return [x,y,z-.178]},2.65,1.877)
  for(let i=-3;i<=3;i++){
    const t=i/3,h=crown(t),u=1.222*t
    const m=shade(1.081)
    if(!near){
      orb(m,u,h+.046,.142,.193,.352,.244,6,4)
      continue
    }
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
}
