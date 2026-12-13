export const site={
 id:'gonbad',name:'Gonbad-e Qabus',place:'Gorgan plain',region:'Iran',coords:[55.169,37.25803],
 height:52.07,width:17,breadth:'across the buttresses',horizon:169,sky:'clear',radius:8.5,
 light:[-.8,.76,.59],figure:[1.3,0,9.36,-.54],figureType:'jerusalem',
 aerial:[[-52,91,58],[0,17,0]],home:[[-21,22.2,89],[0,24.4,0]],span:59,shadow:83,
 detail:'Entrance vault',close:[[-1.74,2.97,12.1],[0,4.11,6.82]],near:[[1.83,1.63,16.1],[0,5.1,7]],
 tag:'Ziyarid monument',period:'1006 or 1007',
 intro:'Ten sharp brick buttresses give this tower the outline of a star. Two bands of writing name Prince Qabus and give the year he ordered the work in both the lunar and solar calendars.',
 caveat:'The tower may have been meant for the prince’s tomb. Excavators found no burial beneath it. The model leaves the inscription panels blank.'
}

const source=(href,title)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${title}</a>`
export const notes=[
 `The inscriptions repeat the same text in raised brick letters. The lunar year 397 and the solar year 375 overlap for less than six months. ${source('https://www.iranicaonline.org/articles/gonbad-e-qabus/gonbad-e-qabus-iii-monument/','Sheila Blair')} places the commission between September 1006 and March 1007.`,
 `The model follows an ${source('https://wcee.nicee.org/wcee/article/WCEE2012_5285.pdf#page=2','engineering study')} that gives 36.14 m for the shaft and 15.93 m for the conical roof. ${source('https://whc.unesco.org/archive/advisory_body_evaluation/1398.pdf#page=2','ICOMOS')} gives 53 m overall. Both measurements exclude the mound beneath the tower.`,
 `Look inside the outer arch for clusters of small niches over the doorway. This form of vaulting became known as muqarnas. The model approximates the cells and the closed door. The opening high in the roof follows the narrow dimensions in ${source('https://whc.unesco.org/uploads/nominations/1398.pdf#page=74','Iran’s survey')}.`
]
