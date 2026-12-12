// The output and this geographical selection are licensed GPL-3.0.
// See public/atlas/README.txt for the edition, licence and source.
import fs from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {geoEqualEarth,geoPath,geoBounds,geoCentroid,geoContains} from 'd3-geo'
const path='public/atlas/'
fs.mkdirSync(path,{recursive:true})
const input=path+'world-1500.geojson.gz'
if(!fs.existsSync(input))fs.writeFileSync(input,gzipSync(fs.readFileSync('.cache/territory.geojson'),{level:9}))
const {features}=JSON.parse(gunzipSync(fs.readFileSync(input)))
const projection=geoEqualEarth().fitWidth(1440,{type:'Sphere'})
const draw=geoPath(projection).digits(1)
const select=(i,test)=>features[i].geometry.coordinates=features[i].geometry.coordinates.filter((coordinates,k)=>test(geoBounds({type:'Polygon',coordinates}).flat(),k))
features[163].geometry.coordinates.push(features[1].geometry.coordinates[3])
select(1,(_,k)=>k!==3) // no claim of shogunal authority over Hokkaido
select(12,(_,k)=>k===1) // the source assigns all Ireland to England
select(205,(_,k)=>k!==3) // Naples was fought over separately
select(200,([lon,lat])=>lon>0||(lon>-26&&lat>61&&lat<68)) // Scandinavia, the Faroes and Iceland
select(30,(_,k)=>k!==2) // no attribution of western Borneo to Melaka
// Keep Euboea, Anatolia and the Balkans. The source assigns Rhodes
// and the central Cyclades to the Ottomans decades too early.
select(225,(_,k)=>[14,17,18].includes(k))
// Order encodes lettering priority. Long names are broken only where necessary.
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
 [40,'Hafsid sultanate','Hafsids',1,null,[10,34],2100],
 [38,'Wattasid Morocco','Wattasids',3,6,[-5,34],2280],
 [39,'Zayyanid sultanate','Zayyanids',2,null,[2,35],3200],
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
 [208,'Sultanate of Ahmadnagar','Ahmadnagar',0,null,[75,20],3750],
 [77,'Hanthawaddy kingdom','Pegu',3,null,[96,17],3450],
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
 [201,'Thule Inuit communities','Thule',null,null,[-90,69]],
 [47,'Communities of the Zimbabwe Plateau','Zimbabwe Plateau',null,12,[30.5,-20],870],
 [151,'Peoples of the Pampas and Patagonia','Pampas',null,null,[-64,-36]],
 [144,'Subarctic woodland peoples','Subarctic woodlands',null,null,[-92,54],1100],
 [153,'Peoples of the Northwest Coast','Northwest Coast',null,null,[-129,52],1300],
 [25,'Swahili coast','Swahili coast',null,11,[40,-5],1260],
 [80,'Maya polities of the Yucatán peninsula','Maya',null,3,[-88.85,20.4],1280],

 [212,'Sámi communities','Sámi',null,null,[24,69],1200],
 [163,'Ainu communities','Ainu',null,null,[143,44],1380],
 [10,'Māori communities','Māori',null,null,[173,-41],900],
 [137,'Hawaiian chiefdoms','Hawaiʻi',null,null,[-156,20],1000],
 [20,'Mossi kingdoms','Mossi',null,null,[-1,12],2480],
 [55,'Hausa city-states','Hausa',null,null,[8,12],1400],
 [79,'Mixtec and Zapotec polities of Oaxaca','Oaxaca',null,null,[-97,17],3500],
 [95,'Mi’kma’ki','Mi’kma’ki',null,null,[-63,46],1820],
 [143,'Aboriginal peoples of Tasmania','Tasmania',null,null,[147,-42],2250],
 [145,'Northern Athabaskan peoples','Athabaskan',null,null,[-124,59],2100],
 [154,'Peoples of the Plateau','Plateau',null,null,[-118,48],1800],
 [119,'Tlingit communities','Tlingit',null,null,[-136,58],2600],
 [224,'Rapa Nui','Rapa Nui',null,null,[-109.3,-27.1],1300],
 [223,'Islands of the Tongan maritime network','Tonga',null,34,[-175,-21.2],1600]
]
// Mask overextended shapes. These soft limits are cartographic extents
// in projected units and do not claim a known frontier or radius of control.
const focus={34:[39,17],53:[15,16],63:[26,21],64:[7.5,13],70:[10,14],78:[3,4],211:[12,16]}
const items=[...states,...cultures].map(([id,name,label,c,entry,point,min=0])=>{
 const f=features[id],d=draw(f)
 if(!d||!f.properties.NAME)throw Error('Bad geometry '+id)
 const [x,y]=projection(point||geoCentroid(f)).map(n=>+n.toFixed(2))
 return {id,name,label,c,entry,x,y,min,d,focus:focus[id]}
})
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
 [211,[[100.57,14.36]],[[98.99,18.79]]], // Ayutthaya / Chiang Mai
 [225,[[28.97,41.02],[23.72,37.98]],[[27.9,36.2],[25.48,37.09]]] // Constantinople, Athens / Rhodes, Naxos
]){
 for(const point of inside)if(!shaded(id,point))throw Error('Missing tint for '+id+' at '+point)
 for(const point of outside)if(shaded(id,point))throw Error('Excess tint for '+id+' at '+point)
}
fs.writeFileSync(path+'regions.json',JSON.stringify(items))
console.log(states.length,cultures.length)
