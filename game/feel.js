// A button on a pole, like the ones at a crosswalk that do nothing. This one does nothing either, until it nearly does.
import * as T from './v/three.module.js';import {canvasTex} from './world.js';import {Spring,ss} from './actor.js';
const cl=T.MathUtils.clamp;
// one picture: the sign with its box and pole, the button lit and not, and the note somebody tapes on
const cut=(m,x,y,w,h)=>{const u=m.geometry.attributes.uv,X=1024,Y=1180;for(let i=0;i<4;i++)u.setXY(i,(x+(i&1?w:0))/X,1-(y+(i>1?h:0))/Y);return m},
  glowT=()=>canvasTex(128,128,x=>{const g=x.createRadialGradient(64,64,20,64,64,63);g.addColorStop(0,'rgba(255,70,50,.9)');g.addColorStop(.5,'rgba(255,60,40,.35)');g.addColorStop(1,'rgba(255,60,40,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
// everything behind him gets darker while something is happening
export function makeDim(scene,cam){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x140d2e,transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false}));m.visible=false;m.frustumCulled=false;m.userData.keep=1;scene.add(m);let k=0;return{m,get k(){return k},
  step(dt,want,order=60,w=3.4){k+=(want-k)*(1-Math.exp(-w*dt));if(want<.01&&k<.004)k=0;m.visible=k>0;if(!k)return;m.renderOrder=order;m.material.opacity=k;cam.updateMatrixWorld();m.quaternion.copy(cam.quaternion);m.position.copy(cam.position).add(new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion).multiplyScalar(1.2));m.scale.set(8,8,1)}}}
export function makeFeel({scene,pic,x,sfx,blob}){
  const W=.86,H=W*1180/512,Z=-.62,g=new T.Group,mat=t=>new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,alphaTest:.02}),pl=(t,w,h,o)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat(t));m.renderOrder=o;g.add(m);return m},px=W/512,
    post=cut(pl(pic,W,H,19.5),0,0,512,1180),by=H-608*px,glow=pl(glowT(),.75,.75,19.55),on=cut(pl(pic,.36,.36,19.6),540,20,256,256),off=cut(pl(pic,.36,.36,19.6),540,300,256,256),note=cut(pl(pic,.66,.351,19.7),540,580,320,170);post.position.y=H/2;post.castShadow=true;for(const m of[glow,on,off,note])m.position.y=by;off.visible=note.visible=false;note.position.y=by-.02;g.position.set(x,-.02,Z);scene.add(g);blob(x,Z+.05,.7,.3);
  const down=new Spring(1,26,.4),tip=new Spring(0,13,.18);let t=0,n=0,st=0;
  const L={x,get n(){return n},broken:0,press(){n++;down.v=-13;tip.v=1.1;st=.001;sfx('button')},shut(){L.broken=1;on.visible=glow.visible=false;off.visible=note.visible=true;note.scale.setScalar(.01);st=.001;tip.v=-1.6},
    step(dt,bx,busy){if(Math.abs(bx-x)>12)return;t+=dt;down.t=L.broken?.84:1;const d=cl(down.step(dt),.72,1.08);on.scale.setScalar(d);off.scale.setScalar(d);tip.t=0;g.rotation.z=tip.step(dt)*.05;if(note.visible)note.scale.setScalar(Math.min(1,note.scale.x+dt*7));
      const near=1-ss(1.2,5.5,Math.abs(bx-x)),b=.5+.5*Math.sin(t*(busy?16:5.2));glow.visible=!L.broken;glow.material.opacity=(busy?.55+.45*b:.25+.75*b*near);glow.scale.setScalar(.9+.35*b*(busy?1.3:near))}};return L}
