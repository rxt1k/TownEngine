import {SFX} from './catalog.mjs';
export {SFX};
export const SFX_DURATION={pop:.18,whoosh:.45,impact:.45,footstep:.20,door:.65,bell:1.1,clock:.12,sparkle:.72,cash:.45,phone:.65,button:.10,splash:.55,wind:5,rain:5,birds:5,crowd:5,traffic:5,room:5,heartbeat:.85,alarm:1.1,paper:.4,clap:.23,jump:.38,laugh_sting:.5,error:.35,success:.65};
const tau=2*Math.PI;
export function effectSamples(name,duration=SFX_DURATION[name]||.5,sr=24000,seed=197){
 if(!SFX.includes(name))throw Error('Unknown sound '+name);
 let n=Math.max(1,Math.round(sr*duration)),out=new Float32Array(n),state=seed>>>0,lo=0,prev=0;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296*2-1};
 for(let i=0;i<n;i++){let t=i/sr,u=i/n,noise=rand();lo=.91*lo+.09*noise;let hi=noise-lo;
 let e=Math.min(1,t/.015)*Math.min(1,(duration-t)/.03),dec=(k)=>Math.exp(-t*k),sine=f=>Math.sin(tau*f*t),chirp=(f,k)=>Math.sin(tau*(f*t+.5*k*t*t));let v=0;
 switch(name){
 case 'pop':v=(chirp(275,-1100)*.7+hi*.22)*dec(22);break;
 case 'whoosh':v=(hi*.45+lo*.9)*Math.sin(Math.PI*u)**1.5;break;
 case 'impact':v=(sine(65)*.65*dec(12)+lo*.8*dec(14)+hi*.18*dec(32));break;
 case 'footstep':v=(lo*.85+sine(83)*.24)*dec(22);break;
 case 'door':v=(lo*.8*dec(6)+Math.sin(tau*(110*t+160*t*t))*.15)*e+hi*.45*Math.exp(-Math.abs(t-.48)*65);break;
 case 'bell':v=(sine(799)*.45+sine(1197)*.19+sine(1733)*.12)*dec(4.5);break;
 case 'clock':v=hi*.65*dec(45)+sine(1200)*.18*dec(55);break;
 case 'sparkle':v=(chirp(1400,1400)*.24+sine(2000)*.13+sine(2810)*.10)*dec(5);break;
 case 'cash':v=(sine(1380)*.34+sine(1900)*.22)*dec(8)+hi*.22*dec(24);break;
 case 'phone':v=(sine(823)*.32+sine(1120)*.2)*(Math.sin(tau*3*t)>0?1:.04)*dec(2);break;
 case 'button':v=(sine(1050)*.4+hi*.1)*dec(34);break;
 case 'splash':v=(hi*.55+lo*.33)*dec(8)*(1+.2*sine(17));break;
 case 'wind':v=lo*.38*(.66+.3*sine(.34));break;
 case 'rain':v=hi*.23+lo*.36+noise*(Math.abs(noise)>.985?.15:0);break;
 case 'birds':{let q=t%1.37;v=lo*.08+(q<.15?Math.sin(tau*(1850*q+2200*q*q))*.17*Math.sin(Math.PI*q/.15):0);break}
 case 'crowd':v=(lo*.48+Math.sin(tau*205*t+.5*sine(2.8))*.035+Math.sin(tau*141*t+2*sine(3.7))*.035)*(.6+.4*sine(.5));break;
 case 'traffic':v=lo*.42+sine(47)*(.075+.05*sine(.7));break;
 case 'room':v=lo*.16+hi*.035;break;
 case 'heartbeat':{let q=t%.48;v=(sine(51)*.7+lo*.3)*Math.exp(-q*22);break}
 case 'alarm':v=(sine(790)*.32+sine(1030)*.19)*(Math.sin(tau*4*t)>0?1:.03);break;
 case 'paper':v=(hi*.42+lo*.2)*Math.sin(Math.PI*u)**2*(.7+.3*sine(23));break;
 case 'clap':v=hi*.71*dec(24)+lo*.35*dec(17);break;
 case 'jump':v=chirp(200,1250)*.35*dec(9)+hi*.08*dec(15);break;
 case 'laugh_sting':v=chirp(380,-400)*.28*(.55+.45*sine(12))*dec(6);break;
 case 'error':v=chirp(290,-340)*.28*dec(5);break;
 case 'success':v=(chirp(780,1050)*.3+sine(1560)*.16)*dec(5);break;
 }
 out[i]=Math.max(-1,Math.min(1,v*e));
 }
 return out;
}
