import {additions} from './additions.js'
import {site as tonga} from './entries/tonga.js'
import {site as lalibela} from './entries/lalibela.js'
import {site as jerusalem} from './entries/jerusalem.js'
// Camera poses are [eye, target]. Metres, right handed, with +Y up.
export const sites=[
 {id:'chichen',name:'El Castillo',place:'Chichén Itzá',region:'Yucatán',coords:[-88.56861,20.68289],
  height:31,width:55.5,breadth:'base',horizon:167,sky:'clouds',
  light:[-.82,.53,.18],figure:[-5.7,.005,33.2,.48],
  aerial:[[-24,279,252],[9,3,62]],home:[[-29,23,81],[0,11.9,0]],span:91.4,shadow:105,
  detail:'Serpent columns',close:[[-6,26.3,19],[0,26.37,5.1]],near:[[-8,1.58,41],[-4.4,2.1,30]],
  tag:'Maya',period:'9th to 12th centuries',
  intro:'The north stair leads to a doorway guarded by two stone serpents. Their heads rest on the terrace and their tails curl up to support the lintel.',
  caveat:'The temple roof reaches about 30 m. The carvings add another metre. We cannot tell how much paint and plaster survived in 1500.'},
 {id:'pisa',name:'Tower of Pisa',place:'Pisa',region:'Tuscany',coords:[10.3966,43.723],
  height:56,width:15.5,breadth:'lower drum',horizon:144,sky:'clouds',
  light:[.78,.92,.54],figure:[1.6,0,9.9,-.48],
  aerial:[[102.74,94,-102.04],[25.12,6,97.5]],home:[[81,17,42],[1.55,26.7,-.95]],span:24,shadow:71,
  detail:'Belfry',close:[[9,53,17],[3,51,-1]],near:[[3,1.59,19],[.26,3.5,7.2]],
  tag:'Republic of Pisa',period:'1173 to the 14th century',
  intro:'Look along the six open galleries. As the ground shifted, the masons adjusted the tilt of the new stonework. Their corrections gave the tower a slight curve.',
  caveat:'The model gives the base a southward lean of about 4½°. The angle in 1500 is an estimate.'},
 {id:'giza',name:'Great Pyramid',place:'Giza',region:'Egypt',coords:[31.1342,29.9792],
  height:138,width:230,breadth:'original base',horizon:740,sky:'clear',
  light:[-.96,.67,.34],figure:[-6.1,0,119,.74],
  aerial:[[-385,435,-875],[244,35,-302]],home:[[90,80,358],[0,53,0]],span:388,shadow:365,
  detail:'North entrance',close:[[-17,15.3,139],[-6,14.2,101.5]],near:[[-10,1.63,128],[-6,2.6,115]],
  tag:'Mamluk Egypt',period:'26th century BC',
  intro:'The lowest row of blocks stands almost 1.5 m high. Near the summit some rows measure barely half a metre. Smooth limestone once covered the stepped surface.',
  caveat:'The height follows a survey published in 1883. We do not know how much stone the summit lost between 1500 and the survey.'},
 {id:'delhi',name:'Qutb Minar',place:'Delhi',region:'North India',coords:[77.185248,28.524355],
  height:76,width:14.32,breadth:'base diameter',horizon:152,sky:'clear',
  light:[-.82,.82,.66],figure:[2,0,9.2,-.52],
  aerial:[[-190,192,143],[25,7,53]],home:[[-52,37,116],[0,36.2,0]],span:23,shadow:92,
  detail:'First balcony',close:[[8,22,18],[0,27,2]],near:[[1,1.59,18],[.13,3.36,6.5]],
  tag:'Delhi Sultanate',period:'12th to 14th centuries',
  intro:'Below the first balcony, twelve rounded ribs alternate with twelve sharp ridges. The next storey has only rounded ribs. Above the second balcony every rib comes to a point.',
  caveat:'The height includes a small dome that fell in an earthquake in 1803. Its shape is uncertain.'},
 {id:'kyoto',name:'Golden Pavilion',place:'Kyoto',region:'Japan',coords:[135.72936,35.0394],
  height:14,width:11.7,breadth:'main post grid',horizon:61,sky:'clouds',
  light:[-.79,.48,.81],figure:[1.3,.72,4.7,.35],
  aerial:[[23,39,31],[0,3,6]],home:[[-14.6,4.15,27.6],[-1.26,5.76,0]],span:27,shadow:32,
  detail:'Upper pavilion',close:[[-8.8,9.3,12],[-.35,9.31,0]],near:[[3.5,2.28,11],[.33,2.32,3.1]],
  tag:'Muromachi Japan',period:'Late 14th century',
  intro:'The small roof on the left shelters a platform over the pond. In 1485 the former shogun Ashikaga Yoshimasa stopped there to wash his hands before going upstairs.',
  caveat:'The shape follows drawings made before the fire of 1950. How much of the pavilion gleamed with gold in 1500 is uncertain.'},
 lalibela,jerusalem,tonga,
 ...additions.map(({site})=>({...site,reference:true}))
]
export const siteById=Object.fromEntries(sites.map(s=>[s.id,s]))
export const fmt=n=>'≈ '+n+' m'

export const figureId=site=>site.reference?'person-reference':'person-'+site.id
