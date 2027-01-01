// After the fight: the boys trip. A jet lands in the outfield, flies for four minutes, and comes down somewhere exclusive.
// Three shots: the field (the game's own scene), the air and the island (both in here, flat, in metres).
import * as T from './v/three.module.js';import {load} from './park.js';import {ss,Spring} from './actor.js';import {TRIP,NAME,beat} from './level.js';import {TW,TP} from './trip-sheet.js';import {painted} from './judge.js';
const cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t;
// the jet was drawn at 170 to the metre, 2760 by 930, wheels on the bottom edge
const PX=170,JW=2760,JH=930,jx=x=>x/PX,jy=y=>(JH-y)/PX,WIN=i=>jx(800+185*i),WY=jy(412),ROOF=jy(252);
// who sits where, from the tail to the nose
const SEATS=['tre','ant','dou','tri','lac','rei','b'];
export function makeTrip(X){
  const{G,scene,cam,crew,ui,sfx,AX}=X,S=new T.Scene,C=new T.OrthographicCamera(-1,1,1,-1,-50,50),by=n=>crew.find(c=>c.n===n);let P=null,sv=null,pend=null,ph='',t=0,W=1,H=1,li=-1,lt=0,on=0,ry=null,hat=null,cx=0,cy=0,vh=9,cut=1,fr=null,sh=0,said=0,lost=0;
  const mat=(t,o={})=>new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,forceSinglePass:true,...o});
  // a whole picture, w metres wide, standing on its bottom edge
  const pic=(t,w,o,root=S)=>{const h=w*t.image.height/t.image.width,g=new T.PlaneGeometry(w,h);g.translate(0,h/2,0);const m=new T.Mesh(g,mat(t));m.renderOrder=o;m.w=w;m.h=h;root.add(m);return m};
  // a small thing off the sheet
  const bit=(n,w,o,root=S,foot=1)=>{const[a,b,pw,ph_]=TP[n],h=w*ph_/pw,g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(a+u.getX(i)*pw)/TW[0],1-(b+(1-u.getY(i))*ph_)/TW[1]);if(foot)g.translate(0,h/2,0);const m=new T.Mesh(g,mat(P.trip));m.renderOrder=o;m.w=w;m.h=h;root.add(m);return m};
  // the jet: cabin, wheels, stairs, the drawing itself with holes for windows
  const jet=(root,o)=>{const j=new T.Group;root.add(j);const c=bit('cabin',jx(1400),o,j,0);c.position.set(jx(1354),WY,0);const ck=new T.Mesh(new T.ShapeGeometry(new T.Shape([[2186,302],[2316,300],[2410,322],[2474,408],[2456,444],[2190,444]].map(([x,y])=>new T.Vector2(jx(x),jy(y))))),mat(null,{color:0xd9a566}));ck.renderOrder=o;j.add(ck);
    const gear=[1290,2330].map((x,i)=>{const m=bit('gear',jx(i?198:220),o-.1,j);m.position.set(jx(x),0,0);return m}),b=pic(P.jet,jx(JW),o+10,j);b.position.x=jx(JW/2);const st=bit('stairs',jx(330),o+11,j);st.position.set(jx(2162),0,0);st.visible=false;return Object.assign(j,{gear,body:b,st,all:[c,ck,...gear,b,st]})};
  const tint=(r,c)=>r.traverse(m=>{if(m.material&&m.material.map)m.material.color.set(c)});
  const flat=r=>r.traverse(m=>{if(m.material){m.material.depthTest=false;m.castShadow=false}});
  // only what is inside the window shows
  const clip=(r,p)=>r.traverse(m=>{if(m.material){m.material.clippingPlanes=p;m.material.needsUpdate=true}});
  const pl=(x,y,c)=>new T.Plane(new T.Vector3(x,y,0),c),A={},L={};
  // somebody's drawing, taken out of the game and put in here
  const take=n=>{const c=by(n);if(!c)return null;const l=c.looks,k=n==='tre'?'std':n==='dou'&&l.apron?'apron':n==='ant'&&l.beaver?'beaver':'main';for(const q in c.looks)c.looks[q].root.visible=q===k;const p=c.looks[k],r=p.root;r.parent?.remove(r);r.rotation.set(0,0,0);r.scale.setScalar(c.h);p.inner.position.y=0;flat(r);r.visible=true;return{n,p,r,h:c.h,nod:new Spring(0,11,.4),hop:0,k:Math.random()*9}};
  const brad=v=>{const p=X.kit().v[v],r=new T.Group;p.root.parent?.remove(p.root);p.root.position.set(0,0,0);p.root.visible=true;r.add(p.root);p.root.scale.setScalar(1);if(p.P.legs)p.P.legs.vis=v[0]!=='s';p.P.poster.vis=true;if(p.P.head)p.P.head.vis=true;if(p.P.hb1)p.P.hb1.vis=false;for(const k in p.B)Object.assign(p.B[k],{r:0,tx:0,ty:0,sx:1,sy:1});return{n:'b',p,r,h:1.92,nod:new Spring(0,11,.4),hop:0,k:3}};
  // he can't stop looking up at him: the head goes that way and stays there
  const gaze=(p,s,k)=>{const B=p.B,a=Math.abs(s)/STARE;B.head.sx=1-.09*a;B.head.tx=Math.sign(s)*7*a;if(B.chest)B.chest.r+=s*.16+Math.sin(k*1.1)*.006};
  const live=(q,dt)=>{q.k+=dt;q.nod.step(dt);q.hop=Math.max(0,q.hop-dt*2.4);const B=q.p.B,b=Math.sin(q.k*1.8);if(B.chest){B.chest.sy=1+b*.005;B.chest.ty=-b*2;B.chest.r=-Math.sin(q.k*.8)*.012}if(B.head){B.head.r=Math.sin(q.k*.9)*.02+q.nod.x*.05+(q.stare||0);if(q.stare)gaze(q.p,q.stare,q.k);B.head.ty=-b*1.4-q.nod.x*8}if(B.bag)B.bag.r=Math.sin(q.k*1.3)*.02;if(B.poster)B.poster.r=Math.sin(q.k*1.1)*.012;q.p.show()};
  // the jet lands, the dust settles, and somebody very tall is standing next to Rei. Nobody says anything about it
  const visitor=()=>{const c=by('rei');if(!P?.judge||!c)return null;const Z=-1.62,x=c.x+1.06,sh=new T.Mesh(new T.PlaneGeometry(1.4,.42),mat(X.blobT,{depthTest:true,opacity:.5})),q=painted(P.judge,'j',2.42);sh.rotation.x=-Math.PI/2;sh.position.set(x,.012,Z+.02);sh.renderOrder=2.4;sh.visible=false;scene.add(sh);
    q.order(9.2);q.root.position.set(x,-.02,Z);q.root.visible=false;scene.add(q.root);X.fresh(q.root);let e=0;
    return{step(dt){if(t<1.32)return;if(!e){X.puff(12,1.5,0,x);sfx('land')}e+=dt;sh.visible=q.root.visible=true;q.root.scale.x=Math.max(.06,ss(0,.16,e));q.nod=(ss(1.5,1.9,e)-ss(3.0,3.4,e))*-.12;q.step(dt);X.rei.stare=ss(.5,.9,e)*STARE}}};
  const ART=['jet','trip','sunset','clsea','harbor','dock','judge'],F={get on(){return on},get phase(){return ph},get ready(){return!!P},get lost(){return lost},S,C,get cast(){return L},
    files:ART.map(n=>`s/${n}.webp`),load(){return pend??=Promise.all([...ART.map(async n=>[n,await load(`s/${n}.webp`)]),document.fonts?.load('800 20px Cinz','BOYS').catch(()=>{})]).then(a=>{P=Object.fromEntries(a.filter(Array.isArray).filter(q=>typeof q[0]==='string'));P.clsea.wrapS=T.RepeatWrapping;for(const k in P)G.initTexture(P[k])}).catch(e=>{lost=1;console.error('trip',e)})},
    size(w,h){W=w;H=h},
    // ---- shot one: it comes in low over the outfield and stops behind everybody
    field(){on=1;ph='field';t=0;const j=A.f=jet(scene,1.24);j.position.set(AX-40,0,-9);j.scale.setScalar(.92);j.all.forEach((m,i)=>{m.renderOrder=1.24+i*.002;m.material.depthTest=true;m.material.alphaTest=.02;if(m.material.map)m.material.color.setRGB(.62,.55,.74)});j.all[0].material.color.setRGB(1.05,.95,.80);j.all[1].material.color.setHex(0xe8b46c);ui.cine(1);ui.skip?.(1);A.v=visitor();ui.lux?.('Boys Trip');sfx('jet');X.music('lux')},
    // ---- shot two: above the clouds
    air(){on=2;ph='air';t=0;li=-1;lt=0;cut=1;G.localClippingEnabled=true;ui.yell?.();ui.lux?.();S.background=new T.Color(0x2c225c);
      const sky=L.sky=pic(P.sunset,30,-20);sky.position.set(8,-4.2,0);P.clsea.wrapS=T.RepeatWrapping;
      const sea=(w,y,o,rep,c)=>{const tx=P.clsea.clone();tx.needsUpdate=true;tx.repeat.set(rep,1);const h=w*P.clsea.image.height/P.clsea.image.width/rep,g=new T.PlaneGeometry(w,h);const m=new T.Mesh(g,mat(tx,{color:c}));m.renderOrder=o;m.position.set(8,y,0);S.add(m);return m};
      L.sea=[sea(44,.1,-12,3,0xf2c6cc),sea(48,-1.35,-8,2.2,0xffe6da),sea(60,-3.6,60,1.7,0xffffff)];
      const j=L.jet=jet(S,1);for(const g of j.gear)g.visible=false;L.seat={};
      SEATS.forEach((n,i)=>{const q=n==='b'?brad('sl'):take(n);if(!q)return;const s=q.h*1.24;q.r.scale.setScalar(n==='b'?1.92*1.24:s);q.r.position.set(WIN(i)-(n==='b'?.0:0),WY-(n==='tre'?.955:.905)*s,0);j.add(q.r);q.p.order(3+i*.2);flat(q.r);tint(q.r,0xffeede);q.pl=[pl(1,0,0),pl(-1,0,0),pl(0,1,0)];q.i=i;clip(q.r,q.pl);L.seat[n]=q});
      {const q=take('ban');q.r.scale.setScalar(2.15);q.r.position.set(jx(2288),jy(372)-.875*2.15,0);j.add(q.r);q.p.order(5);tint(q.r,0xffeede);q.pl=[pl(1,0,0),pl(-1,0,0),pl(0,1,0)];q.i=8;clip(q.r,q.pl);L.seat.ban=q;hat=bit('hat',.42,5.5,j,0);hat.material.color.set(0xffeede)}
      // no seat was ever going to be big enough
      if(P.judge){const H=3.3,UP=.27,q=L.tall=painted(P.judge,'j',H,.845-UP/H),x=jx(1786);q.wind=1;q.order(2.2,31);q.root.position.set(x,ROOF+UP-.845*H,0);j.add(q.root);const o=q.hole(1.12);o.scale.y=.62;o.renderOrder=31.5;o.position.set(x,ROOF-.045,0);j.add(o);flat(q.root);flat(o);tint(q.root,0xffeede);tint(o,0xffeede);if(L.seat.rei){L.seat.rei.stare=STARE;L.seat.rei.r.position.x-=.09}}
      // there is something on the wing
      if(X.ads?.()?.loops){const q=L.goose=X.ads().loops.goose(12,.00215);flat(q);tint(q,0xffeede);j.add(q);q.position.set(jx(1262)-.26,jy(612)+q.hip,0)}
      // the camera man, taped to the roof
      {const p=X.mV(30);p.root.scale.setScalar(1.8);flat(p.root);p.order(30);const g=new T.Group;g.add(p.root);p.inner.scale.x=-1;g.position.set(jx(1560),ROOF-.07,0);j.add(g);const tp=bit('tape',1.12,32,g);tp.position.set(-.02,-.12,0);tint(p.root,0xffeede);tp.material.color.set(0xffeede);ry={n:'v',p,r:g,h:1.8,nod:new Spring(0,11,.4),hop:0,k:0};L.seat.v=ry}
      // air rushing by
      L.wind=[...Array(9)].map((_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(1,.022),new T.MeshBasicMaterial({color:0xfff2d8,transparent:true,opacity:.5,depthTest:false,depthWrite:false}));m.renderOrder=i&1?40:-6;m.k=i/9;m.y=(i*.37%1);S.add(m);return m});sfx('jet')},
    // ---- shot three: gold letters, then the truth
    gold(){ph='gold';t=0;li=-1;ui.say();ui.lux?.('Welcome to paradise')},
    isle(){ph='isle';t=0;li=-1;lt=0;cut=1;ui.lux?.();S.clear();S.background=new T.Color(0x747c8e);sfx('scratch');X.music(null);
      const b=pic(P.harbor,26,-20);b.position.set(0,1.9-4.4,0);const d=pic(P.dock,26,-10);d.position.set(0,2.05-5.6,0);fr=bit('ferry',5.6,-15);fr.position.set(-10.6,1.42,0);fr.material.color.set(0xe9e4e4);
      const j=L.jet=jet(S,-8);j.scale.setScalar(.74);j.position.set(-3.3,.12,0);j.st.visible=true;j.st.renderOrder=6.5;j.body.renderOrder=-7;j.all[0].renderOrder=j.all[1].renderOrder=-7.5;for(const m of j.all)if(m.material.map)m.material.color.set(0xe6e4ea);
      const bl=(x,w,y=.02)=>{const m=new T.Mesh(new T.PlaneGeometry(w,.24),mat(X.blobT));m.renderOrder=-6;m.position.set(x,y,0);S.add(m)};bl(3.2,13,.16);
      L.row={};['rei','ant','tre','b','dou','lac','tri'].forEach((n,i)=>{const q=n==='b'?brad('fr'):take(n);if(!q)return;clip(q.r,null);q.r.scale.setScalar(q.h*(n==='b'?1:1));q.r.position.set(-2.62+i*1.02,i&1?-.22:-.36,0);S.add(q.r);q.p.order(10+(i&1?0:10)+i);flat(q.r);tint(q.r,0xf1eef4);bl(q.r.position.x,1.1,q.r.position.y+.01);L.row[n]=q});
      if(L.row.tri){const p=X.mFred(22),r=p.root;p.root.scale.setScalar(.52);r.position.set(2.96,-.42,0);S.add(r);flat(r);tint(r,0xf1eef4);bl(2.96,.6,-.40);L.fred=p;p.show()}
      if(P.judge){const q=L.tall=painted(P.judge,'j',2.42),x=-3.70;q.order(9.4);q.root.position.set(x,-.26,0);S.add(q.root);flat(q.root);tint(q.root,0xf1eef4);bl(x,1.2,-.24);if(L.row.rei)L.row.rei.stare=-STARE}
      {const c=bit('chair',.86,9);c.position.set(-4.75,-.10,0);c.material.color.set(0xe9e4e4);bl(-4.75,.9,-.08)}
      // it has a seat, and it's the only one
      if(L.goose){const q=L.goose;S.add(q);q.scale.setScalar(1);q.rotation.z=0;q.position.set(-4.62,.30,0);tint(q,0xf1eef4);q.traverse(m=>{if(m.isMesh)m.renderOrder+=-2.9})}
      ry.r.position.set(jx(1390),ROOF-.07,0);ry.r.scale.setScalar(1/.74);ry.r.rotation.z=0;tint(ry.r,0xf1eef4);j.add(ry.r);ry.p.order(-5);ry.r.children[1].renderOrder=-4;L.row.v=ry;
      const s=L.sign=bit('wsign',3,8);s.position.set(SX,-.36,0);bl(SX-.92,.7,-.34);bl(SX+.92,.7,-.34);L.gull=[bit('gull0',.62,8.5),bit('gull1',.62,8.5)];for(const g of L.gull){g.position.set(SX+.6,2.57,0);g.scale.x=-1}L.gull[1].visible=false},
    skip(){if(ph&&ph!=='end')F.end()},
    end(){if(ph==='end')return;ph='end';ui.say();ui.lux?.();ui.skip?.(0);ui.wipe?.();ui.cine(0);X.end()},
    // where the words go: just over the head of whoever says them
    mouth(n){const q=(ph==='isle'?L.row:L.seat)?.[n];if(!q)return[W/2,H/2];q.r.getWorldPosition(V);const s=q.r.getWorldScale(V2).y;if(ph==='isle')V.y+=(n==='v'?1.86*s:q.h+.04);else V.y=n==='v'?V.y+1.86:L.jet.position.y+(n==='ban'?jy(300):WY+.56);if(ph!=='isle'&&n==='b')V.x+=.34;V.project(C);return[(V.x*.5+.5)*W,(-V.y*.5+.5)*H]},
    // one line after the other; a tap goes to the next. Returns true when they are all said
    lines(list,dt,I){const q=list[li];if(q&&(I.hit.a||I.hit.b||I.hit.u))lt=99;I.hit.a=I.hit.b=I.hit.u=0;const len=q?beat(q[1],q[2],0,sv?.len,list[li+1]?.[1]):0;lt+=dt;if(li<0||lt>len){li++;lt=0;said=0;sv=null;ui.say();if(li>=list.length)return true;const n=list[li][0],c=(ph==='isle'?L.row:L.seat)[n];if(c){c.nod.v+=9;if(ph==='isle')c.hop=n==='lac'?1:0}}
      const[n,s]=list[li];if(lt>.12||li>0){const[x,y]=F.mouth(n);if(!said){said=1;sv=ui.voice?.say?.(n==='b'?'bra':n==='v'?'vid':n,s);if(!sv)sfx('say')}ui.say(n==='b'?X.kit().w.say:n==='v'?NAME.vid:n==='ban'?'Captain':NAME[n],s,x,y)}return false},
    step(dt,I){t+=dt;if(I.press('x')){F.skip();return}const tall=W/H<1.05,asp=W/H;
      if(ph==='field'){A.v?.step(dt);const u=cl(t/2.7,0,1),k=1-Math.pow(1-u,2.6),j=A.f;j.position.x=mix(AX-34,AX-7.6,k);j.position.y=Math.pow(1-cl(t/1.25,0,1),2)*3.2;j.rotation.z=.07*(1-cl(t/1.6,0,1));if(t>1.2&&!A.td){A.td=1;sfx('touchdown');X.shake(1);X.puff(14,1.6,0,AX-1);for(const c of crew)if(!c.gone&&c.q)c.q.hop=1}
        // nobody flies without a shirt
        if(t>1.7&&!A.ap){A.ap=1;const c=by('dou');if(c&&c.looks.apron&&c.want!=='apron'){c.want='apron';sfx('whip')}}
        if(t>2.9&&!A.tk){A.tk=1;ui.lux?.();X.talk({L:TRIP.field.map(([n,s,o])=>n==='b'||n==='v'?[n,s,o]:['c',s,{...o,c:by(n)}]),i:0,t:0,free:1})}
        if(A.tk&&!A.w){if(I.hit.a||I.hit.b||I.hit.u)X.hurry();if(!X.busy()){if(P){A.w=.001;sfx('whip')}}}I.hit.a=I.hit.b=I.hit.u=0;if(A.w){A.w+=dt;ui.wipe(cl(A.w/.9,0,1));if(A.w>.45)F.air()}return}
      if(A.w&&A.w<.9){A.w+=dt;ui.wipe(A.w<.9?A.w/.9:undefined)}
      let hx,hy,hv,rate=2.6;
      if(ph==='air'||ph==='gold'){const j=L.jet,g=ph==='gold'?t:0;j.position.set(Math.sin(t*.5)*.10+ss(.2,2.6,g)*2,Math.sin(t*1.3)*.09+Math.sin(t*.47)*.08-ss(0,2.6,g)*(tall?9:6),0);j.rotation.z=Math.sin(t*.8)*.006-ss(0,1.4,g)*.10;
        L.sea.forEach((m,i)=>{m.material.map.offset.x+=dt*[.010,.028,.085][i]});for(const m of L.wind){m.k+=dt*(.9+m.y);if(m.k>1){m.k-=1;m.y=Math.random()}m.position.set(mix(24,-6,m.k),mix(1.2,6.4,m.y),0);m.scale.x=2.2+m.y*2;m.material.opacity=.42*Math.sin(m.k*Math.PI)}
        for(const n in L.seat){const q=L.seat[n];live(q,dt);q.p.inner.position.y=0;if(q.pl){const x=j.position.x+(n==='ban'?jx(2330):WIN(q.i)),w=n==='ban'?.84:.47;q.pl[0].constant=-(x-w);q.pl[1].constant=x+w;q.pl[2].constant=-(j.position.y+(n==='ban'?jy(446):WY-.52))}}
        L.tall?.step(dt);/* it holds on, more or less */if(L.goose){const q=L.goose,g=t%9.5,u=ss(6.2,6.7,g)*(1-ss(8.6,9.1,g));q.position.x=jx(1262)-.26-u*.42+Math.sin(t*2.1)*.015;q.position.y=jy(612)+q.hip+u*(.10+.05*Math.sin(t*13));q.rotation.z=.10+Math.sin(t*17)*.015+u*.16;q.scale.x=g>2.6&&g<4.4?-1:1;q.pose(t*(u?19:0),u,0,u,t)}ry.r.rotation.z=.15+Math.sin(t*23)*.012+Math.sin(t*3.1)*.03;ry.p.B.head.r+=.05*Math.sin(t*19);
        {const p=L.seat.ban.p,M=p.B.head?.M||p.b[p.b.length-1].M,m=p.m,X0=m.cx+hatAt[0],Y0=m.foot-hatAt[1],s=2.15/m.h;hat.position.set(L.seat.ban.r.position.x+(M[0]*X0+M[2]*Y0+M[4]-m.cx)*s,L.seat.ban.r.position.y+(m.foot-(M[1]*X0+M[3]*Y0+M[5]))*s,0);hat.rotation.z=-Math.atan2(M[1],M[0])+.05}
        const T0=tall?3.0:2.3,sp=li>=0&&TRIP.air[li]?TRIP.air[li][0]:'';
        if(ph==='gold'){hx=11;hy=tall?5.6:4.6;hv=tall?11:8;rate=1.4;if(t>2.9)F.isle()}
        else if(t<T0&&li<0){const u=ss(0,T0,t);hx=tall?mix(3.2,13.4,u):mix(8.9,8.4,u);hy=tall?3.4:3.35;hv=tall?8.6:mix(9.4,8.2,u);if(t<.05)cut=1;rate=9}
        else{const x=sp==='v'?jx(1560):sp==='ban'?jx(2290):sp?WIN(Math.max(0,SEATS.indexOf(sp))):8;hx=tall?x:cl(x,3.6,12.6);hy=sp==='v'?4.3:tall?3.7:3.5;hv=tall?(sp==='v'?6.6:6):sp==='v'?5:4.5;if(F.lines(TRIP.air,dt,I))F.gold()}
        if(ph==='air'&&li<0)I.hit.a=I.hit.b=I.hit.u=0}
      if(ph==='isle'||ph==='end'&&on===2&&L.row){if(ph==='end')t=Math.max(t,4);if(fr)fr.position.x+=dt*.34;for(const n in L.row){const q=L.row[n];live(q,dt);if(n!=='v')q.p.inner.position.y=Math.abs(Math.sin(Math.min(1,q.hop)*Math.PI*2))*.13}
        if(L.tall){L.tall.nod=li===0&&lt>1.3||li===1&&lt<1.3||ph==='end'?-.085:0;L.tall.step(dt)}
        if(L.goose)L.goose.pose(0,0,0,0,t);
        // the gull has something to say about it
        const cry=t>1.05&&t<1.75||ph==='isle'&&TRIP.isle[li]?.[0]==='dou'&&lt>.9&&lt<1.5,f=cry&&Math.sin(t*30)>0;if(cry&&!sh){sh=1;sfx('gull')}if(!cry)sh=0;L.gull[0].visible=!f;L.gull[1].visible=!!f;L.gull[0].rotation.z=cry?.12:Math.sin(t*1.7)*.02;
        const sp=TRIP.isle[li]?.[0],go=ss(2.3,3.5,t);if(t<2.3){hx=SX;hy=tall?1.55:1.35;hv=tall?3.5/asp:Math.max(4.2,3.6/asp);rate=9}else{const x=sp?L.row[sp].r.getWorldPosition(V).x:.2;hx=tall?(sp==='rei'||li<0?-3.12:cl(x,-2.7,3.6)):mix(.2,x,.2);hy=tall?1.95:2.3;hv=tall?3.3/asp:Math.max(sp==='v'?5.9:5.6,8.9/asp);rate=t<3.6?3.4:tall?5:3}
        if(ph==='end'){hx=tall?.45:.2;hy=tall?2:2.3;hv=tall?3.6/asp:Math.max(5.6,9/asp)}
        if(ph==='isle'&&t>3.4&&!L.fin){if(F.lines(TRIP.isle,dt,I)){L.fin=t;sfx('ferry')}}else I.hit.a=I.hit.b=I.hit.u=0;if(L.fin&&ph==='isle'&&t>L.fin+1.5)F.end()}
      if(hx!=null){const k=cut?1:1-Math.exp(-rate*dt);cut=0;cx=mix(cx,hx,k);cy=mix(cy,hy,k);vh=mix(vh,hv,k)}
      C.top=vh/2;C.bottom=-vh/2;C.left=-vh/2*asp;C.right=vh/2*asp;C.position.set(cx,cy,10);C.updateProjectionMatrix();C.updateMatrixWorld();
      if(L.sky&&ph!=='isle'&&ph!=='end'){const m=L.sky,s=Math.max(vh*asp/m.w,vh*1.25/m.h)*1.12;m.scale.setScalar(s);m.position.set(cx-(cx-8)*.05,cy-vh*.5-m.h*s*.10,0)}},
    draw(){G.render(S,C)},dispose(){S.traverse(o=>{o.geometry?.dispose?.();o.material?.map?.dispose?.();o.material?.dispose?.()});for(const k in P||{})P[k].dispose()}};
  const V=new T.Vector3,V2=new T.Vector3,hatAt=[0,1930],SX=-7.3,STARE=.30;
  return F}
