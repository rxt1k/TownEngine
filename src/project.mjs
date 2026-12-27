import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ACTIONS,FACES,HAIR,OUTFITS,PROPS,MOODS,SHOTS,MOVES,EFFECTS,PLACES,CAST,SFX} from '../web/catalog.mjs';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const PROJECTS=path.join(ROOT,'projects'),OUTPUTS=path.join(ROOT,'outputs'),ASSETS=path.join(ROOT,'assets');
export const idOK=id=>typeof id==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(id);
const num=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
const vec=x=>Array.isArray(x)&&x.length===3&&x.every(y=>num(y,-100,100));
const hex=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const array=(x,max)=>Array.isArray(x)&&x.length<=max;
const text=(x,max)=>typeof x==='string'&&x.length<=max;
const member=(x,list)=>list.includes(x);
export const emptyProject=(id,title=id)=>({version:1,id,title,revision:0,captionStyle:{enabled:true,uppercase:true,y:.75,size:.066,highlight:'#ffdd62'},cast:{...structuredClone(CAST)},scenes:[],words:[],audio:[],sfx:[],voice:{backend:'kokoro',voice:'am_michael',speed:1.03,lang:'en-us'},notes:''});
export function validate(p){
 let errors=[],warnings=[];const need=(ok,msg)=>{if(!ok)errors.push(msg);return ok};
 if(!need(obj(p),'project must be an object'))return {errors,warnings};
 need(p.version===1,'version must be 1');need(idOK(p.id),'invalid project id');need(text(p.title,100)&&p.title.length,'title required (max 100)');
 need(Number.isInteger(p.revision)&&p.revision>=0,'revision must be nonnegative integer');
 if(!need(obj(p.cast),'cast object required')||!need(array(p.scenes,40),'scenes must be array (max 40)'))return {errors,warnings};
 need(Object.keys(p.cast).length<=60,'max 60 cast profiles');
 for(let [id,c] of Object.entries(p.cast)){if(!need(idOK(id)&&obj(c),'invalid cast '+id))continue;need(text(c.name,60),'cast '+id+' name');for(let k of ['skin','shirt','pants','hair'])need(hex(c[k]),id+' '+k+' must be #RRGGBB');need(member(c.hairStyle,HAIR),id+' invalid hairStyle');need(member(c.outfit,OUTFITS),id+' invalid outfit');need(member(c.face,FACES),id+' invalid face');need(member(c.accessory,['none','glasses']),id+' invalid accessory');need(c.scale===undefined||num(c.scale,.6,1.7),id+' scale .6–1.7')}
 let duration=0,sceneIds=new Set();if(!p.scenes.length)warnings.push('No scenes yet. Add a scene before rendering.');
 for(const sc of p.scenes){if(!need(obj(sc),'scene must be object'))continue;let pref='Scene '+sc.id+': ';need(idOK(sc.id)&&!sceneIds.has(sc.id),pref+'duplicate or invalid id');sceneIds.add(sc.id);need(Object.hasOwn(PLACES,sc.place),pref+'unknown place');need(member(sc.mood,MOODS),pref+'unknown mood');if(!need(num(sc.duration,.25,180),pref+'duration .25–180s'))continue;
 duration+=sc.duration;need(sc.narration===undefined||text(sc.narration,4000),pref+'narration max 4000 chars');
 const position=x=>vec(x)||(typeof x==='string'&&Object.hasOwn(PLACES[sc.place]?.anchors||{},x));
 const interval=(e)=>obj(e)&&num(e.start,0,sc.duration)&&num(e.end,0,sc.duration)&&e.end>e.start;
 if(!need(array(sc.actors,40),pref+'actors must be array (max 40)')||!need(array(sc.shots,100),pref+'shots must be array (max 100)'))continue;
 let actorIds=new Set();for(let a of sc.actors){if(!need(obj(a),pref+'actor must be object'))continue;let tag=pref+'actor '+a.id+' ';need(idOK(a.id)&&!actorIds.has(a.id),tag+'invalid/duplicate id');actorIds.add(a.id);need(Object.hasOwn(p.cast,a.character),tag+'unknown character');need(position(a.at),tag+'invalid at');need(a.yaw===undefined||num(a.yaw,-360,360),tag+'invalid yaw');need(a.idle===undefined||member(a.idle,ACTIONS),tag+'invalid idle');
 for(let [key,field,list] of [['actions','action',ACTIONS],['faces','face',FACES],['props','prop',PROPS]]){if(a[key]!==undefined){if(!need(array(a[key],160),tag+key+' must be array'))continue;for(let e of a[key])need(interval(e)&&member(e[field],list),tag+'invalid '+key+' event');for(let i=1;i<a[key].length;i++){let prev=a[key][i-1],cur=a[key][i];if(prev&&cur&&cur.start<prev.end)errors.push(tag+key+' overlapping/unsorted events')}}}
 for(let [key,check] of [['positions',position],['turns',v=>num(v,-360,360)]])if(a[key]!==undefined){if(!need(array(a[key],160),tag+key+' must be array'))continue;let last=-1;for(let e of a[key]){need(obj(e)&&num(e.time,0,sc.duration)&&e.time>last&&check(e.value),tag+'invalid/unsorted '+key+' key');last=e?.time??last}}
 }
 if(!sc.actors.length)warnings.push(pref+'no cast');
 let prev=0;for(let sh of sc.shots){if(!need(interval(sh),pref+'invalid shot interval'))continue;need(Math.abs(sh.start-prev)<.001,pref+'shot gap or overlap near '+prev);prev=sh.end;need(member(sh.size,SHOTS),pref+'unknown shot size');need(member(sh.move,MOVES),pref+'unknown camera move');need(array(sh.focus,8)&&sh.focus.every(a=>actorIds.has(a)),pref+'unknown focus actor');need(sh.angle===undefined||num(sh.angle,-360,360),pref+'invalid angle');need(sh.fov===undefined||num(sh.fov,25,85),pref+'fov 25–85');for(let k of ['eye','eyeEnd'])need(sh[k]===undefined||vec(sh[k]),pref+'invalid '+k);for(let k of ['lookAt','lookAtEnd'])need(sh[k]===undefined||position(sh[k]),pref+'invalid '+k);if(!sh.why)warnings.push(pref+'shot at '+sh.start+' has no story reason');if(sh.move==='hold'&&sh.end-sh.start>3)warnings.push(pref+'static shot longer than 3s')}
 need(sc.shots.length>0&&Math.abs(prev-sc.duration)<.001,pref+'shots must cover scene duration');
 for(let [key,max] of [['props',80],['effects',100]]){if(sc[key]!==undefined&&!need(array(sc[key],max),pref+key+' must be array'))continue;for(let e of sc[key]||[]){if(!need(obj(e),pref+'bad '+key+' entry'))continue;if(key==='props'){need(position(e.at)&&member(e.prop,PROPS),pref+'bad prop');need(e.scale===undefined||num(e.scale,.1,5),pref+'prop scale .1–5');need(e.start===undefined||num(e.start,0,sc.duration),pref+'bad prop start');need(e.end===undefined||num(e.end,0,sc.duration),pref+'bad prop end');need(e.end===undefined||e.end>(e.start??0),pref+'bad prop interval')}else{need(interval(e)&&member(e.type,EFFECTS),pref+'bad effect');need(e.actor===undefined||actorIds.has(e.actor),pref+'bad effect actor');need(e.at===undefined||position(e.at),pref+'bad effect at');need(e.text===undefined||text(e.text,48),pref+'sticker max 48 chars')}need(e.color===undefined||hex(e.color),pref+'color must be #RRGGBB')}}
 }
 need(duration<=300,'project max 300 seconds');
 if(need(array(p.words,4000),'words array required')){let last=0;for(let w of p.words){need(obj(w)&&text(w.w,90)&&w.w.length&&num(w.s,0,duration)&&num(w.e,0,duration)&&w.e>w.s&&w.s>=last-.0001,'invalid/overlapping word: '+w?.w);last=w?.e??last}}
 if(need(array(p.audio,12),'audio array required'))for(let a of p.audio){need(obj(a)&&typeof a.file==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,180}\.(wav|mp3|m4a|ogg|flac|aac)$/i.test(a.file),'audio file must be basename in assets');need(num(a.start,0,duration),'invalid audio start');need(num(a.volume,0,2),'invalid audio volume')}
 if(p.sfx!==undefined&&need(array(p.sfx,400),'sfx array max 400'))for(let e of p.sfx){need(obj(e)&&member(e.name,SFX)&&num(e.start,0,duration)&&num(e.volume,0,1),'invalid sfx event');need(e?.duration===undefined||num(e.duration,.05,60),'sfx duration .05–60s')}
 if(p.voice!==undefined){let v=p.voice;need(obj(v),'voice settings required');if(obj(v)){need(member(v.backend,['kokoro','silent','external','flite','sapi']),'invalid voice backend');need(text(v.voice,50),'invalid voice name');need(num(v.speed,.65,1.45),'voice speed .65–1.45');need(member(v.lang,['en-us','en-gb']),'voice language en-us or en-gb')}}
 if(p.captionStyle!==undefined){let c=p.captionStyle;need(obj(c),'captionStyle object required');if(obj(c)){need(c.y===undefined||num(c.y,.55,.84),'caption y .55–.84');need(c.size===undefined||num(c.size,.035,.11),'caption size .035–.11');need(c.highlight===undefined||hex(c.highlight),'highlight must be hex')}}
 return {errors,warnings,duration};
}
export function checked(p){let v=validate(p);if(v.errors.length)throw Error(v.errors.join('\n'));return v}
export function pathOf(id){if(!idOK(id))throw Error('Invalid project id');return path.join(PROJECTS,id+'.json')}
export async function init(){await Promise.all([PROJECTS,OUTPUTS,ASSETS].map(d=>fs.mkdir(d,{recursive:true})))}
export async function readProject(id){let p=JSON.parse(await fs.readFile(pathOf(id),'utf8'));checked(p);return p}
export async function saveProject(p,expected){await init();checked(p);let file=pathOf(p.id),current;try{current=JSON.parse(await fs.readFile(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}if(current&&expected!==current.revision)throw Error('Revision conflict; reload project (currently '+current.revision+') and retry');if(!current&&expected!==undefined&&expected!==0)throw Error('Project not found');p.revision=(current?.revision??0)+1;let tmp=file+'.'+process.pid+'.'+crypto.randomUUID()+'.tmp';await fs.writeFile(tmp,JSON.stringify(p,null,2));await fs.rename(tmp,file);return p}
export async function listProjects(){await init();let files=(await fs.readdir(PROJECTS)).filter(x=>x.endsWith('.json'));return Promise.all(files.map(async f=>{try{let p=await readProject(f.slice(0,-5));return {id:p.id,title:p.title,revision:p.revision,duration:validate(p).duration}}catch(e){return {id:f,error:e.message}}}))}
export function wordGroups(words){let group=0,n=0;return words.map(w=>{let item={...w,group};n++;if(n===4||/[.!?,;:]$/.test(w.w)){group++;n=0}return item})}
export function resolveWord(p,word,occurrence=1){let clean=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');let matches=p.words.filter(w=>clean(w.w)===clean(word));if(!matches[occurrence-1])throw Error('Word occurrence not found; '+matches.length+' matches');return matches[occurrence-1]}
export function newScene({id,place='street',mood='day',duration=6,narration=''}){return {id,place,mood,duration,narration,actors:[],props:[],effects:[],shots:[{start:0,end:duration,size:'player',move:'push',focus:[],angle:0,why:'Establish location'}]}}
