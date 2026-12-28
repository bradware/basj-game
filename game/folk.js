// Two men a long way off. One makes the best throw of his life, to nobody. The other one meets a goose and neither of them will step aside.
// Drawn in pieces and hung on joints; angles: 0 hangs down, plus swings the way he looks. Easy to take out: remove 'short' and 'bald' from Q in ads.js.
import * as T from './v/three.module.js';import {ss} from './actor.js';
const {sin,cos,abs,max,PI}=Math,cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t,E=ss,K=.0045;
const J={// each piece: size, then where its joint is
  s:{side:['sside',130,230,63,200],front:['sback',170,230,85,200],head:['shead',120,120,46,100],headf:['shb',120,120,60,100],up:['sup',60,110,30,20],fore:['sfore',50,110,25,14],glove:['sglove',90,130,45,14],thigh:['sthigh',70,140,35,20],shin:['sshin',100,150,35,16],neck:[166,176],sh:[158,154,56],arm:70},
  l:{side:['lside',140,250,58,222],front:['lfront',180,250,90,222],head:['lhead',120,130,46,108],headf:['lheadf',130,130,65,108],up:['lup',60,110,30,20],fore:['lfore',60,120,30,14],glove:['lfore',60,120,30,14],thigh:['lthigh',70,140,35,20],shin:['lshin',100,150,35,16],neck:[186,190],sh:[176,170,54],arm:74}};
const TH=98,SH=122;
export function folk(X,far,UP){const{pic,scene}=X,G=(...c)=>{const g=new T.Group;for(const o of c)g.add(o);return g},bit=([n,W,H,x,y],o)=>pic(n,W*K,{o,ax:x/W,ay:1-y/H,c:0xf3ebe4});
  const man=(p,o,sc=1)=>{const D=J[p],limb=(a,b,l,o)=>{const k=G(bit(b,o)),h=G(bit(a,o+.0004),k);k.position.y=-l*K;h.k=k;return h},root=G();
    const make=f=>{const g=G(),t=G(),lg=[o+.001,o+.003].map(q=>limb(D.thigh,D.shin,TH,q)),ar=f?[limb(D.up,D.glove,D.arm,o+.0062),limb(D.up,D.fore,D.arm,o+.0072)]:[limb(D.up,D.glove,D.arm,o),limb(D.up,D.fore,D.arm,o+.0072)],hd=G(bit(f>1?D.headb:f?D.headf:D.head,f>1?o+.0055:o+.0045)),mir=(x,m)=>{const q=G(x);q.scale.x=m;return q};
      if(f){const l=mir(lg[0],-1),a=mir(ar[0],-1);l.position.x=-20*K;lg[1].position.x=20*K;a.position.set(-D.sh[2]*K,D.sh[1]*K,0);ar[1].position.set(D.sh[2]*K,D.sh[1]*K,0);g.add(l,lg[1]);t.add(a,ar[1])}else{g.add(...lg);t.add(...ar);for(const a of ar)a.position.set(0,D.sh[0]*K,0)}
      hd.position.set(f?0:10*K,D.neck[f?1:0]*K,0);t.add(hd,bit(f>1?D.back:f?D.front:D.side,o+.005));g.add(t);root.add(g);let hs=null;if(D.back||p==='g')if(f===1){hs=G(bit(D.head,o+.0045));hs.position.copy(hd.position);hs.visible=false;t.add(hs)}return{g,t,hd,lg,ar,hs}};
    const S=make(0),F=make(1),B=D.back?make(2):null;scene.add(root);root.position.z=far;root.visible=false;
    // q: {f front view, d which way he looks, x, up in the air, lean, head, l: [[thigh,knee],[..]], a: [[back or glove arm, elbow],[..]]}
    root.pose=q=>{const V=q.f>1?B:q.f?F:S;S.g.visible=!q.f;F.g.visible=q.f===1;if(B)B.g.visible=q.f===2;root.visible=true;const foot=q.l.map(([a,b])=>TH*cos(a)+SH*cos(a+b));root.position.set(q.x,UP+max(...foot)*K*sc+(q.up||0),far);root.scale.set((q.d||1)*sc*(q.w??1),sc,1);if(V.hs){V.hs.visible=!!q.look;V.hd.visible=!q.look;V.hs.scale.x=Math.sign(q.look||1);V.hs.rotation.z=(q.head||0)-(q.lean||0)*.55}V.t.rotation.z=q.lean||0;V.hd.rotation.z=(q.head||0)-(q.lean||0)*.55;q.l.forEach(([a,b],i)=>{V.lg[i].rotation.z=a;V.lg[i].k.rotation.z=b});q.a.forEach(([a,b],i)=>{V.ar[i].rotation.z=a-(q.lean||0)*(q.f&&!i?-1:1);V.ar[i].k.rotation.z=b})};
    // where the throwing hand is
    root.hand=()=>{const v=new T.Vector3(0,-90*K,0);(F.g.visible?F:S).ar[1].k.updateWorldMatrix(true,false);return v.applyMatrix4((F.g.visible?F:S).ar[1].k.matrixWorld)};
    return root};
  const run=(f,k)=>[0,1].map(i=>{const p=f+i*PI;return[(.80*sin(p)+.14)*k,-(.12+1.45*max(0,sin(p+2.0)))*k]}),walk=(f,k=1)=>[0,1].map(i=>{const p=f+i*PI;return[.42*sin(p)*k,-(.05+.62*max(0,sin(p+2.1)))*k]}),blend=(a,b,t)=>a.map((q,i)=>q.map((v,j)=>mix(v,b[i][j],t)));
  const S=man('s',1.075),L=man('l',1.075),ball=pic('orange',.24,{z:far,o:1.09,foot:0}),gs=pic('goose',1.02,{z:far,o:1.10});ball.visible=gs.visible=false;
  // ---- deep in the hole, jumps, throws. There is nobody at first. There is no first
  const short=(C,hw)=>{let q=0,x=C()-hw-1.3,X=C()+hw*.16,ph=0,e=0,f=0,bx,by,bv=0,vx=0,sp=0;const tc=(X-x)/5.6;const go=()=>{ph++;e=0};
    return{step(dt){q+=dt;e+=dt;ball.visible=true;
      if(ph===0){// where it happens moves along while Brad is still walking
        X=max(X,C()+hw*.16);const VR=cl((X-x)/max(.2,tc-q),4.6,9.5);x+=VR*dt;f+=dt*(5.5+VR*1.25);const u=E(X-1.3,X,x),l=run(f,1);S.pose({x,lean:mix(-.30,-.95,u),head:.25*u,up:abs(cos(f))*.09,l:blend(l,[[.95,-.95],[-.55,-.95]],u),a:[[mix(.9-sin(f)*.5,.55,u),mix(1.3,.15,u)],[mix(-.2+sin(f)*.9,-.7,u),mix(1.4,.9,u)]]});
        bx=X+.42-2.6*max(0,tc-q);by=UP+.09+abs(sin(q*7))*.16*cl(tc-q,0,1);sp-=dt*16;if(x>=X)go()}
      else if(ph===1){x+=3.6*dt;f+=dt*12.5;const u=E(0,.30,e);S.pose({x,lean:mix(-.95,-.12,u),up:abs(cos(f))*.05*u,l:blend([[.95,-.95],[-.55,-.95]],run(f,1),u),a:[[mix(.55,.9,u),mix(.15,1.5,u)],[mix(-.7,.8,u),mix(.9,1.6,u)]]});ball.visible=false;if(e>.44)go()}
      else if(ph===2){// up he goes, and stays there a little longer than people do
        const A=1.25,u=cl(e/A,0,1),h=1.25*(1-Math.pow(abs(2*u-1),2.6)),w=E(.34,.56,u);x+=1.5*(1-u*.6)*dt;S.pose({f:1,x,up:h,lean:mix(-.20,.24,w),head:.10,l:[[mix(-.25,.10,w),-.35-.5*sin(u*PI)],[mix(.35,.75,E(0,.3,u)),mix(-.5,-1.65,E(0,.3,u))*(1-.6*E(.8,1,u))]],a:[[mix(1.45,.55,w),mix(.35,1.1,w)],[mix(2.35,4.75,w),mix(.95,-.15,w)]]});
        const hd=S.hand();if(!bv&&u<.47){bx=hd.x;by=hd.y}else if(!bv){bv=1;vx=-10.5;bv=2.6}
        if(u>=1)go()}
      else if(ph===3){// he looks. Nobody
        const u=E(0,.22,e),v=E(.35,.7,e),sg=E(1.5,1.75,e)*(1-E(2.35,2.6,e));S.pose({f:1,x,lean:mix(.20,.03,v),head:.05+sin(e*2.2)*.05*v,l:blend([[.42,-.9],[.42,-.9]],[[.10,-.04],[.10,-.04]],v),a:[[mix(mix(.9,.16,v),.50,sg),mix(mix(.9,.15,v),1.35,sg)],[mix(mix(.6,.14,v),.50,sg),mix(mix(.6,.12,v),1.35,sg)]]});if(e>2.9)go()}
      else{const v=3.3*E(0,.7,e);x+=v*dt;f+=dt*(4+v*1.9);S.pose({x,lean:-.10,up:abs(cos(f))*.05,l:blend([[.05,-.05],[-.05,-.05]],run(f,.78),E(0,.5,e)),a:[[.35-sin(f)*.45,1.25],[.15+sin(f)*.5,1.3]]})}
      if(bv){bx+=vx*dt;bv-=6.5*dt;by+=bv*dt;sp-=vx*dt*3;if(by<UP+.09){by=UP+.09;if(abs(bv)>.9){bv=-bv*.42;vx*=.62}else{bv=.0001;vx*=Math.exp(-1.6*dt)}}}
      ball.position.set(bx,by,far);ball.rotation.z=sp;return x<C()+hw+1.6&&q<30},end(){S.visible=ball.visible=false}}};
  // ---- one path, one man, one goose
  const bald=(C,hw)=>{let q=0,x=C()-hw-1,X=C()+hw*.22,gx=C()+hw+.9,ph=0,e=0,f=0,gt=0;const T0=(X-.6-x)/3.9;const go=()=>{ph++;e=0},stand=[[.05,-.03],[-.06,-.02]],arms=(a,b,c,d)=>[[a,b],[c,d]];
    return{step(dt){q+=dt;e+=dt;gs.visible=true;const d=gx-x;let gm=0,gl=0;
      if(ph===0){X=max(X,C()+hw*.22);const v=cl((X-.6-x)/max(.3,T0-q),1.4,5.6);x+=v*dt;f+=dt*(3.4+v*1.4);gm=cl((gx-X-.55)/max(.3,T0-q),.5,4);L.pose({x,lean:-.05,up:abs(cos(f))*.02,l:walk(f),a:arms(-.42*sin(f),.25,.42*sin(f),.28)});if(gx-x<1.15)go()}
      else if(ph===1){// after you. No, really
        const a=E(0,.25,e),g=E(.6,.9,e)*(1-E(1.7,1.95,e));L.pose({x,lean:mix(-.05,.06,a)-.10*g,l:blend(walk(f),stand,a),a:arms(0,.2,mix(.05,1.15,g),mix(.2,.75,g)+sin(e*9)*.10*g)});if(e>2.2)go()}
      else if(ph===2){// closer
        const u=E(0,1.6,e);gl=E(1.0,1.9,e);L.pose({x,lean:-.62*u+sin(e*2)*.01,head:.40*u,l:blend(stand,[[-.02,-.02],[-.20,.02]],u),a:arms(mix(0,-.75,u),mix(.2,1.75,u),mix(.05,-.70,u),mix(.2,1.75,u))});if(e>3.3)go()}
      else if(ph===3){// fine
        gl=1-E(0,.4,e);const u=E(0,.16,e),b=.5+.5*cos(cl(e-.2,0,9)*8.5)*Math.exp(-max(0,e-.2)*1.6);L.pose({f:1,x,lean:sin(e*8)*.02,head:sin(e*7.5)*.09*E(.5,.8,e),l:[[.07,-.02],[.07,-.02]],a:arms(mix(.3,1.05+.35*b,u),mix(.4,1.55,u),mix(.3,1.05+.35*b,u),mix(.4,1.55,u))});if(e>2.0)go()}
      else{// and back the way he came
        const v=3.1*E(0,.5,e),w=E(.8,1.1,e)*(1-E(2.2,2.5,e));x-=v*dt;f+=dt*7.8;gm=e>1.1?1.9:0;L.pose({d:-1,x,lean:-.07,l:blend(stand,walk(f),E(0,.4,e)),a:arms(-.42*sin(f),.3,mix(.42*sin(f),-1.9+sin(e*13)*.25,w),mix(.3,-.5,w))})}
      gx-=gm*dt;gt+=dt*(gm?9:1.6);gs.position.set(gx-.12*gl,UP+(gm?abs(sin(gt))*.05:0),far);gs.rotation.z=(gm?sin(gt)*.075:0)+.10*gl;gs.scale.x=GD;
      return(x>C()-hw-1.4||gx>C()-hw-1)&&q<40},end(){L.visible=gs.visible=false}}};
  const GD=-1;
  return{short,bald,man,run,walk,blend,all:[S,L,ball,gs]}}
