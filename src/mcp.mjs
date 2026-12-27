import readline from 'node:readline';import {definitions,callTool} from './tools.mjs';
const SUPPORTED=['2024-11-05','2025-03-26','2025-06-18','2025-11-25'];
const out=m=>process.stdout.write(JSON.stringify(m)+'\n'),result=(id,r)=>out({jsonrpc:'2.0',id,result:r}),error=(id,code,message)=>out({jsonrpc:'2.0',id,error:{code,message}});
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});let ready=false;
async function handle(m){if(!m||m.jsonrpc!=='2.0'||typeof m.method!=='string'){error(m?.id??null,-32600,'Invalid Request');return}let id=m.id,notification=id===undefined;
 if(m.method==='initialize'){ready=true;if(!notification)result(id,{protocolVersion:SUPPORTED.includes(m.params?.protocolVersion)?m.params.protocolVersion:SUPPORTED.at(-1),capabilities:{tools:{listChanged:false}},serverInfo:{name:'TownEngine',version:'2.0.0'},instructions:'Call town_script_reference for TownScript, or town_help and town_catalog before building. Create a project, narrate, choreograph, validate, render stills, then queue MP4. All tools are local.'});return}
 if(notification)return;
 if(m.method==='ping'){result(id,{});return}
 if(!ready){error(id,-32002,'Initialize first');return}
 if(m.method==='tools/list'){result(id,{tools:definitions});return}
 if(m.method==='tools/call'){try{let data=await callTool(m.params?.name,m.params?.arguments||{});result(id,{content:[{type:'text',text:JSON.stringify(data,null,2)}]})}catch(e){result(id,{content:[{type:'text',text:e.message}],isError:true})}return}
 error(id,-32601,'Method not found: '+m.method)}
// Sequential tool calls avoid revision races inside one MCP process. stdout is reserved for JSON-RPC.
let queue=Promise.resolve();rl.on('line',line=>{queue=queue.then(async()=>{try{await handle(JSON.parse(line))}catch(e){error(null,-32700,'Invalid JSON') }}).catch(e=>console.error(e.message))});
