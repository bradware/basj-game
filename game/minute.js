// The super move in the last fight: he gets the mic for one minute and does his joke. Nobody laughs. That's the punch.
import * as T from './v/three.module.js';import {canvasTex} from './world.js';import {Spring,ss} from './actor.js';import {MINUTE} from './level.js';
const INK='#221619',cl=T.MathUtils.clamp;
const micT=()=>canvasTex(160,900,x=>{x.clearRect(0,0,160,900);x.lineJoin='round';x.strokeStyle=INK;const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
    x.fillStyle='#3a3a44';x.lineWidth=9;x.beginPath();x.ellipse(80,868,66,20,0,0,7);x.fill();x.stroke();rr(70,190,20,676,8);x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.3)';x.fillRect(75,200,4,650);x.fillStyle='#55555f';rr(62,470,36,40,8);x.fill();x.stroke();
    x.fillStyle='#2b2b33';x.beginPath();x.moveTo(54,96);x.lineTo(106,96);x.lineTo(94,214);x.lineTo(66,214);x.closePath();x.fill();x.stroke();const g=x.createRadialGradient(62,40,4,80,60,46);g.addColorStop(0,'#f4f4f6');g.addColorStop(1,'#8d8f9a');x.fillStyle=g;x.beginPath();x.arc(80,58,42,0,7);x.fill();x.save();x.clip();x.strokeStyle='rgba(34,22,25,.45)';x.lineWidth=3;for(let i=-6;i<13;i++){x.beginPath();x.moveTo(20+i*14,10);x.lineTo(70+i*14,110);x.moveTo(70+i*14,10);x.lineTo(20+i*14,110);x.stroke()}x.restore();x.lineWidth=9;x.strokeStyle=INK;x.beginPath();x.arc(80,58,42,0,7);x.stroke();x.fillStyle='#c9a24a';rr(50,92,60,15,5);x.fill();x.lineWidth=6;x.stroke()}),
  // the light from above: a cone, and where it lands
  beamT=()=>canvasTex(256,512,x=>{const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'rgba(255,240,200,.75)');g.addColorStop(1,'rgba(255,236,190,.28)');x.filter='blur(5px)';x.fillStyle=g;x.beginPath();x.moveTo(108,0);x.lineTo(148,0);x.lineTo(238,504);x.lineTo(18,504);x.closePath();x.fill()}),
  poolT=()=>canvasTex(256,128,x=>{const g=x.createRadialGradient(64,64,8,64,64,62);g.addColorStop(0,'rgba(255,242,205,.95)');g.addColorStop(.75,'rgba(255,236,190,.65)');g.addColorStop(1,'rgba(255,236,190,0)');x.scale(2,1);x.fillStyle=g;x.fillRect(0,0,128,128)});
// seven strokes for a digit
const SEG=[0x77,0x24,0x5d,0x6d,0x2e,0x6b,0x7b,0x25,0x7f,0x6f],digit=(x,n,X,Y,w,h,on)=>{const t=w*.20,s=[[t*.6,0,w-t*1.2,t],[0,t*.6,t,h/2-t*.9],[w-t,t*.6,t,h/2-t*.9],[t*.6,h/2-t/2,w-t*1.2,t],[0,h/2+t*.3,t,h/2-t*.9],[w-t,h/2+t*.3,t,h/2-t*.9],[t*.6,h-t,w-t*1.2,t]];s.forEach(([a,b,c,d],i)=>{x.fillStyle=SEG[n]>>i&1?on:'rgba(255,60,40,.09)';x.beginPath();x.roundRect(X+a,Y+b,c,d,t*.4);x.fill()})};
// how far the clock is during each line: from, to, in so many seconds
const RUN=[[60,54,.75],[54,17,3.2],[17,5,1.0],[5,1,1.1],[0,0,1]];
export function makeMinute({scene,b,v,crew,ui,sfx,music,talk,busy,shake,puff,dim,AX}){
  let on=0,t=0,sec=-1,hit=0,li=-1,up=0,gone=0;const mk=(m,w,h,o,add)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:m,transparent:true,depthWrite:false,depthTest:false,fog:false,...(add?{blending:T.AdditiveBlending}:{})}));q.renderOrder=o;q.userData.keep=1;q.visible=false;scene.add(q);return q};
  let P=null;const clock=()=>{const c=document.createElement('canvas');c.width=300;c.height=520;const x=c.getContext('2d'),m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.generateMipmaps=false;m.minFilter=T.LinearFilter;return{m,draw(s,off){x.clearRect(0,0,300,520);x.lineJoin='round';x.strokeStyle=INK;x.fillStyle='#4a4a55';x.lineWidth=8;x.beginPath();x.roundRect(140,150,20,350,6);x.fill();x.stroke();x.beginPath();x.ellipse(150,500,62,14,0,0,7);x.fill();x.stroke();x.fillStyle='#16110f';x.lineWidth=11;x.beginPath();x.roundRect(12,12,276,146,20);x.fill();x.stroke();x.strokeStyle='#6a5a50';x.lineWidth=3;x.beginPath();x.roundRect(21,21,258,128,14);x.stroke();if(!off){const r='#ff4a32';x.shadowColor='#ff2a10';x.shadowBlur=14;digit(x,s/60|0,38,40,54,90,r);x.fillStyle=r;x.fillRect(108,62,12,12);x.fillRect(108,96,12,12);digit(x,(s%60)/10|0,136,40,54,90,r);digit(x,s%10,206,40,54,90,r);x.shadowBlur=0}m.needsUpdate=true}}};
  const make=()=>P??=(()=>{const c=clock();c.draw(60);return{c,mic:mk(micT(),.27,1.52,20.6),clock:mk(c.m,.50,.867,19.0),beam:mk(beamT(),2.1,4.6,18.7,1),pool:mk(poolT(),2.0,.42,18.65,1)}})(),drop=new Spring(0,15,.42);
  return{get on(){return on},make,
    start(){make();on=1;t=0;sec=-1;hit=0;li=-1;gone=0;drop.snap(0);music(null);sfx('scratch');ui.banner('One minute','Super move',1.15);b.fall=0;const L=talk({n:'boss',L:[['v','',{t:.75}],['v',MINUTE[0],{t:2.5}],['v','',{t:1.0}],['v',MINUTE[1],{t:1.2}],['v','',{t:1.1}]],i:0,t:0,main:1,st:0,at:AX-.95,fx:1,mic:1})},
    // i: which line, e: how long it has been running. Gives back 1 when it lands
    step(dt,T_){if(!P)return 0;const k=on&&!hit?1:0;t+=dt;up+=(k-up)*(1-Math.exp(-(k?9:14)*dt));const{mic,clock,beam,pool,c}=P;drop.t=on?1:0;const d=drop.step(dt);let land=0;
      if(on){const i=T_?.mic?T_.i:5,e=T_?.mic?T_.t:0;if(i!==li){li=i;if(i===0)sfx('lamp');if(i===2)sfx('crickets');if(i===4)sfx('cough')}
        // the minute is a short one
        const[f0,f1,d1]=RUN[Math.min(i,4)],q=Math.round(f0+(f1-f0)*cl(e/d1,0,1));if(q!==sec){sec=q;c.draw(q)}
        if(!hit&&(i>4||i===4&&e>.45)){hit=1;land=1;on=0;gone=.001;sfx('buzz')}}
      else if(gone)gone+=dt;
      const vis=on||gone&&gone<1.4;mic.visible=clock.visible=!!vis;beam.visible=pool.visible=up>.02;beam.material.opacity=up*.62;pool.material.opacity=up*.7;
      if(vis){const f=gone?gone:0;mic.position.set(v.mx-.36,.76+(1-d)*3.2*(on?1:0)+(f?-.2*Math.min(1,f/.3):0),-.5);mic.rotation.z=f?1.35*Math.min(1,f/.3)**2:0;mic.material.opacity=clock.material.opacity=1-ss(.9,1.35,f);clock.position.set(AX-.18,.43,-.98);clock.scale.y=on?cl(d,.2,1.15):1}
      if(on)v.mx=v.x;beam.position.set(v.x,2.3,-.96);pool.position.set(v.x,.03,-.9);return land}}}
