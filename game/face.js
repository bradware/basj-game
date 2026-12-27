// Draws eyes, brows and mouth onto the painted face. Units are millimetres on the face, y down from the eye line.
const S=1024;
const CFG={
 brad:{eye:[[-32,-11.5],[32,-11.5]],ew:14.5,eh:5.4,tilt:.05,iris:['#3b2519','#6b4630'],lid:.34,lash:'#1f1311',brow:[[-32,-34,26,12.5],[32,-35,26,12.5]],mouth:[0,63.5,37,17],lip:'#b9604c',lip2:'#cf7d63',up:4.5,skin:'#d08a62',mw:1},
 rei:{eye:[[-32,-12.5],[32,-12.5]],ew:13.5,eh:4.6,tilt:-.02,iris:['#33241a','#5d4330'],lid:.80,lo:.62,lash:'#21140f',brow:[[-33,-31,24,10],[33,-31,24,10]],mouth:[0,61.5,36,14.5],lip:'#c2644a',lip2:'#d98264',up:4.5,skin:'#d58657',mw:1},
 vid:{eye:[[-32,-12],[32,-12]],ew:14,eh:4.9,tilt:.03,iris:['#2f2a22','#5f5a44'],lid:.72,lo:.72,lash:'#2a1a14',brow:[[-30,-27,24,8.5],[33,-28,26,8.5]],mouth:[0,60.5,35,12.5],lip:'#c07864',lip2:'#d49680',up:-1.5,skin:'#e0a07e',mw:.92}};
export const VIS={A:[23,11.5,.8],E:[26,8.5,1],I:[25,6,1],O:[14.5,11,.35],U:[11,7,0],F:[20,4,1],L:[22,9,.9],M:[23,0,0]};
export function visemeOf(ch){ch=ch.toLowerCase();if('aáà'.includes(ch))return'A';if('eéè'.includes(ch))return'E';if('iíy'.includes(ch))return'I';if('oó'.includes(ch))return'O';if('uúüwq'.includes(ch))return'U';if('fv'.includes(ch))return'F';if('mbp'.includes(ch))return'M';if('ldtnrszcgjkxñh'.includes(ch))return'L';return null}
export class Face{
  constructor(c){this.c=c;this.g=CFG[c.id];const f=c.meta.face;this.f=f;this.x=c.faceCanvas.getContext('2d');this.kx=S/((f.x1-f.x0)*1000);this.ky=S/((f.y1-f.y0)*1000);this.ox=-f.x0*1000;this.oy=f.y1*1000;
    this.p={};for(const [n,[x,y,w,h]] of Object.entries({bl:this.g.brow[0],br:this.g.brow[1],m:this.g.mouth,el:[...this.g.eye[0],21,12],er:[...this.g.eye[1],21,12]}))this.p[n]=this.patch(x,y,w,h);
    this.s={vis:null,mouth:'paint',browL:0,browR:0,tilt:0,lid:0,gx:0,gy:0,paintEyes:false};this.key='';this.draw()}
  patch(x,y,w,h){const cv=document.createElement('canvas'),W=Math.ceil(w*2.3*this.kx),H=Math.ceil(h*2.3*this.ky);cv.width=W;cv.height=H;const q=cv.getContext('2d');q.save();q.translate(W/2,H/2);q.scale(W/2,H/2);const g=q.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#000');g.addColorStop(.80,'#000');g.addColorStop(.97,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(-1,-1,2,2);q.restore();q.globalCompositeOperation='source-in';q.drawImage(this.c.faceImg,-((x+this.ox)*this.kx-W/2),-((y+this.oy)*this.ky-H/2));return{cv,x,y,w:w*2.3,h:h*2.3}}
  put(p,dx=0,dy=0,r=0,sy=1,sx=1){const x=this.x;x.save();x.translate(p.x+dx,p.y+dy);x.rotate(r);x.drawImage(p.cv,-p.w/2*sx,-p.h/2*sy,p.w*sx,p.h*sy);x.restore()}
  update(){const s=this.s,k=[s.vis,s.mouth,...[s.browL,s.browR].map(v=>Math.round(v*2)),Math.round(s.tilt*20),Math.round(s.lid*8),Math.round(s.gx*8),Math.round(s.gy*8),s.paintEyes].join();if(k!==this.key){this.key=k;this.draw()}}
  draw(){const x=this.x,s=this.s,g=this.g;x.setTransform(1,0,0,1,0,0);x.drawImage(this.c.cleanImg,0,0);x.setTransform(this.kx,0,0,this.ky,this.ox*this.kx,this.oy*this.ky);x.lineCap=x.lineJoin='round';
    if(s.paintEyes&&s.lid<.3){this.put(this.p.el);this.put(this.p.er)}else{this.eye(0);this.eye(1)}
    this.put(this.p.bl,0,-s.browL,s.tilt);this.put(this.p.br,0,-s.browR,-s.tilt);
    this.mouth();this.c.faceTex.needsUpdate=true}
  eye(i){const x=this.x,g=this.g,s=this.s,[cx,cy]=g.eye[i],w=g.ew,sg=i?1:-1;x.save();x.translate(cx,cy);x.rotate(sg*-g.tilt);const lid=Math.min(1,Math.max(-.4,s.lid)),open=1-lid,up=g.eh*1.5*open-g.lid*g.eh*open,lo=g.eh*(.75*(g.lo||1)+.12*lid);
    const topY=-up,botY=lo;const shape=()=>{x.beginPath();x.moveTo(-w,1.2*(sg>0?1:-0.2));x.bezierCurveTo(-w*.55,topY*1.18+lo*lid,w*.45,topY*1.22+lo*lid,w,1.2*(sg<0?1:-0.2));x.bezierCurveTo(w*.5,botY*1.15,-w*.5,botY*1.2,-w,1.2*(sg>0?1:-0.2));x.closePath()};
    // painted hollow so the eye sits in the head
    let gr=x.createRadialGradient(0,-1,3,0,-1,w*1.45);gr.addColorStop(0,'rgba(110,55,38,.42)');gr.addColorStop(1,'rgba(110,55,38,0)');x.fillStyle=gr;x.save();x.scale(1,.62);x.beginPath();x.arc(0,-1,w*1.45,0,7);x.fill();x.restore();
    if(lid<.86){shape();x.save();x.clip();x.fillStyle='#d6c1ab';x.fillRect(-20,-20,40,40);const ix=s.gx*w*.52,iy=s.gy*3.4-.6;x.fillStyle=g.iris[0];x.beginPath();x.ellipse(ix,iy,6.3,6.3,0,0,7);x.fill();x.fillStyle=g.iris[1];x.beginPath();x.ellipse(ix,iy+.9,4.9,4.6,0,0,7);x.fill();x.fillStyle='#120b09';x.beginPath();x.arc(ix,iy,2.7,0,7);x.fill();x.fillStyle='rgba(60,28,22,.38)';x.fillRect(-20,topY-4+lo*lid,40,4.6+up*.28);x.fillStyle='#fffaf0';x.beginPath();x.arc(ix-2.1,iy-2.2,1.25,0,7);x.fill();x.fillStyle='rgba(196,110,90,.6)';x.beginPath();x.arc(-sg*w*.96,1,2,0,7);x.fill();x.restore()}
    x.strokeStyle=g.lash;x.lineWidth=2;x.beginPath();x.moveTo(-w-.6,1.2*(sg>0?1:-0.2));x.bezierCurveTo(-w*.55,topY*1.18+lo*lid,w*.45,topY*1.22+lo*lid,w+.6,1.2*(sg<0?1:-0.2));x.stroke();
    x.lineWidth=.8;x.strokeStyle='rgba(74,34,26,.75)';x.beginPath();x.moveTo(-w*.85,2.2);x.quadraticCurveTo(0,botY*1.25+.4,w*.85,2.2);x.stroke();
    x.strokeStyle='rgba(84,40,28,.62)';x.lineWidth=.9;x.beginPath();x.moveTo(-w*.9,-3.6);x.bezierCurveTo(-w*.4,-g.eh*1.5-3.6,w*.4,-g.eh*1.5-3.8,w*.95,-3.4);x.stroke();
    x.strokeStyle='rgba(120,60,42,.38)';x.lineWidth=1.1;x.beginPath();x.moveTo(-w*.7,botY+4.2);x.quadraticCurveTo(0,botY+7,w*.75,botY+3.6);x.stroke();x.restore()}
  mouth(){const x=this.x,g=this.g,s=this.s,[mx,my]=g.mouth;let v=s.vis&&VIS[s.vis];
    if(!v&&s.mouth==='paint'){this.put(this.p.m);return}
    let [w,o,t]=v||[27,0,0],up=g.up;w*=g.mw;if(!v){if(s.mouth==='flat'){up=0;w=24}if(s.mouth==='frown'){up=-3.5;w=23}if(s.mouth==='o'){w=9;o=8;up=0}if(s.mouth==='grimace'){w=28;o=8;t=2;up=1}if(s.mouth==='grin'){w=31;o=12;t=1;up=8}if(s.mouth==='smirk'){up=3}}
    x.save();x.translate(mx,my-3);const cy=-up,ot=o*.30,ob=o*.85;
    const line=(k)=>{x.moveTo(-w,cy);x.bezierCurveTo(-w*.5,k,w*.5,k,w,cy)};
    x.fillStyle='rgba(120,52,38,.22)';x.beginPath();x.ellipse(0,ob+9.5,w*.5,2.6,0,0,7);x.fill();
    x.fillStyle=g.lip;x.beginPath();x.moveTo(-w-1,cy);x.bezierCurveTo(-w*.45,-ot-5.2,-4,-ot-5,0,-ot-3.4);x.bezierCurveTo(4,-ot-5,w*.45,-ot-5.2,w+1,cy);x.bezierCurveTo(w*.5,2,-w*.5,2,-w-1,cy);x.fill();
    x.fillStyle=g.lip2;x.beginPath();line(ob+1);x.bezierCurveTo(w*.55,ob+9,-w*.55,ob+9,-w,cy);x.fill();
    if(o>1){x.beginPath();x.moveTo(-w,cy);x.bezierCurveTo(-w*.5,-ot-1,w*.5,-ot-1,w,cy);x.bezierCurveTo(w*.55,ob*1.33+2,-w*.55,ob*1.33+2,-w,cy);x.closePath();x.save();x.clip();x.fillStyle='#3a1412';x.fillRect(-40,-30,80,80);if(o>7){x.fillStyle='#b5574c';x.beginPath();x.ellipse(0,ob+3.5,w*.55,o*.34,0,0,7);x.fill()}
      if(t>0){x.fillStyle='#efe3cf';x.beginPath();x.moveTo(-w,cy-4);x.lineTo(w,cy-4);x.lineTo(w,cy);const td=t>1?20:-ot+Math.min(5.6,o*.62);x.bezierCurveTo(w*.5,td+1,-w*.5,td+1,-w,cy);x.fill();x.strokeStyle='rgba(120,84,66,.45)';x.lineWidth=.5;for(let k=-4;k<=4;k++){x.beginPath();x.moveTo(k*4.6+2.3,-14);x.lineTo(k*4.4+2.2,td+.5);x.stroke()}if(t>1){x.beginPath();x.moveTo(-w,o*.3);x.lineTo(w,o*.3);x.stroke()}}
      x.restore();x.strokeStyle='#33150f';x.lineWidth=1.3;x.beginPath();x.moveTo(-w,cy);x.bezierCurveTo(-w*.5,-ot-1,w*.5,-ot-1,w,cy);x.bezierCurveTo(w*.55,ob*1.33+2,-w*.55,ob*1.33+2,-w,cy);x.stroke()}
    else{x.strokeStyle='#4a1f17';x.lineWidth=1.9;x.beginPath();line(1.2);x.stroke()}
    x.strokeStyle='rgba(84,36,26,.7)';x.lineWidth=1.3;for(const a of[-1,1]){x.beginPath();x.moveTo(a*(w+1.2),cy-1.8);x.quadraticCurveTo(a*(w+3),cy,a*(w+1.6),cy+2.4);x.stroke()}x.restore()}}
