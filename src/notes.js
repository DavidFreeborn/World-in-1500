import {sites} from './sites.js'
import credits from './data/credits.js'
const repo='https://github.com/DavidFreeborn/World-in-1500/blob/main/research/'
const ref=(url,what)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${what}</a>`
const entries={
 chichen:[
   `El Castillo stands above the great plaza at Chichén Itzá. The outer pyramid encloses an earlier one. A recent ${ref('https://doi.org/10.5194/isprs-archives-XLVIII-M-9-2025-1303-2025','survey by Dominique Rissolo and colleagues')} gives the outer base as about 55.5 m square. The nine terraces rise 24 m, with another 6 m for the temple.`,
   `The four flights follow the account of 91 steps on each side. ${ref('https://arqueologiamexicana.mx/mexico-antiguo/el-castillo-de-chichen-itza','Excavators in the 1920s and 1930s')} reshaped the stairs. We cannot recover the precise profile or condition of all four sides in 1500. The model shows a relatively intact exterior. The doorway includes simplified heads and upturned tails based on ${ref('https://doi.org/10.15184/aqy.2025.10223','a digital match between the serpent columns and displaced fragments')}. We do not know when the pieces broke away.`,
   `Was the stone bare? ${ref('https://www.mesoweb.com/Simposio/pdf/33/Gonzalez_de_la_Mata_et_al.2020.pdf#page=4','Early observers')} recorded thick stucco on the upper columns and door jambs. ${ref('https://pages.ucsd.edu/~gbraswel/docs/InformeChichenItza2009UCSD_opt.pdf#page=118','Excavators found a red stucco floor')} by the east stair. The floor tells us little about the colour of the walls. Use <b>Possible finish</b> to see how different amounts of surviving plaster would change the view. All three finishes are conjectural.`,
   `The cotton mantle and sandals draw on ${ref('https://amatl.com.mx/cronista/diego-de-landa','Diego de Landa’s later account of Yucatán')}. His account is a colonial source written decades after 1500.`
 ],
 pisa:[
   `Pisa was fighting to remain independent of Florence. In the summer of 1500 ${ref('https://www.turismo.pisa.it/node/4313','French and Florentine troops besieged the city')}. By then the cathedral’s bell tower had been leaning for centuries.`,
   `The model stands about 56 m above ground. ${ref('https://doi.org/10.3989/mc.2000.v50.i259.396','The engineering section')} shows why a measurement that includes the foundations is greater. The base leans about 4½° south in the model. We estimated the angle between two points on a ${ref('https://ballarini.cive.uh.edu/wp-content/uploads/2014/10/tower-of-pisa.pdf#page=4','reconstructed history of the tilt')}, one derived from a fresco and the other from a later description. The belfry is more upright. The bells are illustrative.`,
   `The man wears a long gown and cap. The comparison comes from ${ref('https://www.psupress.org/books/titles/978-0-271-05641-8.html','the Medici household inventory of 1492')} in nearby Florence.`
 ],
 giza:[
   `By 1500 builders had taken much of the smooth outer limestone for reuse, exposing rough courses of local stone. ${ref('https://gizamedia.rc.fas.harvard.edu/documents/lehner_treasures_032-045.pdf#page=12','Mark Lehner describes the irregular masonry')}. The original pyramid rose about ${ref('https://academic.oup.com/edited-volume/43506/chapter/364132852','146.6 m')} above a base about 230 m across.`,
   `The model sets each of 203 horizontal courses at the level recorded at the north-east corner in ${ref('https://www.ronaldbirdsall.com/gizeh/errata/levels.html','a corrected transcription of Flinders Petrie’s 1883 survey')}. This gives a height of about 138 m. The summit, exposed entrances, individual blocks and debris are much less certain. The drawing uses the original base line to estimate the slope, with the visible stone set back from it.`,
   `The robe and turban draw on ${ref('https://collections.louvre.fr/en/ark%3A/53355/cl010061588','a Venetian painting of Mamluk Damascus')}. Dress in Egypt could differ.`
 ],
 delhi:[
   `The ${ref('https://asi.nic.in/pages/WorldHeritageQutbMinar','Archaeological Survey of India')} gives the surviving height as 72.5 m. A cupola once rose above the fifth storey. It fell in 1803. ${ref('https://www.discoveringbuddha.org/wp-content/uploads/2024/05/ASI-Report-Vol-0b-Report-of-the-ASI-to-the-Govt-of-India-for-1862-63-part-1-AC-JASBgl-1864-31a.pdf#page=55','Alexander Cunningham’s reconstruction')} informed the model’s height of about 76 m.`,
   `${ref('https://whc.unesco.org/document/153020#page=1','Repairs recorded in 1503')} make the upper storeys particularly hard to reconstruct for 1500. The model uses later measurements and follows ${ref('https://upload.wikimedia.org/wikipedia/commons/d/d5/Memoirs_of_the_archaeological_survey_of_India_no.22.pdf#page=40','J. A. Page’s revised proposal')} for a round cupola. Some bands show excerpts from historical Arabic titles in modern type. Floral relief stands in for other inscriptions.`,
   `The robe and wrapped turban draw on paintings in the ${ref('https://www.iranicaonline.org/articles/india-xx-persian-influences-on-indian-painting/','Niʿmatnāma')}, a manuscript from the court at Mandu in central India around 1500.`
 ],
 kyoto:[
   `A fire destroyed the Golden Pavilion in 1950. The first view follows the arrangement in ${ref('https://www.history.arch.t.u-tokyo.ac.jp/db/japanresearch/item.php?id=00784','University of Tokyo drawings made before the fire')}. Scaling the elevation gives a height of about 14 m including the phoenix. The model uses cypress bark on the roof, a material mentioned in ${ref('https://www.jstage.jst.go.jp/article/jila1934/13/1/13_1_4/_pdf','a record of repairs in 1538')}.`,
   `The pond follows the outline of a later garden plan. The banks, islands and planting could have looked different in 1500. To see a different roofline, change the reconstruction below the viewer. ${ref('https://www.ritsumei.ac.jp/lt/area/assets/file/research/geo/letter/25/25-2013-takahashi.pdf#page=2','Shigetaka Miyakami proposed')} a different arrangement, with an upper room further west, a gable to the east and a dark lacquered middle storey. The evidence leaves room for disagreement. The comparison uses the first view.`,
   `The figure wears a monk’s robe and a sash across one shoulder, inspired by the ${ref('https://www.metmuseum.org/art/collection/search/78157','1449 portrait of Keinan Eibun')}.`
 ]
}
export function chapter(s){
 return `<details id="notes-${s.id}"><summary>${s.name}, ${s.place}</summary>${entries[s.id].map(x=>'<p>'+x+'</p>').join('')}<p>${ref(repo+s.id+'.md','Detailed reconstruction notes and references')}</p></details>`
}
export function notes(){
 return `<p>What might a visitor have seen around 1500? Each reconstruction starts with the dimensions of a surviving building, an excavation or a measured drawing. We then ask which parts were already there, which were added later and what has since disappeared.</p>
 <p>The models show the exteriors. Turn off <b>Setting</b> to hide the ${ref(repo+'settings.md','neighbouring structures')} at four sites. These simpler shapes help you judge distances and see how the buildings relate to one another. In Kyoto the pond is part of the view. The colour and wear of surfaces, plants, light and weather are interpretations.</p>
 <h3>Evidence for each building</h3>
 ${sites.map(chapter).join('')}
 <h3>Comparing sizes</h3>
 <p>The ruler measures a straight line between two points on the model, even when the line passes through a wall. The result depends on where you click and on the assumptions behind the model. The front and overhead drawings use the same geometry. Parallel projection keeps one metre the same size at every depth. The front views share a ground line, and the roof views include stairs and overhangs. A width in the notes can refer to just one part of a building.</p>
 <p>Each figure stands 1.70 m tall including headwear. This is a fixed reference for comparison. Clothing draws on period paintings and written accounts, sometimes from a neighbouring region. The poses, colours and individual features are illustrative.</p>
 <h3>Reading the map</h3>
 <p>The dots locate the monuments. The illustrations are enlarged for identification. The ${ref('https://equal-earth.com/equal-earth-projection.html','Equal Earth projection')} preserves relative areas. Direction and distance vary with position. The grid marks 15° intervals.</p>
 <p>${ref(repo+'polities.md','Political centres')} shows 35 places where people exercised power around 1500. Each point marks a settlement or site. Rulers could share authority or move between residences. We leave frontiers undrawn. Zoom in to reveal more names or choose a place from the list.</p>
 <p>Modern ${ref('https://www.naturalearthdata.com/downloads/50m-physical-vectors/','Natural Earth physical geography')} and ${ref('https://www.naturalearthdata.com/downloads/10m-raster-data/10m-shaded-relief/','shaded relief')} provide a reference for location. The map omits political boundaries and lakes classified as reservoirs. Coastlines, river channels, ice and lake levels have changed since 1500.</p>
 <details><summary>Materials and credits</summary>
 <p>The building models, clothes and drawings were made for this atlas. The figures use parts of the ${ref('https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md#c-the-license-for-the-bundled-assets','MakeHuman community’s CC0 base mesh')}, shape variations and ${ref('https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html','skin textures')}. The viewer uses ${ref('https://threejs.org/','Three.js')}, ${ref('https://github.com/zeux/meshoptimizer','meshoptimizer')} and ${ref('https://d3js.org/d3-geo','D3 Geo')}. ${ref('./software-licences.txt','Software licences')} accompany the source. The text is set in ${ref('./fonts/OFL.txt','EB Garamond')}.</p>
 <p>The following photographs of materials and skies come from ${ref('https://polyhaven.com/license','Poly Haven under CC0')}. They supply surface texture and light. They were taken at other locations.</p>
 <ul class="references">${credits.map(([,name,authors,url])=>'<li>'+ref(url,name)+' by '+authors+'</li>').join('')}<li>${ref("https://polyhaven.com/a/island_tree_03","Island Tree 03")} and ${ref("https://polyhaven.com/a/pine_tree_01","Pine Tree 01")} by Rob Tuytel and Rico Cilliers</li></ul></details>`
}
