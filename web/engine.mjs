import {Scene,Renderer} from './gl.mjs';
import {buildPlace,prop} from './world.mjs';
import {actorState,drawActor,anchor,active} from './actor.mjs';
import {LIGHT,CAST} from './catalog.mjs';
import {clamp,smooth,mix,lerp,add,sub,norm,rad,T,M,RY,S} from './math.mjs';
const SHOT={player:[6.2,3.7,1.43,48],wide:[9,4.7,1.55,55],full:[5.4,2.7,1.38,44],medium:[4.55,2.55,1.67,44],close:[2.55,2.22,2.14,36],insert:[2.3,1.8,1.05,39],drone:[12,9,1.1,55]};
const segmentBox=(a,b,box)=>{let lo=0,hi=1;for(let i=0;i<3;i++){let d=b[i]-a[i];if(Math.abs(d)<1e-6){if(a[i]<box.min[i]||a[i]>box.max[i])return false;continue}let x=(box.min[i]-a[i])/d,y=(box.max[i]-a[i])/d;if(x>y)[x,y]=[y,x];lo=Math.max(lo,x);hi=Math.min(hi,y);if(lo>hi)return false}return true};
export function cameraFor(scene,states,t,blockers=[],aspect=9/16){
 let shot=active(scene.shots,t)||scene.shots.at(-1);let u=smooth(clamp((t-shot.start)/(shot.end-shot.start))),lookup=Object.fromEntries(states.map(x=>[x.id,x]));
 let chosen=(shot.focus||[]).map(id=>lookup[id]).filter(x=>x&&!x.hidden);if(!chosen.length)chosen=states.filter(x=>!x.hidden).slice(0,1);
 let avg=chosen.length?chosen.reduce((acc,x)=>add(acc,x.pos),[0,0,0]).map(x=>x/chosen.length):[0,0,0];
 let [dist,height,targetY,fov]=SHOT[shot.size||'player'];fov=shot.fov||fov;let target=add(avg,[0,targetY,0]);if(shot.lookAt)target=anchor(scene,shot.lookAt);if(chosen.length>1){let spread=Math.max(...chosen.map(s=>Math.hypot(s.pos[0]-avg[0],s.pos[2]-avg[2])))+.6;dist=Math.max(dist,spread/(Math.tan(rad(fov/2))*aspect)*1.15)}
 let distance=dist,angle=rad(shot.angle??0),y=height+avg[1];
 if(shot.move==='push')distance*=mix(1.15,.88,u);
 if(shot.move==='pull')distance*=mix(.82,1.28,u);
 if(shot.move==='orbit')angle+=rad(mix(-20,20,u));
 if(shot.move==='crane'){y+=mix(3,0,u);distance*=mix(1.25,1,u)}
 if(shot.move==='track')angle+=rad(mix(-8,8,u));
 const posAt=a=>[target[0]+Math.sin(a)*distance,y,target[2]+Math.cos(a)*distance];
 let eye=shot.eye?lerp(shot.eye,shot.eyeEnd||shot.eye,u):posAt(angle);
 let adjusted=false;if(!shot.eye&&blockers.some(box=>segmentBox(target,eye,box))){for(let a of [35,-35,70,-70,110,-110,180]){let p=posAt(angle+rad(a));if(!blockers.some(box=>segmentBox(target,p,box))){eye=p;adjusted=true;break}}}
 if(shot.lookAtEnd)target=lerp(target,anchor(scene,shot.lookAtEnd),u);
 const effect=active(scene.effects?.filter(f=>f.type==='shake'),t);if(effect){let k=(1-(t-effect.start)/(effect.end-effect.start))*.09;eye=add(eye,[Math.sin(t*83)*k,Math.cos(t*69)*k*.7,0])}
 return {eye,target,fov,shot,adjusted,blocked:blockers.some(box=>segmentBox(target,eye,box))};
}
export const totalDuration=p=>p.scenes.reduce((a,s)=>a+s.duration,0);
export function locate(p,time){let offset=0;for(let i=0;i<p.scenes.length;i++){const scene=p.scenes[i];if(time<offset+scene.duration||i===p.scenes.length-1)return {scene,offset,index:i,t:clamp(time-offset,0,Math.max(0,scene.duration-.000001))};offset+=scene.duration}}
export function captionsAt(words,time){let ix=words?.findIndex(w=>time>=w.s&&time<w.e)??-1;if(ix<0)return null;let start=ix;while(start>0&&ix-start<3&&words[start-1].group===words[ix].group&&words[start-1].e+0.6>=words[start].s)start--;let end=start;while(end+1<words.length&&end-start<3&&words[end+1].group===words[ix].group&&words[end].e+.6>=words[end+1].s)end++;return {items:words.slice(start,end+1),index:ix-start}}
export class TownEngine{
 constructor(canvas,output,shadowSize=1536){this.canvas=canvas;this.output=output;this.render3d=new Renderer(canvas,shadowSize);this.ctx=output.getContext('2d');this.cache=new Map()}
 setProject(project){this.project=project;this.cache.clear()}
 resize(w,h){if(this.output.width!==w||this.output.height!==h){this.canvas.width=this.output.width=w;this.canvas.height=this.output.height=h}}
 frame(time,{captions=true}={}){
 let p=this.project,{scene,offset,t,index}=locate(p,time),key=scene.place+'-'+scene.mood;if(!this.cache.has(key))this.cache.set(key,buildPlace(scene.place,scene.mood));let set=this.cache.get(key),dyn=new Scene();
 let states=scene.actors.map(a=>actorState(scene,a,t,p.cast));for(let a of states){if(p.words?.length&&a.talking)a.talking=p.words.some(w=>time>=w.s&&time<w.e);drawActor(dyn,a);}
 for(let obj of scene.props||[]){if(t>=(obj.start??0)&&t<(obj.end??scene.duration)){let at=anchor(scene,obj.at);prop(dyn,obj.prop,M(T(...at),RY(rad(obj.yaw||0)),S(obj.scale||1,obj.scale||1,obj.scale||1)),obj.color)}}
 for(let f of scene.effects||[]){if(t<f.start||t>f.end)continue;let a=states.find(x=>x.id===f.actor),pos=a?.pos||anchor(scene,f.at||[0,0,0]);if(f.type==='spark'||f.type==='vanish'){let k=clamp((t-f.start)/(f.end-f.start));if(f.type==='vanish'&&k<.2)continue;for(let i=0;i<18;i++){let phi=i*2.399,rr=(.3+k*1.8)*(i%3+1)/3;dyn.round([pos[0]+Math.cos(phi)*rr,pos[1]+.9+Math.sin(i*6)*k+.8*k,pos[2]+Math.sin(phi)*rr],[.13*(1-k)+.02,.13*(1-k)+.02,.13*(1-k)+.02],f.color||'#f8d37a',undefined,[k*4,i,k*2],.9)}}}
 let camera=cameraFor(scene,states,t,set.blockers,this.canvas.width/this.canvas.height);
 this.render3d.render(set,dyn,camera,LIGHT[scene.mood]);
 let ctx=this.ctx,w=this.output.width,h=this.output.height;ctx.clearRect(0,0,w,h);ctx.drawImage(this.canvas,0,0,w,h);
 // Labels are drawn on camera-facing set signs; use projected height for consistent scale.
 for(let label of set.labels){let pos=this.render3d.project(label.p),q=this.render3d.project(add(label.p,[0,label.size,0]));if(!pos.visible||camera.eye[2]<label.p[2])continue;let fs=clamp(Math.abs(pos.y-q.y)*.86,6,w*.055);ctx.save();ctx.translate(pos.x,pos.y);ctx.font='800 '+fs+'px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=label.color;let lines=label.text.split('\n');lines.forEach((line,i)=>ctx.fillText(line,0,(i-(lines.length-1)/2)*fs*1.25));ctx.restore()}
 for(let f of scene.effects||[]){if(t<f.start||t>=f.end)continue;let u=(t-f.start)/(f.end-f.start);
 if(f.type==='flash'||f.type==='tint'){ctx.fillStyle=f.color||'#ffffff';ctx.globalAlpha=(f.type==='flash'?1-u:.30);ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}
 if(f.type==='sticker'){let act=states.find(a=>a.id===f.actor),q=this.render3d.project(act?.head?add(act.head,[0,.68,0]):anchor(scene,f.at||[0,3,0]));if(q.visible){ctx.save();ctx.translate(clamp(q.x,w*.12,w*.88),clamp(q.y,h*.12,h*.7));let fs=w*.088*(.7+.3*smooth(u*5));ctx.font='900 '+fs+'px Arial';ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle='#26313a';ctx.lineWidth=fs*.15;ctx.strokeText(f.text||'!',0,0);ctx.fillStyle=f.color||'#ffdc79';ctx.fillText(f.text||'!',0,0);ctx.restore()}}
 }
 if(captions&&p.captionStyle?.enabled!==false){let c=captionsAt(p.words,time);if(c)this.drawCaptions(c,p.captionStyle||{})}
 let visible=states.filter(a=>!a.hidden&&a.head).map(a=>{let q=this.render3d.project(a.head),q2=this.render3d.project(add(a.head,[0,.82*(a.profile.scale||1),0]));let occluded=set.blockers.some(box=>segmentBox(a.head,camera.eye,box));return {id:a.id,visible:q.visible&&!occluded,headShare:Math.abs(q.y-q2.y)/h,x:q.x/w,y:q.y/h,front:Math.cos(rad(a.yaw)-Math.atan2(camera.eye[0]-a.pos[0],camera.eye[2]-a.pos[2]))>.25}});
 return {scene:index,place:scene.place,time,camera,visible};
 }
 drawCaptions(c,style){let ctx=this.ctx,w=this.output.width,h=this.output.height,fs=w*(style.size||.068);ctx.save();ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';let words=c.items.map(x=>style.uppercase===false?x.w:x.w.toUpperCase());let total=0,measure=()=>{ctx.font='900 '+fs+'px Arial, sans-serif';return words.reduce((a,v)=>a+ctx.measureText(v+' ').width,0)};total=measure();if(total>w*.83){fs*=w*.83/total;total=measure()}let x=(w-total)/2,y=h*(style.y||.75);ctx.lineWidth=fs*.13;ctx.strokeStyle='#17212b';words.forEach((word,i)=>{ctx.strokeText(word,x,y);ctx.fillStyle=i===c.index?(style.highlight||'#ffdd62'):'#ffffff';ctx.fillText(word,x,y);x+=ctx.measureText(word+' ').width});ctx.restore()}
}
