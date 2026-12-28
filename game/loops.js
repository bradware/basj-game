// What never stops, one for each part of the walk: geese at soccer, a hot dog on its laps, a screensaver, a hawk with good hair, a fin and a goose who can't agree who is after whom.
// All of it far back, none of it can be bumped into, and it steps aside when one of the bigger jokes has the lawn.
import * as T from './v/three.module.js';import {ss as E} from './actor.js';import {LOOP} from './loop-sheet.js';
const {sin,cos,abs,max,min,exp,sign,PI}=Math,cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t,C=0xf2e9dd;
export function makeLoops({scene,map,pic,bit,G,at,dog,hw,tall,sfx,UP,far,fin,wake,screen}){
  const pop=pic('honk',1.9,{z:far,o:-9.30,foot:0}),show=(o,v)=>{if(o.visible!==v)o.visible=v},all=[];pop.visible=false;
  const put=(...l)=>{for(const o of l){scene.add(o);o.position.z=far;o.visible=false;all.push(o)}};
  // ---- a goose with legs, and a wing for special occasions. k: metres for one pixel of the drawing
  const goose=(o,k=.00272)=>{const g=G(),b=G(),legs=[.006,-.004].map(q=>bit('gleg',90,110,36,12,k,o+q)),w=bit('gwing',260,170,28,126,k,o+.008);b.add(bit('gbody',420,400,204,352,k,o),w);w.position.set(16*k,122*k,0);w.scale.x=-1;legs[0].position.x=-16*k;legs[1].position.x=30*k;g.add(...legs,b);for(const m of[...legs,...b.children])m.material.color.set(C);g.hip=86*k;
    // f: steps, r: how fast (0 stands), lean, wing 0 to 1 up, eat 0 to 1
    g.pose=(f,r,lean=0,wing=0,t=0,eat=0)=>{legs[0].rotation.z=sin(f)*.75*r;legs[1].rotation.z=-sin(f)*.75*r;legs[0].position.y=legs[1].position.y=0;b.position.y=0;b.rotation.z=-lean*r+sin(f)*.09*r-eat*(.52+.07*sin(t*9));w.visible=wing>.02;w.rotation.z=-.75+wing*(.75+sin(t*21)*.55);w.scale.y=.6+.4*wing};return g};
  const blob=(o,w)=>{const m=new T.Mesh(new T.CircleGeometry(.5,20),new T.MeshBasicMaterial({color:0x22300f,transparent:true,opacity:.30,depthWrite:false}));m.scale.set(w,w*.14,1);m.renderOrder=o;put(m);return m};

  // ---- soccer. Everybody goes where the ball is. The keeper has seen something, and the last one is having lunch
  const goal=pic('goal',2.75,{o:-9.66,c:C}),ball=pic('sball',.36,{o:-9.50,foot:0,c:C}),bs=blob(-9.70,.4),T5=[0,1,2,3].map(i=>{const g=goose(-9.62+i*.03);g.y0=[.20,.11,.03,-.06][i];g.off=[-.55,.62,-.95,.95][i];g.v0=[4.3,3.7,4.0,3.3][i];g.x=0;g.f=i*1.7;g.d=1;put(g);g.s=blob(-9.71,.85);return g}),keep=goose(-9.64),lunch=goose(-9.56);put(goal,ball,keep,lunch);const ls=blob(-9.71,.85);
  // where the ball goes with every kick, in metres; the last one goes in
  const KICK=[3.4,-2.6,2.9,-4.4,3.6,-1.9,2.2,0];let gx=null,bx=0,by=0,vx=0,vy=0,bz=0,k=0,st=0,se=0,cool=0,spin=0,sx=0;
  const soccer=(dt,t,cx)=>{const X=tall()?-12.6:-16.2,on=cx-hw(far)<X+16.5;for(const m of[goal,ball,bs,keep,lunch,ls,...T5,...T5.map(g=>g.s)])show(m,on);if(!on){show(pop,false);return}
    if(gx!==X){gx=X;bx=gx+5.5;T5.forEach((g,i)=>g.x=gx+7.5+i*1.1);k=st=se=0;vx=0}
    goal.position.set(gx,UP+.04,far);se+=dt;cool-=dt;const lo=gx+3.1,hi=gx+(tall()?9.0:11.4);
    if(st===0){bx+=vx*dt;vx*=exp(-1.25*dt);if(bx<lo){bx=lo;vx=abs(vx)*.4}if(bx>hi){bx=hi;vx=-abs(vx)*.4}
      if(cool<0){const n=T5.reduce((a,b)=>abs(b.x-bx)<abs(a.x-bx)?b:a);if(abs(n.x-bx)<.62){let d=KICK[k++%KICK.length];if(!d){st=1;se=0;sx=bx;vx=0}else{if(bx+d>hi||bx+d<lo)d=-d;vx=d*1.3;vy=1.5+abs(d)*.35;cool=.95}}}}
    else if(st===1){// very slowly
      const u=cl(se/2.6,0,1);bx=mix(sx,gx+.25,1-Math.pow(1-u,1.7));vx=u<1?-2.2:0;if(u>=1){st=2;se=0}}
    else if(st===2){vx=0;if(se>3.3){st=3;se=0;sx=bx;vy=5.6;keep.d=1}}
    else{const u=cl(se/1.35,0,1);bx=mix(sx,gx+6.6,u);vx=4.5*(1-u);if(u>=1){st=0;se=0;cool=.7}}
    vy-=9.5*dt;by+=vy*dt;if(by<0){by=0;vy=abs(vy)>1.1?-vy*.45:0}spin-=vx*dt/.18;ball.position.set(bx,UP+.17+by,far);ball.rotation.z=spin;bs.position.set(bx,UP+.01,far);
    const yay=st===2?E(.05,.25,se)*(1-E(2.3,2.7,se)):0;
    T5.forEach((g,i)=>{let to=st===2?g.x:bx+g.off*(st===1?1.5:.8),D=to-g.x,v=st===1?min(1.5,g.v0*.5):g.v0;const go=st===2?0:cl((abs(D)-.12)*2.4,0,1)*v;if(go>.25)g.d=sign(D);g.x+=sign(D)*min(abs(D),go*dt);g.r=mix(g.r||0,cl(go/2.6,0,1),1-exp(-9*dt));g.f+=dt*(5+go*2.7);const hop=yay*abs(sin(t*8.4+i*1.3))*.34;g.position.set(g.x,UP+g.y0+g.hip+abs(sin(g.f))*.06*g.r+hop,far);g.scale.x=g.d;g.pose(g.f,g.r,.34,yay,t+i);g.s.position.set(g.x,UP+g.y0+.01,far)});
    // he turns round when it is over
    const look=st===2&&se>1.05||st===3?1:-1;keep.position.set(gx-.35,UP+.10+keep.hip+(st===3&&se<.25?sin(se/.25*PI)*.18:0),far);keep.scale.x=look;keep.pose(0,0,0,0,t,look>0&&st===2?.38*E(1.5,2.0,se):0);keep.rotation.z=sin(t*1.3)*.02;
    const lx=gx+(tall()?10.3:13.4);lunch.position.set(lx,UP+.05+lunch.hip,far);lunch.scale.x=t%19<9?1:-1;lunch.pose(0,0,0,0,t,E(0,.4,t%6.2)*(1-E(4.1,4.5,t%6.2)));ls.position.set(lx,UP+.06,far);
    const e=st===2?se-.10:9,s=E(0,.10,e)*(1-E(.95,1.12,e));show(pop,s>.02);if(s>.02){pop.scale.setScalar(s*(1+.05*sin(e*30)));pop.position.set(gx+1.9,UP+2.35,far)}};

  // ---- 26.2, and every time round there is one more dog
  const K=.0035,HD=G(),hb=G(),hl=[-9.541,-9.549].map(o=>{const s=bit('hshin',150,190,40,28,K,o),q=G(s),h=G(bit('hthigh',80,160,40,30,K,o+.001),q);q.position.y=-100*K;h.k=q;return h}),ha=[-9.535,-9.556].map(o=>bit('harm',170,150,30,28,K,o));hb.add(ha[1],bit('hdog',300,500,150,470,K,-9.54),ha[0]);ha[0].position.set(-66*K,232*K,0);ha[1].position.set(66*K,232*K,0);HD.add(...hl,hb);hl[0].position.x=-24*K;hl[1].position.x=26*K;HD.traverse(m=>m.material?.color.set(C));
  const pack=[3,0,1,2,4].map((i,j)=>{const d=dog(i,-9.53+j*.012);d.f=j*1.9;put(d);return d}),hs=blob(-9.72,1.0);put(HD);let lap=0,hx=null,hf=0,hq=.2;
  const race=(dt,t,cx,ok,last)=>{const H=hw(far);if(hx==null){hq-=dt;if(!ok||hq>0)return;hx=cx-H-1.2;if(last)lap=max(lap,3)}
    const n=min(lap,pack.length),v=4.3+n*.42;hx+=v*dt;hf+=dt*(8.2+n*.75);const w=n/pack.length,f=hf;
    [0,1].forEach(i=>{const p=f+i*PI;hl[i].rotation.z=.80*sin(p)+.16;hl[i].k.rotation.z=-(.12+1.4*max(0,sin(p+2)))});const y=190*K+abs(cos(f))*.10;HD.position.set(hx,UP+y+.36,far);hb.rotation.z=-.10-.10*w+sin(f*2)*.02;show(HD,true);show(hs,true);hs.position.set(hx,UP+.02,far);
    // the first round is for show. After that the arms are for help
    const q=E(.1,.5,w);ha[0].rotation.z=mix(sin(f)*.8-.2,2.5+sin(f*1.6)*.45,q);ha[1].rotation.z=mix(-sin(f)*.8-.1,2.2-sin(f*1.6+1)*.45,q);
    pack.forEach((d,j)=>{const x=hx-1.75-j*.98+sin(t*2.1+j*2)*.16;show(d,j<n);if(j>=n)return;d.f+=dt*(14+j%3);const A=.95;d.scale.x=1;d.position.set(x,UP+d.hip+abs(sin(d.f*.5))*.16+(j%2)*.09,far);d.b.rotation.z=sin(d.f)*.13;d.leg.forEach(l=>{l.rotation.z=A*sin(d.f+(l.fr?0:2.5)+l.sd*.25)})});
    if(hx-1.75-n>cx+H+1.4){hx=null;lap++;hq=tall()?2.8:1.9;for(const m of[HD,hs,...pack])show(m,false)}};

  // ---- between two shows the big screen does what screens do. And yes, sometimes it goes into the corner
  const sv=pic('saver',screen.w*.215,{o:-11.85,foot:0});sv.visible=false;all.push(sv);const HUE=[0xff9d2e,0x4fc3ff,0xff5d73,0x7ddf64,0xffe14d,0xc08bff],TR=14,tri=u=>{u=((u%2)+2)%2;return u<1?u:2-u};let sq=0,on_=0,cheer=0;
  const saver=(dt,cx,free)=>{const near=abs(cx-screen.x)<hw(far)+screen.w*.4;on_=mix(on_,near&&free?1:0,1-exp(-6*dt));show(sv,near&&on_>.02);if(!sv.visible){if(!near)sq=6.5;return}if(free)sq+=dt;
    const a=sq/TR*3,b=sq/TR*4,hx_=(screen.w-sv.w)/2-.07,hy=(screen.h-sv.h)/2-.06,c=sq%TR,hit=sq>TR&&c<1.3;sv.position.set(screen.x+mix(-hx_,hx_,tri(a)),screen.y+mix(-hy,hy,tri(b)),far);const n=hit?(c*14|0):Math.floor(a)+Math.floor(b);sv.material.color.set(HUE[n%HUE.length]);sv.material.opacity=on_*.92;const s=hit?1+.22*abs(sin(c*9))*(1-c/1.3):1;sv.scale.set(s,s,1);if(hit&&!cheer&&abs(cx-screen.x)<hw(far)-1){cheer=1;sfx('hooray')}};

  // ---- rides the warm air over Doug, and it knows how it looks
  const KH=.0050,HK=G(),hk=G(),hwn=[bit('hkwing',340,330,204,300,KH,-9.90),bit('hkwing',340,330,204,300,KH*.92,-9.93)],hz=-30;hwn[0].position.set(-40*KH,16*KH,0);hwn[1].position.set(0,28*KH,0);hwn[1].material.color.set(0xb9a896);
  const[LW,LH,LP]=LOOP,[ax,ay,aw,ah]=LP.hair,WI=460*KH*.86,HE=250*KH*.84,hg=new T.PlaneGeometry(1,1,18,3),hp=hg.attributes.position,hu=hg.attributes.uv,HB=[];for(let i=0;i<hp.count;i++){const u=hu.getX(i),v=1-hu.getY(i);HB.push([(u-1)*WI,(.36-v)*HE,1-u]);hu.setXY(i,(ax+u*aw)/LW,1-(ay+v*ah)/LH)}const hair=new T.Mesh(hg,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,color:0xfff4e6}));hair.frustumCulled=false;hair.renderOrder=-9.885;hair.position.set(118*KH,52*KH,0);
  const cap=bit('hkcap',190,110,60,80,KH*.86,-9.87);cap.position.set(112*KH,46*KH,0);cap.rotation.z=-.06;hk.add(hwn[1],bit('hkbody',460,200,250,110,KH,-9.91),hair,cap,hwn[0]);HK.add(hk);put(HK);const gl=[0,1].map(()=>pic('glint',.62,{o:-9.86,foot:0}));put(...gl);for(const m of gl)m.position.z=hz;let ha_=-1.9,hin=0,fl=0;
  const hawk=(dt,t,cx,ok)=>{const near=cx>44.2&&cx<58.4;hin=cl(hin+(near&&ok?dt/2.6:-dt/2.2),0,1);const v=hin>0;show(HK,v);if(!v){for(const m of gl)show(m,false);ha_=-1.9;return}
    // on the way past us, everything slows down for a moment. It's worth it
    const T_=tall(),front=cos(ha_)>0,sl=front?E(-.62,-.30,sin(ha_))*(1-E(.42,.72,sin(ha_))):0;ha_+=dt*mix(.62,.17,sl);const s=sin(ha_),c=cos(ha_),R=T_?4.0:6.2,X=50.4+R*s+(1-E(0,1,hin))*-17,Y=(T_?4.75:5.35)-.30*c+(1-E(0,1,hin))*4+sin(t*.9)*.10,k=1+.13*c;HK.position.set(X,Y,hz);HK.scale.set(sign(c||1)*max(.16,Math.pow(abs(c),.55))*k,k,1);hk.rotation.z=sin(t*.8)*.04+.05-.10*sl*sin(ha_*3);
    const work=1-E(.25,.6,abs(c));fl+=dt*mix(1.6,9,work);const w=sin(fl)*mix(.10,.55,work);hwn[0].rotation.z=.10+w;hwn[1].rotation.z=-.22+w*.9;hwn[0].scale.y=1-.10*abs(w);
    HB.forEach(([x,y,u],i)=>{const a=u*u,q=t*mix(6.4,2.6,sl);hp.setXYZ(i,x+a*.10*sin(q*.7),y+a*(.20+.10*sl)*sin(q-u*4.2)+u*.07*sin(q*1.7-u*7)+a*.42*sl,0)});hp.needsUpdate=true;hair.rotation.z=-.20-.10*sl;
    gl.forEach((m,i)=>{const e=((t*.9+i*.55)%1.1)/.55,o=sl*max(0,sin(cl(e,0,1)*PI));show(m,o>.03);m.scale.setScalar(max(.01,o));m.rotation.z=t*1.2;m.position.set(X+(i?-.75:-.05)*k,Y+(i?.78:.62)*k,hz)})};

  // ---- it's a lawn. First the fin, then a goose in a hurry, then the goose has had enough
  const run=goose(-9.50,.0029),rs=blob(-9.71,.9);put(run);fin.renderOrder=-9.529;wake.renderOrder=-9.528;let round=0,X=null,q=0,pq=.8,rf=0;
  const chase=(dt,t,cx,ok)=>{const H=hw(far);if(X==null){pq-=dt;if(!ok||pq>0)return;q=0;X=round%3===1?cx+H+1.4:cx-H-1.4}
    q+=dt;const r=round%3,d=r===1?-1:1,v=[2.5,3.5,4.1][r];X+=d*v*dt;const dive=r?0:E(3.2,3.9,q)*(1-E(5.6,6.2,q)),a=1-dive,s=sin(q*(r===2?4.2:2.3)),fx=r?X+(r===1?0:1.9):X;if(!r&&dive>.98&&q<5)X+=1.4*dt;
    show(fin,a>.02);show(wake,a>.02);fin.position.set(fx,UP-.05,far);fin.scale.set(d,max(.02,a)*(1+s*.03),1);fin.rotation.z=d*(-.05+s*.04-(r===2?.10:0));wake.position.set(fx+.62*d,UP-.08,far);wake.scale.set(d*(-1-.08*sin(q*5)),max(.05,a)*(1+.12*sin(q*9)),1);
    show(run,r>0);show(rs,r>0);const gx_=r===1?X-2.1-.25*sin(q*1.4):X-.3+.25*sin(q*1.4);if(r){rf+=dt*17;run.position.set(gx_,UP+run.hip+abs(sin(rf))*.09,far);run.scale.x=d;run.pose(rf,1,r===2?.42:.22,r===2?.85:.55,t);rs.position.set(gx_,UP+.02,far)}
    if((d>0?X-3>cx+H:X+3<cx-H)||q>30){X=null;round++;pq=tall()?2.6:1.9;for(const m of[fin,wake,run,rs])show(m,false)}};
  const stop=l=>{for(const m of l)show(m,false)};let t=0;
  // ground, sky: one of the bigger jokes is there now. quiet: leave Rei alone. last: the fight is on
  goal.name='goal';HD.name='hotdog';HK.name='hawk';run.name='run';sv.name='saver';
  return{goose,all,get state(){return{lap,hot:hx!=null,round,fin:X!=null,hawk:hin,saver:sv.visible,goals:st}},step(dt,cx,{ground,sky,show:busy,last,trail}){t+=dt;const T_=tall(),lawn=!ground&&!(T_&&sky);
    soccer(dt,t,cx);saver(dt,cx,!busy);hawk(dt,t,cx,!last&&!sky);
    const at=last?cx>66:cx>11.9&&cx<24.2;if(at||hx!=null)race(dt,t,cx,at&&(last||lawn),last);
    if(!last&&cx>54.4&&cx<65.4||X!=null)chase(dt,t,cx,!last&&lawn&&!trail&&cx>54.4&&cx<65.4);if(last&&X!=null){X=null;stop([fin,wake,run,rs])}}}}
