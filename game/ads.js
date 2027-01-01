// The park behind Brad: ads on the fence, far apart, and one small thing at a time in the distance, with quiet in between.
// Nothing in here can be bumped into. Few, far back and calm. The bar is DOUG, CALL YOUR BROTHERS and the giraffe.
import * as T from './v/three.module.js';import {SHEET} from './sheet.js';import {OWN} from './own-sheet.js';import {ss} from './actor.js';import {folk} from './folk.js';import {FAR} from './far-sheet.js';import {makeFar} from './far.js';import {LOOP} from './loop-sheet.js';import {makeLoops} from './loops.js';import {SHOW} from './show-sheet.js';
const cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t,{sin,cos,abs,max,PI}=Math;
//             picture, x, width. Never two on the screen
const BANNERS=[['booty',6.72,1.9],['baldn',12.85,1.2],['gas',22.95,1.82],['biz',28.75,1.6],['keens',38.95,1.96],['oops',50.75,1.9],['chutes',57.2,1.8],['enron',69.45,1.9]];
// where the goose turns up next, always a little closer
const GOOSE=[[2.6,-15],[14.4,-12],[25.6,-10],[47.6,-6.4],[57.55,-4.6],[70.55,-1.95],[78.0,-1.75]];
// seconds of nothing between two things. On a wide screen there is room for more: shorter, and one in the sky and one on the grass may be there together. A phone shows one at a time
const QUIET=[2.4,3.6];
export function makeAds(X){
  const{scene,ads,eggs,own,far:fm,loop:lm,show:sm,crew,tall}=X;for(const t of[ads,eggs,own,fm,lm,sm])t.anisotropy=8;const SH=[[SHEET.ads,ads],[SHEET.eggs,eggs],[OWN,own],[FAR,fm],[LOOP,lm],[SHOW,sm]];
  const pic=(name,w,{x=0,y=0,z=0,o=1,seg=1,c=0xffffff,foot=1,ax=.5,ay=0}={})=>{const[[W,H,P],map]=SH.find(q=>q[0][2][name]),[a,b,pw,ph]=P[name],h=w*ph/pw,g=new T.PlaneGeometry(w,h,seg,1),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(a+u.getX(i)*pw)/W,1-(b+(1-u.getY(i))*ph)/H);if(foot)g.translate(w*(.5-ax),h*(.5-ay),0);const m=new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,color:c}));m.position.set(x,y,z);m.renderOrder=o;m.h=h;m.w=w;scene.add(m);return m};
  // tied to the fence, between its posts and the benches in front
  for(const[n,x,w]of BANNERS){const m=pic(n,w,{x,z:-2.965,o:2.1,c:0xe9e1d8});m.position.y=1.36-m.h}
  // the mailbox by Banjo Guy's tree
  pic('mailbox',.66,{x:43.56,z:-2.35,o:2.42});
  // a little juniper that somebody left on the empty bench
  pic('bonsai',.60,{x:46.86,y:.425,z:-2.44,o:2.43,c:0xf0e8de});
  let vote=0,t=0,cx=0,vx=0,lx=null,cur=null,qi=0;const hw=z=>(tall()?1.95:3.3)*((9.4-z)/9.4)*(tall()?1:X.aspect()/1.78)+.9,off=(...l)=>{for(const m of l)m.visible=false};

  // ---- the plane
  const fly=new T.Group,pl=pic('plane',2.2,{o:-10,foot:0}),rope=new T.Mesh(new T.PlaneGeometry(1.0,.045),new T.MeshBasicMaterial({color:0x221619}));rope.renderOrder=-10.1;const strips={};for(const i of[3,7]){const p=SHEET.eggs[2]['strip'+i],m=pic('strip'+i,.92*p[2]/p[3],{o:-10,foot:0,seg:28});m.base=Float32Array.from(m.geometry.attributes.position.array);m.visible=false;fly.add(m);strips[i]=m}
  scene.remove(pl);fly.add(pl,rope);scene.add(fly);fly.visible=false;const seen=[];
  const plane=i=>()=>{const m=strips[i],T_=tall(),half=T_?9:15,far=half+m.w+3;let x=-half-2;seen.push(i);for(const k in strips)strips[k].visible=strips[k]===m;return{step(dt){x+=(T_?2.5:3.0)*dt;fly.visible=true;fly.position.set(cx+x,(T_?6.35:5.72)+sin(t*.7)*.12,-30);fly.rotation.z=sin(t*.9)*.012;rope.position.set(-1.5,.04,0);m.position.set(-1.9-m.w/2,.02,0);const a=m.geometry.attributes.position,B=m.base,w=m.w;for(let i=0;i<a.count;i++){const x=B[i*3],u=(w/2-x)/w;a.setY(i,B[i*3+1]+sin(x*1.5+t*5)*.09*Math.min(1,u*2.2+.05))}a.needsUpdate=true;return x<far},end(){fly.visible=false}}};
  // ---- they came for Anthony, and settle for a pigeon
  const uz=-34,uf=pic('ufo',2.2,{z:uz,o:.96,foot:0}),be=pic('beam',1.25,{z:uz,o:.94,ay:1}),pg=pic('pigeon',.95,{z:uz,o:.95,ay:.3});off(uf,be,pg);
  const ufo=()=>{const x=cx+hw(uz)*.42,top=7.3;let q=0;pg.visible=true;return{step(dt){q+=dt;const c=ss(0,2.4,q),g=max(0,q-10.6),k=cl((q-4.0)/5.6,0,1),X_=x+sin(t*1.1)*.10;uf.visible=true;uf.position.set(X_+(1-c)*13+g*g*4,top+(1-c)*2.6+g*g*1.5+sin(t*2)*.05,uz);uf.rotation.z=sin(t*1.1+1)*.03-(1-c)*.10-g*.1;be.visible=q>2.8&&q<10.2;be.position.set(X_,top-.35,uz);be.scale.y=(top-.35)/be.h*ss(2.8,3.8,q);be.material.opacity=.75+.12*sin(t*9);const y=mix(.32,top-.5,k*k*(3-2*k));pg.visible=k<.985;pg.position.set(k>0?X_:x+(q%2.2<.3?.12:0),y,uz);pg.rotation.z=k>0?sin(t*1.5)*.32:0;return q<14},end(){off(uf,be,pg)}}};
  // ---- a giraffe. Nobody brings it up
  const gi=pic('giraffe',2.9,{z:-60,o:-19,c:0xe6e2d8});off(gi);
  const giraffe=()=>{const x=cx+hw(-60)*.40;let q=0;return{step(dt){q+=dt;const u=ss(0,3.4,q)*(1-ss(10,13.4,q)),b=q>4&&q<9.4;gi.visible=true;gi.position.set(x,mix(-3.0,4.9,u),-60);gi.scale.x=q>7?1:-1;gi.rotation.z=b?sin(t*4.4)*.006:0;return q<13.5},end(){off(gi)}}};
  // ---- drawings that come in pieces. bit: a picture hung on a joint, W and H its drawn size, (jx,jy) where the joint is on it
  const G=(...c)=>{const g=new T.Group;for(const o of c)g.add(o);return g},bit=(n,W,H,jx,jy,k,o)=>pic(n,W*k,{o,ax:jx/W,ay:1-jy/H}),at=(o,x,y,r=0)=>{o.position.set(x,y,0);o.rotation.z=r;return o};
  const UP=1.06,far=-27;// the lawn over there is a little higher
  // ---- five dogs and one hand. The dogs leave, he goes after them, and the ground wins
  const K=.0042,man=G(),torso=G(),hat=bit('what',130,80,50,62,K,1.055),armF=bit('warm',70,190,34,24,K,1.06),armB=bit('warm',70,190,34,24,K,1.03),legs=[1.045,1.035].map(o=>{const s=bit('wshin',110,150,40,18,K,o),k=G(s),t=bit('wthigh',80,140,40,18,K,o+.001),h=G(t,k);k.position.y=-104*K;h.k=k;man.add(h);return h});
  torso.add(armB,bit('wbody',200,330,88,300,K,1.05),armF);armF.position.set(4*K,160*K,0);armB.position.set(4*K,160*K,0);man.add(torso);const crewD=G(man,hat);hat.k=0;
  const TINT=[0xffffff,0xffffff,0xb98f72,0xf2c99a,0x7d7680],mkDog=(i,o)=>{const c=TINT[i],big=!(i%2),k=K*(big?.92:.88),[bn,W,H,ln,LW,LH]=big?['dgbig',270,150,'dgleg',40,90]:['dgsml',210,140,'dslg',40,80],d=G(),b=G(),leg=(big?[[70,1],[92,-1],[172,1],[192,-1]]:[[56,1],[74,-1],[130,1],[146,-1]]).map(([x,s],j)=>{const l=bit(ln,LW,LH,19,12,k,o+(s>0?.0012:-.0012));l.position.set((x-W/2)*k,0,0);l.fr=j>1;l.sd=s;b.add(l);return l});b.add(at(bit(bn,W,H,W/2,big?124:112,k,o),0,0));d.add(b);d.b=b;d.leg=leg;d.hip=(LH-18)*k;d.neck=[(big?198:146)*k-W/2*k,(big?52:44)*k];d.mouth=[(big?240:188)*k-W/2*k,(big?70:58)*k];b.traverse(m=>m.material?.color.multiply(new T.Color(c)));return d},D5=TINT.map((c,i)=>{const d=mkDog(i,1.07+i*.004);crewD.add(d);const r=new T.Mesh(new T.PlaneGeometry(1,.022),new T.MeshBasicMaterial({color:0x2a2024}));r.renderOrder=1.068;crewD.add(r);d.rope=r;return d});
  scene.add(crewD);crewD.position.z=far;crewD.visible=false;
  const line=(m,x,y,X,Y)=>{m.position.set((x+X)/2,(y+Y)/2,0);m.scale.x=Math.hypot(X-x,Y-y);m.rotation.z=Math.atan2(Y-y,X-x)},E=(a,b,q)=>ss(a,b,q);
  const dogs=()=>{const S0=2.9;let x=cx-hw(far)-2.6,q=0,ph='walk',e=0,f=0,vm=S0,sx=0,hx=0,hy=0,hv=0,hr=0,hvx=0,back=0,HG=0;const ds=D5.map((d,i)=>({x:x+1.15+i*.44,v:S0,f:i*1.9,z:1,go:0}));const go=p=>{ph=p;e=0};crewD.visible=true;
    return{step(dt){q+=dt;e+=dt;const pull=Math.max(0,vx)*.75;let lean=0,hip=246*K,ta=0,arm=1.2,arm2=1.1,run=0;
      if(ph==='walk'){vm=S0+pull;x+=vm*dt;f+=dt*7.4;run=.55;lean=.16;if(x>cx-hw(far)*.42)go('snap')}
      else if(ph==='snap'){x+=vm*Math.max(0,1-e/.35)*dt;lean=mix(-.30,.10,E(.15,.6,e));arm=mix(1.5,2.5,E(.2,.6,e));arm2=mix(1.4,2.7,E(.25,.7,e));if(e>.95)go('chase')}
      else if(ph==='chase'){vm=mix(1,4.4,E(0,.7,e));x+=vm*dt;f+=dt*13;run=1;lean=-.26;arm=1.5+sin(f)*.35;arm2=1.35-sin(f)*.35;if(e>1.75){go('trip');HG=1;hx=x+.25;hy=UP+hip+.85;hv=2.4;hvx=5.4}}
      else if(ph==='trip'){const u=cl(e/.42,0,1);x+=4.4*Math.max(0,1-e/1.15)*dt;ta=-u*u*1.50;hip=mix(246*K,.17,u*u)+sin(u*PI)*.16;arm=mix(1.5,2.9,u);arm2=mix(1.4,2.7,u);if(e>1.5){go('down')}}
      else if(ph==='down'){ta=-1.50;hip=.17;arm=2.9-(back===2?E(.5,.8,ds[3].w)*.8+sin(q*16)*.06:0);arm2=2.7;if(back===3&&e>1.2||e>7)go('up')}
      else{const u=E(0,.9,e);ta=-1.50*(1-u);hip=mix(.17,246*K,u);vm=mix(0,4.2,E(.8,1.5,e));x+=vm*dt;f+=dt*(4+vm*2.2);run=E(.8,1.2,e);lean=-.22*run;arm=mix(2.9,1.5+sin(f)*.35,u);arm2=mix(2.7,1.35-sin(f)*.35,u)}
      const flat=ph==='trip'?E(.1,.42,e):ph==='down'?1:ph==='up'?1-E(0,.8,e):0;
      man.position.set(x,UP+hip+(run?abs(sin(f))*.05*run:0),0);man.rotation.z=ta;torso.rotation.z=lean;armF.rotation.z=arm;armB.rotation.z=arm2;
      legs.forEach((h,i)=>{const p=f+i*PI,kick=ph==='trip'?sin(cl((e-.25)/.7,0,1)*PI):0;h.rotation.z=run*(.78*sin(p)+.16)+kick*-.25+flat*(i?.05:-.05);h.k.rotation.z=-run*(.18+1.2*max(0,sin(p+1.9)))-kick*(i?1.5:1.2)-flat*.12+(ph==='snap'?-.05:0)});
      // the hat: on his head, in the air, on the grass, in a dog's mouth
      if(!HG){const a=man.rotation.z+torso.rotation.z,c=cos(a),s=sin(a),X=-18*K,Y=258*K;hat.position.set(x+X*c-Y*s,man.position.y+X*s+Y*c,0);hat.rotation.z=a}else if(HG===1){hv-=9*dt;hvx*=1-dt*1.1;hx+=hvx*dt;hy+=hv*dt;hr-=dt*9;if(hy<UP+.05){hy=UP+.05;HG=2;hr=.12}hat.position.set(hx,hy,0);hat.rotation.z=hr}
      const free=ph!=='walk',hh=[x+cos(1.2-PI/2)*150*K,man.position.y+158*K+sin(1.2-PI/2)*150*K];
      ds.forEach((s,i)=>{const d=D5[i];let v=free?6.6+i*.45:S0+pull,dir=1;if(free)s.go=Math.min(1,s.go+dt*(2.6-i*.25));
        if(i===3&&HG>=2&&ph!=='walk'){// the little one comes back for the hat
          if(!back&&ph==='down'&&e>.5){back=1;s.x=Math.max(s.x,cx+hw(far)+.8)}
          if(back===1){const to=hx+.42;dir=-1;v=Math.min(7.5,(s.x-to)*4+.5);if(s.x-to<.06){back=2;s.w=0}}
          else if(back===2){v=0;dir=-1;s.w+=dt;if(s.w>1.0&&HG===2)HG=3;if(s.w>1.5)back=3}else if(back===3)v=6.8}
        s.x+=dir*v*(free&&!back?s.go:1)*dt+(free&&!back?(S0)*(1-s.go)*dt:0);const sp=v,g=free?1:0;s.f+=dt*(sp<.3?0:free?15:10.5);const A=sp<.3?0:free?.95:.5,dn=back===2&&i===3?sin(cl(s.w/1.5,0,1)*PI):0;
        d.visible=true;d.scale.x=dir;d.position.set(s.x,UP+d.hip+(A?abs(sin(s.f*(g?.5:1)))*(g?.15:.03):0),0);d.b.rotation.z=(g&&A?sin(s.f)*.13:0)-dn*.30;d.leg.forEach(l=>{l.rotation.z=A*sin(s.f+(g?(l.fr?0:2.5)+l.sd*.25:(l.fr===l.sd>0?0:PI)))+dn*.30});
        if(i===3&&HG===3){hat.position.set(s.x+dir*d.mouth[0],d.position.y+d.mouth[1]-.02,0);hat.scale.x=dir;hat.rotation.z=-.3*dir}
        const nx=s.x+dir*d.neck[0],ny=d.position.y+d.neck[1];d.rope.visible=!back||i!==3;if(!free)line(d.rope,hh[0],hh[1],nx,ny);else line(d.rope,nx-1.0*Math.min(1,.4+s.go),UP+.06+abs(sin(s.f*.6))*.10,nx,ny)});
      return x<cx+hw(far)+1.6&&x>cx-hw(far)*2.2&&q<60},end(){crewD.visible=false;hat.scale.x=1}}};
  // ---- Lachie ran a marathon. So did this one
  const Q_=.0042,roo=G(),rb=G(),ra=bit('karm',120,90,24,28,Q_,1.09),ra2=bit('karm',120,90,24,28,Q_,1.071),rt=bit('ktail',330,120,312,54,Q_,1.07),rl=[1.085,1.072].map(o=>{const s=bit('kshin',180,180,126,24,Q_,o),k=G(s),h=G(bit('kthigh',180,150,54,56,Q_,o+.001),k);k.position.set(92*Q_,-54*Q_,0);h.k=k;return h});
  rb.add(rt,ra2,bit('kbody',330,400,104,306,Q_,1.08),ra);rt.position.set(-34*Q_,-4*Q_,0);ra.position.set(92*Q_,112*Q_,0);ra2.position.set(104*Q_,116*Q_,0);roo.add(rb,...rl);rl[1].position.set(12*Q_,4*Q_,0);scene.add(roo);roo.position.z=far;roo.visible=false;
  //            time, hip height, body, thigh, shin
  const HOP=[[0,.86,-.10,-.10,-.05],[.13,.62,-.22,.34,-.42],[.30,1.02,-.34,-1.05,.10],[.46,1.0,-.42,-1.25,-.55],[.70,.96,-.26,-.35,-.55],[.88,.94,-.12,.02,-.10],[1,.86,-.10,-.10,-.05]],hop=u=>{let i=0;while(u>HOP[i+1][0])i++;const a=HOP[i],b=HOP[i+1],k=E(0,1,(u-a[0])/(b[0]-a[0]));return a.map((v,j)=>mix(v,b[j],k))};
  const kanga=()=>{let x=cx-hw(far)-2,q=0,u=0,w=0,st=0;const stop=cx+hw(far)*.16;roo.visible=true;return{step(dt){q+=dt;let P,air=0;
      if(!st||st===2){u+=dt*1.55;if(u>=1){u-=1;if(!st&&x>stop){st=1;w=0;u=0}}P=hop(u);const a=cl((u-.28)/.68,0,1);air=sin(a*PI)*.58;x+=(u>.24&&u<.97?6.3:.6)*dt+Math.max(0,vx)*.5*dt}
      if(st===1){w+=dt;const k=E(0,.35,w)*(1-E(3.0,3.4,w));P=[0,mix(.86,.98,k),mix(-.10,.10,k)+sin(w*7)*.012,-.10+k*-.20,-.05+k*.20];ra.rotation.z=mix(-.2,.75,E(.5,.9,w)*(1-E(2.5,2.9,w)));if(w>3.5){st=2;u=.02}}else ra.rotation.z=-.25+sin(u*6.28)*.35;ra2.rotation.z=-.1+sin(u*6.28+.4)*.3;
      roo.position.set(x,UP+P[1]*1.0*(246*Q_/1.18)+.02+air,far);rb.rotation.z=P[2];rt.rotation.z=.05-P[2]*.9+(air?-.28+.5*sin(u*6.28+2.2):0)+(st===1?sin(w*2.4)*.05:0);rl.forEach((h,i)=>{h.rotation.z=P[3]+(i?.06:0);h.k.rotation.z=P[4]-P[3]*0});return x<cx+hw(far)+2.4&&q<60},end(){roo.visible=false}}};
  // ---- a fin. It's a lawn. When and where: loops.js
  const fz=far,fin_=pic('fin',1.55,{z:fz,o:1.071}),wk=pic('wake',2.9,{z:fz,o:1.072,ax:.24,c:0xf4f7dc});off(fin_,wk);
  // ---- the screen by the bleachers. Mostly off; now and then it shows who made this
  const JX=36.4,JW=5.6,JK=JW/640,JY=UP-.18-13*JK,jumbo=pic('jumbo',JW,{x:JX,y:JY,z:far,o:-12,c:0xf2ebe4}),scr=['day','night'].map((n,i)=>{const m=pic(n,571*JK,{x:JX+(35.1+285.5-320)*JK,y:JY+(597-386.1)*JK,z:far,o:-11.9+i*.1});m.visible=false;return m});let jq=0,jw=2.5;
  const CUT=1.75,LAST=4.5,screen=(dt,free)=>{const near=abs(cx-JX)<hw(far)-2.6;
    if(!jq){jw-=dt;if(free&&near&&jw<0){jq=.001;tally('screen')}return}
    jq+=dt;const q=jq,on=E(0,.35,q)*(1-E(LAST-.35,LAST,q)),fl=q<CUT?0:q<CUT+.09?1:q<CUT+.17?0:q<CUT+.24?1:q<CUT+.36?.15:1;scr[0].material.opacity=on*(q<.22&&q>.13?.35:1);scr[1].material.opacity=on*fl;
    for(const m of scr)m.visible=q<LAST&&m.material.opacity>.01;if(q>=LAST){jq=0;jw=12;rest=max(rest,2.5)}};
  const F=folk({pic,scene},far,UP),{short}=F,JD=X.judge,B2=makeFar({scene,pic,map:fm,hw,tall,sfx:X.sfx,tree:52.4});
  const L=makeLoops({scene,map:lm,pic,bit,G,at,dog:mkDog,hw,tall,sfx:X.sfx,UP,far,fin:fin_,wake:wk,screen:{x:scr[0].position.x,y:scr[0].position.y+scr[0].h/2,w:scr[0].w,h:scr[0].h},JD});
  // all of them behind the scoreboard and the backstops
  for(const o of[crewD,roo,uf,be,pg,...F.all])o.traverse(m=>{if(m.isMesh)m.renderOrder-=10.6});
  // ---- from where, and what
  // each has its place on the walk; if you're long past it, it doesn't come. Doug's plane always comes. Two in one place take turns: the one you have seen least
  const wrap=f=>()=>{const c=f();return{step:dt=>c.step(dt,cx),end:()=>c.end(),get honked(){return c.honked}}},ACT={ufo,oranges:plane(7),kanga,giraffe,doug:plane(3),dogs,short:()=>short(()=>cx,hw(far)),car:wrap(B2.car),judge:()=>{JD.go();return{get bye(){return 0},step:()=>JD.busy&&abs(cx-25)<(tall()?4.2:7),end(){}}}},NAMES=Object.keys(ACT);
  // how long until the joke has landed
  const LONG={ufo:10.4,oranges:9.5,kanga:7.5,giraffe:8,doug:9.5,dogs:13,short:8.4,car:9,judge:4.2},SKY={oranges:1,doug:1,ufo:1};
  const Q=[[1,'ufo'],[11.6,'oranges','kanga'],[23.0,'judge'],[33.4,'giraffe'],[43.4,'doug'],[51.4,'dogs'],[55.6,'short'],[64.4,'chute']],DOUG=4,JUDGE=2,FIELD=3,CHUTE=7;let rest=4,went=0,now='';const done=Q.map(()=>0),due=()=>{if(!done[DOUG]&&cx>Q[DOUG][0])return DOUG;if(!done[JUDGE]&&cx>Q[JUDGE][0]&&cx<28)return JUDGE;/* what belongs to a place stays there; the rest waits its turn a little longer, so that somebody who runs still sees it */for(let i=0;i<Q.length;i++)if(!done[i]&&cx>Q[i][0]&&cx<Q[i][0]+16&&i!==CHUTE&&i!==JUDGE)return i;return-1},tre=crew.find(c=>c.n==='tre'),tri=crew.find(c=>c.n==='tri');
  let mem={};try{mem=JSON.parse(localStorage.getItem('basj-park'))||{}}catch{}const peek=l=>l.reduce((a,b)=>(mem[b]||0)<(mem[a]||0)?b:a),pick=l=>{const n=peek(l);tally(n);return n},tally=n=>{mem[n]=(mem[n]||0)+1;if(n==='screen')shown=1;try{localStorage.setItem('basj-park',JSON.stringify(mem))}catch{}};
  // the screen comes before whatever is out in the field there, every other game
  let shown=0;const first=(mem.screen||0)<=(mem.giraffe||0),ahead=()=>first&&!shown&&cx<JX+hw(far)-2.6;
  let x0=0,old=null,wed=0;const start=n=>{if(n==='chute'){B2.launch(cx);return}now=n;went=0;cur=ACT[n]();cur.n=n;x0=cx};
  // ---- the goose only moves when nobody is looking
  const goose=pic('goose',.74,{x:GOOSE[0][0],z:GOOSE[0][1],o:1.15});let gk=0;
  return{pic,man:F.man,walk:F.walk,jumbo,screen:scr,get showing(){return jq},show(){jq=.001},get voted(){return vote},vote(){vote=1},goose,fly,loops:L,things:[crewD,roo,fin_,uf,pg,gi,fly,...F.all,...B2.all,...L.all],/* the groom is gone: here comes his car. The fight waits until it has honked */wed(){if(wed)return;wed=1;if(cur){old?.end();old=cur;old.k=1.7}start('car');tally('car')},get wedding(){return now==='car'&&cur&&!cur.honked||B2.flying},/* he runs to his car */get groom(){return B2.groom},get room(){return now==='short'?9.4:now==='judge'?4.6:5.2},get left(){return B2.up?4.5-B2.up:cur&&(abs(cx-x0)<8||/oran|kan|dou|dog|jud|chu/.test(now))?LONG[now]-went:0},get state(){return{done,gk,seen,qi,on:!!cur,was:old?.n,rest,now,went,...B2.on}},run(i){for(const c of[cur,old])c?.end();cur=old=null;start(NAMES[i]??i)},
    step(dt,b,cx_,cam,on,fin,hold,auto,title){t+=dt;cx=cx_;vx=lx==null?0:(cx-lx)/dt;lx=cx;const T_=tall();
      if(!hold){B2.still=jq>0;B2.out=tre.to!=null;B2.fall=wed&&!(now==='car'&&cur&&!cur.honked);B2.step(dt,cx)}
      if(!hold){/* on its way out it no longer counts */const G_=[cur&&went<LONG[now]*(SKY[now]?.8:1)&&now,old&&LONG[old.n]>4.5&&old.k!==1.7&&old.n].filter(Boolean);L.step(dt,cx,{ground:G_.some(n=>!SKY[n]&&n!=='judge'&&n!=='giraffe'),sky:G_.some(n=>SKY[n])||B2.flying,show:jq>0,last:fin,trail:B2.flying,title});/* one saucer at a time */if(L.geese.busy)rest=max(rest,1.5)}
      if(fin){old?.end();old=null;if(cur&&(now!=='car'||!cur.step(dt))){cur.end();cur=null}for(const m of scr)m.visible=false;jq=0}
      else if(!hold){// during a close-up talk the park waits
        // the last one is still on its way out
        if(old&&!old.step(dt*(old.k||1))){old.end();old=null}
        /* Trevor has the sky to himself, and on a phone the whole park */if(on&&!done[CHUTE]&&tre.done&&!wed&&cx>Q[CHUTE][0]){done[CHUTE]=1;qi=CHUTE+1;start('chute');tally('chute');if(cur){old?.end();old=cur;old.k=1.7;cur=null}}const i=on&&!B2.flying?due():-1,all=i<0?[]:Q[i].slice(1),fit=!T_&&cur?all.filter(n=>!SKY[n]!==!SKY[now]):[],now_=fit.length?fit:all,next=i<0?'':peek(now_),pair=!T_&&cur&&i>=0&&went>3.4&&!SKY[now]!==!SKY[next]&&now!=='judge'&&next!=='judge';if(on&&!jq)rest-=dt;screen(dt,on&&!old&&!B2.busy&&(!cur||cur.bye&&ahead())&&(i<0||rest>1||i===FIELD&&ahead()));if(i>=0&&(auto||i===DOUG||i===JUDGE))rest=Math.min(rest,.4);
        if(cur){went+=dt;if(!cur.step(dt*(!pair&&i===DOUG||abs(cx-x0)>9&&went>LONG[now]&&!/judge|car/.test(now)?2:1))){cur.end();cur=null;rest=QUIET[+T_]}}
        if(i>=0&&(!jq||i===DOUG)&&!(i===FIELD&&ahead())&&(cur?(pair||(auto||i===DOUG||cur.bye)&&went>LONG[now]+.3||i===JUDGE&&now!=='car')&&!old:rest<0)){if(cur){old=cur;old.k=pair?1:1.7}done[i]=1;qi=i+1;start(pick(now_))}}
      const D=9.4-goose.position.z,half=(T_?1.95:3.3)*(D/9.4)*(T_?1:cam.aspect/1.78)+.9;if(abs(goose.position.x-cx)>half){const n=GOOSE.findIndex(([x])=>x>cx+half*.98+1.2);const k=fin?GOOSE.length-1:n<0?GOOSE.length-2:Math.min(n,GOOSE.length-2);if(k!==gk&&abs(GOOSE[k][0]-cx)>half*.9){gk=k;goose.position.x=GOOSE[k][0];goose.position.z=GOOSE[k][1];goose.renderOrder=GOOSE[k][1]>-3?9:1.3+GOOSE[k][1]*.01}}
      goose.scale.x=b.x<goose.position.x?-1:1;goose.scale.y=1+sin(t*2.1)*.006;
      }}}
