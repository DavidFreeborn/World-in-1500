# A person for scale

Each figure measures **1.70 m** from the ground to the highest point of the hair or headwear. At Giza the first course of masonry comes almost to the visitor’s eyes. The same figure height lets us compare that block with a doorway at Pisa or the lintel in Tonga. A turban takes up part of the 1.70 m, so eye level varies a little between figures.

The eight people in colour are fictional adults. Their features, build and stature tell us nothing about averages for a population. Fourteen more sites share a bronze figure in a plain tunic, trousers and shoes. We gave it a separate pose and left off regional dress and insignia. It serves as a measuring aid. No sculpture of this kind is implied at the site.

## Evidence for the clothing

The sources vary in date and in their distance from the places shown. The links below lead to the evidence and further references for each scene.

* At [Kyoto](kyoto.md), the [1449 portrait of the abbot Keinan Eibun](https://www.metmuseum.org/art/collection/search/78157) shows how a patterned outer vestment lies across the folded sleeves. We followed the fall of the cloth and simplified the pattern.
* At [Pisa](pisa.md), a [Florentine drawing](https://www.metmuseum.org/art/collection/search/459479) gives the shape of the cap. The Medici household inventory of 1492 offers a comparison for the long gown and fitted doublet of a prosperous Tuscan man.
* At [Giza](giza.md) and [Jerusalem](jerusalem.md), the visitors wear long robes and wrapped turbans. The [painting in the Louvre](https://collections.louvre.fr/en/ark%3A/53355/cl010061588) shows a reception in Mamluk Damascus. The differences in the two men’s clothing are artistic choices.
* At [Delhi](delhi.md), the smaller turban and belted robe draw on the *Ni‘matnama*, illustrated around 1500 at the court of Mandu in central India.
* At [Lalibela](lalibela.md), the yellow habit, cape and hat follow [Francisco Álvares’s account](https://www.gutenberg.org/files/72622/72622-h/72622-h.htm#Page_62) from the 1520s. He saw [monks travelling barefoot](https://www.gutenberg.org/files/72622/72622-h/72622-h.htm#Page_16) elsewhere in Ethiopia.
* At [Chichén Itzá](chichen.md), the cloth tied at the shoulders, the hanging ends of the waistcloth and the sandals draw on Diego de Landa’s description of dress in Yucatán after the Spanish conquest.
* At [Haʻamonga ʻa Maui](tonga.md), later accounts of Tongan barkcloth suggest a wrap. Its folds, colours and fastening are conjectural.

## Making the figures

The [figure models](../src/models/people.js) use parts of the MakeHuman community’s [CC0 base mesh and adult shape targets](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md#c-the-license-for-the-bundled-assets) for heads, arms and lower legs. The [MakeHuman system assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) supply the skin textures. The [preparation script](../tools/people-assets.mjs) lists the original files, artists and steps to recreate the parts.

We shaped the clothes around each pose. In Kyoto, for example, the model samples the surface of the sleeves to find where they lift the outer cloth. Hair, woven edges, sandal straps and folds have depth, so their shadows change with the light. The [bronze figure](../src/models/reference.js) uses a single finish across the skin, hair and clothes. We scale each finished figure with both feet in place.

To rebuild the figures, their drawings and their smaller copies for comparison, run these commands from the project root.

```sh
node tools/bake.mjs person-chichen person-tonga person-pisa person-lalibela person-giza person-jerusalem person-delhi person-kyoto person-reference
node tools/miniatures.mjs person-chichen person-tonga person-pisa person-lalibela person-giza person-jerusalem person-delhi person-kyoto person-reference
```
