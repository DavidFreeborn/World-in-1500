// The output and this geographical selection are licensed GPL-3.0.
// See public/atlas/README.txt for the edition, licence and source.
import fs from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {geoEqualEarth,geoPath,geoBounds,geoCentroid,geoContains,geoClipRectangle,geoStream,geoArea} from 'd3-geo'
import {regionNote} from '../src/regionNotes.js'
import {Path2D} from '@napi-rs/canvas'
const path='public/atlas/'
fs.mkdirSync(path,{recursive:true})
const input=path+'world-1500.geojson.gz'
if(!fs.existsSync(input))fs.writeFileSync(input,gzipSync(fs.readFileSync('.cache/territory.geojson'),{level:9}))
// Stable identifiers below 230 refer to source records. Higher identifiers
// name additional, separately selectable areas within the same geography.
const {features:original}=JSON.parse(gunzipSync(fs.readFileSync(input)))
const features=structuredClone(original)
const projection=geoEqualEarth().fitWidth(1440,{type:'Sphere'})
const draw=geoPath(projection).digits(1)
const parts=(id,...ks)=>{
 const polygons=original[id].geometry.coordinates
 return ks.length?ks.map(k=>polygons[k]):polygons
}
const range=(start,end)=>Array.from({length:end-start+1},(_,k)=>start+k)
const group=(start,end)=>range(start,end).flatMap(i=>parts(i))
function assign(id,...groups){
 features[id]={type:'Feature',geometry:{type:'MultiPolygon',coordinates:groups.flat()}}
}
function append(id,...groups){
 assign(id,features[id].geometry.coordinates,...groups)
}

// Divide very large, culturally mixed shapes into reading areas. The cuts
// are an index to the accounts, never frontiers. Keep holes and islands.
// The four source geometries cut here do not cross the antimeridian.
function section(id,west,east,south=-89,north=89){
 const polygons=[]
 let rings,ring
 geoStream(original[id],geoClipRectangle(west,south,east,north)({
   polygonStart(){rings=[]},
   lineStart(){ring=[]},
   point(x,y){ring.push([x,y])},
   lineEnd(){
     if(ring.length<3)return
     ring.push(ring[0])
     rings.push(ring)
   },
   polygonEnd(){if(rings.length)polygons.push(rings)}
 }))
 return polygons
}

// Europe and the Mediterranean
assign(12,parts(12,1),parts(170))
assign(233,parts(12,0)) // Gaelic and Anglo-Irish lordships
assign(200,parts(200,...range(4,13),...range(18,25),...range(27,31),35),parts(140))
append(13,parts(200,0,1,2,3,26,32,33,34),group(171,180)) // northern and western isles
append(24,parts(0),parts(42)) // Cyprus and Crete
assign(205,parts(205,0,1,2,...range(4,parts(205).length-1)))
assign(234,parts(205,3)) // mainland Kingdom of Naples
assign(225,parts(225,14,17,18)) // Euboea, Anatolia, Balkans
assign(231,parts(225,15,16,19,20,21))
assign(232,parts(225,...range(0,13)))
assign(244,parts(34)) // Suceava and the Moldavian heartland
assign(267,parts(34),parts(219))
append(218,parts(215),parts(216))

// Asia and the Pacific
append(213,parts(100)) // Chukchi Peninsula on both sides of the date line
assign(236,section(202,60,94))
assign(202,section(202,94,119))
assign(235,section(202,119,145))
append(60,parts(57))
assign(243,parts(63))
assign(262,parts(63),parts(64),parts(68),parts(71))
append(68,parts(64)) // Puri lies beyond the source's Odisha polygon
append(71,parts(64)) // the source includes Tripura in Bengal
assign(255,parts(71),parts(76)) // Mrauk U actually lies within 76
assign(241,parts(70))
append(210,parts(208))
assign(256,parts(208)) // separate the Mandu and Ahmadnagar courts
assign(242,parts(211))
assign(263,parts(211))
assign(2,parts(187)) // more detailed coastline of Taiwan
assign(1,parts(1,...range(0,parts(1).length-1).filter(k=>k!==3)),parts(185),parts(186),parts(188))
append(163,parts(1,3)) // Hokkaido
assign(193,group(190,194))
assign(30,parts(30,0,1))
assign(238,parts(31,14),parts(30,2)) // western Borneo outside Melaka
assign(239,parts(31,0,9))
assign(31,parts(31,3,13))
assign(237,parts(31,4,6,8,10))
assign(240,parts(31,2))
assign(257,parts(31,5,7,12))
append(15,parts(31,1,11))

// Africa
append(9,parts(19)) // the central highlands within Madagascar
assign(56,parts(56,1)) // the other part is Bioko, far from Lake Chad
append(54,parts(53)) // Senegambia and the upper Niger beneath the Mali tint
assign(248,section(162,-18,0))
assign(162,section(162,0,31))
append(167,section(162,31,54))
assign(246,section(169,4,46,-25,-10),parts(168))
assign(245,section(169,28,46,-10,12))
assign(169,section(169,4,28,-10,12),parts(56,0))

// The Americas
append(122,parts(99))
assign(85,parts(85),group(87,90))
append(153,parts(86))
append(119,parts(91),parts(93))
append(155,parts(110),parts(111))
append(154,parts(112))
append(144,parts(159))
append(104,parts(116))
assign(250,parts(78))
append(3,parts(7),parts(8))
append(228,parts(229))
assign(124,parts(4),parts(16),group(124,136),parts(150,0))
assign(150,parts(150,1))
assign(82,section(82,-100,-77))
assign(252,section(82,-77,-60))
assign(253,section(82,-60,-30,-35,1))
assign(254,section(82,-60,-30,1))
append(149,parts(227))

// Lettering priority is determined by the minimum width and then row order.
// Id, atlas title, shorter lettering, colour, text reference, anchor, map width.
const states=[
 [75,'Ming China','Ming',0,29,[112,33]],
 [78,'Aztec Triple Alliance','Aztec',1,1,[-99.2,19.4],1100],
 [81,'Inca Empire','Inca',3,5,[-73,-14]],
 [220,'Grand Principality of Moscow','Muscovy',1,20,[44,59]],
 [52,'Songhai Empire','Songhai',0,8,[-3,16]],
 [225,'Ottoman Empire','Ottoman',2,21,[33,40]],
 [41,'Mamluk Sultanate','Mamluks',4,7,[30,26]],
 [61,'Aq Qoyunlu','Aq Qoyunlu',0,22,[50,34]],
 [34,'Poland and Lithuania under separate rulers','Poland · Lithuania',3,null,[25.2,52.8],1380],
 [204,'Timurid realms','Timurids',4,23,[63,35],1160],
 [83,'Holy Roman Empire','Holy Roman Empire',2,17,[10,50],2200],
 [70,'Vijayanagara Empire','Vijayanagara',3,25,[77,14.6],1380],

 [44,'Ethiopian Empire','Ethiopia',1,null,[38.5,10],1300],
 [200,'Kalmar Union','Kalmar Union',4,null,[16.3,61],1470],
 [53,'Mali Empire','Mali',1,null,[-9.8,12.7],1510],
 [21,'Kingdom of Kongo','Kongo',2,10,[14,-7],920],
 [211,'Kingdom of Ayutthaya','Ayutthaya',1,26,[100.57,14.3],1660],
 [63,'Delhi Sultanate','Delhi',1,24,[78,28],1900],
 [23,'Kingdom of France','France',4,16,[2.5,47],1740],
 [1,'Japan under the Ashikaga','Japan',3,31,[137,36],1300],
 [37,'Crown of Castile','Castile',0,14,[-5,40],1800],
 [164,'Crimean Khanate','Crimea',1,null,[34.1,45.3],2180],
 [64,'Bengal Sultanate','Bengal',2,null,[89,24],1960],
 [40,'Hafsid Sultanate','Hafsids',1,null,[10,34],2100],
 [38,'Wattasid Morocco','Wattasids',3,6,[-5,34],2280],
 [39,'Zayyanid Sultanate','Zayyanids',2,null,[2,35],3200],
 [12,'Kingdom of England','England',1,15,[-2,53],2200],
 [13,'Kingdom of Scotland','Scotland',3,null,[-4,57],2600],
 [14,'Kingdom of Portugal','Portugal',3,13,[-8,39.5],3200],
 [35,'Kingdom of Hungary','Hungary',4,null,[19.4,47],2900],
 [205,'Crown of Aragon','Aragon',2,null,[.3,41.5],3200],
 [66,'Joseon Korea','Joseon',4,30,[127.5,37],2100],
 [43,'Sultanate of Adal','Adal',3,null,[43,11],2800],
 [74,'Đại Việt','Đại Việt',4,null,[105.6,20.5],2400],
 [49,'Kingdom of Benin','Benin',3,9,[5.7,6.4],1940],
 [30,'Sultanate of Melaka','Melaka',4,27,[102.2,2.2],1950],
 [22,'Cambodia','Cambodia',3,null,[104.8,12],2660],
 [207,'Sultanate of Bijapur','Bijapur',4,null,[76,17],3200],
 [208,'Sultanate of Ahmadnagar','Ahmadnagar',0,null,[74.74,19.1],3750],
 [77,'Kingdom of Hanthawaddy','Pegu',3,null,[96,17],3450],
 [24,'Republic of Venice','Venice',1,19,[12,45.5],3750],
 [18,'Papal States','Papal States',0,null,[13,43],4100],
 [36,'Kingdom of Navarre','Navarre',1,null,[-1.6,42.6],4800],
 [222,'Pskov Republic','Pskov',2,null,[28.4,57.7],3620]
]
const cultures=[
 [155,'Peoples of the Great Plains','Great Plains',null,null,[-102,42]],
 [149,'Peoples of Amazonia','Amazonia',null,null,[-59,-5]],
 [142,'Aboriginal peoples of Australia','Aboriginal Australia',null,null,[134,-25]],
 [65,'Tibet and the Himalayas','Tibet',null,null,[89,32]],
 [201,'Thule Inuit communities','Thule',null,null,[-89.96,68.38]],
 [47,'Communities of the Zimbabwe Plateau','Zimbabwe Plateau',null,12,[30.5,-20],870],
 [151,'Peoples of the Pampas and Patagonia','Pampas',null,null,[-64,-36]],
 [144,'Subarctic woodland peoples','Subarctic woodlands',null,null,[-92,54],1100],
 [153,'Peoples of the Northwest Coast','Northwest Coast',null,null,[-126.64,51.45],1300],
 [25,'Swahili coast','Swahili coast',null,11,[38.8,-4.58],1260],
 [80,'Maya polities of the Yucatán peninsula','Maya',null,3,[-88.85,20.4],1280],

 [212,'Sámi communities','Sámi',null,null,[24,69],1200],
 [163,'Ainu communities','Ainu',null,null,[143,44],1380],
 [10,'Māori communities','Māori',null,null,[173.25,-41.54],900],
 [137,'Hawaiian chiefdoms','Hawaiʻi',null,null,[-155.63,19.76],1000],
 [20,'Mossi kingdoms','Mossi',null,null,[-1,12],2480],
 [55,'Hausa city-states','Hausa',null,null,[8,12],1400],
 [79,'Mixtec and Zapotec polities of Oaxaca','Oaxaca',null,null,[-97,17],3500],
 [95,'Mi’kma’ki','Mi’kma’ki',null,null,[-62.71,45.38],1820],
 [143,'Aboriginal peoples of Tasmania','Tasmania',null,null,[147,-42],2250],
 [145,'Northern Athabaskan peoples','Athabaskan',null,null,[-124,59],2100],
 [154,'Peoples of the Plateau','Plateau',null,null,[-118,48],1800],
 [119,'Tlingit communities','Tlingit',null,null,[-136,58],2600],
 [224,'Rapa Nui','Rapa Nui',null,null,[-109.3,-27.1],1300],
 [223,'Islands of the Tongan maritime network','Tonga',null,34,[-175.13,-21.2],1600]
]

const furtherAreas=[
 [5,'Taíno chiefdoms and Spanish settlements on Hispaniola','Hispaniola',null,4,[-71.34,18.92],2300],
 [116,'Purépecha kingdom','Purépecha',4,2,[-101.57,19.62],3110,[5.7,5.5]],
 [193,'Kingdom of Ryukyu','Ryukyu',1,32,[127.72,26.22],2390],
 [2,'Indigenous communities of Taiwan','Taiwan',null,null,[120.95,23.68],2640],
 [3,'Taíno communities and their neighbours in the Greater Antilles','Greater Antilles',null,null,[-78.65,21.6],1700],
 [6,'Communities of the Philippine islands','Philippines',null,null,[123.34,13.08],1660],
 [9,'Highland and coastal communities of Madagascar','Madagascar',null,null,[46.84,-19.02],1590],
 [15,'Peoples of New Guinea and neighbouring islands','New Guinea',null,null,[141.5,-5.49],1280],
 [26,'Li communities and their neighbours on Hainan','Hainan',null,null,[109.69,19.14],3790],
 [28,'Kingdoms of Sri Lanka','Sri Lanka',null,null,[80.74,7.65],2060],
 [29,'Samudra-Pasai and the ports of northern Sumatra','Pasai',null,null,[96.3,5],3420],
 [31,'Java and Bali','Java · Bali',null,null,[110.65,-7.39],1570],
 [32,'Georgian kingdoms of the Caucasus','Georgia',null,null,[42.78,42.45],3000],
 [33,'Livonia and Prussia','Livonia · Prussia',null,null,[24,56.89],3300],
 [45,'Nubian communities of the Middle Nile','Nubia',null,null,[33.04,17.46],2910],
 [46,'Alwa and the rise of Sennar','Blue Nile',null,null,[33.1,14.3],2140],
 [48,'Mbundu kingdoms of the Kwanza valley','Ndongo',null,null,[15.96,-9.68],3360],
 [50,'Kingdom of Oyo','Oyo',0,null,[4.1,8.84],2960],
 [51,'Akan communities and the gold trade','Akan',null,null,[-1.75,5.65],2780],
 [54,'Senegambia and the upper Niger','Senegambia',null,null,[-14.34,13.92],1640],
 [56,'Kingdom of Bornu','Bornu',4,null,[12.75,13.54],1350],
 [57,'Tahirid Yemen','Tahirids',3,null,[44.75,14.33],2680,[10,9]],
 [58,'Hadramawt and Dhofar','Hadramawt',null,null,[51.2,17.09],2300],
 [59,'Oman and the Gulf coast','Oman',null,null,[56.2,23.6],2090],
 [60,'Communities of inland Arabia','Arabia',null,null,[45.9,23.57],1060],
 [62,'Sindh and Balochistan','Sindh · Balochistan',null,null,[67.8,27],2680],
 [67,'Rajput kingdoms and their neighbours','Rajput kingdoms',null,null,[73.28,26.2],2620],
 [68,'Gajapati kingdom of Odisha','Gajapatis',3,null,[85.25,20.22],3440,[8,7]],
 [69,'Gujarat Sultanate','Gujarat',2,null,[72.05,22],2480],
 [71,'Kingdom of Tripura','Tripura',0,null,[91.49,23.53],4320,[4.1,6.8]],
 [72,'Cham communities of Panduranga','Champa',null,null,[108.26,11.3],3410],
 [73,'Kingdom of Lan Xang','Lan Xang',2,null,[102.9,19.31],3200],
 [76,'Ava and the northern uplands','Ava · Uplands',null,null,[96.23,23.88],2330],
 [82,'Central American communities and chiefdoms','Central America',null,null,[-85.29,12.54],2040],
 [84,'Canary Islands under Castilian rule','Canaries',0,null,[-15.6,28.09],2500],
 [85,'Unangax̂ communities of the Aleutian Islands','Aleutian Islands',null,null,[-164.35,54.8],1820],
 [92,'Alutiiq communities of the Kodiak archipelago','Kodiak',null,null,[-153.67,57.4],2950],
 [104,'Communities of northern Mexico','Northern Mexico',null,null,[-105.8,27.95],1450],
 [105,'Calusa and other communities of Florida','Florida',null,null,[-81.62,27.8],2350],
 [106,'Hopi villages and the Little Colorado valley','Little Colorado',null,null,[-111.38,34.7],2900],
 [107,'Pueblo communities of the Rio Grande valley','Rio Grande',null,null,[-106.1,35.55],2380],
 [108,'Southeastern towns and chiefdoms','Southeastern towns',null,null,[-82.27,34.5],2100],
 [109,'Communities of the lower Columbia and Pacific coast','Lower Columbia',null,null,[-122.44,45.32],2500],
 [113,'Communities of the lower Mississippi valley','Lower Mississippi',null,null,[-89.52,32.37],2780],
 [114,'Communities of the mid-Atlantic coast','Chesapeake',null,null,[-77.66,38.4],2220],
 [115,'Texas plains and woodlands','Texas plains',null,null,[-98.7,31.3],2680],
 [117,'Peoples of the northeastern woodlands','Northeast',null,null,[-71.6,43.2],2450],
 [118,'Coastal California and the Baja California peninsula','California',null,null,[-119.4,35.83],2000],
 [120,'Iroquoian communities of the St Lawrence valley','St Lawrence',null,null,[-73.82,47.24],2390],
 [121,'Huron-Wendat villages and the Great Lakes','Great Lakes',null,null,[-79.66,44.4],2050],
 [122,'Peoples of Alaska','Alaska',null,null,[-156.67,64.2],980],
 [124,'Communities of the Lesser Antilles','Lesser Antilles',null,null,[-61.4,15.4],2480],
 [138,'Beothuk communities of Newfoundland','Beothuk',null,null,[-55.82,48.75],2110],
 [139,'Innu communities of Labrador','Innu',null,null,[-60.56,53.24],2140],
 [141,'Swiss Confederation','Swiss cantons',1,null,[8.1,46.88],4100],
 [146,'Peoples of the Gran Chaco and Paraná basin','Gran Chaco',null,null,[-58.15,-23.39],1350],
 [147,'Canoe peoples of the southern archipelagos','Tierra del Fuego',null,null,[-69.9,-54.06],1470],
 [148,'Mapuche communities of southern Chile','Mapuche',null,null,[-72.12,-38.31],1580],
 [150,'Communities of the Caribbean coast of Venezuela','Pearl Coast',null,null,[-66.52,9.82],2090],
 [152,'Communities of the Great Basin','Great Basin',null,null,[-115.71,40.9],1930],
 [156,'Peoples of the upper Mississippi valley','Upper Mississippi',null,null,[-89.59,41.9],1770],
 [157,'Communities of the Colorado Plateau','Colorado Plateau',null,null,[-110.2,37.7],2620],
 [158,'Dene communities and their northern neighbours','Dene',null,null,[-115.43,63.7],1450],
 [160,'Communities of Nunavik','Nunavik',null,null,[-71,56.65],1650],
 [161,'Communities of the Cape and southern African interior','Southern Africa',null,null,[23.5,-27],1220],
 [162,'Communities of the central Sahel and savannas','Central savannas',null,null,[17.33,8.04],1210],
 [165,'Duchy of Brittany','Brittany',1,null,[-3.12,48.12],4400],
 [166,'The Sahara and the southern Maghreb','Sahara',null,null,[4.4,23.84],640],
 [167,'Somali coast and the Horn of Africa','Somali coast',null,null,[44.71,4.13],1370],
 [169,'Communities of the Congo Basin and neighbouring forests','Congo Basin',null,null,[21.59,-3.42],710],
 [202,'Mongol communities of the eastern steppe','Mongol steppe',null,null,[105.4,46.8],800],
 [203,'Communities of the Altai and upper Ob','Altai · Upper Ob',null,null,[86,55.44],1830],
 [206,'Bahmani court at Bidar','Bidar',3,null,[77.66,17.75],4980],
 [209,'Golconda and the eastern Deccan','Golconda',null,null,[79.88,17.12],3850],
 [210,'Gond kingdoms and central India','Central India',null,null,[80.24,21.91],2310],
 [213,'Peoples of northern and eastern Siberia','Siberia',null,null,[113,65.8],650],
 [214,'Kazakh and Uzbek communities of the steppe','Central steppe',null,null,[66,49.3],1200],
 [217,'Principality of Ryazan','Ryazan',2,null,[39.55,54.57],4750],
 [218,'Khanates and communities of the Volga','Volga khanates',null,null,[47.66,51.28],1710],
 [221,'Khanate of Sibir','Sibir',0,null,[72.1,58.63],1400],
 [228,'Lucayan communities of the Bahamas and Turks and Caicos','Lucayan Islands',null,null,[-76.24,24.77],2430],
 [231,'Knights of St John on Rhodes','Rhodes',3,null,[27.94,36.21],4800],
 [232,'Island lordships of the Cyclades','Cyclades',null,null,[25.48,37.09],4950],
 [233,'Lordships of Ireland','Ireland',null,null,[-8.05,53.36],2300],
 [234,'Kingdom of Naples','Naples',4,null,[15.2,40.77],4200],
 [235,'Jurchen communities and their neighbours','Jurchen lands',null,null,[127.7,47.9],1540],
 [236,'Cities and oases from Samarkand to the Tarim Basin','Oasis towns',null,null,[81,40.52],1570],
 [237,'Timor and the Lesser Sunda Islands','Timor',null,null,[123.9,-9.61],1860],
 [238,'Peoples and ports of Borneo','Borneo',null,null,[114.64,0.62],1320],
 [239,'Sumatra and the Minangkabau highlands','Sumatra',null,null,[101.68,-1.44],1700],
 [240,'Communities of Sulawesi','Sulawesi',null,null,[120.75,-2.7],2360],
 [241,'Southern India and the Malabar coast','Malabar coast',null,null,[75.97,11.15],2810],
 [242,'Kingdom of Lanna','Lanna',4,null,[98.99,18.79],3470,[7,8.5]],
 [243,'Kashmir Sultanate','Kashmir',0,null,[74.8,34.08],2860,[8.5,6.8]],
 [244,'Moldavia','Moldavia',2,null,[27.34,47.26],3320,[6.3,6.6]],
 [245,'Communities of the African Great Lakes','Great Lakes',null,null,[31.5,-1.36],1510],
 [246,'Communities of the Zambezi valley','Zambezi',null,null,[25.8,-14.15],1750],
 [248,'Communities of the upper Guinea coast','Upper Guinea',null,null,[-10.95,8.59],2150],
 [250,'City-states and markets of central Mexico','Central Mexico',null,null,[-97.13,18.89],3350],
 [252,'Northern Andes and the Orinoco basin','Northern Andes',null,null,[-73.34,5.1],1730],
 [253,'Communities of eastern Brazil','Eastern Brazil',null,null,[-43.87,-12.82],995],
 [254,'Communities of the Guianas','Guianas',null,null,[-55.58,4.9],1720],
 [255,'Kingdom of Arakan','Arakan',1,null,[93.19,20.59],3450,[5,9]],
 [256,'Sultanate of Malwa','Malwa',4,null,[75.42,22.33],3850,[7,7]],
 [257,'Island communities of Maluku','Maluku',null,null,[127.75,1.43],1830],
 [262,'Northern India and the plains of the Ganges','Ganges plain',null,null,[83.53,25.41],2400],
 [263,'River valleys of northern and central Thailand','River valleys',null,null,[99.19,16.93],3120],
 [267,'Lands between the Baltic and the Black Sea','Dnieper',null,null,[31.68,49.18],2770]
]
// Fading tints are visual cues to the heartlands. Neither the width of
// the fade nor its centre represents a measured extent of sovereignty.
const focus={34:[39,17],53:[15,16],63:[26,21],64:[7.5,13],70:[10,14],78:[3,4],208:[8,8],211:[12,16]}
const areas=[...states,...cultures,...furtherAreas]
// Draw and hit-test local histories beneath their political heartlands.
const order=([id,,,c,,,,mask])=>c==null?0:(mask||focus[id])?2:1
const items=areas.sort((a,b)=>order(a)-order(b)).map(([id,name,label,c,entry,point,min=0,mask=focus[id]])=>{
 const f=features[id],d=draw(f)
 const area=geoArea(f)
 if(!d||!name||!label||!(area>0&&area<1))throw Error('Bad geometry '+id+' ('+area+')')
 const [x,y]=projection(point||geoCentroid(f)).map(n=>+n.toFixed(2))
 const row={id,name,label,c,entry,x,y,min,d,focus:mask}
 const note=regionNote(row)
 if(!note?.text||!note.source||new URL(note.url).protocol!=='https:')throw Error('Missing evidence for '+id)
 return row
})
for(const field of ['id','name'])if(new Set(items.map(row=>row[field])).size!==items.length)throw Error('Duplicate '+field)
// A reader sent to an anchor should land inside the corresponding shape,
// including on small islands and underneath the masked political overlays.
const topFirst=items.map(row=>({...row,path:new Path2D(row.d)})).reverse()
for(const {id,x,y} of items){
 const hit=topFirst.find(r=>(!r.focus||Math.hypot((r.x-x)/r.focus[0],(r.y-y)/r.focus[1])<1)&&r.path.isPointInPath(x,y,0))
 if(hit?.id!==id)throw Error('Map anchor for '+id+' lands on '+hit?.id)
}
// Check the actual projected masks against a few known counterexamples.
// A local history or a label alone cannot correct an overextended tint.
function shaded(id,point){
 if(!geoContains(features[id],point))return false
 const {x,y,focus}=items.find(row=>row.id===id)
 if(!focus)return true
 const [px,py]=projection(point)
 return Math.hypot((px-x)/focus[0],(py-y)/focus[1])<1
}
for(const [id,inside,outside] of [
 [34,[[19.94,50.06],[25.27,54.69]],[[26.25,47.66]]], // Kraków, Vilnius / Suceava
 [63,[[77.18,28.52]],[[74.8,34.08]]], // Delhi / Srinagar
 [64,[[88.14,24.97]],[[91.49,23.53]]], // Gaur / Udaipur, Tripura
 [70,[[76.47,15.31]],[[75.78,11.25]]], // Vijayanagara / Kozhikode
 [78,[[-99.13,19.44],[-98.88,19.51]],[[-98.23,19.31]]], // Tenochtitlan, Texcoco / Tlaxcala
 [68,[[85.82,19.82]],[[88.14,24.97]]], // Puri / Gaur
 [71,[[91.49,23.53]],[[93.19,20.59]]], // Tripura / Mrauk U
 [116,[[-101.57,19.62]],[[-99.13,19.44]]], // Tzintzuntzan / Tenochtitlan
 [208,[[74.74,19.1]],[[75.42,22.33]]], // Ahmadnagar / Mandu
 [242,[[98.99,18.79]],[[100.57,14.36]]], // Chiang Mai / Ayutthaya
 [243,[[74.8,34.08]],[[77.18,28.52]]], // Srinagar / Delhi
 [244,[[26.25,47.66]],[[25.27,54.69]]], // Suceava / Vilnius
 [255,[[93.19,20.59]],[[91.49,23.53]]], // Mrauk U / Tripura
 [256,[[75.42,22.33]],[[74.74,19.1]]], // Mandu / Ahmadnagar
 [211,[[100.57,14.36]],[[98.99,18.79]]], // Ayutthaya / Chiang Mai
 [225,[[28.97,41.02],[23.72,37.98]],[[27.9,36.2],[25.48,37.09]]] // Constantinople, Athens / Rhodes, Naxos
]){
 for(const point of inside)if(!shaded(id,point))throw Error('Missing tint for '+id+' at '+point)
 for(const point of outside)if(shaded(id,point))throw Error('Excess tint for '+id+' at '+point)
}
fs.writeFileSync(path+'regions.json',JSON.stringify(items))
const regions=items.filter(r=>r.c==null).length
console.log(items.length+' areas, including '+(items.length-regions)+' political entries and '+regions+' regions')
