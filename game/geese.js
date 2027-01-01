// Geese at soccer, behind the start screen and all through the opening. They're good at everything except aliens.
// On the start screen the game has a second half: somebody comes for them, and somebody very tall minds. Then round again.
// Where everybody is follows from one clock, so it looks the same on every device.
import * as T from './v/three.module.js';import {ss as E} from './actor.js';import {SHOW} from './show-sheet.js';
const {sin,cos,abs,max,min,exp,sign,atan2,PI}=Math,cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t,C=0xf2e9dd,show=(o,v)=>{if(o.visible!==v)o.visible=v},bump=(a,b,c,d,u)=>E(a,b,u)*(1-E(c,d,u));

// ---- the tall one: the whole painting, face and all. Only the arm with the bat is hung on its shoulder, and his feet can walk
const [PW,PH]=[1223,1196],LEFT=[[0,150],[188,200],[198,186],[222,186],[238,193],[252,199],[285,205],[318,213],[352,212],[388,207],[420,207],[450,203],[480,195],[520,190],[560,178],[760,178],[830,170],[900,160],[1000,150],[1100,128],[1140,110],[1196,106]],
  SLEEVE=[[206,194],[199,225],[199,250],[204,283],[212,318],[212,350],[206,386],[165,371],[116,356],[110,345],[133,280],[146,240],[170,210]],ARM=[[122,350],[118,376],[104,430],[96,540],[92,600],[94,642],[0,955],[0,1004],[42,1008],[72,985],[126,760],[166,650],[173,600],[174,550],[152,538],[168,520],[190,440],[206,391],[207,381],[165,365]],SHO=[204,246],MID=318,FOOT=1181;
const judge=(map,o)=>{const uv=(g,f)=>{const p=g.attributes.position,q=g.attributes.uv;for(let i=0;i<p.count;i++){const[x,y]=f(i,p);q.setXY(i,x/PW,1-y/PH)}},mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,alphaTest:.02,side:T.DoubleSide,forceSinglePass:true,color:C}),
    left=y=>{for(let i=1;i<LEFT.length;i++)if(y<=LEFT[i][0]){const[a,b]=LEFT[i-1],[c,d]=LEFT[i];return mix(b,d,(y-a)/(c-a))}return 106};
  const g=new T.PlaneGeometry(1,1,10,48),p=g.attributes.position,B=[];for(let i=0;i<p.count;i++){const u=g.attributes.uv.getX(i),y=2+(1-g.attributes.uv.getY(i))*1192,l=left(y),x=mix(l,526,u);B.push([x,y]);p.setXYZ(i,x-MID,FOOT-y,0)}uv(g,i=>B[i]);const body=new T.Mesh(g,mat);
  const part=(l,[jx,jy])=>{const s=new T.ShapeGeometry(new T.Shape(l.map(([x,y])=>new T.Vector2(x-jx,jy-y))));uv(s,(i,p)=>[p.getX(i)+jx,jy-p.getY(i)]);return new T.Mesh(s,mat)},arm=part(ARM,SHO),sl=part(SLEEVE,SHO),A=new T.Group,root=new T.Group;A.position.set(SHO[0]-MID,FOOT-SHO[1],0);A.add(arm,sl);root.add(body,A);body.renderOrder=o;arm.renderOrder=o+.001;sl.renderOrder=o+.002;for(const m of[body,arm,sl])m.frustumCulled=false;
  // a: how far the arm is out, minus is out and up. nod: the head, plus is to the right. w: how much he walks, f: steps. fade: 0 to 1
  return{root,mat,pose(a,nod,w,f,t){A.rotation.z=a;const s=sin(-nod),c=cos(nod)-1,L=[max(0,sin(f))*w,max(0,-sin(f))*w];for(let i=0;i<B.length;i++){const[x,y]=B[i];let X=x-MID,Y=FOOT-y;const n=1-E(150,196,y);if(n){const dx=X+3,dy=Y-(FOOT-180);X+=(dx*c-dy*s)*n;Y+=(dx*s+dy*c)*n}if(w&&y>690){const k=E(690,1000,y);Y+=L[x<MID?0:1]*78*k}p.setXY(i,X,Y)}p.needsUpdate=true}}};

export function makeGeese({scene,pic,bit,G,goose,blob,put,far,UP,hw,tall,sfx,JD}){
  const Z=m=>{m.position.z=far;return m},goal=pic('goal',2.75,{o:-9.66,c:C}),ball=pic('sball',.36,{o:-9.50,foot:0,c:C}),bs=blob(-9.70,.4),keep=goose(-9.64),lunch=goose(-9.56),ls=blob(-9.71,.85),pop=pic('honk',1.9,{o:-9.30,foot:0});put(goal,ball,keep,lunch,pop);
  const N=[0,1,2,3].map(i=>{const g=goose(-9.62+i*.03);g.f=i*1.7;g.r=0;g.y0=[.16,.09,.03,-.05][i];put(g);g.s=blob(-9.71,.85);return g});
  // the saucer, and who drives it
  const K=.0046,bank=new T.Group,disc=[bit('disc',632,220,316,112,K,-9.44),bit('disc2',632,220,316,112,K,-9.44)],dome=bit('dome',320,190,160,182,K,-9.46),crk=bit('crack',150,120,75,60,K,-9.455),pilot=[bit('alien',240,220,120,214,K*.74,-9.47),bit('alien2',240,220,120,214,K*.74,-9.47)],beam=bit('beam2',420,620,210,0,K,-9.69),bonk=pic('bonk',2.1,{o:-9.28,foot:0}),smoke=Array.from({length:12},(_,i)=>pic('smoke',.95,{o:-9.49+i*.001,foot:0,c:C})),fea=[0,1,2].map(i=>pic('feather',.36,{o:-9.40,foot:0,c:C}));
  for(const m of[...pilot,dome,crk])m.position.y=52*K;crk.position.set(.24,.42,0);bank.add(...pilot,dome,crk,...disc);const PARTS=[...pilot,dome,crk,...disc].map(m=>[m,m.renderOrder]);put(bank,beam,bonk,...smoke,...fea);
  let J=null,js=blob(-9.705,1.5),jo=1;

  // ---- the first half. When, where the ball is (from the middle of the lawn), how high
  const HIT=[[0,-1.5,0],[.75,-1.5,0],[1.65,1.22,1.65],[2.55,-1.12,1.9],[3.45,1.27,2.15],[4.4,-.72,2.42],[5.6,.42,2.25],[6.15,'k',1.0],[7.65,-.12,2.72],[8.75,'g',.45],[9.25,'g',0],[9.95,'g',0],[10.9,-1.5,0]],TEAM=11,TOWER=[6.35,8.35],TX=.18;
  // the second. H: next to him, B: where the bat meets it, U: the saucer
  const OUT=21.35,SWING=22.75,BANG=23.05,HIT2=[[OUT,'U',-.35],[22.05,'M',0],[SWING,'B','B'],[BANG,'U',0],[24.0,'u',0],[24.5,'v',.5],[24.9,'w',0],[27.6,-1.5,0],[28.3,-1.5,0],[29.25,'H','H'],[30.2,-.9,1.95],[31.15,'H','H'],[32.0,-.2,1.75],[32.9,'H','H'],[34.0,.4,0],[34.5,.1,.35],[34.9,-.2,0],[40.2,-.2,0],[41.4,-1.5,0]],END=41.6;
  // each goose: when, where, which way
  const WAY=[[[0,-1.92,1],[2.55,-1.42,1],[6.9,TX+.02,-1],[9.0,-.55,-1],[10.9,-1.92,1],[24.55,-2.3,1],[27.5,-1.92,1],[30.2,-1.2,1],[34.6,-1.9,1],[41,-1.92,1]],
    [[0,1.52,-1],[1.65,1.52,-1],[5.6,.30,1],[7.9,1.6,-1],[8.9,1.5,-1],[10.3,-.3,-1],[11.4,1.52,-1],[40.0,1.52,-1]],
    [[0,2.35,-1],[3.45,1.57,-1],[6.5,TX,-1],[9.1,.5,-1],[11,2.35,-1],[25.2,.35,1],[28,.75,1],[32,.10,-1],[34.6,.8,1],[40.5,2.35,-1]],
    [[0,-.45,1],[4.4,-1.02,1],[6.65,TX-.02,-1],[9.0,-1.4,-1],[11,-.45,1],[25.9,-1.0,1],[28,-.9,1],[34.6,-.7,1],[41,-.45,1]]];
  // jumps: when, how high, how long before and after
  const JUMP=[[[2.55,.62,.42],[6.95,.5,.25],[7.65,.12,.2],[30.2,.68,.42]],[[1.65,.38,.36],[5.6,1.62,.62]],[[3.45,.88,.46],[32.0,.46,.36]],[[4.4,1.14,.52],[6.62,.45,.25]]],NOD=[[2.55,7.65,28.3,30.2],[1.65,29.25,31.15,32.9],[3.45,32.0],[4.4]];
  const UPT=[12.35,13.95,12.85,13.4],DOWN=[23.5,24.95,23.95,24.45],FALL=1.05;
  let u=0,gx=null,round=0,go=false;
  const way=(l,u)=>{let i=0;while(i<l.length-1&&u>=l[i+1][0])i++;const[t0,x0,d0]=l[i];if(i===l.length-1)return[x0,d0,0];const[t1,x1,d1]=l[i+1],D=abs(x1-x0),v=max(2.6,D/max(.2,t1-t0-.45)),T1=t1-.30,T0=T1-D/v;if(D<.05||u<T0)return[x0,u>T1?d1:d0,0];if(u>=T1)return[x1,d1,0];return[mix(x0,x1,(u-T0)/(T1-T0)),sign(x1-x0),v]};

  return{get u(){return u},set u(v){u=v},get busy(){return go},get judge(){return J},goal,get parts(){return{g0:N[0],g1:N[1],g2:N[2],g3:N[3],ball,keep,lunch,saucer:bank,...(J?{judge:J.root}:{})}},
    step(dt,t,cx,title){const T_=tall(),X=T_?-12.6:-16.2,on=cx-hw(far)<X+16.5,all=[goal,ball,bs,keep,lunch,ls,...N,...N.map(g=>g.s)];for(const m of all)show(m,on);
      if(!on){for(const m of[pop,bank,beam,bonk,js,...smoke,...fea])show(m,false);if(J)show(J.root,false);if(u>TEAM)u=0;go=false;gx=null;return}
      const real=SHOW[0]<=(disc[0].material.map.image?.width||0);if(!J&&JD.map&&JD.map.image)scene.add(Z((J=judge(JD.map,-9.595)).root));
      const was=u;u+=dt;if(was<10.4&&u>=10.4)go=!!(title&&real&&J);if(!go&&u>=11.6)u%=11.6;if(u>=END){u-=END;round++;go=false}
      gx=X;const S=T_?-7.85:-8.15,H=T_?2.3:3.0,Q=T_?.8:1,k=H/FOOT,JX=T_?-2.9:-6.5,UX=T_?S:S-.65,UY=T_?2.42:4.25,W=T_?1.08:1;
      goal.position.set(gx,UP+.04,far);
      // the bat: where it is when it meets the ball
      const sh=[(SHO[0]-MID)*k,(FOOT-SHO[1])*k],rest_=atan2(-655,-145),R=671*k,Ab=-.82,bx_=JX+sh[0]+R*cos(rest_+Ab),by_=sh[1]+R*sin(rest_+Ab),point=atan2(UY-.1-sh[1],UX-JX-sh[0])-2*PI-rest_;

      // ---- the saucer comes, goes down behind the trees, and comes back for one more look
      const second=u>33.2,q=u-10.4,in_=second?E(33.4,35.3,u):E(0,1.7,q),hitT=u-BANG,flee=second?max(0,u-37.0):0;let ux=UX+(1-in_)*(second?-9:9),uy=UY+(1-in_)*2.2+sin(t*2)*.05,ur=sin(t*1.1)*.03+(1-in_)*(second?-.12:.12),down=0;
      if(u>16.5&&u<17.4)ur+=sin((u-16.5)*22)*.07*bump(16.5,16.7,17.1,17.4,u);
      if(!second&&hitT>0){const e=hitT;ur+=sin(e*13)*.42*exp(-e*.8)+E(2.0,3.4,e)*1.1;uy+=.55*sin(min(1,e/.5)*PI)*exp(-e*2)+E(1.7,2.5,e)*1.35;ux+=sin(e*9)*.12*exp(-e)+E(1.9,3.6,e)*1.3;down=max(0,e-2.55);uy-=down*down*5.2}
      if(flee){const e=max(0,flee-.12);ux+=-.35*bump(0,.1,.12,.25,flee)*-1-e*e*26;uy+=e*e*7;ur+=.30*E(0,.3,flee)}
      const there=go&&(second?u<38.4:hitT<4.0);show(bank,there);if(there){bank.position.set(ux,UP+uy,far);bank.rotation.z=ur;bank.scale.setScalar(Q);const o=down>.02?-8.9:0,shock=!second&&hitT>0||second&&u>36.2;for(const[m,r]of PARTS)m.renderOrder=r+o;show(pilot[0],!shock);show(pilot[1],shock);show(disc[1],second);show(disc[0],!second);show(crk,hitT>0);const a=pilot[+shock];a.rotation.z=shock?sin(t*31)*.05:sin(t*2.3)*.10;a.position.x=(second?.05:0)+sin(t*1.3)*.03}
      const lit=second?0:bump(11.95,12.25,16.35,16.6,u);show(beam,lit>.01);if(lit>.01){beam.position.set(ux,UP+uy-.38*Q,far);beam.scale.set(T_?.72:1,(uy-.30*Q)/(620*K)*lit,1);beam.material.opacity=.86+.10*sin(t*11)}
      const b_=hitT>0?E(0,.09,hitT)*(1-E(.75,.92,hitT)):0;show(bonk,b_>.02&&!second);if(b_>.02){bonk.position.set(UX+(T_?.5:-.2),UP+UY+(T_?.42:.95),far);bonk.scale.setScalar(b_*(1+.05*sin(hitT*30))*(T_?.8:1))}
      // smoke from the dent, then one big cloud from behind the trees
      smoke.forEach((m,i)=>{let e,x,y,s;if(i<7){const at=BANG+.25+i*.30;e=u-at;const p=min(1,E(1.7,2.5,at-BANG));x=UX+.35+sin((at-BANG)*9)*.12+i*.03+e*.35;y=UY+.35+p*1.3+e*.75;s=.35+.5*min(1,e*1.3)}else{const j=i-7;e=u-(BANG+3.15+j*.05);x=UX+1.3+(j-2)*.42*min(1,e*2.2);y=(T_?2.2:2.5)+e*(.5+.12*(j%3))+(2-abs(j-2))*.22;s=(.75+.75*min(1,e*1.6))*(T_?.8:1);m.renderOrder=-9.68-j*.001}const v=e>0&&e<2.3;show(m,v);if(v){m.position.set(x,UP+y,far);m.scale.setScalar(s);m.rotation.z=i*1.3+e*.3;m.material.opacity=E(0,.08,e)*(1-E(1.3,2.3,e))}});
      // what is left of them
      fea.forEach((m,i)=>{const e=u-(15.0+i*.75),v=e>0&&e<5.5,h=UY-.5-e*.72;show(m,v&&h>.03);if(v){m.position.set(UX+(i-1)*.35+sin(e*2.1+i)*.34,UP+max(.04,h),far);m.rotation.z=cos(e*2.1+i)*.7;m.material.opacity=1-E(4.6,5.5,e)}});

      // ---- him. He never looks at the ball
      const near=E(17.0,19.9,u)*(1-E(38.0,40.6,u)),jon=!!J&&u>16.9&&u<40.7;show(js,jon);if(J){show(J.root,jon);if(jon){const w=u<20?bump(17.0,17.2,19.6,19.95,u):bump(37.9,38.2,40.4,40.7,u),f=u*7.4,z=mix(.34,1,near),x=JX+(1-near)*(T_?.9:.8);
        // out it goes: that one. Then back, and through
        let a=-.05+sin(t*1.5)*.02;const aim=second?E(35.4,36.0,u)*(1-E(37.7,38.2,u)):E(20.05,20.5,u)*(1-E(21.3,21.75,u));a=mix(a,point,aim);if(aim>.9)a+=sin(t*7)*.03;if(!second){const back=E(21.9,22.4,u),sw=E(SWING-.133,SWING+.207,u),end=E(25.6,26.4,u);a=mix(a,.30,back);a=mix(a,-3.02+.10*sin(max(0,u-SWING)*9)*exp(-max(0,u-SWING)*3),sw);a=mix(a,-.05,end)}
        const cap=u>DOWN[1]+FALL?exp(-(u-DOWN[1]-FALL)*5)*sin((u-DOWN[1]-FALL)*22):0,nod=.05*sin(t*.9)-.10*aim+.05*cap;J.pose(a,nod,w,f,t);const s=k*z;J.root.scale.set(s,s*(1+.004*sin(t*1.7)-.03*cap),1);J.root.position.set(x+sin(f)*.05*w*z,UP-.02+(1-near)*.10+abs(cos(f))*.05*w*z,far);J.root.rotation.z=sin(f)*.035*w+(second?0:.05*bump(SWING-.15,SWING+.05,SWING+.5,SWING+1,u));const op=u<20?E(16.9,17.3,u):1-E(40.2,40.65,u);J.mat.opacity=op;js.material.opacity=.32*op;js.position.set(x,UP+.0+(1-near)*.10,far);js.scale.set(1.45*z*H/3,.17*z,1)}}
      const capY=near=>H*mix(.34,1,near)*.988+(1-near)*.10;

      // ---- the ball
      const P=u<TEAM||u<OUT?HIT:HIT2,at=(n,h)=>{const g={k:[gx-.30,h],g:[gx+.22,h],U:[UX,h?UY+h:UY-.15],M:[JX-(T_?1.1:1.35),h],B:[bx_,by_],u:[UX+.7,h],v:[UX+.2,h],w:[UX-.3,h],H:[JX+.27*Q,H*.988+1.27*Q+.05]}[n];return g||[S+n*W,h]};
      let i=0;while(i<P.length-2&&u>=P[i+1][0])i++;let[bx,by]=[0,0];{const[t0,n0,h0]=P[i],[t1,n1,h1]=P[i+1],a=at(n0,h0),b=at(n1,h1),D=t1-t0,q=cl((u-t0)/D,0,1),flat=a[1]===0&&b[1]===0,line=P===HIT2&&i===2;bx=mix(a[0],b[0],flat?E(0,1,q):q);by=mix(a[1],b[1],q)+(flat||line?0:.5*(i===6&&P===HIT?1.2:8.6)*D*D*q*(1-q))}
      // it goes up with them, and they don't stop playing
      let bv=true;if(u>12.6&&u<OUT){const e=u-12.6,y=E(0,3.4,e)*(UY-.5);bx=mix(at(-1.5,0)[0],UX+sin(e*2.6)*.42,E(0,1.2,e));by=y+abs(sin(e*3.4))*.55*(1-E(2.3,3.2,e))*E(0,.4,e);bv=e<3.45}
      show(ball,on&&bv);const sb=u>12.6&&u<OUT?1-.6*E(2.2,3.4,u-12.6):1;ball.scale.setScalar(sb);ball.position.set(bx,UP+.17+by,far);ball.rotation.z=-bx/.18+(u>12.6&&u<OUT?t*3:0);show(bs,on&&bv);bs.position.set(bx,UP+.01,far);bs.scale.set(.4/(1+by*.35),.056/(1+by*.35),1);

      // ---- the team
      const yay=u<20?bump(8.8,9.0,10.0,10.3,u):bump(26.0,26.3,27.3,27.6,u);
      N.forEach((g,i)=>{let[x,d,v]=way(WAY[i],u);x=S+x*W;let y=0,rot=0,s=1,lean=.34,wing=yay,eat=0,vis=true,sy=1;const cap=i===1&&u>DOWN[1]&&u<40.9;
        for(const[tj,h,w]of JUMP[i]){const e=(u-tj)/w;if(abs(e)<1){y=max(y,h*(1-e*e));wing=max(wing,.35*(1-abs(e)))}}
        for(const n of NOD[i]){const e=u-n;eat+=e<0?-.55*E(-.32,-.10,e)*(1-E(-.08,.02,e)):.75*E(-.02,.05,e)*(1-E(.08,.30,e))}
        // over his own head
        if(i===1){const e=(u-5.6)/.62;if(abs(e)<1){rot=2*PI*E(-.72,.80,e);y+=.25*(1-cos(rot))/2;wing=.8;g.r=.0}}
        // three high
        const fl=i===3?1:i===0?2:0,tw=fl?bump(TOWER[0]+(fl===1?.18:.5),TOWER[0]+(fl===1?.42:.78),TOWER[1],TOWER[1]+.22,u):0;if(tw){y+=fl*.665*tw;x+=sin(u*7.3)*.05*fl*tw}if(u>TOWER[0]+.5&&u<TOWER[1])rot+=sin(u*7.3+.5)*.05;
        // on his belly, for the corner that isn't there
        if(i===1){const sl=bump(8.95,9.1,10.1,10.4,u);if(sl){y-=.20*sl;rot+=-d*.32*sl;wing=max(wing,sl);v=0}}
        if(yay)y+=yay*abs(sin(t*8.4+i*1.3))*.34*(1-min(1,g.r));
        // up
        const up=u-UPT[i];eat-=go*.9*bump(11.2+i*.12,11.5+i*.12,UPT[i]+.4,UPT[i]+.9,u);if(up>0&&u<DOWN[i]){const e=E(0,2.6,up)*.35+.65*cl(up/2.6,0,1)**2;x=mix(x,UX+sin(up*2+i)*.22*(1-e),E(0,1.3,up));y=e*(UY-.45);rot=sin(up*1.7+i)*.9*E(0,.7,up)+(i%2?1:-1)*up*.9*E(.4,1,up);s=mix(1,.34,E(1.5,2.6,up));wing=E(0,.4,up);v=2.4;lean=0;vis=up<2.6}
        // and down
        const dn=u-DOWN[i];if(dn>=0&&dn<FALL+.5&&u<33){const q=cl(dn/FALL,0,1),tx=i===1?JX:x,ty=i===1?capY(1):0;x=mix(UX,tx,q);y=mix(UY-.2,ty,q)+.5*9*FALL*FALL*q*(1-q)*(i===1?.75:.35);rot=(i%2?-1:1)*2*PI*(2-0)*(1-q);s=mix(.45,i===1?Q:1,E(0,.25,q));wing=dn<FALL?1:.3;v=q<1?3:0;lean=0;if(q>=1){const e=dn-FALL;sy=1-.30*exp(-e*9)*cos(e*16);y=ty+max(0,sin(e/.5*PI))*.10}}
        // the best seat in the park
        else if(cap&&dn>0){const n=E(17.0,19.9,u)*(1-E(38.0,40.6,u)),off=E(39.9,40.9,u),q=off;x=mix(JX+(1-n)*(T_?.9:.8),S+1.52*W,q);y=mix(capY(n),g.y0,q)+sin(q*PI)*1.2;s=mix(mix(.34,1,n)*Q,1,q);d=u<28?-1:-1;wing=max(yay,off>0&&off<1?1:0,bump(35.2,35.4,37.0,37.3,u)*.8);v=0;rot=sin(t*3)*.03+(u>37.9?sin(u*7.4)*.05:0)}
        g.r=mix(g.r,min(1,v/2.6),1-exp(-10*dt));g.f+=dt*(5+v*2.7);show(g,on&&vis);const ys=y>.3||cap?0:g.y0;g.position.set(x,UP+ys*(1-min(1,y*3))+g.hip*s+abs(sin(g.f))*.06*g.r*s+y,far);g.scale.set(d*s,s*sy,1);g.rotation.z=rot;g.pose(g.f,g.r,lean,cl(wing,0,1),t+i,eat);show(g.s,on&&vis&&!(cap&&u>DOWN[1]+.3&&u<40.6));const f_=1/(1+y*.4);g.s.position.set(x,UP+g.y0+.01,far);g.s.scale.set(.85*f_,.12*f_,1)});

      // ---- the keeper has seen something over there. He turns round when it is over, and then again when it is too quiet
      const bk=u-6.15,ow=bk>0&&bk<.7?exp(-bk*5)*sin(bk*26):0,look=u>9.0&&u<10.75||u>15.4&&u<17.6||u>24&&u<28||u>35&&u<39?1:-1,kk=bump(9.80,9.92,9.98,10.12,u);keep.position.set(gx-.35,UP+.10+keep.hip+kk*.18+(u>16.3&&u<16.8?abs(sin((u-16.3)*PI*2))*.22:0),far);keep.scale.x=look;keep.pose(0,0,0,0,t,.38*bump(9.3,9.7,9.9,10.2,u)+.5*max(0,ow)-(u>15.6&&u<17.4?.55*bump(15.6,15.9,17.1,17.4,u):0));keep.rotation.z=sin(t*1.3)*.02-ow*.12;
      // and this one is having lunch
      const lx=T_?-.95:JX+1.42;lunch.position.set(lx,UP+.05+lunch.hip,far);lunch.scale.x=t%19<9?1:-1;lunch.pose(0,0,0,0,t,bump(0,.4,4.1,4.5,t%6.2));ls.position.set(lx,UP+.06,far);
      const e=u-8.80,s=e>0?E(0,.10,e)*(1-E(.95,1.12,e)):0;show(pop,s>.02);if(s>.02){pop.scale.setScalar(s*(1+.05*sin(e*30)));pop.position.set(gx+1.9,UP+2.35,far)}
      // you hear it once
      if(title&&!round){const now=T=>was<T&&u>=T;if(now(SWING))sfx('clack');if(now(BANG))sfx('thud');if(now(BANG+3.15))sfx('crunch')}}}}
