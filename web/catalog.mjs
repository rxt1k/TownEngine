export const ACTIONS=['idle','walk','run','talk','wave','point','shrug','shock','laugh','cry','sit','dance','jump','work','eat','phone','cheer','sleep','fall','think','give','hold','sweep','nod','facepalm','lookaround'];
export const FACES=['neutral','smile','grin','laugh','happy','smug','side_eye','bored','worried','sad','cry','angry','furious','shocked','scared','surprised','suspicious','determined','nervous','sleepy','evil','confused','embarrassed','love','dead','blink'];
export const HAIR=['swept','short','bob','ponytail','curly','cap','beanie','bald'];
export const OUTFITS=['hoodie','jacket','shirt','apron','uniform','dress','sweater'];
export const PROPS=['phone','coffee','letter','box','book','bag','burger','broom','gift','key','lantern','coin'];
export const MOODS=['day','golden','blue','night','warm','cold','danger'];
export const SHOTS=['player','wide','full','medium','close','insert','drone'];
export const MOVES=['hold','push','pull','orbit','track','crane'];
export const EFFECTS=['flash','shake','sticker','spark','tint','vanish'];
export const PLACES={
 street:{description:'Walkable main street with cafe storefront, pavement, crossings, lamps, shop signs and trees',anchors:{center:[0,0,0],cafe:[-2,0,-2],crossing:[3,0,1],bench:[-4,0,0],sidewalk:[0,0,-2.8]}},
 cafe:{description:'Warm cafe film set with counter, espresso machine, tables, stools and menu',anchors:{center:[0,0,0],counter:[0,0,-2.5],queue:[-1.6,0,-.5],table:[3,0,-1.2],barista:[1,0,-3.5],door:[-4,0,1]}},
 home:{description:'Cozy living room with sofa, window, pictures, lamp, rug and books',anchors:{center:[0,0,0],sofa:[-2,0,-1.9],door:[3.5,0,-1],window:[0,0,-2.5],table:[1,0,-.4]}},
 school:{description:'Classroom with chalkboard, books, desks and windows',anchors:{center:[0,0,0],board:[0,0,-3],desk:[-2,0,-.4],teacher:[1.5,0,-2.6],door:[4,0,0]}},
 park:{description:'Green park with pond, path, benches, trees and fountain',anchors:{center:[0,0,0],pond:[0,0,-3],bench:[-3,0,-1],path:[2,0,0],tree:[4,0,-3]}},
 shop:{description:'Corner shop with product shelves, counter, till and crates',anchors:{center:[0,0,0],counter:[2,0,-1.5],shelf:[-3,0,-2],queue:[1,0,0],door:[-4,0,1]}},
 station:{description:'Small rail platform with shelter, timetable, tracks and clock',anchors:{center:[0,0,0],clock:[0,0,-2],bench:[-3,0,-1.7],platform:[2,0,0],gate:[4,0,-2]}},
 bedroom:{description:'Bedroom with bed, side table, wardrobe, desk and window',anchors:{center:[0,0,0],bed:[-2,0,-1],desk:[2.5,0,-2],door:[4,0,0],window:[0,0,-2.8]}}
};
export const CAST={
 milo:{name:'Milo',skin:'#d5a176',shirt:'#d7792e',pants:'#31475d',hair:'#392923',hairStyle:'swept',outfit:'hoodie',face:'neutral',accessory:'none'},
 june:{name:'June',skin:'#9f6547',shirt:'#4b9b83',pants:'#d2bc97',hair:'#302329',hairStyle:'bob',outfit:'jacket',face:'smile',accessory:'none'},
 eli:{name:'Eli',skin:'#f0c6a3',shirt:'#5278a6',pants:'#303c48',hair:'#52372d',hairStyle:'cap',outfit:'shirt',face:'smug',accessory:'none'},
 ava:{name:'Ava',skin:'#bd825b',shirt:'#a65f81',pants:'#334659',hair:'#352831',hairStyle:'ponytail',outfit:'sweater',face:'neutral',accessory:'glasses'},
 cook:{name:'Sam',skin:'#e4b78a',shirt:'#ded5c1',pants:'#65534a',hair:'#4b342b',hairStyle:'short',outfit:'apron',face:'smile',accessory:'none'},
 elder:{name:'Rosa',skin:'#ab7553',shirt:'#776e9b',pants:'#b5a995',hair:'#b6afa2',hairStyle:'curly',outfit:'sweater',face:'smile',accessory:'glasses'},
 guard:{name:'Robin',skin:'#c99776',shirt:'#3a5872',pants:'#303e4b',hair:'#392d28',hairStyle:'cap',outfit:'uniform',face:'determined',accessory:'none'},
 kid:{name:'Charlie',skin:'#e0b18b',shirt:'#e1be54',pants:'#5e7788',hair:'#583c30',hairStyle:'beanie',outfit:'hoodie',face:'happy',accessory:'none',scale:.83}
};
export const LIGHT={
 day:{sky:'#b7d7e6',ground:'#b9b3a1',ambient:.6,sun:'#fff0cc',strength:.65,dir:[-4,10,6]},
 golden:{sky:'#e9c5a7',ground:'#bd9a7f',ambient:.48,sun:'#ffd3a0',strength:.86,dir:[-8,6,6]},
 blue:{sky:'#7e9abb',ground:'#8c94a5',ambient:.51,sun:'#c4d8ff',strength:.42,dir:[-3,8,5]},
 night:{sky:'#253955',ground:'#596578',ambient:.38,sun:'#becfff',strength:.45,dir:[-4,6,6]},
 warm:{sky:'#bda897',ground:'#c4aa8c',ambient:.6,sun:'#ffdab1',strength:.58,dir:[-5,8,5]},
 cold:{sky:'#a7c2d2',ground:'#a4b5bd',ambient:.64,sun:'#d9edff',strength:.48,dir:[-4,9,6]},
 danger:{sky:'#6b494e',ground:'#917578',ambient:.47,sun:'#ff937d',strength:.65,dir:[-4,8,5]}
};
