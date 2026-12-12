// A point locates a community or seat of power, never the centre of a territory.
// "at" is the suggested minimum width of the *whole map* in CSS pixels.
// It controls legibility only. The full list is always available, even at world scale.
const met = 'Metropolitan Museum of Art', unesco = 'UNESCO', iranica = 'Encyclopaedia Iranica'
const heritage = id=>'https://whc.unesco.org/en/list/'+id
const article = slug=>'https://www.iranicaonline.org/articles/'+slug+'/'

export const regions = [
 ['Americas',[
  {name:'Pecos Pueblo',seat:'P’aékilâ',coords:[-105.69,35.55],side:'e',at:570,
   text:'During the 1400s people from dozens of smaller pueblos came together on this ridge. An open field beside their multi-storey stone homes gave traders from the Plains and the Rio Grande valley a place to meet.',
   source:'US National Park Service',url:'https://www.nps.gov/peco/learn/historyculture/pecospueblo.htm'},
  {name:'Aztec Triple Alliance',label:'Aztec Empire',seat:'Tenochtitlan',coords:[-99.13,19.44],side:'w',at:0,
   text:'Tenochtitlan, Texcoco and Tlacopan formed the alliance. By 1500 the Mexica of Tenochtitlan dominated it. Many conquered cities kept their own rulers and sent regular tribute to the victors.',
   source:met,url:'https://www.metmuseum.org/toah/ht/08/canm.html'},
  {name:'Purépecha kingdom',label:'Purépecha',seat:'Tzintzuntzan',coords:[-101.57,19.62],side:'w',at:2550,
   text:'From a hillside overlooking Lake Pátzcuaro, the Purépecha governed territory stretching as far as the coast. Tzintzuntzan was their last capital before the Spanish conquest.',
   source:'Mexico’s National Institute of Anthropology and History',url:'https://lugares.inah.gob.mx/es/pagina-de-elemento/2375'},
  {name:'Itza Maya',seat:'Nojpetén',coords:[-89.88,16.93],side:'e',at:980,
   text:'The Itza established their capital, Nojpetén, on an island in Lake Petén Itzá. Researchers used early accounts alongside archaeological evidence to identify the island. The town of Flores occupies it today.',
   source:'Jones, Rice and Rice in American Antiquity',url:'https://www.cambridge.org/core/journals/american-antiquity/article/abs/location-of-tayasal-a-reconsideration-in-light-of-peten-maya-ethnohistory-and-archaeology/22D9CDE528104B158B131CC84DD085E4'},
  {name:'Spanish colony on Hispaniola',label:'Santo Domingo',seat:'Santo Domingo',coords:[-69.88,18.47],side:'n',at:1490,
   text:'The Taíno had long governed chiefdoms on Hispaniola. In 1500 a new Spanish settlement stood on the east bank of the Ozama. The colonial governor moved its institutions across the river in 1502.',
   source:unesco,url:heritage(526),
   also:['Smithsonian','https://americanindian.si.edu/exhibitions/infinityofnations/mesoamerica-caribbean.html']},
  {name:'Inca Empire',seat:'Cusco',coords:[-71.97,-13.53],side:'e',at:0,
   text:'Roads led out from Cusco’s main square to the four regions of Tawantinsuyu, the Inca realm. The city was both the seat of government and the centre of imperial religious life.',
   source:unesco,url:heritage(1459),
   also:['Smithsonian','https://americanindian.si.edu/inkaroad/engineering/activity/great-inka-road.html']}
 ]],
 ['Africa',[
  {name:'Wattasid Morocco',label:'Wattasids',seat:'Fez',coords:[-5,34.06],side:'w',at:1270,
   text:'Fez was home to the Wattasid court and its administration. In the 1490s Morocco’s Jewish communities grew as families expelled from Spain settled in the country.',
   source:'Encyclopaedia Judaica',url:'https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/wattasids'},
  {name:'Mamluk Sultanate',label:'Mamluks',seat:'Cairo',coords:[31.25,30.05],side:'w',at:460,site:'giza',
   text:'Sultan Qaitbay built a funerary complex in Cairo’s Northern Cemetery in the 1470s. He also encouraged senior officials to endow buildings of their own.',
   source:met,url:'https://www.metmuseum.org/essays/the-art-of-the-mamluk-period-1250-1517'},
  {name:'Songhai Empire',label:'Songhai',seat:'Gao',coords:[-0.05,16.27],side:'w',at:0,
   text:'A stepped tower of earth rose over Gao in the 1490s. Known as the Tomb of Askia, it marked the capital of an empire whose rulers controlled much of the trade in salt and gold across the Sahara.',
   source:unesco,url:heritage(1139)},
  {name:'Kingdom of Benin',label:'Benin',seat:'Benin City',coords:[5.62,6.34],side:'w',at:810,
   text:'In the fifteenth century Oba Ewuare fortified the capital with a massive wall. At court, brass casters turned metal acquired through trade into portraits of royal ancestors for palace altars.',
   source:met,url:'https://www.metmuseum.org/art/collection/search/312291'},
  {name:'Kingdom of Kongo',label:'Kongo',seat:'Mbanza Kongo',coords:[14.24,-6.27],side:'w',at:0,
   text:'The kings of Kongo governed from a plateau. Their capital, Mbanza Kongo, grew around the royal residence and the court. A sacred tree and royal burial grounds also stood at the heart of the town.',
   source:unesco,url:heritage(1511)},
  {name:'Sultanate of Kilwa',label:'Kilwa',seat:'Kilwa Kisiwani',coords:[39.52,-8.96],side:'e',at:620,
   text:'Merchants on the island of Kilwa Kisiwani traded gold, pearls and Chinese porcelain across the Indian Ocean. In the Great Mosque, builders set pieces of porcelain into the vaulted roof.',
   source:unesco,url:heritage(144)},
  {name:'Torwa kingdom',label:'Torwa',seat:'Khami',coords:[28.38,-20.16],side:'e',at:940,
   text:'As Great Zimbabwe declined in the fifteenth century, Khami emerged as the Torwa capital. Dry stone walls held up terraces. The ruler’s residence stood on a hill at the northern end of the settlement.',
   source:unesco,url:heritage(365)}
 ]],
 ['Europe and the eastern Mediterranean',[
  {name:'Kingdom of Portugal',label:'Portugal',seat:'Lisbon',coords:[-9.15,38.72],side:'w',at:600,
   text:'In 1496 King Manuel I asked the pope for permission to found a monastery beside the Tagus. Construction of the great Jerónimos monastery at the entrance to Lisbon began just after 1500.',
   source:'Património Cultural, Portugal',url:'https://www.patrimoniocultural.gov.pt/pat_mun/mosteiros-dos-jeronimos-e-torre-de-belem-em-lisboa/'},
  {name:'Crown of Castile',label:'Castile',seat:'Granada, royal residence',coords:[-3.59,37.16],side:'e',at:2400,
   text:'After the conquest of Granada in 1492, the Catholic Monarchs made the Alhambra a royal residence. The Count of Tendilla governed the palace precinct under its own jurisdiction.',
   source:'Council of the Alhambra and Generalife',url:'https://www.alhambra-patronato.es/en/discover/alhambra-y-generalife/history',
   also:['Spanish State Archives','https://pares.cultura.gob.es/ParesBusquedas20/catalogo/autoridad/101403']},
  {name:'Kingdom of England',label:'England',seat:'Westminster',coords:[-0.12,51.5],side:'w',at:790,
   text:'The Palace of Westminster was still a royal residence. The Commons had no permanent chamber and sometimes debated in the chapter house of Westminster Abbey.',
   source:'UK Parliament',url:'https://www.parliament.uk/about/living-heritage/building/palace/estatehistory/the-middle-ages/later-locations-parliament/'},
  {name:'Kingdom of France',label:'France',seat:'Blois, royal residence',coords:[1.33,47.59],side:'w',at:1750,
   text:'The French court travelled between royal residences. At Blois, Louis XII began turning a fortress into a palace in 1498. By 1500 an open arcade ran along the courtyard side of his new wing.',
   source:'Royal Château of Blois',url:'https://en.chateaudeblois.fr/2194-four-architectural-styles.htm'},
  {name:'Holy Roman Empire',seat:'Augsburg, Diet of 1500',coords:[10.9,48.35],side:'n',at:2750,
   text:'Augsburg hosted the imperial assembly, or Diet, in April 1500. King Maximilian I wanted support against France in Milan. Delegates pressed him to share power through a new governing council.',
   source:'Deutsche Biographie',url:'https://www.deutsche-biographie.de/pnd118579371.html'},
  {name:'Republic of Pisa',label:'Pisa',seat:'Pisa',coords:[10.4,43.72],side:'sw',at:1390,site:'pisa',
   text:'Pisa had regained its independence from Florence in 1494. French and Florentine troops laid siege to the city on 29 June 1500. They withdrew on 10 July, leaving breaches in the walls.',
   source:'City of Pisa',url:'https://turismo.pisa.it/node/4313'},
  {name:'Republic of Venice',label:'Venice',seat:'Venice',coords:[12.33,45.44],side:'ne',at:1970,
   text:'The Doge’s Palace housed Venice’s elected head of state and offices of the republic. In 1500 the long rebuilding of the canal wing after the fire of 1483 was still under way.',
   source:'Doge’s Palace, Venice',url:'https://palazzoducale.visitmuve.it/en/building-and-history/'},
  {name:'Grand Principality of Moscow',label:'Muscovy',seat:'Moscow',coords:[37.61,55.75],side:'e',at:490,
   text:'Italian architects helped reshape the Kremlin in the late fifteenth century. Aristotele Fioravanti built the five-domed Cathedral of the Dormition there between 1475 and 1479.',
   source:unesco,url:heritage(545)},
  {name:'Ottoman Empire',label:'Ottomans',seat:'Constantinople',coords:[28.97,41.02],side:'e',at:0,
   text:'Mehmed II took Constantinople, now Istanbul, in 1453. Six years later work began on the palace known today as Topkapı, in the new Ottoman capital.',
   source:met,url:'https://www.metmuseum.org/learn/educators/curriculum-resources/art-of-the-islamic-world/unit-five/chapter-two/the-ottoman-empire'}
 ]],
 ['Western and Central Asia',[
  {name:'Aq Qoyunlu',seat:'Tabriz',coords:[46.3,38.09],side:'e',at:1700,
   text:'Tabriz was about to change hands. In 1501 Ismail defeated the Aq Qoyunlu ruler Alvand, proclaimed himself shah in Tabriz and ordered coins struck in his own name. Safavid rule had begun.',
   source:iranica,url:article('safavids')},
  {name:'Timurid Khorasan',label:'Timurids',seat:'Herat',coords:[62.17,34.33],side:'n',at:985,
   text:'Sultan Husayn Bayqara, himself a poet, supported artists and scholars at Herat. His librarian Mirak recognised the talents of the young painter Bihzad and trained him before he entered the sultan’s service.',
   source:iranica,url:article('hosayn-bayqara')}
 ]],
 ['South and Southeast Asia',[
  {name:'Delhi Sultanate',seat:'Delhi',coords:[77.23,28.67],side:'e',at:0,site:'delhi',
   text:'Sikandar Lodi ruled the sultanate in 1500. Three years later builders repaired cracks in the upper storeys of the Qutb Minar. An inscription above the entrance records the work.',
   source:'Archaeological Survey of India, p. 32',url:'https://upload.wikimedia.org/wikipedia/commons/d/d5/Memoirs_of_the_archaeological_survey_of_India_no.22.pdf#page=47'},
  {name:'Vijayanagara Empire',label:'Vijayanagara',seat:'Vijayanagara, near Hampi',coords:[76.47,15.31],side:'w',at:540,
   text:'The capital spread among rocky hills along the Tungabhadra River. Whole neighbourhoods grew around its temples, with bazaars, homes and tanks to store water.',
   source:unesco,url:heritage(241)},
  {name:'Kingdom of Ayutthaya',label:'Ayutthaya',seat:'Ayutthaya',coords:[100.57,14.36],side:'e',at:970,
   text:'Three rivers encircled the island where the rulers of Siam established this capital in 1350. The same waterways gave merchants a route from the city to the sea.',
   source:unesco,url:heritage(576)},
  {name:'Sultanate of Melaka',label:'Melaka',seat:'Melaka',coords:[102.25,2.21],side:'e',at:440,
   text:'Within about a century a fishing village had become one of the principal ports of the Strait of Malacca. With backing from the Chinese emperor, its rulers kept their independence from Siam.',
   source:'ICOMOS, p. 2',url:'https://whc.unesco.org/archive/advisory_body_evaluation/1223.pdf#page=2'},
  {name:'Sultanate of Ternate',label:'Ternate',seat:'Ternate Island',coords:[127.33,0.79],side:'e',at:1050,
   text:'On this small island in Maluku, Zainal Abidin adopted the title of sultan. Local histories place the succession of his son Bayanullah around 1500. The mark locates the island, as the site of the court is less certain.',
   source:'Rusdiyanto in Aqlam',url:'https://garuda.kemdiktisaintek.go.id/documents/detail/740009'}
 ]],
 ['East Asia',[
  {name:'Ming China',seat:'Beijing',coords:[116.39,39.9],side:'n',at:0,
   text:'The Yongle emperor moved his capital north from Nanjing. Builders raised his new palace in Beijing between 1406 and 1420. The court so closely restricted access that the palace became known as the Forbidden City.',
   source:'Palace Museum, Beijing',url:'https://intl.dpm.org.cn/about_us/126.html'},
  {name:'Joseon Korea',seat:'Hanyang',coords:[127,37.57],side:'n',at:1120,
   text:'King Taejo chose Hanyang, today’s Seoul, as his capital in 1394. The new dynasty built a palace, a shrine to the royal ancestors and altars to the gods of soil and grain.',
   source:'Seoul Museum of History',url:'https://museum.seoul.go.kr/eng/exhibition/permanent/permExhibit.jsp'},
  {name:'Ashikaga shogunate',label:'Ashikaga Japan',seat:'Kyoto',coords:[135.75,35.03],side:'e',at:550,site:'kyoto',
   text:'The Ashikaga shoguns took up residence in Kyoto’s Muromachi district. By 1500 their authority beyond the capital was limited. Provincial lords had grown powerful during decades of conflict.',
   source:met,url:'https://www.metmuseum.org/essays/muromachi-period-1392-1573'},
  {name:'Kingdom of Ryukyu',label:'Ryukyu',seat:'Shuri',coords:[127.72,26.22],side:'e',at:1260,
   text:'The Ryukyu Islands had a royal court of their own at Shuri Castle. King Shō Shin enlarged the castle and improved the nearby port of Naha as overseas trade grew.',
   source:'Shurijo Castle Park',url:'https://oki-park.jp/shurijo/en/info/6466/6467'}
 ]],
 ['Pacific',[
  {name:'Saudeleur dynasty',label:'Saudeleur',seat:'Nan Madol',coords:[158.33,6.84],side:'w',at:660,
   text:'Off the island of Pohnpei, builders used basalt and coral to make more than a hundred artificial islets. The Saudeleur dynasty’s ceremonial centre included palaces, temples and tombs.',
   source:unesco,url:heritage(1503)},
  {name:'Tuʻi Tonga',seat:'Lapaha',coords:[-175.12,-21.18],side:'e',at:0,
   text:'The Tongan chiefs based their court at Lapaha on the edge of a lagoon. Builders moved slabs of limestone and beach rock weighing more than twenty tonnes to face the royal family’s stepped tombs.',
   source:'Clark and colleagues in PNAS',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4115531/'}
 ]]
]

export const centres = regions.flatMap(([,items])=>items)
