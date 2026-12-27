// TownScript 1.0 — a non-executable, line-oriented scene DSL.
import {emptyProject,newScene,checked,wordGroups,idOK,readProject,saveProject} from './project.mjs';
import {CAST,PLACES,SFX} from '../web/catalog.mjs';
function lex(line){
 let result=[],i=0;
 while(i<line.length){
  if(/\s/.test(line[i])){i++;continue}
  if(line.slice(i,i+2)==='//'||line[i]===';')break;
  let token='';
  while(i<line.length&&!/\s/.test(line[i])){
   if(line[i]==='"'){let start=i++;while(i<line.length&&line[i]!=='"'){if(line[i]==='\\')i++;i++}if(i>=line.length)throw Error('Unclosed quoted string');token+=JSON.parse(line.slice(start,++i));}
   else token+=line[i++];
  }
  result.push(token);
 }
 return result;
}
const numeric=(x,label='number')=>{if(x===undefined||x===''||!Number.isFinite(Number(x)))throw Error('Expected '+label+' but found '+(x??'nothing'));return Number(x)};
const pos=x=>{if(!x)throw Error('Expected anchor or x,y,z');if(!x.includes(','))return x;let parts=x.split(',');if(parts.length!==3)throw Error('Position must be x,y,z without spaces');return parts.map(v=>numeric(v,'coordinate'))};
const yes=x=>['true','on','yes','1'].includes(x);
const requireCount=(arr,min,max=min)=>{if(arr.length<min||arr.length>max)throw Error('Expected '+min+(max!==min?'–'+max:'')+' arguments, received '+arr.length)};
const opts=(arr)=>{let obj={};for(let tok of arr){let k=tok.indexOf('=');if(k<1)throw Error('Expected key=value: '+tok);let key=tok.slice(0,k);if(!/^[a-z][a-zA-Z0-9]*$/.test(key)||['constructor','prototype'].includes(key))throw Error('Invalid option '+key);obj[key]=tok.slice(k+1)}return obj};
const apply=(target,options,converters)=>{for(let [k,v] of Object.entries(options)){if(!Object.hasOwn(converters,k))throw Error('Unknown option '+k);target[k]=converters[k](v)}};
const string=x=>x;
export function compileTownScript(source){
 if(typeof source!=='string'||source.length>250000)throw Error('TownScript must be text (max 250 KB)');
 let p=null,s=null,offset=0,explicitWords=[],errors=[],lines=source.replace(/^\uFEFF/,'').split(/\r?\n/);
 const getActor=id=>{let a=s?.actors.find(a=>a.id===id);if(!a)throw Error('Actor not found: '+id);return a};
 for(let i=0;i<lines.length;i++){try{let [cmd,...a]=lex(lines[i].trim());if(!cmd)continue;cmd=cmd.toLowerCase();
 if(cmd==='townscript'){requireCount(a,1);if(a[0]!=='1')throw Error('Use TownScript 1');continue}
 if(cmd==='project'){requireCount(a,2);if(p)throw Error('Only one project header allowed');if(!idOK(a[0]))throw Error('Invalid project id');p=emptyProject(a[0],a[1]);continue}
 if(!p)throw Error('First declare project id "Title"');
 if(cmd==='scene'){requireCount(a,4);if(s)throw Error('Close previous scene with end');s=newScene({id:a[0],place:a[1],mood:a[2],duration:numeric(a[3],'duration')});s.shots=[];p.scenes.push(s);continue}
 if(cmd==='end'){requireCount(a,0);if(!s)throw Error('No open scene');if(!s.shots.length)s.shots=[{start:0,end:s.duration,size:'player',move:'push',focus:s.actors.slice(0,2).map(a=>a.id),angle:0,why:'Establish location'}];offset+=s.duration;s=null;continue}
 if(cmd==='cast'){if(s)throw Error('Cast goes outside scene');if(a.length<2)throw Error('cast id preset [key=value...]');if(!idOK(a[0])||!Object.hasOwn(CAST,a[1]))throw Error('Invalid cast id or preset');let c=structuredClone(CAST[a[1]]);apply(c,opts(a.slice(2)),{name:string,skin:string,shirt:string,pants:string,hair:string,hairStyle:string,outfit:string,face:string,accessory:string,scale:numeric});p.cast[a[0]]=c;continue}
 if(cmd==='voice'){if(s)throw Error('voice goes outside scene');requireCount(a,1,5);p.voice={...p.voice,voice:a[0]};apply(p.voice,opts(a.slice(1)),{backend:string,speed:numeric,lang:string});continue}
 if(cmd==='captions'){if(s)throw Error('captions goes outside scene');requireCount(a,1,6);p.captionStyle.enabled=yes(a[0]);apply(p.captionStyle,opts(a.slice(1)),{uppercase:yes,y:numeric,size:numeric,highlight:string});continue}
 if(cmd==='audio'){if(s)throw Error('audio uses global time outside scene');requireCount(a,3);p.audio.push({file:a[0],start:numeric(a[1]),volume:numeric(a[2])});continue}
 if(cmd==='word'){if(s)throw Error('word uses global time outside scene');requireCount(a,3);explicitWords.push({w:a[0],s:numeric(a[1]),e:numeric(a[2])});continue}
 if(!s)throw Error(cmd+' must be inside a scene');
 if(cmd==='narrate'){requireCount(a,1);s.narration=a[0];continue}
 if(cmd==='actor'){requireCount(a,3,6);let actor={id:a[0],character:a[1],at:pos(a[2]),yaw:0,idle:'idle',positions:[],turns:[],actions:[],faces:[],props:[]};if(s.actors.some(x=>x.id===actor.id))throw Error('Duplicate actor '+actor.id);apply(actor,opts(a.slice(3)),{yaw:numeric,idle:string});s.actors.push(actor);continue}
 if(cmd==='move'||cmd==='turn'){requireCount(a,3);let ac=getActor(a[0]);ac[cmd==='move'?'positions':'turns'].push({time:numeric(a[1]),value:cmd==='move'?pos(a[2]):numeric(a[2])});continue}
 if(['act','face','hold'].includes(cmd)){requireCount(a,4);let ac=getActor(a[0]),key=cmd==='act'?'actions':cmd==='face'?'faces':'props',field=cmd==='act'?'action':cmd==='face'?'face':'prop';ac[key].push({start:numeric(a[1]),end:numeric(a[2]),[field]:a[3]});continue}
 if(cmd==='camera'){if(a.length<5)throw Error('camera start end size move focus [key=value...]');let shot={start:numeric(a[0]),end:numeric(a[1]),size:a[2],move:a[3],focus:a[4]==='none'?[]:a[4].split(','),angle:0,why:'Story beat'};apply(shot,opts(a.slice(5)),{angle:numeric,fov:numeric,eye:pos,eyeEnd:pos,lookAt:pos,lookAtEnd:pos,why:string});s.shots.push(shot);continue}
 if(cmd==='prop'){if(a.length<2)throw Error('prop type position [key=value...]');let q={prop:a[0],at:pos(a[1])};apply(q,opts(a.slice(2)),{start:numeric,end:numeric,scale:numeric,yaw:numeric,color:string});s.props.push(q);continue}
 if(cmd==='effect'){if(a.length<3)throw Error('effect start end type [key=value...]');let q={start:numeric(a[0]),end:numeric(a[1]),type:a[2]};apply(q,opts(a.slice(3)),{actor:string,at:pos,text:string,color:string});s.effects.push(q);continue}
 if(cmd==='sfx'){requireCount(a,3,4);let start=numeric(a[1]);if(start<0||start>=s.duration)throw Error('sfx must start within scene');p.sfx.push({name:a[0],start:offset+start,volume:numeric(a[2]),...(a[3]?{duration:numeric(a[3])}:{})});continue}
 throw Error('Unknown command '+cmd)
 }catch(e){errors.push('Line '+(i+1)+': '+e.message)}}
 if(s)errors.push('Scene '+s.id+' is missing end');if(!p)errors.push('Missing project declaration');
 if(errors.length)throw Error(errors.join('\n'));
 if(!p.scenes.length)throw Error('At least one scene required');
 for(let sc of p.scenes){sc.shots.sort((a,b)=>a.start-b.start);for(let ac of sc.actors){for(let k of ['actions','faces','props'])ac[k].sort((a,b)=>a.start-b.start);for(let k of ['positions','turns'])ac[k].sort((a,b)=>a.time-b.time)}}
 if(explicitWords.length)p.words=wordGroups(explicitWords.sort((a,b)=>a.s-b.s));else{let words=[],time=0;for(let sc of p.scenes){let list=(sc.narration||'').trim().split(/\s+/).filter(Boolean),step=(sc.duration-.18)/Math.max(1,list.length);for(let [i,w] of list.entries())words.push({w,s:time+.07+i*step,e:time+.07+(i+1)*step});time+=sc.duration}p.words=wordGroups(words)}
 p.townScript=source;p.notes='Compiled from TownScript. Word timings from script are estimates until narration is generated or explicit word times imported.';checked(p);return p;
}
export async function saveTownScript(source,expectedRevision){let p=compileTownScript(source);await saveProject(p,expectedRevision);return p}
