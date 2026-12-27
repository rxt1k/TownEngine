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
// TownEngine 2: original stock cast and extra set anchors (no catalog imports).
HAIR.push('spiky','long','braids','bun','top_hat','chef_hat','helmet','rain_hat','sidepart','afro');
OUTFITS.push('striped','plaid','suit','scrubs','overalls','raincoat','sport','space','winter','shorts');
PROPS.push('backpack','pizza','ball','umbrella','camera','flower','parcel','clipboard','trophy','flashlight','basket','shopping_cart');
export const SFX=['pop','whoosh','impact','footstep','door','bell','clock','sparkle','cash','phone','button','splash','wind','rain','birds','crowd','traffic','room','heartbeat','alarm','paper','clap','jump','laugh_sting','error','success'];
const preset=(name,skin,shirt,pants,hair,hairStyle,outfit,extra={})=>({name,skin,shirt,pants,hair,hairStyle,outfit,face:'smile',accessory:'none',...extra});
Object.assign(CAST,{
  leo:preset('Leo','#e5b48a','#369ace','#293d52','#573421','spiky','shirt'),
  zara:preset('Zara','#cc9474','#9465c4','#35405d','#37252a','long','hoodie'),
  finn:preset('Finn','#efc9a1','#e0a634','#34485e','#a37342','sidepart','striped'),
  maya:preset('Maya','#ac704f','#df6b80','#4f7d9c','#29212a','braids','shorts'),
  noa:preset('Noa','#bd885f','#4fba6f','#304253','#342620','afro','hoodie'),
  luma:preset('Luma','#f0bc90','#9e8dea','#ede7db','#d4ac70','long','dress'),
  baker:preset('Baker','#d4a17a','#f5eee0','#494d57','#5a4634','chef_hat','apron'),
  doctor:preset('Dr. Ellis','#bf8d6b','#e6efec','#427985','#49362c','short','scrubs'),
  nurse:preset('Nurse Tess','#e4ae8a','#72b7b2','#497b8c','#9c623e','bun','scrubs'),
  mister:preset('Mr. Vale','#c68f6a','#333c48','#29313a','#635349','sidepart','suit',{accessory:'glasses'}),
  mayor:preset('Mayor Rowan','#dfb48b','#735a9a','#343344','#584a39','top_hat','suit'),
  mechanic:preset('Mika','#a76c50','#dc854c','#3d5878','#2d2727','cap','overalls'),
  athlete:preset('Ash','#d59971','#d85a4e','#333d48','#442922','spiky','sport'),
  artist:preset('Indi','#e4b79b','#408b83','#454750','#9b514b','beanie','plaid'),
  courier:preset('Pax','#cda47e','#e4b344','#38495c','#4a352c','cap','uniform'),
  explorer:preset('Rio','#d4a174','#d47b49','#5c594c','#513529','rain_hat','raincoat'),
  astronaut:preset('Sky','#e9b991','#e7e9df','#e1e5e0','#5d4735','helmet','space'),
  coach:preset('Coach Max','#b9815e','#487ab7','#344454','#2c2421','short','sport'),
  grandma:preset('Gran Kira','#e1b58e','#8879b4','#57506a','#b5ada4','bun','plaid',{accessory:'glasses'}),
  grandpa:preset('Grandpa Sol','#cb9d78','#71835e','#62574c','#b4a99a','sidepart','sweater',{accessory:'glasses'}),
  snowkid:preset('Skye','#e4b892','#357f96','#40516d','#443538','beanie','winter',{scale:.88}),
  farmer:preset('Oak','#c58d65','#779456','#6e7565','#493723','rain_hat','overalls'),
  barista:preset('Wren','#c69273','#637d9c','#524b53','#392a29','braids','apron'),
  detective:preset('Detective Reed','#e0b28b','#a58661','#514638','#3f3028','sidepart','jacket'),
  musician:preset('Aria','#ab7959','#e67a9b','#373946','#37272d','afro','plaid'),
  teacher:preset('Ms. Saffron','#e2b695','#efdcaa','#445162','#613c2e','bun','suit'),
  firefighter:preset('Ember','#af7c5a','#df9f35','#41474f','#372625','helmet','uniform'),
  surfer:preset('Cove','#d3a17c','#31b5bb','#f0bc75','#aa7239','swept','shorts'),
});
Object.assign(PLACES,{
 plaza:{description:'Town square, fountain, clock tower, civic buildings and planters',anchors:{center:[0,0,0],fountain:[0,0,-2.7],steps:[0,0,-4.1],bench:[-3,0,-1],market:[3,0,-1]}},
 hospital:{description:'Medical reception and examination film set with bed, monitor, chairs and privacy curtain',anchors:{center:[0,0,0],bed:[-2.7,0,-1.7],reception:[3.2,0,-2],doctor:[0,0,-1],door:[4,0,1]}},
 bakery:{description:'Bakery with pastry case, racks, oven and counter',anchors:{center:[0,0,0],counter:[0,0,-2.5],oven:[3,0,-3.4],queue:[-1.5,0,0]}},
 cinema:{description:'Movie theater with rows of seats, stage, projection screen and aisle',anchors:{center:[0,0,0],screen:[0,0,-3.6],aisle:[1,0,-.4],row:[-3,0,0]}},
 warehouse:{description:'Industrial packing floor with shelves, parcel crates and loading gate',anchors:{center:[0,0,0],loading:[2.5,0,-2],crates:[-3,0,-2],desk:[3,0,1]}},
 beach:{description:'Sunny coast, sand, sea, umbrellas, palms and beach hut',anchors:{center:[0,0,0],shore:[0,0,-3],hut:[-4,0,-1.5],umbrella:[3,0,-1]}},
 forest:{description:'Bright blocky woodland clearing with rocky cliffs, pines, flowers and trail',anchors:{center:[0,0,0],trail:[1,0,-2],rock:[-3,0,-2],tree:[4,0,-2]}},
 playground:{description:'Playground with swings, slide, colorful climbing frame and benches',anchors:{center:[0,0,0],swings:[-3,0,-1.8],slide:[3,0,-1.8],bench:[-4,0,1]}},
 library:{description:'Reading room with bookshelves, study desks, window and librarian counter',anchors:{center:[0,0,0],desk:[-2,0,-1],shelf:[3,0,-2],counter:[0,0,-3]}},
 diner:{description:'Retro restaurant with booths, tables, counter and soda cups',anchors:{center:[0,0,0],booth:[-3,0,-1.6],counter:[0,0,-2.7],table:[3,0,-.8]}},
 farm:{description:'Farm field, barn, fences, vegetable rows and hay bales',anchors:{center:[0,0,0],barn:[0,0,-3.7],field:[3,0,-1],gate:[-3,0,-1]}},
 rooftop:{description:'Urban rooftop, skyline, water tank, vents and parapet',anchors:{center:[0,0,0],edge:[0,0,-3],tank:[-3,0,-2],vent:[3,0,-1]}},
});
LIGHT.day={...LIGHT.day,sky:'#89c8ee',ambient:.68,strength:.72,sun:'#fff6e2'};
