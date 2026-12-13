import {centres} from './polities.js'
import states from './data/states.js'
import communities from './data/communities.js'
import americas from './data/americas.js'
import history from './data/regionHistory.js'
const commentary={
  ...states,...communities,...americas,...history,
  34:['Brothers ruled Poland and Lithuania separately in 1500. John Albert was king of Poland while Alexander was grand duke of Lithuania. The two territories share a colour because our geographical source gives them a single outline.','Polish constitutional history','https://bip.brpo.gov.pl/pliki/12289971420.pdf#page=73'],
  44:['The churches of Lalibela had already been standing for centuries when the Portuguese embassy reached the Ethiopian highlands in the 1520s.','Francisco Álvares','https://www.gutenberg.org/files/72622/72622-h/72622-h.htm#Page_129'],
  47:['Khami was the centre of Torwa power. The Mutapa state lay closer to the Zambezi. The hatching marks a broad region containing several political traditions.','Metropolitan Museum of Art','https://www.metmuseum.org/ko/toah/ht/08/afa.html'],
  64:['At Gaur, the capital of Bengal, the inscription above the central door of the Small Golden Mosque still names Sultan Alauddin Husain Shah. His name helps date the building to his reign. The letters that gave the exact year have disappeared.','Banglapedia','https://en.banglapedia.org/index.php/Chhota_Sona_Mosque'],
  65:['The Tibetan plateau and the Himalayan valleys were home to many polities. In central Tibet the Gelug school of Buddhism was gaining influence.','Metropolitan Museum of Art','https://www.metmuseum.org/fr/toah/ht/08/ssh.html'],
  78:['The Triple Alliance drew tribute from cities as far away as the Pacific and Gulf coasts. Food, tools and luxuries arrived in Tenochtitlan from across the empire. The colour marks the heartland around the capital.','Metropolitan Museum of Art','https://www.metmuseum.org/de/toah/ht/08/canm.html'],
  211:['Ayutthaya lay on the river plain of the Chao Phraya. Farther north, the kings of Lanna ruled from Chiang Mai. The two kingdoms repeatedly went to war.','UNESCO','https://whc.unesco.org/en/tentativelists/6003/']
}
export function regionNote({id,entry}){
 const note=commentary[id]
 if(!note)return centres[entry]
 const [text,source,url,also]=note
 return {text,source,url,also}
}
