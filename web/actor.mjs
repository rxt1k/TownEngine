import {I,M,T,S,RX,RY,RZ,rad,clamp,smooth,mix,toward,lerp} from './math.mjs';
import {CAST,PLACES} from './catalog.mjs';
import {prop} from './world.mjs';
const dark='#302d31', shoe='#333b43', pi=Math.PI;
const r=(s,p,z,c,m=I(),rot=[0,0,0])=>s.round(p,z,c,m,rot);
const b=(s,p,z,c,m=I(),rot=[0,0,0])=>s.box(p,z,c,m,rot);
const ball=(s,p,z,c,m=I())=>s.ball(p,z,c,m);
export const anchor=(scene,p)=>typeof p==='string'?PLACES[scene.place].anchors[p]:p;
function timelineKeys(keys,t,base,interpolate){if(!keys?.length)return base;let before={time:0,value:base},after;for(let k of keys){if(k.time<=t)before=k;else{after=k;break}}if(!after)return before.value;return interpolate(before.value,after.value,smooth((t-before.time)/Math.max(.0001,after.time-before.time)))}
export function active(items,t){return items?.filter(e=>t>=e.start&&t<e.end).at(-1)}
export function actorState(scene,a,t,cast){
 let profile={...CAST.milo,...cast[a.character]},pos=timelineKeys(a.positions?.map(k=>({...k,value:anchor(scene,k.value)})),t,anchor(scene,a.at)||[0,0,0],lerp),yaw=timelineKeys(a.turns,t,a.yaw||0,toward),e=active(a.actions,t),face=active(a.faces,t)?.face||profile.face,hand=active(a.props,t)?.prop;
 const action=e?.action||a.idle||'idle',phase=t*2.4+(a.id.split('').reduce((acc,c)=>acc+c.charCodeAt(0),0)%17)*.47;
 const animT=e?t-e.start:t;let weight=e?Math.min(smooth(animT/.17),smooth((e.end-t)/.2)):1;
 let vanish=scene.effects?.find(f=>f.type==='vanish'&&f.actor===a.id&&t>=f.start);return {id:a.id,profile,pos,yaw,action,phase,animT,weight,face,hand,hidden:!!(vanish&&t>vanish.start+.45),talking:action==='talk',t};
}
function line(s,m,p,q,w,color){let x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,z=(p[2]+q[2])/2,len=Math.hypot(q[0]-p[0],q[1]-p[1]);r(s,[x,y,z],[len+w,w,w],color,m,[0,0,Math.atan2(q[1]-p[1],q[0]-p[0])])}
function drawFace(s,m,expression,t,talking,skin){
 let f=expression,z=.371,blink=f==='blink'||(t+2.2)%5.1<.085,wide=['shocked','scared','surprised'].includes(f),mad=['angry','furious','evil','determined','suspicious'].includes(f),sad=['sad','cry','worried','nervous'].includes(f),sleep=['sleepy','bored'].includes(f);
 for(let side of [-1,1]){let x=side*.155,ix=x+(f==='side_eye'?.03:0);
 if(f==='dead'){line(s,m,[x-.052,.12,z],[x+.052,.015,z],.026,dark);line(s,m,[x-.052,.015,z],[x+.052,.12,z],.026,dark)}
 else if(blink||sleep)line(s,m,[x-.045,.07,z],[x+.045,.07,z],.025,dark);
 else ball(s,[ix,.07,z],[wide?.09:.079,wide?.18:.133,.025],dark,m);
 if(mad||sad||wide||f==='confused')r(s,[x,.19,z],[.13,.027,.024],dark,m,[0,0,mad?side*.44:sad?-side*.33:f==='confused'?side*.2:0]);
 if(f==='cry')r(s,[x,-.065,z],[.045,.17,.019],'#68bce8',m);
 if(f==='embarrassed'||f==='love')ball(s,[side*.25,-.06,z],[.10,.045,.015],'#cc7c71',m);
 }
 if(talking&&!mad&&!wide){let k=Math.floor(t*9)%4;ball(s,[0,-.13,z+.008],[.10+k*.025,.05+(k%3)*.028,.025],dark,m)}
 else if(wide||f==='laugh'||f==='furious'){ball(s,[0,-.13,z],[wide?.145:.26,wide?.18:.115,.029],dark,m)}
 else if(f==='smug'){line(s,m,[-.11,-.12,z],[.04,-.155,z],.029,dark);line(s,m,[.04,-.155,z],[.14,-.09,z],.029,dark)}
 else {let sign=sad||mad?-1:1,pts=[];for(let i=0;i<=10;i++){let x=-.16+i*.032,y=-.10-sign*.075*(1-(x/.16)**2);pts.push([x,y,z])}for(let i=1;i<pts.length;i++)line(s,m,pts[i-1],pts[i],.026,dark)}
}
export function drawActor(s,state){
 let {profile:p,pos,yaw,action,phase,animT,weight:w,face,hand,t,hidden}=state;if(hidden)return;
 let scale=p.scale||1,leg=[0,0],knee=[0,0],arm=[0,0],out=[0,0],elbow=[.12,.12],head=[0,0,0],lean=0,bob=.018*Math.sin(phase),drop=0,roll=0;
 const swing=Math.sin(animT*8),fast=Math.sin(animT*13),g=Math.sin(animT*4);
 switch(action){
 case 'walk':case 'run':{let speed=action==='run'?13:8,q=action==='run'?.83:.55,sw=Math.sin(animT*speed);leg=[q*sw,-q*sw];knee=[Math.max(0,-sw)*.52,Math.max(0,sw)*.52];arm=[-q*.8*sw,q*.8*sw];elbow=[.22,.22];bob=Math.abs(sw)*.08;lean=action==='run'?.21:0;break}
 case 'talk':arm=[-.2-.22*g,-.32+.21*g];out=[-.18,.18];elbow=[.53,.43];head[2]=.045*g;break;
 case 'wave':arm=[-.12,-.75];out=[-.05,.92+.18*Math.sin(animT*10)];elbow=[.12,1.26];break;
 case 'point':arm=[0,-1.48];out=[-.06,.23];elbow=[.1,.12];head[1]=.1;break;
 case 'shrug':out=[-.76,.76];arm=[-.35,-.35];elbow=[.8,.8];head[2]=.13;bob=.04;break;
 case 'shock':arm=[-.86,-.86];out=[-.63,.63];elbow=[.58,.58];lean=-.17;head[0]=-.1;break;
 case 'laugh':arm=[-.54,-.54];out=[-.09,.09];elbow=[1.05,1.05];lean=.12+.16*g;bob=.04*Math.sin(animT*12);break;
 case 'cry':arm=[-.97,-.97];out=[-.28,.28];elbow=[1.4,1.4];head[0]=.27;lean=.12;break;
 case 'sit':leg=[-1.5,-1.5];knee=[1.47,1.47];drop=-.5;arm=[-.28,-.28];break;
 case 'dance':arm=[-1.3+g*.5,-1.2-g*.5];out=[-.55,.55];leg=[.20*g,-.2*g];bob=.10*Math.abs(g);roll=.1*g;break;
 case 'jump':bob=Math.max(0,Math.sin(animT*4))* .58;arm=[-1.8,-1.8];out=[-.42,.42];knee=[.48,.48];break;
 case 'work':arm=[-.93-.15*swing,-.83+.17*swing];elbow=[.64,.64];head[0]=.15;break;
 case 'eat':arm=[-.15,-.9-.32*g];elbow=[.12,1.35];head[0]=.10;break;
 case 'phone':arm=[-.7,-.7];elbow=[1.1,.72];head[0]=.28;break;
 case 'cheer':arm=[-2.75,-2.75];out=[-.22,.22];elbow=[.16,.16];bob=.11*Math.abs(g);break;
 case 'sleep':case 'fall':lean=(action==='fall'?1.45:1.52)*smooth(animT/.45);drop=-.13;arm=[-.28,-.12];break;
 case 'think':arm=[-.1,-.58];elbow=[.1,1.56];head[2]=.12;break;
 case 'give':arm=[-.23,-1.43];elbow=[.2,.27];break;
 case 'hold':arm=[-.35,-.69];elbow=[.3,.84];break;
 case 'sweep':arm=[-.62,-.46];out=[-.12,.12];elbow=[.7,.65];roll=.07*g;head[0]=.13;break;
 case 'nod':head[0]=.25*Math.sin(animT*5);break;
 case 'facepalm':arm=[-.1,-1.28];elbow=[.1,1.7];head[0]=.19;break;
 case 'lookaround':head[1]=.32*Math.sin(animT*1.7);break;
 }
 leg=leg.map(x=>x*w);knee=knee.map(x=>x*w);arm=arm.map(x=>x*w);out=out.map(x=>x*w);elbow=elbow.map(x=>x*w);head=head.map(x=>x*w);
 let base=M(T(...pos),RY(rad(yaw)),S(scale,scale,scale),T(0,(drop+bob)*w,0)),body=M(base,T(0,1.05,0),RX(lean*w),RZ(roll*w),T(0,-1.05,0)),clothes=p.shirt;
 // Original chunky block construction: broad shoulders, rectangular limbs, flat printed clothing details.
 const edge=(c,k)=>{let v=parseInt(c.slice(1),16);return '#'+[16,8,0].map(sh=>Math.max(0,Math.min(255,Math.round(((v>>sh)&255)*k))).toString(16).padStart(2,'0')).join('')},shade=edge(clothes,.79),light=edge(clothes,1.12);
 const shortLeg=['shorts','dress'].includes(p.outfit),shortArm=['shirt','striped','sport','shorts','dress','apron','scrubs'].includes(p.outfit);
 for(let i=0;i<2;i++){let side=i===0?-1:1,hip=M(body,T(side*.235,.99,0),RX(leg[i]),RX(knee[i]*.22));
 b(s,[0,-.43,0],[.446,.86,.48],shortLeg?p.skin:p.pants,hip);
 if(shortLeg)b(s,[0,-.20,.001],[.45,.4,.486],p.pants,hip);
 b(s,[0,-.91,.025],[.45,.16,.53],shoe,hip);b(s,[0,-.98,.028],[.456,.055,.54],'#ebe8dd',hip);
 if(!shortLeg){b(s,[side*.18,-.29,.246],[.022,.47,.012],edge(p.pants,.8),hip);b(s,[0,-.12,.246],[.22,.11,.012],edge(p.pants,1.12),hip)}
 }
 b(s,[0,1.43,0],[.96,.91,.55],clothes,body);b(s,[0,1.005,.001],[.966,.055,.558],shade,body);
 if(p.outfit==='hoodie'||p.outfit==='winter'){r(s,[0,1.81,-.16],[.64,.25,.43],shade,body);r(s,[0,1.18,.285],[.52,.22,.035],shade,body);for(let x of [-.10,.10]){b(s,[x,1.62,.284],[.024,.30,.025],'#e6dfcb',body);b(s,[x,1.46,.29],[.035,.035,.03],'#f1efdf',body)}}
 else if(['jacket','uniform','suit','scrubs','space','raincoat'].includes(p.outfit)){
 b(s,[0,1.44,.282],[p.outfit==='suit'?.28:.16,.79,.021],p.outfit==='suit'?'#ede9dd':shade,body);
 for(let q of [-1,1])b(s,[q*.13,1.69,.30],[.14,.28,.025],light,body,[0,0,q*.35]);
 if(p.outfit==='suit'){b(s,[0,1.52,.307],[.07,.45,.022],'#282d36',body);b(s,[0,1.75,.307],[.09,.09,.025],'#282d36',body,[0,0,.7])}
 for(let y of [1.25,1.46,1.67])b(s,[.05,y,.306],[.035,.035,.025],'#c6bfac',body);
 if(['uniform','space','scrubs'].includes(p.outfit))b(s,[.30,1.64,.301],[.18,.14,.025],'#e4cc82',body)}
 else if(p.outfit==='apron'||p.outfit==='overalls'){b(s,[0,1.36,.282],[.60,.68,.03],p.outfit==='overalls'?p.pants:'#986747',body);for(let x of [-.22,.22])b(s,[x,1.72,.29],[.09,.30,.03],p.outfit==='overalls'?p.pants:'#986747',body);b(s,[0,1.2,.31],[.35,.18,.03],'#b28d63',body)}
 else if(p.outfit==='striped'||p.outfit==='plaid'){for(let y=1.05;y<1.87;y+=.18)b(s,[0,y,.282],[.96,.083,.016],shade,body);if(p.outfit==='plaid')for(let x=-.39;x<.48;x+=.20)b(s,[x,1.43,.294],[.06,.9,.012],light,body)}
 else {b(s,[0,1.84,.284],[.35,.04,.018],shade,body);if(p.outfit==='sport')for(let x of [-.32,.32])b(s,[x,1.42,.283],[.065,.68,.016],light,body);if(p.outfit==='dress')b(s,[0,1.08,.288],[.96,.095,.029],shade,body)}
 for(let i=0;i<2;i++){let side=i===0?-1:1,shoulder=M(body,T(side*.714,1.845,0),RZ(out[i]*.86),RX(arm[i]-elbow[i]*.24));b(s,[0,-.46,0],[.435,.92,.51],shortArm?p.skin:clothes,shoulder);if(shortArm)b(s,[0,-.22,0],[.444,.44,.519],clothes,shoulder);else b(s,[0,-.82,0],[.438,.20,.514],p.skin,shoulder);b(s,[0,shortArm?-.44:-.72,.26],[.44,.036,.018],shade,shoulder);if(i===1&&hand)prop(s,hand,M(shoulder,T(0,-.88,.26),RX(.45)))}
 // Rounded cuboid head with no protruding nose/ears and compact classic dot face.
 r(s,[0,1.94,0],[.28,.15,.30],p.skin,body);
 let h=M(body,T(0,2.23,0),RY(head[1]),RX(head[0]),RZ(head[2]));r(s,[0,0,0],[.76,.72,.72],p.skin,h);
 let hair=p.hair,style=p.hairStyle,hi=edge(hair,1.28);
 if(style!=='bald'){
 const cap=()=>{r(s,[0,.285,-.045],[.82,.28,.77],hair,h);r(s,[0,.02,-.32],[.79,.57,.26],hair,h)};
 if(['swept','short','spiky','sidepart','bob','long','braids','ponytail','bun'].includes(style)){
 cap();let count=style==='spiky'?8:6;for(let i=0;i<count;i++){let x=-.32+i*.64/(count-1);r(s,[x,.27+(i%3)*.035,.235],[.15,style==='spiky'?.33:.22,.3],i%3===0?hi:hair,h,[.17+(i%2)*.14,0,-.26+(i%3)*.16])}
 if(['bob','long','braids','ponytail','bun'].includes(style)){for(let q of [-1,1])r(s,[q*.36,-.07,-.12],[.16,style==='bob'?.66:.8,.44],hair,h);if(style==='long'||style==='braids'){for(let q of [-1,1])for(let j=0;j<5;j++)r(s,[q*(.34+.018*j),-.24-j*.138,.24],[.12,.20,.15],style==='braids'&&j%2?hi:hair,h,[0,0,q*.13]);}if(style==='ponytail'||style==='bun')ball(s,[0,.13,-.48],[.38,style==='bun'?.38:.75,.34],hair,h)}
 }else if(style==='curly'||style==='afro'){for(let i=0;i<16;i++){let a=i*2.399;ball(s,[Math.sin(a)*.29,.30+(i%3)*.07,Math.cos(a)*.28],[.31,.30,.31],i%4===0?hi:hair,h)}}
 else if(style==='cap'||style==='rain_hat'){r(s,[0,.30,0],[.83,.26,.83],clothes,h);r(s,[0,.21,.38],[.77,.07,.47],clothes,h);if(style==='rain_hat')s.cyl([0,.24,0],[1.08,.085,1.08],shade,h)}
 else if(style==='beanie'){r(s,[0,.33,0],[.83,.34,.81],clothes,h);r(s,[0,.23,0],[.87,.10,.85],shade,h);ball(s,[0,.52,0],[.21,.19,.21],light,h)}
 else if(style==='top_hat'){s.cyl([0,.33,0],[1.01,.075,1.01],hair,h);s.cyl([0,.59,0],[.67,.52,.67],hair,h);s.cyl([0,.40,0],[.69,.10,.69],clothes,h)}
 else if(style==='chef_hat'){s.cyl([0,.33,0],[.72,.15,.72],'#e9e8df',h);for(let i=0;i<6;i++)ball(s,[Math.sin(i)*.20,.55,Math.cos(i)*.20],[.44,.40,.44],'#faf5e8',h)}
 else if(style==='helmet'){r(s,[0,.18,-.11],[.88,.82,.80],'#e8e6d9',h);r(s,[0,.01,.36],[.67,.52,.04],'#768f9f',h);if(p.outfit!=='space')r(s,[0,.32,0],[.91,.11,.85],clothes,h)}
 }
 drawFace(s,h,face,t,state.talking,p.skin);
 if(p.accessory==='glasses'){for(let x of [-.155,.155]){for(let q of [-1,1]){r(s,[x+q*.10,.06,.405],[.022,.19,.025],dark,h);r(s,[x,.06+q*.09,.405],[.20,.022,.025],dark,h)}}r(s,[0,.06,.41],[.13,.026,.035],dark,h)}
 state.head=[pos[0],pos[1]+(2.23+drop+bob)*scale,pos[2]];state.height=2.68*scale;
}
