// A man with a cardboard sign, and the answer standing right next to him. On the grass by the fence, on the way to Rei. Later the tall one comes along on the trip.
// Two whole paintings, never cut up: the picture lies on a fine net, and the net bends a little where he moves.
import * as T from './v/three.module.js';import {ss as E} from './actor.js';
const {sin,cos,abs,max,min}=Math;
// the sheet; each: where he is on it. The torn bit of roof is for the jet
const TW=[1223,1196],MAN={j:{at:[2,2,524,1192],top:0,foot:.989,mid:.602},g:{at:[532,2,387,1192],top:.185,foot:.989,mid:.501}},HOLE=[923,2,300,120],NX=10,NY=48;
// h: how tall without the sign, in metres. cut: the picture in two layers, above and below that height (0 feet, 1 top of the head), for when a roof is in between
export function painted(map,n,h,cut){
  const M=MAN[n],[ax,ay,aw,ah]=M.at,k=h/((M.foot-M.top)*ah),W=aw*k,H=ah*k,root=new T.Group,G=[],at=(u,v)=>[(u-M.mid)*W,(M.foot-v)*H];
  const sheet=(v0,v1)=>{const g=new T.PlaneGeometry(1,1,NX,NY),p=g.attributes.position,q=g.attributes.uv,B=[];for(let i=0;i<p.count;i++){const u=q.getX(i),v=v0+(1-q.getY(i))*(v1-v0),[x,y]=at(u,v);B.push([u,v,x,y]);p.setXYZ(i,x,y,0);q.setXY(i,(ax+u*aw)/TW[0],1-(ay+v*ah)/TW[1])}
    const m=new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,alphaTest:.02,side:T.DoubleSide,forceSinglePass:true}));m.frustumCulled=false;G.push([g,B]);root.add(m);return m};
  const line=cut==null?0:M.foot-cut*(M.foot-M.top),hi=cut==null?null:sheet(0,line),lo=sheet(line,1);let t=0,nd=0,lf=0;
  const F={root,body:lo,head:hi,h,nod:0,lift:0,wind:0,order(a,b=a){lo.renderOrder=a;if(hi)hi.renderOrder=b},
    // what is left of the roof around him
    hole(w){const g=new T.PlaneGeometry(w,w*HOLE[3]/HOLE[2]),q=g.attributes.uv;g.translate(0,w*HOLE[3]/HOLE[2]/2,0);for(let i=0;i<4;i++)q.setXY(i,(HOLE[0]+q.getX(i)*HOLE[2])/TW[0],1-(HOLE[1]+(1-q.getY(i))*HOLE[3])/TW[1]);return new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}))},
    // nod: the head leans over, right is plus. lift: how far the sign goes up. wind: a breeze that only the head notices
    step(dt){t+=dt;nd+=(F.nod-nd)*(1-Math.exp(-7*dt));lf+=(F.lift-lf)*(1-Math.exp(-14*dt));const br=sin(t*1.6),sw=sin(t*.75),r=-(nd+sw*.008+F.wind*(sin(t*17)*.010+sin(t*4.3)*.016)),c=cos(r)-1,s=sin(r),[px,py]=n==='j'?at(.602,.150):at(.501,.300),tl=n==='g'?sin(t*1.1)*.010+lf*.03*sin(t*9):0;
      for(const[g,B]of G){const p=g.attributes.position;for(let i=0;i<B.length;i++){const[u,v,x,y]=B[i];let X=x,Y=y;
          // breathing: the chest comes up a touch, and all of him sways over his feet
          const up=max(0,(M.foot-v)/(M.foot-M.top));Y+=br*.0035*h*E(.45,.85,up)*.6;X+=sw*.006*h*up*up*.6;
          if(n==='j'){const w=E(.170,.122,v);if(w){const dx=x-px,dy=y-py;X+=(dx*c-dy*s)*w;Y+=(dx*s+dy*c)*w}}
          else{const du=abs(u-.501),hd=v>.174?1-E(.17,.235,du):0,w=E(.315,.175,v)*(1-hd),dx=x-px;if(w){Y+=lf*.045*h*w+dx*tl*E(.24,.17,v);X+=0}if(hd){const q=hd*E(.31,.27,v);if(q){const dy=y-py;X+=(dx*c-dy*s)*q;Y+=(dx*s+dy*c)*q}}}
          p.setXY(i,X,Y)}p.needsUpdate=true}}};
  F.step(0);return F}

// in the park they are simply there. When somebody comes past, up goes the sign, twice, and the tall one bends over to read it
export function makeJudge(scene,blob,X=25.0){
  const Z=-2.25,all=new T.Group;let g=null,j=null,e=0,on=0;scene.add(all);
  const put=(q,x,w)=>{q.root.position.set(x,-.02,Z);q.order(2.6);all.add(q.root);q.root.traverse(m=>{if(m.isMesh){m.castShadow=true;m.material.color.set(0xfbf5ee);m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:m.material.map,alphaTest:.5,side:T.DoubleSide,forceSinglePass:true})}});blob(x+.02,Z+.05,w,.42)};
  return{all,map:null,get ready(){return!!g},set(map){if(g)return;this.map=map;map.anisotropy=8;g=painted(map,'g',1.82);j=painted(map,'j',2.34);put(g,X,1.15);put(j,X+1.10,1.35);j.order(2.62)},
    // go: he shows it off now
    go(){if(g&&!on){on=1;e=0}},get busy(){return on},
    step(dt,cx){if(!g)return;if(abs(cx-X)>9){on=0;return}if(on){e+=dt;g.lift=(E(.15,.35,e)-E(.45,.65,e))+(E(.75,.95,e)-E(1.15,1.4,e));j.nod=-.13*(E(1.7,2.1,e)-E(3.3,3.7,e))+.03*(E(3.9,4.1,e)-E(5,5.4,e));if(e>5.6)on=0}else g.lift=j.nod=0;g.step(dt);j.step(dt)}}}
