import fs from 'node:fs/promises';import path from 'node:path';
import {ROOT,OUTPUTS,readProject,saveProject,init,validate} from './project.mjs';
import {chromePath,startBrowser} from './browser.mjs';
import {ffStatus,voice} from './media.mjs';
import {renderVideo,stills} from './render.mjs';
import {definitions} from './tools.mjs';
import {compileTownScript,saveTownScript} from './townscript.mjs';
const [cmd='help',id='demo',mode='draft',startArg,endArg]=process.argv.slice(2);
try{await init();let pathDir=()=>path.join(OUTPUTS,'cli-'+Date.now());
 switch(cmd){case 'doctor':console.log('Node',process.version,'\nChrome:',chromePath()||'NOT FOUND','\nFFmpeg:',ffStatus()?'OK':'NOT FOUND','\nMCP tools:',definitions.length);break;
 case 'demo':{let p=JSON.parse(await fs.readFile(path.join(ROOT,'examples','demo.json'),'utf8'));let copy='demo-'+Date.now();p.id=copy;await saveProject(p);console.log('Created project',copy);break}
 case 'validate':console.log(validate(await readProject(id)));break;
 case 'voice':console.log(await voice(id,mode==='draft'?{}:{voice:mode}));break;
 case 'compile':{let p=await saveTownScript(await fs.readFile(id,'utf8'));console.log('Compiled',p.id);break}
 case 'script-render':{let source=await fs.readFile(id,'utf8'),p=await saveTownScript(source);if(p.voice?.backend==='kokoro'&&p.scenes.some(s=>s.narration)){await voice(p.id);p=await readProject(p.id)}console.log(await renderVideo(p,pathDir(),{mode,progress:x=>process.stderr.write('\r'+x.percent+'% '+x.phase)}));break}
 case 'render':console.log(await renderVideo(await readProject(id),pathDir(),{mode,start:startArg===undefined?0:Number(startArg),end:endArg===undefined?undefined:Number(endArg),progress:x=>process.stderr.write('\r'+x.percent+'% '+x.phase+'   ')}));break;
 case 'stills':console.log(await stills(await readProject(id),pathDir(),{}));break;
 default:console.log('TownEngine CLI\nnode src/cli.mjs doctor\nnode src/cli.mjs validate PROJECT\nnode src/cli.mjs voice PROJECT [am_michael|af_sarah]\nnode src/cli.mjs stills PROJECT\nnode src/cli.mjs render PROJECT [preview|draft|final] [start] [end]\nnode src/cli.mjs compile FILE.town\nnode src/cli.mjs script-render FILE.town [preview|draft|final]\nnpm start\nnpm run mcp');}
}catch(e){console.error('\n'+e.stack);process.exitCode=1}
