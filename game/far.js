// Behind the fence: a man who picked the wrong goose, a goose with a business, a car that is one groom short. Up there: Trevor, asleep.
// The first two are simply there when you walk by. Nothing in here can be bumped into, and nobody explains any of it.
import * as T from './v/three.module.js';import {FAR} from './far-sheet.js';import {ss as E} from './actor.js';import {snake} from './gags.js';
const {sin,cos,abs,max,min,exp,PI}=Math,cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t;
export function makeFar({scene,pic,map,hw,tall,sfx,tree}){
  let GY=.20;const Z=-11,C=0xf2e9dd,see=(x,w,cx,z=Z)=>abs(x-cx)<hw(z)+w;
  const shade=(x,w,y=GY,z=Z,o=.92)=>{const m=new T.Mesh(new T.CircleGeometry(.5,24),new T.MeshBasicMaterial({color:0x22300f,transparent:true,opacity:.34,depthWrite:false}));m.scale.set(w,w*.13,1);m.position.set(x,y+.01,z);m.renderOrder=o;scene.add(m);return m};
  const hang=(root,...l)=>{for(const m of l)root.add(m);return root},root=(x,y,z=Z)=>{const g=new T.Group;g.position.set(x,y,z);scene.add(g);return g};
  const burst=pic('honk',1.05,{o:1.16,foot:0});burst.visible=false;const pop=(e,x,y,z,k=1)=>{const s=E(0,.10,e)*(1-E(.62,.78,e));burst.visible=s>.02;burst.scale.setScalar(s*k*(1+.05*sin(e*30)));burst.position.set(x,y,z)};

  // ---- two whole paintings on a fine net that gives a little: he leans, he breathes, the shoulders go up
  const KM=.00346,X=29.9,MAN=root(X,GY),figure=(n,mid,foot)=>{const[W,H,P]=FAR,[a,b,pw,ph]=P[n],g=new T.PlaneGeometry(1,1,10,26),p=g.attributes.position,q=g.attributes.uv,B=[];for(let i=0;i<p.count;i++){const u=q.getX(i),v=1-q.getY(i),x=(u*pw-mid)*KM,y=(foot-v*ph)*KM;B.push([x,y]);p.setXYZ(i,x,y,0);q.setXY(i,(a+u*pw)/W,1-(b+v*ph)/H)}const m=new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,color:C}));m.frustumCulled=false;m.renderOrder=1.0;MAN.add(m);m.bend=f=>{for(let i=0;i<B.length;i++){const[x,y]=B[i],[dx,dy]=f(x,y,max(0,y/1.9));p.setXY(i,x+dx,y+dy)}p.needsUpdate=true};return m},lean=figure('lean',107.5,541),shrug=figure('shrug',172.5,554);
  const GX=X+1.17,can=pic('can',.80,{x:GX,y:GY,z:Z,o:1.02,c:C}),bird=pic('goose',.84,{x:GX,z:Z,o:1.04,c:C}),sh=[shade(X,1.0),shade(GX,.95)];bird.scale.x=-1;
  let ph=0,e=0,n=0,t=0,at=0;let still=0;const man=(dt,cx)=>{const on=see(X,1.6,cx);/* from a laptop you look more along the ground, so the fence hides more of them */GY=tall()?.20:.56;can.position.y=GY;for(const m of sh)m.position.y=GY+.01;for(const m of[MAN,can,bird,...sh])m.visible=on;if(!on){if(n)n=0;if(ph!==0||e>0){ph=0;e=0;burst.visible=false}return}
      if(ph||!(still&&e>2)&&abs(X+.5-cx)<hw(Z)*.80)e+=dt;let x=0,y=0,L=0,w=1,B=0,up=0,gr=0,gs=1,gf=-1;const go=p=>{ph=p;e=0};
      if(ph===0){// neither of them is going to blink
        const u=E(0,2.2,e);L=.02+.075*u+sin(e*1.7)*.004;gr=.03+.10*E(.5,2.2,e)+sin(e*2.3)*.008;if(e>(n?6.4:2.5)){go(1);n++;if(n<4)sfx('honk')}}
      else if(ph===1){const k=E(0,.07,e)*(1-E(.30,.62,e));gr=.13+.26*k;gs=1+.16*k;const u=E(.10,.34,e);x=-.30*u;y=.17*sin(PI*cl((e-.08)/.30,0,1));w=max(.07,abs(1-2*E(.13,.33,e)));B=e>.23?1:0;L=.095*(1-u);if(e>.95)go(2)}
      else if(ph===2){// well?
        x=-.30;B=1;up=.055*(E(0,.14,e)*(1-E(.65,.95,e))+E(1.7,1.84,e)*(1-E(2.35,2.65,e)));gf=e>1.0&&e<3.3?1:-1;gr=gf<0?.03:0;if(e>4.1)go(3)}
      else{x=-.30*(1-E(.15,.7,e));w=max(.07,abs(1-2*E(0,.22,e)));B=e<.11?1:0;L=.02*E(.2,.7,e);y=.03*abs(sin(E(.15,.7,e)*PI*2));gr=.03;if(e>.75)go(0)}
      if(ph===1)pop(e,GX-.36,GY+2.34,Z,.92);else if(ph===2)burst.visible=false;
      const br=sin(t*1.5),sw=sin(t*.8)*.008;lean.visible=!B;shrug.visible=!!B;MAN.position.set(X+x,GY+y,Z);MAN.scale.x=w;sh[0].position.x=X+x;
      if(!B)lean.bend((_,y,u)=>[(L+sw)*u*u,br*.005*E(.4,.9,u)-L*.25*u*u]);else shrug.bend((x,_,u)=>[sw*u*u,(up+br*.004)*E(.50,.74,u)+up*.7*E(.24,.55,abs(x))]);
      bird.position.y=GY+.80*can.h/can.w-.055;bird.rotation.z=gr*-gf;bird.scale.set(gf*(1/Math.sqrt(gs)),gs,1)};

  // ---- one dollar. Brad gives them away for nothing
  const SX=11.6,SY=1.03,SZ=-27,SK=1.55,ST=root(SX,SY,SZ),sb=pic('standb',2.7,{o:-9.72,c:C}),seller=pic('goose',.80,{x:-.50,y:.60,o:-9.71,c:C}),sf=pic('standf',2.7,{o:-9.70,c:C}),pr=pic('price',2.15,{x:-.02,y:2.13,o:-9.69,c:C});hang(ST,sb,seller,sf,pr);ST.scale.setScalar(SK);seller.scale.x=-1;
  const row=[[-1.98,.74,1],[-2.74,.82,.95],[-3.44,.70,1],[-4.16,.78,.97],[-4.72,.34,1]].map(([x,w,k],i)=>{const m=pic(i<4?'goose':'pigeon',w,{x,o:-9.68-i*.002,c:C});hang(ST,m);m.i=i;m.x0=x;return m}),ss_=[shade(SX,2.7*SK,SY,SZ,-9.75),...row.map(m=>shade(SX+m.x0*SK,m.w*.9*SK,SY,SZ,-9.75))];
  const shop=(dt,cx)=>{const on=!tall()&&see(SX-1.8,6,cx,SZ);ST.visible=on;for(const m of ss_)m.visible=on;if(!on)return;seller.rotation.z=.04+sin(t*1.9)*.05;seller.position.y=.60+abs(sin(t*2.6))*.02;pr.rotation.z=-.03+sin(t*.9)*.006;
      row.forEach((m,i)=>{const q=(t*.55+i*.37)%5,look=i&&i<4&&q>3.1&&q<3.9;m.scale.x=look?-1:1;m.rotation.z=sin(t*1.6+i*1.9)*.035;m.scale.y=1+sin(t*2.2+i)*.012;m.position.y=i===4?abs(sin(t*5))*.10*(q<1.2?1:0):0})};

  // ---- found
  const post=pic('poster',.50,{x:tree+.02,y:1.44,z:-2.5,o:2.05,c:0xeee4d6}),sn=snake(2.2,[.40,.66],.112,.007);scene.add(sn.root);sn.root.position.set(tree,0,-2.5);
  // round the trunk once; the part behind it is behind it
  sn.root.children.forEach(m=>{if(m.renderOrder<1.5)m.renderOrder=1.4+(m.renderOrder-.7)*.1});
  const COIL=[[-.06,3.12],[-.24,2.98],[-.30,2.86],[-.10,2.72],[.16,2.62],[.31,2.54],[.22,2.48],[-.05,2.47],[-.29,2.45],[-.31,2.36],[-.15,2.28],[.06,2.30],[.24,2.37],[.40,2.35]];
  const tail=(dt,cx)=>{const on=see(tree,.8,cx,-2.5);sn.root.visible=on;if(on)sn.step(dt,COIL)};

  // ---- it stops, it honks, he isn't here either
  const KC=.00494,CAR=root(0,GY),body=new T.Group,cb=pic('car',952*KC,{y:27*KC,o:1.12,ax:.5,c:0xf6eee2}),wheels=[211.2,756.8].map(x=>pic('wheel',131*KC,{x:(x-476)*KC,y:65.5*KC,o:1.125,foot:0,c:0xf6eee2})),bd=pic('board',2.75,{x:.13,y:252*KC,o:1.11,c:0xf6eee2});body.add(cb,bd);CAR.add(body,...wheels);
  const tins=[0,1,2,0].map((i,k)=>{const m=pic('tin'+i,.24,{o:1.13,foot:0,c:0xf6eee2}),l=new T.Mesh(new T.PlaneGeometry(1,.018),new T.MeshBasicMaterial({color:0x221619}));l.renderOrder=1.129;CAR.add(m,l);m.l=l;return m});const cs=shade(0,4.9),CZ=-16;CAR.visible=cs.visible=false;
  const car=()=>{const T_=tall(),z=T_?-12:CZ,gy=T_?.26:.42,H=hw(z);let x=null,q=0,s=0,v=0,r=0,k=0,h=0;return{step(dt,cx){q+=dt;if(x==null)x=cx-H-3.4;const stop=cx+H*(T_?.10:.34);let a=0;
      if(!s){const d=stop-x,V=min(T_?5.2:7,Math.sqrt(max(0,d)*9)+.25);a=V-v;v+=cl(V-v,-12*dt,9*dt);if(d<.06||q>7){s=1;h=0}}
      else if(s===1){v*=exp(-9*dt);h+=dt;if(h>.35&&k<1){k=1;sfx('horn')}if(h>2.15)s=2}
      else{v+=(T_?3.4:4.4)*dt;a=1}
      x+=v*dt;r-=v*dt/(65.5*KC);CAR.visible=cs.visible=true;CAR.position.set(x,gy,z);cs.position.set(x,gy+.02,z);
      body.rotation.z+=((s===2?.018:s===1&&h<.4?-.016:-cl(v*.0008,0,.006))-body.rotation.z)*(1-exp(-8*dt));body.position.y=abs(sin(q*7))*.012*cl(v,0,1)+(s===1&&h>.35&&h<1.1?abs(sin(h*22))*.012:0);bd.rotation.z=sin(q*5)*.010+(s===1?sin(h*9)*.02*exp(-h*1.4):0);for(const w of wheels)w.rotation.z=r;
      tins.forEach((m,i)=>{const g=cl(v*.6,0,1),px=-2.62-i*.27-.12*g,py=.13+abs(sin(q*(9+i*1.7)+i*2))*.17*g,x0=-2.28,y0=.30;m.position.set(px,py,0);m.rotation.z=g*sin(q*(11+i*2)+i)*.9+(1-g)*(i&1?1.4:0);m.l.position.set((px+x0)/2,(py+y0)/2,0);m.l.scale.x=Math.hypot(px-x0,py-y0);m.l.rotation.z=Math.atan2(py-y0,px-x0)});
      if(s===1&&h>.35)pop(h-.35<.8?h-.35:9,x+2.0,gy+1.75,z,T_?1.15:1.0);else if(s===2)burst.visible=false;return s<2||x<cx+H+3.4},get honked(){return s===2},end(){CAR.visible=cs.visible=burst.visible=false}}};

  // ---- two people, one parachute. The other one hasn't signed yet
  const ZC=-30,sky=root(0,0,ZC),sail=pic('chute',1,{o:-9.8,foot:0}),zs=[0,1,2].map(()=>pic('zed',.09,{o:-9.7,foot:0}));sail.position.y=-sail.h/2;hang(sky,sail,...zs);sky.visible=false;
  const chute=()=>{let x=null,q=0,l=0;return{step(dt,cx){const T_=tall(),k=T_?3.8:3.05,H=hw(ZC);if(x==null)x=cx+H+k*.5;else/* whoever runs gets to see him too */x+=(cx-l)*.72;l=cx;q+=dt;x-=(T_?1.75:2.25)*dt;sky.visible=true;const y=(T_?7.75:7.05)-q*(T_?.05:.07);sky.scale.setScalar(k);sky.position.set(x+sin(q*.75)*.22,y+sin(q*1.5)*.06,ZC);sky.rotation.z=sin(q*.75+.5)*.075;
      zs.forEach((m,i)=>{const u=(q*.36+i/3)%1;m.material.opacity=E(0,.12,u)*(1-E(.72,1,u));m.scale.setScalar(.5+.75*u);m.position.set(-.03+.13*u+sin(u*7+i)*.018,-.70+.42*u,0);m.rotation.z=-sky.rotation.z+sin(u*5+i)*.2});return x>cx-H-k*.6},end(){sky.visible=false}}};
  return{car,chute,/* the screen over there is on: he waits. And the other way round */set still(v){still=v},get busy(){return MAN.visible&&at<X+(tall()?2.2:3.2)&&(ph>0||!n&&!still)},get on(){return{man:MAN.visible&&n,stand:ST.visible,snake:sn.root.visible,honks:n}},all:[MAN,can,bird,ST,post,sn.root,CAR,sky],step(dt,cx){t+=dt;at=cx;man(dt,cx);shop(dt,cx);tail(dt,cx)}}}
