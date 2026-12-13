export const site={
 id:'samarkand',name:'Gur-e Amir',place:'Samarkand',region:'Transoxiana',coords:[66.96925,39.64855],
 height:34,width:15,breadth:'diameter of the dome',horizon:129,sky:'clear',bounds:[8.6,10.6],
 light:[-.74,.846,.796],figure:[2.02,0,11.29,-.531],figureType:'delhi',
 aerial:[[-38,61,45],[0,13.64,0]],home:[[-26.7,15.29,56.8],[0,15.7,0]],span:40.86,shadow:65,
 detail:'Glazed ribs',close:[[-7.7,25.36,10.81],[-3.98,23.8,5.893]],near:[[2.6,1.64,24.7],[0,4.8,9.33]],
 tag:'Timurid mausoleum',period:'1404',
 intro:'Timur built this mausoleum for his grandson Muhammad Sultan. In 1405 Timur too was buried here. Sixty-four ribs of blue tile cover the outer dome, high above a second dome over the burial chamber.',
 caveat:'The model shows the tomb without its courtyard and galleries. A third of the outer dome collapsed around 1905. The tile patterns shown here are estimates.'
}

const source=(href,title)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${title}</a>`
export const notes=[
 `The tomb stood on one side of a courtyard with minarets at the corners. According to ${source('https://www.archnet.org/sites/2127','Archnet')}, Ulugh Beg added a gallery with four vaulted bays in 1424. The model includes the north portal of the tomb but leaves out the gallery and the separate gateway to the courtyard.`,
 `The ${source('https://www.isprs.org/proceedings/XXXII/part5/502_XXXII-part5.pdf#page=3','survey of the double dome')} records thirteen masonry supports between the shells. It also describes the partial collapse and the rebuilding of the dome in 1950. The ${source('https://sam.uz/en/places/gori-amir','Samarkand guide')} puts the height at about 34 m. The ${source('https://arx.novosibdom.ru/node/1621','architectural description in Russian')} gives the outer dome a diameter of 15 m and a height of 12.5 m.`,
 `White and black letters on the cylinder below the dome repeat the words “God is eternal” in angular Kufic script. The model marks the band with plain brick. The star patterns, door panels and window screens suggest the kinds of ornament used here.`
]
