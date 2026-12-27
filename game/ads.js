// The background: banners on the fence for companies nobody should start, flyers on the trees, and a few things to spot.
// Nothing in here can be bumped into, and nothing in here is a real company.
import * as T from './v/three.module.js';import {SHEET} from './sheet.js';import {ss} from './actor.js';
const cl=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t;
//             picture, x, width
const BANNERS=[['sand',-.95,2.35],['lekker',6.72,1.95],['snorp',12.7,2.0],['sleeves',22.95,1.9],['films',38.95,1.95],['rydnt',50.95,1.7],['bench',55.35,2.3],['ssingles',64.88,1.95],['pale',69.45,2.15]];
const FLYERS=[['fly3',10.6],['fly1',33.0],['fly2',44.2],['fly4',63.2]];
const SIGNS=[[31.7,-5.2],[38.4,-6.6],[45.6,-5.4],[54.1,-6.2],[61.2,-5.4],[68.9,-6.6]];
// where the goose turns up next, always a little closer
const GOOSE=[[2.6,-15],[14.4,-12],[25.6,-10],[36.4,-8],[47.6,-6.4],[57.55,-4.6],[70.55,-1.95],[78.0,-1.75]];
export function makeAds(X){
  const{scene,ads,eggs,crew,RUN,tall}=X,by=n=>crew.find(c=>c.n===n);for(const t of[ads,eggs]){t.anisotropy=8}
  const pic=(name,w,{x=0,y=0,z=0,o=1,seg=1,c=0xffffff,foot=1}={})=>{const s=SHEET.ads[2][name]?'ads':'eggs',[W,H,P]=SHEET[s],[a,b,pw,ph]=P[name],h=w*ph/pw,g=new T.PlaneGeometry(w,h,seg,1),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(a+u.getX(i)*pw)/W,1-(b+(1-u.getY(i))*ph)/H);if(foot)g.translate(0,h/2,0);const m=new T.Mesh(g,new T.MeshBasicMaterial({map:s==='ads'?ads:eggs,transparent:true,depthWrite:false,side:T.DoubleSide,color:c}));m.position.set(x,y,z);m.renderOrder=o;m.h=h;m.w=w;scene.add(m);return m};
  // tied to the fence, between its posts and the benches in front
  for(const[n,x,w]of BANNERS){const m=pic(n,w,{x,z:-2.965,o:2.1,c:0xf4ece6});m.position.y=1.38-m.h}
  for(const[n,x]of FLYERS)pic(n,.60,{x:x+.02,y:1.16,z:-2.52,o:1.58,c:0xf0e6e0});
  const signs=SIGNS.map(([x,z])=>{const m=pic('yard',1.3,{x,z,o:1.2+z*.01,c:0xf2ece8});m.visible=false;return m});let vote=0;
  // ---- the plane: a new message every time it comes round
  const fly=new T.Group,pl=pic('plane',2.5,{o:-10,foot:0}),rope=new T.Mesh(new T.PlaneGeometry(1.1,.05),new T.MeshBasicMaterial({color:0x221619}));rope.renderOrder=-10.1;const LEN={},strips=[0,1,2,3,4,5].map(i=>{const p=SHEET.eggs[2]['strip'+i],w=1.02*p[2]/p[3],m=pic('strip'+i,w,{o:-10,foot:0,seg:28});m.base=Float32Array.from(m.geometry.attributes.position.array);m.visible=false;fly.add(m);LEN[i]=w;return m});
  scene.remove(pl);fly.add(pl,rope);scene.add(fly);fly.visible=false;let off=0,wait=7,cur=null,seen=[],ft=0;const next=()=>{if(by('rei').done&&!seen.includes(2))return 2;if(!by('tri').done&&seen.length&&!seen.includes(1))return 1;const l=[0,3,4,5].filter(i=>!seen.includes(i));if(!l.length){seen=[];return next()}return l[0]};
  // ---- the goose, the hawk, the penguin, the marathon, and gone fishing
  const goose=pic('goose',.95,{x:GOOSE[0][0],z:GOOSE[0][1],o:1.15});let gi=0,gb=0;
  const hawk=pic('hawk',1.5,{o:.6,foot:0});const HX=by('dou').x;
  const peng=pic('penguin',1.02,{x:by('rei').x+4.2,z:-12.5,o:1.1});peng.rotation.z=0;
  const dog=new T.Group,hb=pic('hdb',.98,{o:1.142}),lim=(n,w,o,px,py)=>{const m=pic(n,w,{o,foot:0});m.geometry.translate(m.w*(.5-px),-m.h*(.5-py),0);scene.remove(m);dog.add(m);return m},LK=.98/240;scene.remove(hb);dog.add(hb);hb.position.y=.50;
  const l1=lim('hdl',104*LK,1.141,.34,.09),l2=lim('hdl',104*LK,1.14,.34,.09),a1=lim('hda',120*LK,1.143,.16,.18),a2=lim('hda',120*LK,1.139,.16,.18);l1.position.set(-.10,.76,0);l2.position.set(.10,.76,0);a1.position.set(-.16,1.44,0);a2.position.set(.22,1.46,0);scene.add(dog);dog.visible=false;let run=0;
  const pond=pic('pond',5.4,{x:47.2,y:.02,z:-21,o:.9}),nof=pic('nofish',1.5,{x:49.6,z:-20.6,o:.95}),rod=new T.Group;{const mk=(w,h,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c}));m.renderOrder=.96;return m},r=mk(2.3,.07,0x3a2418),l=mk(.025,1.35,0xf4ead6);r.position.set(.95,1.62,0);r.rotation.z=.52;l.position.set(1.95,1.5,0);rod.add(r,l)}rod.position.set(45.2,0,-20.2);scene.add(rod);pond.visible=nof.visible=rod.visible=false;let fish=0;
  let t=0,lx=null;
  return{pic,get voted(){return vote},vote(){if(vote)return;vote=.001;for(const m of signs)m.visible=true},goose,fly,hawk,dog,signs,get state(){return{gi,off,seen,run,fish}},
    step(dt,b,cx,cam,on,fin){t+=dt;const vx=lx==null?0:(cx-lx)/dt;lx=cx;const T_=tall();
      // yard signs pop out of the grass one after the other
      if(vote&&vote<3){vote+=dt;signs.forEach((m,i)=>{const k=cl((vote-.16*i)/.34,0,1),q=1-Math.pow(1-k,3);m.scale.y=Math.max(.001,q*(1+.18*Math.sin(k*Math.PI)))})}
      // ---- plane
      if(on&&!fly.visible&&!fin&&(wait-=dt)<0){const i=next();seen.push(i);cur=strips[i];for(const m of strips)m.visible=m===cur;fly.visible=true;const half=T_?9:15;off=-half-2;ft=0}
      if(fly.visible){ft+=dt;const half=T_?9:15,far=half+LEN[seen.at(-1)]+3;off+=(T_?2.5:3.0)*dt;fly.position.set(cx+off,(T_?6.35:5.72)+Math.sin(t*.7)*.12,-30);fly.rotation.z=Math.sin(t*.9)*.012;rope.position.set(-1.7,.04,0);cur.position.set(-2.15-cur.w/2,.02,0);const a=cur.geometry.attributes.position,B=cur.base,w=cur.w;for(let i=0;i<a.count;i++){const x=B[i*3],u=(w/2-x)/w;a.setY(i,B[i*3+1]+Math.sin(x*1.5+t*5)*.10*Math.min(1,u*2.2+.05))}a.needsUpdate=true;if(off>far||fin){fly.visible=false;wait=16}}
      // ---- the goose only moves when nobody is looking
      const D=9.4-goose.position.z,half=(T_?1.95:3.3)*(D/9.4)*(T_?1:cam.aspect/1.78)+.9;if(Math.abs(goose.position.x-cx)>half){const n=GOOSE.findIndex(([x,z])=>x>cx+half*.98+1.2);const k=fin?GOOSE.length-1:n<0?GOOSE.length-2:Math.min(n,GOOSE.length-2);if(k!==gi&&Math.abs(GOOSE[k][0]-cx)>half*.9){gi=k;goose.position.x=GOOSE[k][0];goose.position.z=GOOSE[k][1];goose.renderOrder=GOOSE[k][1]>-3?9:1.3+GOOSE[k][1]*.01}}
      goose.scale.x=(b.x<goose.position.x?-1:1);goose.rotation.z=0;goose.scale.y=1+Math.sin(t*2.1)*.006;
      // ---- the hawk goes round over Doug, and now and then has a closer look at the hair
      {const near=Math.abs(cx-HX)<14;hawk.visible=near&&!fin;if(near){const u=t*.55,dv=Math.pow(Math.max(0,Math.sin(t*.21)),14),fl=Math.sin(t*(dv>.2?16:5))*(Math.sin(t*.8)>.2||dv>.2?1:.15);hawk.position.set(HX+Math.cos(u)*3.4*(1-dv),mix(4.75+Math.sin(u)*.35+(T_?.9:0),2.95,dv),-9+Math.sin(u)*2);hawk.scale.y=1-.24*Math.abs(fl);hawk.rotation.z=Math.cos(u+1.2)*.28*(1-dv)+Math.sin(t*3)*.04}}
      // ---- hydrate
      {peng.rotation.z=Math.sin(t*1.6)*.035}
      // ---- one runner is still out there from Lachie's marathon
      if(!run&&on&&!fin&&by('lac').done&&cx>15.5&&cx<30&&X.free()){run=.001;dog.position.set(cx-(T_?6.4:9.5),0,-8.2);dog.visible=true}
      if(run&&dog.visible){run+=dt;const f=run*8.2,s=Math.sin(f),lp=.62+.38*Math.max(0,Math.sin(f));dog.position.x+=2.35*lp*dt;dog.position.y=Math.abs(Math.cos(f))*.07;dog.rotation.z=-.09+s*.05;l1.rotation.z=s*.62;l2.rotation.z=-s*.62;a1.rotation.z=-s*.5;a2.rotation.z=s*.5;if(dog.position.x>cx+(T_?8:12)||fin)dog.visible=false}
      // ---- Banjo Guy did go fishing
      const g=by('ban');if(!fish&&g.gone>9&&!fin){fish=1;pond.visible=nof.visible=rod.visible=true}
      if(fish){const R=RUN.ban.p.root,q=RUN.ban.p.B,show=!fin&&Math.abs(cx-46)<22;R.visible=show;if(show){R.position.set(44.9,0,-20.4);R.scale.x=R.scale.y;q.legs.sx=1;q.legs.sy=1;q.legs.ty=0;q.top.r=Math.sin(t*.9)*.015;q.top.ty=0;q.head.r=Math.sin(t*.6)*.05;RUN.ban.p.show();RUN.ban.p.order(.93)}rod.rotation.z=Math.max(0,Math.sin(t*.8)-.93)*1.6;pond.visible=nof.visible=rod.visible=!fin}
      }}}
