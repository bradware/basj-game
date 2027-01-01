// Talk mode: you are standing right in front of him. Only the other guy is on screen, a big drawn face that breathes, blinks and talks.
// Screen units: the picture is 1 tall. The two sets sit side by side; the camera never moves, it only cuts between them.
import * as T from './v/three.module.js';import {cutout,load,up} from './park.js';import {Spring,ss} from './actor.js';import {Mug} from './pint.js';import {Huh} from './huh.js';import {Lunch,lunchUp} from './lunch.js';
const cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t,R=(a,b)=>a+(b-a)*Math.random();
// how far each jaw drops, how much the head moves, where the face is in the drawing (measured on the sheet, doubled)
const F={ant:{j:30,my:640,x:850,top:20},lac:{j:26,my:610,x:820,top:20},rei:{j:22,my:520,x:784,top:26},ban:{j:20,w:275,my:670,x:950,top:50},dou:{j:28,my:660,x:930,top:20,hand:[.93,.17]},alt:{j:26,w:290,my:940,x:960,top:0,hand:[1.00,.16]},tre:{j:24,my:600,x:700,top:60},tri:{j:28,my:680,x:636,top:20}};
const HAND={dou:'hand',alt:'hand2'};
class Face{
  constructor(n,mk,S){this.n=n;this.f=F[n];this.p=mk(200);this.root=this.p.root;this.t=R(0,9);this.bl=R(1,3);this.sy=0;this.open=new Spring(0,30,.75);this.nod=new Spring(0,8,.5);this.tilt=new Spring(0,5,.8);this.brow=new Spring(0,14,.6);this.hair=new Spring(0,5.5,.28);this.look=0;this.toss=0;for(const q of this.p.parts)q.mesh.material.depthTest=false;if(HAND[n])load(`s/${HAND[n]}.webp`).then(t=>{up(t);const[W_,H_,px,py]=n==='dou'?[811,1134,684,1024]:[919,1266,786,1151],w=W_/1000,h=H_/1000,g=new T.PlaneGeometry(w,h);g.translate(w/2-px/1000,-h/2+py/1000,0);const m=new T.Mesh(g,new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false}));m.renderOrder=201;m.visible=false;this.root.add(m);this.hand=m});if(n==='dou')load('s/bino.webp').then(t=>{up(t);this.glasses(t)});if(n==='ant'){this.hh=new Huh(this);load('s/pint.webp').then(t=>{up(t);this.mug=new Mug(this,t,q=>S.snd?.(q));load('s/lunch.webp').then(p=>{up(p);this.lunch=new Lunch(this,t,p,S);S.props.lunch||lunchUp(S,p,t)})})}}
  // the binoculars: both arms and all. A bird goes past in the glass
  glasses(t){const w=1.34,h=1.56,mk=(g,o)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,...o}));return m},g=new T.PlaneGeometry(w,h);g.translate(w/2-.67,.27-h/2,0);const m=mk(g,{map:t});m.renderOrder=202;m.visible=false;const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');x.fillStyle='#1d1216';x.beginPath();x.moveTo(2,16);x.quadraticCurveTo(30,8,54,27);x.quadraticCurveTo(64,20,74,27);x.quadraticCurveTo(98,8,126,16);x.quadraticCurveTo(98,24,76,42);x.lineTo(72,46);x.lineTo(76,60);x.lineTo(52,60);x.lineTo(56,46);x.lineTo(52,42);x.quadraticCurveTo(30,24,2,16);x.fill();x.fillStyle='#b5482a';x.fillRect(56,51,16,7);const bt=new T.CanvasTexture(c);bt.colorSpace=T.SRGBColorSpace;m.birds=[-.15,.15].map(x0=>{const q=mk(new T.PlaneGeometry(.075,.0375),{map:bt});q.renderOrder=203;q.x0=x0;m.add(q);return q});this.root.add(m);this.gl=m;this.bk=new Spring(0,7,.72);this.bino=0}
  // talking: 0 or 1. pep: how hard he moves while he does it
  step(dt,talking,pep=1){/* he just looks at you, and blinks once */if(this.stare){this.stare+=dt;const lid=this.p.P.lid;if(lid)lid.vis=this.stare>2.25&&this.stare<2.4;this.p.show();return}this.t+=dt;const t=this.t,B=this.p.B,s=this;
    if(talking){s.sy-=dt;if(s.sy<0){s.sy=R(.065,.15);s.open.t=Math.random()<.2?.06:R(.35,1);if(Math.random()<.16){s.nod.v+=R(.12,.3)*pep*(Math.random()<.4?-1:1);s.brow.t=R(-.2,1)}}}else{s.open.t=0;s.brow.t*=Math.exp(-3*dt)}
    s.look-=dt;if(s.look<0){s.look=R(1.4,3.4);s.tilt.t=R(-.03,.03)}
    s.bl-=dt;if(s.bl<-.13)s.bl=Math.random()<.18?.12:R(1.8,4.6);const lid=s.p.P.lid;if(lid)lid.vis=s.bl<0||s.toss>.25&&s.toss<1.1||!!s.mug?.head[2];
    s.open.step(dt);s.nod.step(dt);s.tilt.step(dt);s.brow.step(dt);const o=Math.max(0,s.open.x),br=Math.sin(t*1.55);
    let r=s.tilt.x+s.nod.x*.10+Math.sin(t*.7)*.008,ty=s.nod.x*14-br*3;
    // looking through the binoculars he holds still and sweeps slowly from side to side
    if(s.gl){s.bk.t=s.bino;s.bk.step(dt);const q=cl(s.bk.x,0,1);r=mix(r,Math.sin(t*1.1)*.035+s.nod.x*.03,q);ty=mix(ty,s.nod.x*5-br*2,q)}
    // drinking: chin up, eyes shut, a nod with every gulp
    const mu=s.mug?.want||s.mug?.d>.01?s.mug.head:null;if(mu){r=mix(r,mu[0],s.mug.d);ty+=mu[1]}
    // it doesn't add up
    const hh=s.hh;let hx=0;if(hh){hh.think(dt);const q=hh.head;r+=q[0];hx=q[1];ty+=q[2]}
    // throwing the hair back: chin down and round, then up and it all flies
    if(s.toss>0){s.toss+=dt;const q=s.toss;r+=(-.20*ss(0,.45,q)+.34*ss(.45,.8,q)-.14*ss(1.0,1.7,q));ty+=34*ss(0,.4,q)-52*ss(.4,.75,q)+18*ss(1,1.6,q);if(q>1.8)s.toss=0}
    // the hand comes up from below, goes in at the temple, drags back through the curls and lets them drop
    if(s.hand){const q=s.toss,H=s.hand;H.visible=q>0&&q<1.75;if(H.visible){const a=ss(0,.40,q),d=ss(.42,1.0,q),z=ss(1.15,1.7,q),[ex,ey]=s.f.hand;H.position.set(ex+.16*(1-a)+.10*d+.12*z,ey-1.05*(1-a)-.02*d-1.2*z,0);H.rotation.z=-.34*(1-a)-.17*d-.25*z;if(q>.45&&q<1)s.hair.v+=dt*(2.2+Math.sin(q*40)*1.2)}}
    B.chest.sy=1+br*.0045;B.chest.sx=1+br*.0025;B.head.r=r;B.head.ty=ty;B.head.tx=Math.sin(t*.53)*4+hx;
    if(B.jaw){B.jaw.ty=o*s.f.j*(hh?1-cl(hh.s.flat.x,0,1):1)+(mu?mu[3]:0);B.jaw.r=o*.012}if(B.brow)B.brow.ty=-s.brow.x*9-o*2;
    s.hair.t=-r*1.3+Math.sin(t*1.9)*.012;s.hair.step(dt);const h=s.hair.x;if(B.hairL)B.hairL.r=h+Math.sin(t*2.3)*.006;if(B.hairR)B.hairR.r=h+Math.sin(t*2.1+1)*.006;s.p.show();hh?.show(o);s.mug?.step(dt);s.lunch?.step(dt);
    if(s.gl){const k=s.bk.x,H=s.gl;H.visible=k>.02;if(H.visible){const M=B.head.M,X_=945,Y_=440;H.position.set((M[0]*X_+M[2]*Y_+M[4]-800)/1000,(1600-(M[1]*X_+M[3]*Y_+M[5]))/1000-1.45*(1-k),0);H.rotation.z=-Math.atan2(M[1],M[0])-.10*(1-k);const u=(t%2.6)/1.7;for(const b of H.birds){b.visible=u<1;b.position.set(b.x0-.078+.156*u,.012+.03*u+Math.sin(u*9)*.004,0);b.material.opacity=ss(0,.12,u)*(1-ss(.88,1,u));b.scale.y=.75+.55*Math.sin(t*15)}}}}
  // a point of the drawing on the stage
  at(x,y){const[a,b]=this.p.pt(x,y),k=this.root.scale;return[this.root.position.x+a*k.x,this.root.position.y+b*k.y]}}
export async function makeStage(G){
  const scene=new T.Scene,cam=new T.OrthographicCamera(-1,1,1,0,-10,10);cam.position.z=5;
  const ba=await load('s/bga.webp');const cut=new T.Plane(new T.Vector3(1,-.24,0),0);
  const pic=(t,o,x=0)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t,transparent:o>0,depthWrite:false,depthTest:false}));m.renderOrder=o;m.asp=t.image.width/t.image.height;scene.add(m);return m};
  // two sets side by side: o (the guy), g (whatever he does with his whole body)
  const cp=t=>{const q=t.clone();q.needsUpdate=true;return q};const bg={o:pic(cp(ba),-9),g:pic(cp(ba),-9)},GAP=.32;for(const k in bg){bg[k].material.transparent=true;up(bg[k].material.map)}
    const cache={},pend={};let W=1,H=1,asp=1.78,tall=false;
  const get=n=>pend[n]??=cutout('big_'+n).then(mk=>{const f=new Face(n,mk,S);f.root.visible=false;scene.add(f.root);cache[n]=f;place(f);up(mk.map,()=>cache[n]===f);S.warm(f.root);return f}).catch(e=>{delete pend[n];throw e});
  const S={k:0,want:0,t:0,x:0,shot:'o',cur:null,props:[],z:1,who:null,talkT:0,
    // the shaders, for the wipe and for the full picture
    warm(o=scene){if(!G.getContext().isContextLost())for(const c of[[cut],EMPTY]){G.clippingPlanes=c;G.compile(o,cam,scene)}},
    ready:n=>cache[n],
    // fetch what the next conversation needs, let go of faces that are far behind
    prep:list=>Promise.all(list.map(get)),
    drop(keep){for(const n in cache)if(!keep.includes(n)&&cache[n]!==S.cur){const f=cache[n];f.root.traverse(q=>{q.geometry?.dispose();for(const m of[].concat(q.material||[])){m.map?.dispose();m.dispose()}});scene.remove(f.root);delete cache[n];delete pend[n]}},
    // extra whole-body actors for the third set: {obj, on(), off(), step(dt), mouth():[x,y], h}
    addProp(name,o){o.root.visible=false;scene.add(o.root);S.props[name]=o;o.root.traverse(m=>{if(m.material){m.material.depthTest=false;m.material.depthWrite=false}});return o},
    face(n){const f=cache[n];if(!f)return false;if(S.cur&&S.cur!==f)S.cur.root.visible=false;S.cur=f;f.root.visible=true;place(f);return true},
    open(n){if(!S.face(n))return false;if(S.cur.gl){S.cur.bino=0;S.cur.bk.x=S.cur.bk.v=0}S.cur.mug?.reset();S.cur.lunch?.reset();S.cur.stare=0;S.cur.hh?.reset();S.want=1;S.t=0;S.shot='o';S.x=0;S.z=1;return true},close(){S.want=0;if(S.tw){const w=S.tw;S.tw=null;if(!w.done)w.fn();fx.end();if(S.cur)place(S.cur);if(S.props[S.gag])layProp(S.props[S.gag])}},
    // which set the camera looks at
    go(shot){S.shot=shot;S.x=X(shot)},
    // he spins up on the spot, there is a flash, and he comes out of it as somebody else. fn makes the change
    twirl(fn){if(!S.tw)S.tw={t:0,fn,done:0}},
    size(w,h){W=w;H=h;asp=w/h;tall=asp<1.05;lay()},
    act(name){S.gag=name;S.pop=0;for(const k in S.props)S.props[k].root.visible=k===name;const p=S.props[name];if(p){layProp(p);p.on?.()}},
    step(dt,speaker,talking){if(!S.k&&!S.want)return;S.t+=dt;S.k=cl(S.k+(S.want?dt/.34:-dt/.26),0,1);S.x=X(S.shot);
      const c=S.cur;if(c)c.step(dt,talking&&speaker==='o'?1:0);const p=S.props[S.gag];if(p&&S.shot==='g')p.step?.(dt,talking&&speaker==='o');for(const k in S.props)if(S.props[k].always?.()&&k!==S.gag)S.props[k].step(dt);
      S.extra?.(dt);
      // a cartoon lands with a bounce
      if(p&&S.shot==='g'&&/^(ant|treM)/.test(S.gag)&&!S.tw){S.pop+=dt;layProp(p);if(S.pop<.6){const q=Math.exp(-7*S.pop)*Math.cos(S.pop*22)*.09;p.root.scale.x*=1+q;p.root.scale.y*=1-q}}
      if(S.tw)spin(dt);
      
      cam.left=-asp/2;cam.right=asp/2;cam.top=1;cam.bottom=0;cam.position.x=S.x;cam.position.y=0;cam.updateProjectionMatrix();cam.updateMatrixWorld();
      for(const k in bg){const m=bg[k];m.position.x=X(k);
        // the cartoon stands exactly where Anthony stood; for the other bits it is a cut to a new angle
        const cutto=k==='g'&&!/^(ant|treM)/.test(S.gag);m.scale.x=Math.abs(m.scale.x)*(cutto?-1:1);m.material.map.offset.x=.5-m.rp/2+(cutto?cl(.06,0,(1-m.rp)/2):0)}},
    // the panel slides over the game with a slanted edge
    draw(){if(!S.k)return;const e=ss(0,1,S.k),w=asp+.30,x0=S.x+asp/2+.02-w*e;cut.constant=-(x0+.12)+.0;const a=G.autoClear;G.autoClear=false;G.clearDepth();G.clippingPlanes=S.k<1?[cut]:EMPTY;if(S.k>=1)G.clear();G.render(scene,cam);G.clippingPlanes=EMPTY;G.autoClear=a},
    get full(){return S.k>=1},
    // where his mouth is on the screen, in pixels
    mouth(){let p;if(S.shot==='g'&&S.props[S.gag])p=S.props[S.gag].mouth();else{const f=S.cur;p=f&&(tall?f.at(f.f.x+20,f.f.my):f.at(f.f.x+20-(f.f.w||215),f.f.my))}if(!p)return[W/2,H/2];const v=new T.Vector3(p[0],p[1],0).project(cam);return[(v.x*.5+.5)*W,(-v.y*.5+.5)*H]},
    // the top of what he holds up over his head: words stay above it
    cap(){const p=S.shot==='g'&&S.props[S.gag];return p?.top?(1-p.root.position.y-p.top*p.root.scale.y)*H:0},
    dispose(){scene.traverse(o=>{o.geometry?.dispose?.();o.material?.map?.dispose?.();o.material?.dispose?.()})},get tall(){return tall},get asp(){return asp},scene};
  const EMPTY=[],X=k=>(k==='g'?1:0)*(asp+GAP);
  // the drawings are cut off above the name on the sheet (y 1470), and that edge always sits just under the picture
  function place(f){f.narrow=tall;const k=tall?Math.min(.50,asp*.92):.665+.0,bottom=tall?.232*k-.024:-.012,s=f.f,cx=tall?(f.n==='tre'?-.05:0):.11*Math.min(asp,1.9);f.root.scale.set(k,k,1);const lim=tall?1:1-((1470-s.top)/1000*k);const px=cx-(s.x-800)/1000*k;f.root.position.set(px+X('o'),bottom-.13*k+(tall?0:Math.min(0,lim-.035)),0)}
  function layProp(p){const a=X('g');const q=tall&&p.tall;p.root.position.set(a+(tall?(q?q.dx||0:0):(p.dx??.10)*Math.min(asp,1.9)),q?q.dy:(tall?.17:0)+(p.dy||0),0);const k=tall?Math.min(1,asp*(p.w||1.5)):1;p.root.scale.setScalar(q?q.k*Math.min(1,asp/.462):(p.k||1)*k)}
  function lay(){for(const n in cache)place(cache[n]);for(const k in bg){const m=bg[k],h=Math.max(1.22,(asp+GAP+.5)/m.asp);m.full=h*m.asp;m.rp=(asp+GAP)/m.full;m.material.map.repeat.set(m.rp,1);m.scale.set(asp+GAP,h,1);m.material.side=T.DoubleSide;m.position.y=tall?.55:.56}
    for(const k in S.props)layProp(S.props[k])}
  // ---- the twirl
  const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t},INK='#14101a',mat=(t,o)=>new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,...o}),quad=(t,o)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),mat(t));m.renderOrder=o;m.visible=false;scene.add(m);return m};
  const star=(x,n,r0,r1,wob=0)=>{x.beginPath();for(let i=0;i<n*2;i++){const a=i/n*Math.PI,r=i%2?r1:r0*(1-wob*((i*7)%5)/5);x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath()};
  const fx=(()=>{let on=0;
    const make=()=>{on=1;
      fx.rays=quad(paint(1024,1024,(x,w)=>{x.translate(w/2,w/2);x.fillStyle='#1446a0';x.fillRect(-w/2,-w/2,w,w);for(let i=0;i<18;i++){x.fillStyle=i%2?'#2f6fe0':'#f7f1e4';x.globalAlpha=i%2?1:.92;x.beginPath();x.moveTo(0,0);x.arc(0,0,w,i/9*Math.PI,(i+.5)/9*Math.PI);x.fill()}x.globalAlpha=1;const g=x.createRadialGradient(0,0,20,0,0,w*.42);g.addColorStop(0,'rgba(255,250,236,1)');g.addColorStop(.35,'rgba(255,250,236,.55)');g.addColorStop(1,'rgba(255,250,236,0)');x.fillStyle=g;x.fillRect(-w/2,-w/2,w,w)}),-8);
      fx.boom=quad(paint(768,768,(x,w)=>{x.translate(w/2,w/2);x.lineJoin='round';for(const[r,k,c]of[[366,.66,INK],[348,.655,'#f59a2e'],[286,.66,'#ffe08a'],[214,.68,'#fffdf4']]){star(x,15,r,r*k,.22);x.fillStyle=c;x.fill()}}),390);
      const tw=paint(128,128,x=>{x.translate(64,64);x.lineJoin='round';star(x,4,54,15);x.lineWidth=13;x.strokeStyle=INK;x.stroke();x.fillStyle='#fff';x.fill()});
      fx.bits=[...Array(22)].map((_,i)=>{const m=quad(tw,391);m.material.color.set(['#ffffff','#f7a033','#ffd75a','#5d95ff'][i%4]);return m});
      // three ribbons that whip around him; the far half goes behind him, the near half in front
      const N=44,rt=paint(4,32,x=>{x.fillStyle=INK;x.fillRect(0,0,4,32);x.fillStyle='#fff';x.fillRect(0,6,4,20)});
      fx.rib=[['#ffffff',.80,.30,0],['#f59a2e',.48,.37,2.2],['#2f6fe0',.20,.33,4.3]].map(([c,y,r,a])=>{const g=new T.BufferGeometry,P=new Float32Array(N*6),C=new Float32Array(N*8),U=new Float32Array(N*4),I=[],col=new T.Color(c);for(let i=0;i<N;i++){U.set([i/N,0,i/N,1],i*4);if(i)I.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)}g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));const mk=o=>{const h=g.clone();h.setIndex(I);h.setAttribute('color',new T.BufferAttribute(C.slice(),4));const m=new T.Mesh(h,mat(rt,{vertexColors:true}));m.renderOrder=o;m.frustumCulled=false;m.visible=false;scene.add(m);return m};return{col,y,r,a,back:mk(190),front:mk(385)}})};
    const all=()=>[fx.rays,fx.boom,...fx.bits,...fx.rib.flatMap(r=>[r.back,r.front])];
    return{end(){if(on)for(const m of all())m.visible=false},
      step(t,A,th,px){if(!on)make();const lift=tall?.10:0,H_=tall?.62:.95;
        const e=ss(.05,.26,t)*(1-ss(A+.42,A+.86,t));fx.rays.visible=e>0;fx.rays.material.opacity=e;fx.rays.rotation.z=-t*.9;fx.rays.position.set(px,.5,0);fx.rays.scale.setScalar(Math.hypot(asp,1)*2.1);
        const q=t-A,o=fx.boom;o.visible=q>-.05&&q<.34;if(o.visible){const s=(.5+1.35*ss(-.05,.13,q))*(tall?Math.min(1,asp*1.35):1);o.scale.setScalar(s);o.position.set(px,.5+lift,0);o.rotation.z=.2+q*.6;o.material.opacity=1-ss(.13,.34,q)}
        fx.bits.forEach((m,i)=>{m.visible=q>0&&q<1.05;if(!m.visible)return;const a=i*2.399+.3,v=(.75+.6*((i*37%22)/22))*(tall?.62:1),d=v*(1-Math.exp(-3*q))/1.6,s=(.055+.05*((i*13%22)/22))*(1-ss(.55,1.05,q))*(1+.25*Math.sin(q*18+i));m.position.set(px+Math.cos(a)*d*1.5,.52+lift+Math.sin(a)*d-.20*q*q,0);m.rotation.z=q*(i%2?3:-3)+i;m.scale.setScalar(s*(tall?.85:1.15))});
        const w=ss(.06,.32,t)*(1-ss(A+.30,A+.78,t));for(const r of fx.rib)for(const k of['back','front']){const m=r[k];m.visible=w>.01;if(!m.visible)continue;const p=m.geometry.attributes.position,c=m.geometry.attributes.color;for(let i=0;i<p.count/2;i++){const u=i/(p.count/2-1),a=-th*1.15-r.a-u*4.4,R_=r.r*(tall?Math.min(1,asp*1.5):1)*(.75+.35*w)*(1+.10*Math.sin(a*.5+r.a)),x=px+Math.cos(a)*R_,y=lift+.03+r.y*H_+Math.sin(a)*R_*.24+.05*Math.sin(t*5+r.a),h=.030*Math.sin(Math.min(1,u*1.25)*Math.PI*.5+.02)*(1-u*u*.9)*(1.05-.35*Math.sin(a)),near=Math.sin(a)<0;p.setXYZ(i*2,x,y-h,0);p.setXYZ(i*2+1,x,y+h,0);const al=(near===(k==='front')?1:0)*w*(1-ss(.72,1,u));for(let j=0;j<2;j++)c.setXYZW(i*2+j,r.col.r,r.col.g,r.col.b,al)}p.needsUpdate=c.needsUpdate=true}}}})();
  function spin(dt){const w=S.tw,A=.62,B=.95;w.t+=dt;if(!w.done&&w.t>=A){w.done=1;w.fn()}const g=S.shot==='g'&&S.props[S.gag],f=S.cur,o=g?g.root:f?.root;if(!o)return;
    if(g)layProp(g);else place(f);const px=g?o.position.x:X('o')+(tall?(f.n==='tre'?-.05:0):.11*Math.min(asp,1.9)),fin=w.t>=A+B,u=cl((w.t-A)/B,0,1),th=w.done?Math.PI*(2.5+3.5*(1-(1-u)**2.6)):Math.PI*2.5*(w.t/A)**2.3;
    const c=fin?1:Math.cos(th),k=Math.abs(c)<.03?.03*Math.sign(c||1):c;o.scale.x*=k;o.position.x=px+(o.position.x-px)*k;
    // the light goes round with him, and his back is in shadow
    const lit=c<0?[.26,.33,.62]:[.72+.28*c,.74+.26*c,.84+.16*c];o.traverse(m=>{if(m.material?.color)m.material.color.setRGB(...lit)});
    if(fin){S.tw=null;S.pop=9;fx.end();return}fx.step(w.t,A,th,px)}
  return S}
