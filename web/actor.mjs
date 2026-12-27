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
function drawFace(s,m,expression,t,talking,skin){let face=expression,blink=face==='blink'||((t+2.2)%4.83<.095),wide=['shocked','scared','surprised','love'].includes(face),mad=['angry','furious','evil','determined','suspicious'].includes(face),sad=['sad','cry','worried','nervous'].includes(face),happy=['smile','happy','grin','laugh','love','smug','embarrassed'].includes(face),sleep=['sleepy','bored','dead'].includes(face),z=.437;
 const eyeH=blink?.035:wide?.24:sleep?.105:mad?.125:.193;
 for(let side of [-1,1]){let x=side*.205;
 if(face==='dead'){line(s,m,[x-.075,.08,z],[x+.075,-.06,z],.031,dark);line(s,m,[x-.075,-.06,z],[x+.075,.08,z],.031,dark)}
 else if(blink){line(s,m,[x-.08,.045,z],[x+.08,.045,z],.035,dark)}
 else {ball(s,[x,.05,z],[.21,eyeH,.065],'#fff8e9',m);let iris=wide?.074:.102,ix=x+(face==='side_eye'?.042:0);ball(s,[ix,.045,z+.033],[iris,eyeH*.73,.035],dark,m);ball(s,[ix-.023,.075,z+.05],[.026,.03,.016],'#ffffff',m)}
 let tilt=mad?side*.33:sad?-side*.28:face==='confused'?(side===1?.34:0):0;r(s,[x,.205+(wide?.04:0),z],[.2,.046,.038],dark,m,[0,0,tilt]);}
 if(face==='cry'){for(let side of [-1,1])r(s,[side*.20,-.11,z+.01],[.07,.16,.03],'#7ec9ef',m)}
 if(['embarrassed','love','happy'].includes(face)){for(let side of [-1,1])r(s,[side*.285,-.087,z-.005],[.13,.055,.027],'#d9857d',m)}
 let a= [0,-.18,z+.016];if(talking&&!['shocked','furious','cry','dead'].includes(face)){let k=Math.floor(t*9)%4;ball(s,a,[.11+k*.034,.06+(k%3)*.035,.038],dark,m)}
 else if(wide||['laugh','grin','furious'].includes(face)){r(s,a,[wide?.16:.30,wide?.22:.14,.045],dark,m);if(!wide)r(s,[0,-.145,z+.044],[.23,.05,.012],'#fff5df',m)}
 else if(happy||sad){let sign=happy?1:-1;let pts=[[-.15,-.17+sign*.05,z],[0,-.17-sign*.035,z+.013],[.15,-.17+sign*.05,z]];line(s,m,pts[0],pts[1],.034,dark);line(s,m,pts[1],pts[2],.034,dark)}
 else{line(s,m,[-.108,-.18,z],[.108,-.18+(face==='confused'?.035:0),z],.034,dark)}
 ball(s,[0,-.053,z],[.085,.08,.07],skin,m);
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
 // Feet and articulated legs, hips stay aligned to torso.
 for(let i=0;i<2;i++){let side=i===0?-1:1;let hip=M(body,T(side*.205,1.03,0),RX(leg[i]));r(s,[0,-.26,0],[.37,.56,.39],p.pants,hip);let sh=M(hip,T(0,-.5,0),RX(knee[i]));r(s,[0,-.24,0],[.35,.49,.37],p.pants,sh);r(s,[0,-.49,.08],[.39,.22,.54],shoe,sh);r(s,[0,-.57,.08],[.41,.065,.55],'#d6d4c7',sh);}
 r(s,[0,1.39,0],[.83,.82,.49],clothes,body);r(s,[0,1.03,0],[.83,.19,.49],p.pants,body);
 if(p.outfit==='hoodie'){r(s,[0,1.74,-.15],[.59,.31,.43],clothes,body);r(s,[0,1.17,.266],[.5,.22,.046],clothes,body);for(let x of [-.105,.105])r(s,[x,1.62,.267],[.027,.3,.024],'#e7dbc7',body)}
 else if(p.outfit==='jacket'||p.outfit==='uniform'){b(s,[0,1.42,.26],[.22,.69,.037],'#e5dfcf',body);for(let q of [-1,1])r(s,[q*.14,1.66,.29],[.13,.25,.045],clothes,body,[0,0,q*.35]);if(p.outfit==='uniform')r(s,[.25,1.57,.278],[.12,.14,.024],'#d2b464',body)}
 else if(p.outfit==='apron'){b(s,[0,1.33,.26],[.56,.65,.04],'#936c4d',body);r(s,[0,1.18,.29],[.39,.19,.03],'#b58e63',body)}
 else if(p.outfit==='dress'){r(s,[0,1.04,0],[.94,.35,.57],clothes,body)}
 else{b(s,[0,1.72,.25],[.28,.045,.035],'#e5d8c2',body)}
 r(s,[0,1.88,0],[.29,.22,.29],p.skin,body);
 for(let i=0;i<2;i++){let side=i===0?-1:1;let shoulder=M(body,T(side*.50,1.67,0),RZ(out[i]),RX(arm[i]));r(s,[0,-.25,0],[.29,.49,.33],clothes,shoulder);let fore=M(shoulder,T(0,-.47,0),RX(-elbow[i]));r(s,[0,-.21,0],[.27,.43,.29],['shirt','apron','dress'].includes(p.outfit)?p.skin:clothes,fore);r(s,[0,-.47,.005],[.29,.25,.29],p.skin,fore);if(i===1&&hand)prop(s,hand,M(fore,T(0,-.43,.19),RX(.45)))}
 let h=M(body,T(0,2.19,0),RY(head[1]),RX(head[0]),RZ(head[2]));r(s,[0,0,0],[.87,.82,.84],p.skin,h);for(let q of [-1,1])r(s,[q*.455,-.015,0],[.13,.24,.20],p.skin,h);
 let hair=p.hair,style=p.hairStyle;
 if(style!=='bald'){
 r(s,[0,.355,-.035],[.92,.31,.89],hair,h);
 if(['swept','short','bob','ponytail','curly'].includes(style)){
 r(s,[0,.04,-.36],[.91,.69,.31],hair,h);
 if(style==='swept'){for(let i=0;i<4;i++)r(s,[-.28+i*.16,.31+(i%2)*.05,.28],[.24,.31,.34],hair,h,[.05,0,-.30])}
 if(style==='short')for(let i=0;i<5;i++)r(s,[-.33+i*.16,.33,.30],[.16,.16,.24],hair,h,[0,0,-.12]);
 if(style==='bob'||style==='ponytail'){for(let q of [-1,1])r(s,[q*.389,-.02,-.14],[.20,.82,.59],hair,h);r(s,[-.21,.31,.34],[.42,.20,.24],hair,h,[0,0,.27]);if(style==='ponytail'){r(s,[0,-.22,-.56],[.37,.67,.35],hair,h,[.2,0,0]);r(s,[0,.065,-.56],[.24,.13,.25],'#c0a76b',h)}}
 if(style==='curly')for(let i=0;i<8;i++)ball(s,[Math.sin(i*pi/4)*.33,.35+(i%2)*.06,Math.cos(i*pi/4)*.34],[.36,.34,.36],hair,h)
 }else if(style==='cap'){r(s,[0,.31,.05],[.92,.24,.90],clothes,h);r(s,[0,.235,.51],[.77,.1,.5],clothes,h);r(s,[0,.46,-.02],[.13,.08,.13],clothes,h)}
 else if(style==='beanie'){r(s,[0,.34,0],[.94,.36,.90],clothes,h);r(s,[0,.205,0],[.96,.15,.91],clothes,h);ball(s,[0,.58,0],[.25,.25,.25],clothes,h)}
 }
 drawFace(s,h,face,t,state.talking,p.skin);
 if(p.accessory==='glasses'){for(let x of [-.2,.2]){for(let q of [-1,1]){r(s,[x+q*.135,.045,.49],[.027,.25,.035],dark,h);r(s,[x,.045+q*.12,.49],[.27,.027,.035],dark,h)}}r(s,[0,.05,.49],[.13,.026,.035],dark,h)}
 state.head=[pos[0],pos[1]+(2.19+drop+bob)*scale,pos[2]];state.height=2.63*scale;
}
