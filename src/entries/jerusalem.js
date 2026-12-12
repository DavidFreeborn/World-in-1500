export const site={
 id:'jerusalem',name:'Dome of the Rock',place:'Jerusalem',region:'Levant',coords:[35.2354,31.778],
 height:39.4,width:49.6,breadth:'across opposite walls',horizon:151,sky:'clear',
 light:[-.72,.79,.65],figure:[2.65,0,30.15,-.34],
 aerial:[[-54,109,85],[0,10,0]],home:[[-31,23,77],[0,16.6,0]],span:61,shadow:88,
 detail:'South portico',close:[[6.7,5.2,37],[.1,4.1,26.1]],near:[[-3.5,1.6,40],[.6,3.7,25]],
 tag:'Mamluk Sultanate',period:'691–92',
 intro:'The Umayyad caliph ʿAbd al-Malik commissioned the shrine. By 1500 the dome had a lead covering, and gold still glinted in the mosaics above the marble panels.',
 caveat:'Ottoman tilers replaced the damaged mosaics in the 16th century. We can only estimate the patterns and how much mosaic survived in 1500.'
}

const ref=(link,title)=>`<a href="${link}" target="_blank" rel="noopener noreferrer">${title}</a>`
export const notes=[
 `Look for the eight columns outside the south door. ${ref('https://tpsalomonreinach.mom.fr/files/original/98d4289bd72b64a33507ac040cb024e147054345.pdf#page=2','Al-ʿUmarī’s fourteenth-century account')} gives their colours, describes a marble basin that caught rainwater and records iron grilles across the windows. Three other entrances had rooms on either side of the passage.`,
 `The octagon follows ${ref('https://commons.wikimedia.org/wiki/File%3AJerusalem._The_Dome_of_the_Rock%2C_or_Qubbat_es-Sakhra_%28from_K._A._C._Creswell_1969%29.png','Creswell’s plan')} and the round arches follow ${ref('https://commons.wikimedia.org/wiki/File%3AJerusalem._The_Dome_of_the_Rock._West_and_south-west_fa%C3%A7ades_when_partly_stripped_in_1873-74_%28from_K._A._C._Creswell_1969%29.png','surveys of the exposed masonry')}. ${ref('https://islamansiklopedisi.org.tr/kubbetus-sahre','Nebi Bozkurt')} records the use of lead in repairs after a fire in 1448 and the embossed copper sheets that Sultan Qaitbay had fitted to the doors. We estimate the height by adding the 4.1 m ornament at the summit to the 35.3 m height of the dome.`,
 `In 1483 the pilgrim ${ref('https://dspace.library.uvic.ca/bitstreams/5a32619f-e1a4-4c6b-ab1a-df2decf2c81a/download#page=41','Felix Fabri')} described palms and olive trees in the mosaics. He saw them from a distance. The design here draws on his account and on vines, vessels and jewels inside the shrine. The patterns on the doors and the patches of missing mosaic are conjectural.`,
 `The model shows the shrine alone. The robe and turban draw on ${ref('https://collections.louvre.fr/en/ark%3A/53355/cl010061588','a painting of Mamluk Damascus')}. Dress in Jerusalem could differ.`
]
