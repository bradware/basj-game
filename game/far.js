// Behind the fence: a man who picked the wrong goose, a goose with a business, a car that is one groom short. Up there: Trevor, asleep, and a tree.
// The first two are simply there when you walk by. Nothing in here can be bumped into, and nobody explains any of it.
import * as T from './v/three.module.js';import {FAR} from './far-sheet.js';import {ss as E} from './actor.js';import {snake} from './gags.js';
const {sin,cos,abs,max,min,exp,PI}=Math,cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t;
export function makeFar({scene,pic,map,hw,tall,sfx,tree}){
  let GY=.20;const Z=-11,C=0xf2e9dd,see=(x,w,cx,z=Z)=>abs(x-cx)<hw(z)+w;
  const shade=(x,w,y=GY,z=Z,o=.92)=>{const m=new T.Mesh(new T.CircleGeometry(.5,24),new T.MeshBasicMaterial({color:0x22300f,transparent:true,opacity:.34,depthWrite:false}));m.scale.set(w,w*.13,1);m.position.set(x,y+.01,z);m.renderOrder=o;scene.add(m);return m};
  const hang=(root,...l)=>{for(const m of l)root.add(m);return root},root=(x,y,z=Z)=>{const g=new T.Group;g.position.set(x,y,z);scene.add(g);return g};
  const burst=pic('honk',1.05,{o:1.16,foot:0});burst.visible=false;const pop=(e,x,y,z,k=1)=>{const s=E(0,.10,e)*(1-E(.62,.78,e));burst.visible=s>.02;burst.scale.setScalar(s*k*(1+.05*sin(e*30)));burst.position.set(x,y,z)};

  // ---- two whole paintings on a fine net that gives a little: he leans, he breathes, the shoulders go up
  const KM=.00346,X=43.8,MAN=root(X,GY),figure=(n,mid,foot)=>{const[W,H,P]=FAR,[a,b,pw,ph]=P[n],g=new T.PlaneGeometry(1,1,10,26),p=g.attributes.position,q=g.attributes.uv,B=[];for(let i=0;i<p.count;i++){const u=q.getX(i),v=1-q.getY(i),x=(u*pw-mid)*KM,y=(foot-v*ph)*KM;B.push([x,y]);p.setXYZ(i,x,y,0);q.setXY(i,(a+u*pw)/W,1-(b+v*ph)/H)}const m=new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,color:C}));m.frustumCulled=false;m.renderOrder=1.0;MAN.add(m);m.bend=f=>{for(let i=0;i<B.length;i++){const[x,y]=B[i],[dx,dy]=f(x,y,max(0,y/1.9));p.setXY(i,x+dx,y+dy)}p.needsUpdate=true};return m},lean=figure('lean',107.5,541),shrug=figure('shrug',172.5,554);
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
  const shop=(dt,cx)=>{const on=see(SX-1.8,6,cx,SZ);ST.visible=on;for(const m of ss_)m.visible=on;if(!on)return;seller.rotation.z=.04+sin(t*1.9)*.05;seller.position.y=.60+abs(sin(t*2.6))*.02;pr.rotation.z=-.03+sin(t*.9)*.006;
      row.forEach((m,i)=>{const q=(t*.55+i*.37)%5,look=i&&i<4&&q>3.1&&q<3.9;m.scale.x=look?-1:1;m.rotation.z=sin(t*1.6+i*1.9)*.035;m.scale.y=1+sin(t*2.2+i)*.012;m.position.y=i===4?abs(sin(t*5))*.10*(q<1.2?1:0):0})};

  // ---- found
  const post=pic('poster',.50,{x:tree+.02,y:1.44,z:-2.5,o:2.05,c:0xeee4d6}),sn=snake(2.2,[.40,.66],.112,.007);scene.add(sn.root);sn.root.position.set(tree,0,-2.5);
  // round the trunk once; the part behind it is behind it
  sn.root.children.forEach(m=>{if(m.renderOrder<1.5)m.renderOrder=1.4+(m.renderOrder-.7)*.1});
  const COIL=[[-.06,3.12],[-.24,2.98],[-.30,2.86],[-.10,2.72],[.16,2.62],[.31,2.54],[.22,2.48],[-.05,2.47],[-.29,2.45],[-.31,2.36],[-.15,2.28],[.06,2.30],[.24,2.37],[.40,2.35]];
  const tail=(dt,cx)=>{const on=see(tree,.8,cx,-2.5);sn.root.visible=on;if(on)sn.step(dt,COIL)};

  // ---- it stops, it honks, and this time he is here: head first through the back window, then out of the roof
  const KC=.00494,CAR=root(0,GY),body=new T.Group,cb=pic('car',952*KC,{y:27*KC,o:1.12,ax:.5,c:0xf6eee2}),wheels=[211.2,756.8].map(x=>pic('wheel',131*KC,{x:(x-476)*KC,y:65.5*KC,o:1.125,foot:0,c:0xf6eee2})),bd=pic('board',2.75,{x:.13,y:252*KC,o:1.11,c:0xf6eee2});body.add(cb,bd);CAR.add(body,...wheels);
  const tins=[0,1,2,0].map((i,k)=>{const m=pic('tin'+i,.24,{o:1.13,foot:0,c:0xf6eee2}),l=new T.Mesh(new T.PlaneGeometry(1,.018),new T.MeshBasicMaterial({color:0x221619}));l.renderOrder=1.129;CAR.add(m,l);m.l=l;return m});const cs=shade(0,4.9),CZ=-16;CAR.visible=cs.visible=false;
  const WX=-.52,WY=.93,KT=.0050,seat_=new T.Group,legs=[['legl',53,.49,.957,-.125,1.1212],['legr',58,.583,.952,.12,1.1211]].map(([n,w,ax,ay,x,o])=>{const m=pic(n,w*KT,{x,o,ax,ay,c:0xf4ece2});seat_.add(m);return m}),hips=pic('hips',100*KT,{o:1.1214,ax:.512,ay:.8,c:0xf4ece2}),up=pic('tripp',.94,{x:.10,o:1.105,c:0xf6eee2});seat_.add(hips);seat_.position.set(WX,WY,0);body.add(seat_,up);seat_.visible=up.visible=false;
  // where he has to run to, while there is a car to run to
  let groom=null;const car=()=>{const T_=tall(),z=T_?-12:CZ,gy=T_?.30:.72,H=hw(z);let x=null,q=0,s=0,v=0,r=0,h=0,k=0;seat_.visible=up.visible=false;const W=groom={x:0,y:gy+WY-.50,z:z+.3,ready:0,in:0,enter(){W.in=1}},off=()=>{if(groom===W)groom=null};return{step(dt,cx){q+=dt;if(x==null)x=cx-H-3.4;let a=0;
      if(s<1)W.x=cx+H*(T_?.10:.30)+WX;const stop=W.x-WX;
      if(!s){const d=stop-x,V=min(T_?6.4:9,Math.sqrt(max(0,d)*11)+.25);a=V-v;v+=cl(V-v,-14*dt,12*dt);if(d<.06||q>7){s=1;h=0}}
      else if(s===1){v*=exp(-9*dt);h+=dt;if(h>.3&&!k){k=1;sfx('horn')}if(h>2.6){h=.3;k=0}/* nobody came: he was told to leave without him */W.ready=v<.4;if(W.in){s=2;h=0;k=1;sfx('thud')}else if(q>16){s=4;h=9}}
      else if(s===2){v*=exp(-9*dt);h+=dt;if(h>.75){s=3;h=0;sfx('horn')}}
      else if(s===3){h+=dt;a=1;v+=((h<1.7?1.5:4.6)-v)*(1-exp(-2.6*dt));if(h>1.0&&!up.visible){up.visible=true;sfx('jump')}if(h>2.1)s=4}
      else{h+=dt;v+=(5.4-v)*(1-exp(-2.2*dt));a=1}
      x+=v*dt;r-=v*dt/(65.5*KC);CAR.visible=cs.visible=true;CAR.position.set(x,gy,z);cs.position.set(x,gy+.02,z);
      const bump=s===2?exp(-h*4)*sin(h*24):0;body.rotation.z+=((s>=3?.018:s===2?bump*.035:s===1&&h<.4?-.016:-cl(v*.0008,0,.006))-body.rotation.z)*(1-exp(-(s===2?30:8)*dt));body.position.y=abs(sin(q*7))*.012*cl(v,0,1)+(k&&s===1&&h<1.1?abs(sin(h*22))*.012:0)-max(0,bump)*.07;bd.rotation.z=sin(q*5)*.010+(s===1?sin(h*9)*.02*exp(-h*1.4):s===2?bump*.05:0);for(const w of wheels)w.rotation.z=r;
      // still half outside when it drives off
      const pull=s===3?E(.55,.80,h):s===4?1:0;seat_.visible=!!W.in&&pull<.75&&(s===2||s===3);if(seat_.visible){const f=q*15;legs[0].rotation.z=-.62+.40*sin(f);legs[1].rotation.z=.62+.40*sin(f+2.3);hips.rotation.z=.10*sin(f*.5);for(const l of legs)l.scale.y=.84;seat_.scale.set(1-pull*.35,1-pull*.94,1);seat_.position.y=WY+pull*.05}
      if(up.visible){const e=s===3?h-1.0:9,o=E(0,.20,e)*(1+.22*sin(cl(e/.55,0,1)*PI)*(1-cl(e/.55,0,1)));up.position.y=.90+.80*o;up.rotation.z=.04+sin(q*6)*.045+(s===4?.05:0)}
      tins.forEach((m,i)=>{const g=cl(v*.6,0,1),px=-2.62-i*.27-.12*g,py=.13+abs(sin(q*(9+i*1.7)+i*2))*.17*g,x0=-2.28,y0=.30;m.position.set(px,py,0);m.rotation.z=g*sin(q*(11+i*2)+i)*.9+(1-g)*(i&1?1.4:0);m.l.position.set((px+x0)/2,(py+y0)/2,0);m.l.scale.x=Math.hypot(px-x0,py-y0);m.l.rotation.z=Math.atan2(py-y0,px-x0)});
      if(s===1&&k)pop(h-.3<.8?h-.3:9,x+2.0,gy+1.75,z,T_?1.15:1.0);else if(s>=2)burst.visible=false;if(s===4)off();return s<4||x<cx+H+3.4},get honked(){return s===4||s===3&&h>1.45},end(){off();CAR.visible=cs.visible=burst.visible=false}}};

  // ---- two people, one parachute. The other one hasn't signed yet. Nobody is steering
  const ZC=-30,sky=root(0,0,ZC),net=(n,nx,ny,o,low)=>{const[W,H,P]=FAR,[a,b,pw,ph]=P[n],h=ph/pw,g=new T.PlaneGeometry(1,h,nx,ny),p=g.attributes.position,q=g.attributes.uv,B=[];for(let i=0;i<p.count;i++){const u=q.getX(i),v=1-q.getY(i);B.push([u-.5,(1-v)*h-low]);q.setXY(i,(a+u*pw)/W,1-(b+v*ph)/H)}const m=new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,color:C}));m.frustumCulled=false;m.renderOrder=o;m.bend=f=>{B.forEach(([x,y],i)=>{const[X,Y]=f(x,y);p.setXYZ(i,X,Y,0)});p.needsUpdate=true};return m};
  const sail=net('sail',16,4,-7.83,.0167),tv=new T.Group,st=new T.Group,zs=[0,1,2].map(()=>pic('zed',.09,{o:-7.7,foot:0})),TREE=pic('tree',1,{z:ZC-.4,o:-9.92,c:0xf6f2e8,ax:.44}),TS=shade(0,4.6,0,ZC-.4,-9.93),crunch=pic('crunch',1,{z:ZC,o:-7.5,foot:0});crunch.visible=sky.visible=false;tv.add(pic('trev',430/1200,{o:-7.82,ax:.508,ay:.7634,c:C}));st.add(pic('seat',200/1200,{o:-7.825,ax:.5,ay:.97,c:C}));
  const cord=new T.DataTexture(new Uint8Array([34,22,25,255,238,228,206,255,238,228,206,255,34,22,25,255]),1,4);cord.colorSpace=T.SRGBColorSpace;cord.magFilter=cord.minFilter=T.LinearFilter;cord.needsUpdate=true;const cords=[30,150,330,510,690,870,1050,1170].map((x,i)=>{const l=new T.Mesh(new T.PlaneGeometry(1,.0125),new T.MeshBasicMaterial({map:cord,transparent:true,depthWrite:false}));l.renderOrder=-7.84;l.x0=(x-600)/1200;l.to=i<4?tv:st;l.dx=i<4?(i<2?-.0738:.0738):(i<6?-.035:.035);return l});hang(sky,...cords,sail,tv,st,...zs);
  const lv=Array.from({length:18},(_,i)=>{const m=pic('leaf'+(i%3?0:1),.30+(i*7%5)*.035,{z:ZC,o:-7.6,foot:0,c:C});m.visible=false;return m});
  // 0 not yet, 1 up there, 2 on his way down, 3 in the tree
  let fl=0,fq=0,fx=0,fy=0,fr=0,x0=0,y0=0,last=0,fall=0,out=0;const spot=()=>{const T_=tall();return{x:T_?67.6:65.2,g:T_?.55:1.12,h:T_?8.2:5.9,k:T_?3.8:3.05}};
  const drape=(x,y,D)=>[x*(1-.10*D),y*(1-.46*D)-D*(1.05*x*x)+D*.020*sin(x*21+1)*(.4+y*3)+(1-D)*.008*sin(t*2.3+x*7)];
  const fly=(dt,cx)=>{const S=spot(),T_=tall(),near=see(S.x,4,cx,ZC),k=S.k,H=hw(ZC);TREE.visible=TS.visible=near;TREE.position.set(S.x,S.g,ZC-.4);TREE.scale.set(S.h*385/421,S.h*385/421,1);TREE.rotation.z=0;TS.position.set(S.x,S.g+.02,ZC-.4);if(!fl)return;
      fq+=dt;const top=S.g+S.h*.90;let D=0,A=0,A2=0,rz=0;
      if(fl===1){const rel=fx-cx,v=mix(.24,4.4,E(.12,.80,rel/H));/* whoever runs gets to see him too */fx+=(cx-last)*.80-(rel>-.34*H?v:0)*dt;fy-=.025*dt;fr=sin(fq*.75+.5)*.085;rz=fr;A=-rz*.35;if(fall&&fq>1.5||fq>10){fl=2;fq=0;x0=fx;y0=fy}}
      else if(fl===2){const u=cl(fq/2.1,0,1);fx=mix(x0,S.x,E(0,1,u)*.45+u*.55);fy=mix(y0,top,u*u*(1.4-.4*u))+sin(u*PI)*.25;rz=fr*(1-u)+(S.x-x0>0?-1:1)*.13*sin(u*PI)+sin(fq*5)*.03*u;A=-rz*.5;if(u>=1){fl=3;fq=0;sfx('crunch');lv.forEach((m,i)=>{const a=i*2.4;m.v=[cos(a)*(1.1+i%4*.5),1.6+(i%5)*.75,sin(a)*5+2];m.position.set(S.x+cos(a)*k*.30,top+sin(a)*.35,ZC);m.q=0;m.visible=true})}}
      if(fl===3){const e=fq;D=E(0,.55,e);D+=.16*sin(cl(e/.9,0,1)*PI*2)*(1-cl(e/.9,0,1));fx=S.x;fy=top-.10*D;rz=.10*D;A=.62*exp(-.62*e)*sin(e*2.7+.35)+sin(e*1.3)*.035;A2=-.75*exp(-.5*e)*sin(e*3.4+.2)+sin(e*1.7+1)*.05;TREE.rotation.z=.045*exp(-2.4*e)*sin(e*19);TREE.scale.y*=1-.07*exp(-6*e)*cos(e*16);
        lv.forEach(m=>{if(!m.visible)return;m.q+=dt;m.v[1]-=4.6*dt;m.v[0]*=exp(-1.1*dt);m.v[1]=max(m.v[1],-1.35);m.position.x+=(m.v[0]+sin(m.q*4+m.v[2])*.55)*dt;m.position.y+=m.v[1]*dt;m.rotation.z+=m.v[2]*dt*.7;if(m.position.y<S.g+.1)m.visible=false});
        const c=E(0,.09,e)*(1-E(.75,.92,e));crunch.visible=c>.02;crunch.scale.setScalar(c*(T_?4.6:4.0)*(1+.05*sin(e*30)));crunch.position.set(S.x+k*(T_?.66:.86),top+(T_?.7:.1),ZC)}
      last=cx;sky.visible=fl<3||near;if(!sky.visible)return;sky.scale.setScalar(k);sky.position.set(fx,fy+(fl<3?sin(fq*1.5)*.06:0),ZC);sky.rotation.z=rz;
      /* somebody woke him for the fight */tv.visible=!out;for(const m of zs)m.visible=!out;sail.bend((x,y)=>drape(x,y,D));for(const[g,px,L,a]of[[tv,-.139,.479,A],[st,.150,.500,A2||A*1.3]]){g.position.set(px*(1-.25*D)+sin(a)*L,-cos(a)*L-.02*D,0);g.rotation.z=a*.9-rz*D}
      for(const l of cords){l.visible=!out||l.to!==tv;const[ax,ay]=drape(l.x0,0,D),g=l.to,bx=g.position.x+cos(g.rotation.z)*l.dx,by=g.position.y+sin(g.rotation.z)*l.dx,dx=bx-ax,dy=by-ay;l.position.set((ax+bx)/2,(ay+by)/2,0);l.scale.x=Math.hypot(dx,dy);l.rotation.z=Math.atan2(dy,dx)}
      // a tree is no reason to wake up
      const zz=fl===3?E(1.0,1.5,fq):1;zs.forEach((m,i)=>{const u=(t*.36+i/3)%1;m.material.opacity=E(0,.12,u)*(1-E(.72,1,u))*zz;m.scale.setScalar(.5+.75*u);m.position.set(tv.position.x+.105+.13*u+sin(u*7+i)*.018,tv.position.y+.12+.42*u,0);m.rotation.z=-rz+sin(u*5+i)*.2})};
  const launch=cx=>{const T_=tall();fl=1;fq=0;last=cx;fx=cx+hw(ZC)+spot().k*.5;fy=T_?6.7:6.25;fall=0};
  return{car,launch,get groom(){return groom},/* the car is gone: now he may come down */set fall(v){fall=v},set out(v){out=v},get flying(){return fl===1||fl===2||fl===3&&fq<1.4},get up(){return fl===1?fq:0},/* the screen over there is on: he waits. And the other way round */set still(v){still=v},get busy(){return MAN.visible&&at<X+(tall()?2.2:3.2)&&(ph>0||!n&&!still)},get on(){return{man:MAN.visible&&n,stand:ST.visible,snake:sn.root.visible,honks:n,fl,fq,in:!!groom?.in||up.visible}},all:[MAN,can,bird,ST,post,sn.root,CAR,sky,TREE],step(dt,cx){t+=dt;at=cx;man(dt,cx);shop(dt,cx);tail(dt,cx);fly(dt,cx)}}}
