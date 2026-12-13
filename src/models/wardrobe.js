// These faces are designs for particular adults. The recipe names below
// refer to MakeHuman input files, not to an attribution of ancestry.
const A='asian-female-young',B='african-female-young',C='caucasian-female-young'
const E='asian-female-old',F='african-female-old',G='caucasian-female-old'
const older='african-male-old'
function outfit(shape,cut,hair,pose,foot,tones,gaze,fit){
 const [a,b,t,x=1,y=1]=shape,[yaw,nod,slope,weight]=gaze
 return {shape:[a,b,t,x,y],cut,hair,pose,foot,tones:[...tones,yaw,nod,slope],
    weight,fit,woman:a.includes('female'),aged:[E,F,G,older].includes(a)||b===older&&t>.3,
    bare:['waist','tassels','wrap','saffron'].includes(cut)}
}
// Shape and proportions, cut, hair or headwear, left and right gestures,
// footwear, colours (hair, cloth, edging, lining, skin), head and body angles,
// and the width of the shoulders, waist and hips.
export const wardrobe={
 tonga:outfit(['chichen',older,.31,1.071,.976],'waist','crop','dn','bare',
   [0x2d211d,0xdbb87d,0x9d6c3e,0xf4deb1,0xb18e77],[-.243,-.044,.012,-.031],[1.12,1.12,1.08]),
 nanmadol:outfit(['delhi','chichen',.71,1.04,1.017],'tassels','knot','nd','bare',
   [0x241b18,0xac7449,0x784224,0xd9b272,0xaa8064],[.229,.043,.008,.034],[1.06,.96,1]),
 borobudur:outfit(['chichen','delhi',.34,.968,.964],'waist','knot','nd','bare',
   [0x211815,0x78392d,0xe5b375,0x3f2f28,0xc59876],[-.28,.076,-.013,.019],[.99,.946,.94]),
 thanjavur:outfit(['delhi',older,.18,1.012,1.03],'waist','nape','dn','bare',
   [0x271d16,0xf1e1be,0xb4883e,0xffebc9,0xa4785b],[.368,-.157,.019,-.036],[1.005,1,.98]),
 angkor:outfit(['kyoto','chichen',.61,1.033,1.018],'saffron','shaved','hm','bare',
   [0x29221e,0xd28a28,0xc27818,0xf1a42e,0xcb9e74],[.153,.11,-.015,.017],[.965,1.012,.948]),
 zimbabwe:outfit([B,F,.39,1.01,.98],'wrap','crop','nd','bare',
   [0x301e1a,0xbd7c4d,0x51382c,0xd89c61,0x8f624a],[-.138,.035,.012,-.036],[.928,1,1.08]),
 trowulan:outfit([A,C,.17,.993,1.019],'wrap','scarf','dm','bare',
   [0x241913,0x663329,0xcc995a,0xc79458,0xc89776],[.291,.043,.015,.033],[.914,.897,1]),
 cahokia:outfit([A,G,.17,1.01,.992],'cape','braid','dn','bare',
   [0x231715,0x9d6847,0x62352b,0xc39862,0xc49778],[.189,-.027,.013,-.02],[.962,1.014,1.04]),
 uxmal:outfit([A,B,.21,1.024,.944],'huipil','bun','nd','bare',
   [0x271b17,0xf2e2c3,0x9d4130,0x513832,0xc99973],[-.308,-.052,-.016,.032],[.97,.99,1.06]),
 tulum:outfit(['chichen','pisa',.24,.991,.974],'mantle','nape','nd','sandal',
   [0x1f1819,0xe1c5a4,0x754636,0xb48758,0xb88b6d],[.179,-.087,.024,-.026],[1.058,.94,.977]),
 raqchi:outfit([A,E,.51,1.055,1.012],'anaku','braid','nd','sandal',
   [0x261d1c,0x523532,0xd38f42,0x9d3728,0xae8161],[.077,-.111,-.01,.035],[.953,1.015,1.039]),
 sanchi:outfit([C,B,.37,1.036,.99],'kurta','veil','dm','bare',
   [0x21171a,0xa33629,0xd59c4a,0xe09252,0xb88f6c],[.301,-.139,.018,-.031],[.951,.893,1.018]),
 andria:outfit([C,G,.242,.977,1.02],'gown','coif','lm','shoe',
   [0x633e2b,0x703d39,0xbe935a,0x354632,0xf9e7da],[-.42,.077,-.012,.028],[.922,.916,1.025]),
 strasbourg:outfit([G,C,.52,.981,.975],'apron','wimple','md','shoe',
   [0x72533d,0x53615b,0x57362a,0xe8dcc2,0xf2deca],[.184,.139,.023,-.014],[.984,1.063,1.018]),
 samarkand:outfit([C,A,.51,1.007,.968],'coat','veil','nm','shoe',
   [0x312220,0x407570,0xd0a456,0xb36445,0xe6c3a8],[.259,-.052,-.014,-.034],[.94,.954,1.01]),
 gao:outfit([B,C,.171,.943,1.038],'robe','gao','nd','sandal',
   [0x261815,0x534d63,0xcbac79,0x514959,0x805744],[-.252,.123,.015,.03],[.962,1.062,1.096]),
 marrakesh:outfit(['giza','pisa',.42,.962,1.039],'burnous','cap','dn','shoe',
   [0x3b2821,0xb7986c,0x896640,0xd5c3a3,0xcfa88d],[-.277,-.077,-.016,.019],[.978,1.005,.984]),
 aksum:outfit([older,'giza',.26,.994,1.008],'priest','cap','nd','bare',
   [0x625044,0xb29a72,0xcab27f,0xf3e2bf,0x936e53],[.191,.063,.017,-.021],[.972,.951,.959]),
 gonbad:outfit(['delhi','giza',.4,1.05,.981],'beltcoat','brim','mn','boot',
   [0x49322b,0x654d68,0xe2b66d,0x36252a,0xdeba94],[.381,-.026,.017,.036],[1.035,1.078,1.034]),
 istanbul:outfit(['pisa','delhi',.36,.976,1.043],'kaftan','taj','dm','shoe',
   [0x271918,0x273d55,0xdfb564,0xb7422b,0xe9cbb2],[.308,.158,-.024,-.029],[.975,.987,1]),
 moscow:outfit(['pisa','giza',.249,1.019,1.015],'fur','fur','hn','boot',
   [0x654331,0x80402f,0xd6a566,0x4b3022,0xf1dece],[-.116,-.074,.016,.033],[1.099,1.121,1.056]),
 kaifeng:outfit(['kyoto','chichen',.14,1.041,.992],'official','wings','lm','boot',
   [0x352621,0x982f27,0xc89845,0x5b201e,0xe3c4a6],[-.231,.129,.011,-.022],[1.06,1.052,1.054]),
 wudang:outfit(['kyoto','pisa',.08,.931,1.062],'scholar','scholar','nh','shoe',
   [0x514238,0xb4b9ad,0x3f4846,0x777b75,0xe0c6ab],[.263,-.23,-.02,.019],[.961,.911,.961]),
 gyantse:outfit(['chichen','kyoto',.68,1.06,1.031],'patchwork','shaved','hm','boot',
   [0x322825,0x7d2426,0xcb9130,0xc37728,0xb88b71],[-.279,.066,.009,.024],[1.034,1.079,1.009])
}
