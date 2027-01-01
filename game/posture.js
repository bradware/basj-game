// He stands around and slowly turns into a shrimp. Doug sees it. Then the paper bag.
import * as T from './v/three.module.js';import {canvasTex} from './world.js';import {Spring,ss} from './actor.js';
const cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t,INK='#221619';
// ---- a brown grocery bag upside down, as wide as the picture. k: f from the front, s from the side, b from behind. shut: he blinks
const crease=(x,l,c='rgba(92,58,26,.55)',w=4)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';for(const p of l){x.beginPath();p.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a,b));x.stroke()}},
  poly=(x,p)=>{x.beginPath();p.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a,b));x.closePath()},
  // the open end is cut in little teeth
  teeth=(x0,y0,x1,y1,n)=>{const l=[];for(let i=0;i<=n*2;i++){const u=i/(n*2);l.push([mix(x0,x1,u),mix(y0,y1,u)+(i&1?13:0)])}return l},
  hole=(x,cx,cy,rx,ry,look,shut)=>{x.save();x.beginPath();for(let i=0;i<14;i++){const a=i/14*6.283,r=1+[.05,-.04,.08,-.02,.03,-.06,.06][i%7];x[i?'lineTo':'moveTo'](cx+Math.cos(a)*rx*r,cy+Math.sin(a)*ry*r)}x.closePath();x.fillStyle='#2a1a14';x.fill();x.strokeStyle='#f0d2a0';x.lineWidth=11;x.stroke();x.strokeStyle=INK;x.lineWidth=5;x.stroke();x.clip();
    if(shut){x.fillStyle='#c98f68';x.fillRect(cx-rx,cy-ry,rx*2,ry*2);x.strokeStyle=INK;x.lineWidth=7;x.beginPath();x.moveTo(cx-rx,cy+2);x.quadraticCurveTo(cx,cy+15,cx+rx,cy+2);x.stroke()}else{x.fillStyle='#fdf8ee';x.beginPath();x.ellipse(cx,cy+3,rx*.80,ry*.72,0,0,7);x.fill();x.fillStyle='#4a2c18';x.beginPath();x.arc(cx+look,cy+3,rx*.40,0,7);x.fill();x.fillStyle='#140c0a';x.beginPath();x.arc(cx+look,cy+3,rx*.22,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(cx+look+6,cy-4,4.5,0,7);x.fill()}x.restore()},
  sack=(k,shut)=>canvasTex(512,512,x=>{x.clearRect(0,0,512,512);const side=k==='s',m=k==='f'?392:k==='b'?120:330;/* where one panel meets the next */
    const out=[[58,34],[452,26],[470,200],[484,462],...teeth(484,462,30,470,12).slice(1,-1),[30,470],[44,210]],g=x.createLinearGradient(0,20,0,490);g.addColorStop(0,'#d9ab70');g.addColorStop(.5,'#cb9a5e');g.addColorStop(1,'#bd8a4e');poly(x,out);x.fillStyle=g;x.fill();
    x.save();poly(x,out);x.clip();
    // the panel that is turned away, and the fold down its middle
    const a=side?[[0,0],[m-6,0],[m+10,512],[0,512]]:k==='f'?[[m,0],[512,0],[512,512],[m+14,512]]:[[0,0],[m,0],[m-14,512],[0,512]];poly(x,a);x.fillStyle='rgba(88,48,18,.26)';x.fill();
    if(side){poly(x,[[60,30],[m-4,30],[186,196]]);x.fillStyle='rgba(255,226,170,.20)';x.fill();crease(x,[[[60,34],[186,196],[m-4,30]],[[186,196],[180,480]]])}
    crease(x,[side?[[m-4,20],[m+10,490]]:k==='f'?[[m,20],[m+14,490]]:[[m,20],[m-14,490]]],INK,5);
    crease(x,[[[70,92],[150,104],[230,88]],[[300,70],[356,86]],[[60,330],[120,312],[168,336]],[[250,404],[320,388],[372,410]],[[430,250],[462,238]],[[96,410],[140,428]]]);
    crease(x,[[[74,99],[152,111],[228,96]],[[64,337],[122,320],[166,343]],[[254,411],[320,396],[368,417]]],'rgba(255,232,186,.6)',3);x.restore();
    if(k==='f'){hole(x,140,236,44,37,3,shut);hole(x,290,232,44,37,3,shut)}else if(side)hole(x,416,234,33,37,9,shut);
    poly(x,out);x.strokeStyle=INK;x.lineWidth=12;x.lineJoin='round';x.stroke()});
// middle of his head in the three drawings, how wide the bag is there, all in points of the drawing
const HEAD={f:[801,138,318],s:[775,140,322],b:[748,150,300]},NECK={f:[796,269],s:[748,238],b:[748,262]};
// ---- the spine. From the belt up it leans back a little, then rolls over
const BELT=930,LEN=640,BACK=700,N=24,tab=[];let tk=9;
const spine=k=>{if(k===tk)return tab;tk=k;let x=0,y=0;for(let i=0;i<=N;i++){const u=i/N,a=k*(-.20+1.24*ss(.10,.98,u));tab[i]=[x,y,a];x+=Math.sin(a)*LEN/N;y-=Math.cos(a)*LEN/N}return tab},
  // where a point of his jersey goes
  curl=(k,x,y)=>{const s=BELT-y;if(s<=0)return[x,y];const L=spine(k),f=Math.min(s/LEN,1)*N,i=Math.min(N-1,f|0),w=f-i,A=L[i],B=L[i+1],a=mix(A[2],B[2],w),r=x-BACK,o=Math.max(0,s-LEN),c=Math.cos(a),n=Math.sin(a);return[BACK+mix(A[0],B[0],w)+c*r+n*o,BELT+mix(A[1],B[1],w)+n*r-c*o]};
export function makePosture({scene,b,crew,cam,sfx,puff}){
  const k=new Spring(0,17,.62),P={k,did:0,busy:0,lock:0,on:0,get force(){return force}},tx={},mt=()=>new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,alphaTest:.02}),bag=new T.Mesh(new T.PlaneGeometry(1,1),mt()),pic=(v,s)=>tx[v+s]??=sack(v,s);bag.visible=false;bag.frustumCulled=false;
  let stage=0,want=0,fly=null,t=0,drop=0,sq=new Spring(1,22,.34),wob=new Spring(0,12,.22),force=0,wait=0,late=0,carry=0,toss=0,rise=1500,fall=.30;const from=new T.Vector3,to=new T.Vector3,ws=new T.Vector3;
  // ---- bending: the jersey rolls, the head and what hangs from the shoulders just comes along
  const ap=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
  P.head=p=>{const[nx,ny]=NECK[p.view],M=p.B.head.M,a=Math.atan2(M[1],M[0]),q=ap(M,nx,ny);if(p.view!=='s'||Math.abs(k.x)<.002)return{a,q,n:[nx,ny]};const L=spine(k.x),z=k.x;/* neck out, face down, but he still looks where he's going */return{a:a+L[N][2]*.80,q:curl(z,q[0],q[1]),n:[nx,ny]}};
  P.bend=p=>{const z=k.x;if(p.view!=='s'||Math.abs(z)<.002)return;const H=P.head(p),qh=ap(p.B.head.M,...H.n),da=H.a-Math.atan2(p.B.head.M[1],p.B.head.M[0]),c=Math.cos(da),s=Math.sin(da),push=z*26;
    const arm={};for(const n of['armN','armF']){const B=p.B[n],m=ap(B.M,B.x,B.y),q=curl(z,m[0],m[1]);arm[n]=[m,q,-.10*z]}
    for(const q of p.parts){if(!q.vis)continue;const o=q.o,n=q.n;if(n==='torso')for(let i=0;i<o.length;i+=2){const r=curl(z,o[i],o[i+1]);o[i]=r[0];o[i+1]=r[1]}
      else if(/^(head|hair)/.test(n))for(let i=0;i<o.length;i+=2){const x=o[i]-qh[0],y=o[i+1]-qh[1];o[i]=H.q[0]+push+c*x-s*y;o[i+1]=H.q[1]+s*x+c*y}
      else if(n!=='legs'){const[m,g,a]=arm[/^(armN|bag)$/.test(n)?'armN':'armF'],C=Math.cos(a),S=Math.sin(a);for(let i=0;i<o.length;i+=2){const x=o[i]-m[0],y=o[i+1]-m[1];o[i]=g[0]+C*x-S*y;o[i+1]=g[1]+S*x+C*y}}}};
  // ---- whoever has something to say and isn't in the picture leans in from the edge. Doug has the line, Rei has the bag
  const leaner=(n,top,after)=>{const D=crew.find(c=>c.n===n),lean=new Spring(0,11,.62),me={n,look:'main',looks:{main:D.p},x:0,top,h:top};let peek=0,side=1,home=null;
    const edge=()=>Math.tan(cam.fov*Math.PI/360)*(cam.position.z-.3)*cam.aspect,away=()=>{if(!home)return;const h=home;home=null;after?.(h.p);h.r.position.set(h.x,h.y,h.z);h.r.rotation.z=0;h.p.order(Math.floor(h.o))};
    return{D,me,get on(){return!!home},get side(){return side},get k(){return lean.x},
      call(face){const e=edge(),off=Math.abs(D.x-cam.position.x)>e-.45||D.gone;if(!off){peek=0;me.x=D.x;me.top=D.look==='main'&&D.top||D.h;me.looks=D.looks;me.look=D.look;D.nod.v+=9;return}
        const p=D.looks[D.look],r=p.root;if(!home)home={r,p,x:r.position.x,y:r.position.y,z:r.position.z,o:p.parts[0].mesh.renderOrder};me.looks={main:p};me.look='main';side=face;peek=1;p.order(121);lean.snap(0);sfx('whip')},
      leave(){if(peek)peek=2},stop(){if(peek){peek=0;away()}},
      step(dt,pose){if(!home)return;lean.t=peek===1?1:0;const q=lean.step(dt);if(peek===2&&q<.03){peek=0;away();return}const r=home.r,a=.44*q,X=cam.position.x+side*(edge()+1.05-.72*q);r.position.set(X,-.10,.3);r.rotation.z=side*a;const h=D.top||D.h;me.x=X-side*Math.sin(a)*h*.93;me.top=Math.cos(a)*h-.08;D.q.step?.(dt);if(D.look==='main')home.p.show();pose?.(home.p,q)}}},
    DO=leaner('dou',1.9),RE=leaner('rei',1.86,p=>loose(p,0)),D=DO.D;
  P.doug=DO.me;P.rei=RE.me;P.call=DO.call;P.leave=DO.leave;Object.defineProperty(P,'out',{get:()=>RE.on});
  // Rei stops juggling for this. s/reibag.webp is him with that arm cut loose, so it can come up. The bag sits where the hand would be
  let arm=0,cuff=null,sleeve=null;const AX_=[620,400],HAND=[738,952],PL=(x,y)=>[187.84+(x-2.01)*1.0533,176+(y-2)*1.0533],UP=-1.32,
    reach=(p,x,y)=>{const a=UP*arm,c=Math.cos(a),s=Math.sin(a),X=x-AX_[0],Y=y-AX_[1];return ap(p.B.chest.M,AX_[0]+c*X-s*Y,AX_[1]+s*X+c*Y)},
    loose=(p,on)=>{const u=p.P.upper.mesh.material;if(!cuff||!!sleeve?.visible===!!on)return;if(!sleeve){const G=new T.PlaneGeometry(1,1),uv=G.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,(i&1?755:565)/760,(i>1?585:0)/760);const m=new T.Mesh(G,u.clone());m.material.map=cuff[1];m.frustumCulled=false;sleeve=m;p.inner.add(m);sleeve.plain=u.map}
      sleeve.visible=!!on;u.map=on?cuff[0]:sleeve.plain;u.needsUpdate=true},
    offer=p=>{const B=p.B;B.thL.r=-.12;B.shL.r=.10;B.ftL.r=.02;B.hips.ty=8;B.chest.r=0;B.head.r=-.05;B.head.sx=1;B.head.tx=0;loose(p,1);if(sleeve?.visible){sleeve.renderOrder=121.5;const A=sleeve.geometry.attributes.position,s=1/p.m.h;for(let i=0;i<4;i++){const q=reach(p,...PL(i&1?555:365,i>1?755:170));A.setXYZ(i,(q[0]-p.m.cx)*s,(p.m.foot-q[1])*s,0)}A.needsUpdate=true}};
  P.cuffs=t=>{t.flipY=false;const b=t.clone();b.repeat.set(1860/760,932/760);b.needsUpdate=true;cuff=[b,t]};
  // ---- the bag
  P.off=()=>{if(P.busy&&!P.on)P.did=0;P.busy=P.lock=P.said=0;force=0;stage=0;DO.stop();RE.stop();if(carry||toss){carry=toss=0;bag.visible=false}if(!P.on)return;P.on=0;drop=0;bag.updateWorldMatrix(true,false);scene.attach(bag);fly={t:0,vx:-b.face*1.5,vy:3.3,w:b.face*5};bag.renderOrder=139;sfx('paper')};
  P.wear=(soft)=>{if(P.on)return;P.on=1;drop=.001;rise=soft?170:1500;fall=soft?.12:.30;fly=null;carry=toss=0;P.busy=P.lock=0;if(!soft)sfx('whip')};
  // after Doug's talk everybody gets to see it, also in Watch it
  P.soon=()=>{if(!P.did&&!P.on){force=1;wait=0;late=0}};
  // may: he is just standing there. still: for how long. eats: he'd rather have his cereal
  P.step=(dt,may,still,eats,talk,say)=>{t+=dt;if(force&&(late+=dt)>7){force=0;P.busy=P.lock=0}
    if(force&&may&&!talk){P.busy=P.lock=1;wait+=dt;still=1.05+wait*2.6}
    else if(force&&P.busy&&!talk&&!P.did){/* something got in the way */P.busy=P.lock=0;wait=0}
    const held=talk?.post&&talk.i===0,idle=may&&!P.on&&!(talk?.post&&talk.i>0)&&(!talk||talk.free);let n=0;
    if(held&&may)n=3;else if(idle&&(still<7.2||!eats))n=still>4.1?3:still>2.9?2:still>1.7?1:0;
    if(n>stage)sfx('creak');if(n<stage&&stage>1)sfx('snap');stage=n;k.t=[0,.36,.70,1][n];k.w=n?13:24;k.z=n?.62:.42;k.step(dt);
    P.side=n>0||k.x>.25&&may;P.full=n===3&&k.x>.9;
    /* only near Doug, once he has had his talk. Anywhere else he just sinks */if(P.full&&!P.did&&!talk&&may&&still>4.9&&(force||D.done&&Math.abs(b.x-D.x)<3)){P.did=1;P.busy=1;force=0;P.lock=1;say();return leans(dt)}
    if(P.did&&P.busy){if(!talk?.post){/* he ran into the next guy before it was over: another time */if(talk&&!talk.free){P.did=0;P.busy=P.lock=P.said=carry=toss=0;DO.leave();RE.leave();if(!P.on)bag.visible=false}else if(carry&&!toss)toss=.001;else if(!P.on&&!toss)P.wear()}else if(talk.i===0){if(talk.t<.05&&!P.said){P.said=1;DO.call(b.face)}}else if(talk.i===1){P.said=0;DO.leave()}else{if(!carry&&!toss&&!P.on){carry=1;fly=null;RE.call(-1)}/* he is still saying it when the bag is on its way */if(carry&&!toss&&talk.t>1.0)toss=.001}}
    leans(dt)};
  const leans=dt=>{DO.step(dt);const up=carry&&!toss?1:0;arm+=(up-arm)*(1-Math.exp(-(up?9:12)*dt));RE.step(dt,offer)};
  // on his head, whichever way he looks
  P.show=(p,dt)=>{if(fly){fly.t+=dt;fly.vy-=11*dt;bag.position.x+=fly.vx*dt;bag.position.y+=fly.vy*dt;bag.rotation.z+=fly.w*dt;bag.material.opacity=1-ss(.45,.8,fly.t);if(fly.t>.8){fly=null;bag.visible=false;bag.material.opacity=1}return}
    if(carry||toss)return bring(p,dt);if(!P.on){bag.visible=false;return}const v=p.view,H=P.head(p),h=HEAD[v],s=1/p.m.h,c=Math.cos(H.a),n=Math.sin(H.a),x=h[0]-H.n[0],y=h[1]-H.n[1],shut=(t%3.1)<.13||(t%7.3)<.12;
    if(bag.parent!==p.inner){p.inner.add(bag);bag.renderOrder=p.parts.reduce((a,q)=>/^(head|hairF|h[fb]1)$/.test(q.n)?Math.max(a,q.mesh.renderOrder):a,0)+.005}
    const map=pic(v,v!=='b'&&shut?1:0);if(bag.material.map!==map){bag.material.map=map;bag.material.needsUpdate=true}
    let up=0;if(drop){drop+=dt;const u=Math.min(1,(drop-.001)/fall);up=(1-u*u)*rise;if(u>=1&&drop<9){drop=99;sq.v=-9;wob.v=2.2;b.head.v+=2.4;sfx('paper')}}
    sq.step(dt);wob.t=-cl(b.vx*b.face*.02,-.05,.08);wob.step(dt);const q=cl(sq.x,.7,1.3);
    bag.position.set((H.q[0]+c*x-n*y-p.m.cx)*s,(p.m.foot-(H.q[1]+n*x+c*y)+up)*s,0);bag.rotation.set(0,0,-H.a+wob.x*(up?0:1)+(up?.25:0));bag.scale.set(h[2]*s/Math.sqrt(q)*1.03,h[2]*s*q*1.03,1);bag.visible=true};
  // from his hand, over whoever is in between, onto the head
  const bring=(p,dt)=>{const r=RE.me.looks.main.root,w=HEAD.f[2]/p.m.h*p.inner.getWorldScale(ws).y*1.03;if(bag.parent!==scene)scene.add(bag);const map=pic('f',0);if(bag.material.map!==map){bag.material.map=map;bag.material.needsUpdate=true}bag.renderOrder=122;bag.visible=RE.on||toss>0;
    if(!toss){const q=RE.me.looks.main,s=1/q.m.h;if(!q.B.chest.M)return;const h=reach(q,...HAND);from.set((h[0]-q.m.cx)*s,(q.m.foot-h[1])*s,0);r.updateWorldMatrix(true,false);r.localToWorld(from);from.z=.32;bag.position.copy(from);bag.rotation.set(0,0,-.06+Math.sin(t*7)*.05);bag.scale.set(w,w,1);return}
    toss+=dt;const u=Math.min(1,toss/.52),H=P.head(p),h=HEAD[p.view],s=1/p.m.h,c=Math.cos(H.a),n=Math.sin(H.a),x=h[0]-H.n[0],y=h[1]-H.n[1];to.set((H.q[0]+c*x-n*y-p.m.cx)*s,(p.m.foot-(H.q[1]+n*x+c*y)+170)*s,0);p.inner.updateWorldMatrix(true,false);p.inner.localToWorld(to);
    bag.position.set(mix(from.x,to.x,u),mix(from.y,to.y,u)+4*.42*u*(1-u),.32);bag.rotation.set(0,0,RE.side*6.283*ss(0,1,u));bag.scale.set(w,w,1);if(u>=1){RE.leave();P.wear(1)}};
  P.mesh=bag;return P}
