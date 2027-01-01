import * as T from './v/three.module.js';
import {toon,wind} from './character.js';
// Prospect Park, forward is -Z. Everything is laid out around the walk from the gate to Rei.
export const SUN=new T.Vector3(-7,10.5,6).normalize();
const V=(x,y,z)=>new T.Vector3(x,y,z);
let seed=7;export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const R=(a,b)=>a+(b-a)*rnd();
const load=(u,srgb=true,rep)=>new Promise((r,j)=>new T.TextureLoader().load('a3/'+u,t=>{if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;r(t)},0,j));
// dirt(x,z) < 0 is dirt, > 0 is grass. Same function on the GPU.
const FIELD=`
float H(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float edgeX(float z){return 2.35+.045*(z-2.)*(z-2.)*step(z,2.)*.55+.16*max(z-2.,0.);}
float dirt(vec2 p){float w=(vn(p*1.7)-.5)*.35+(vn(p*6.)-.5)*.14;
 float strip=max(p.x-edgeX(p.y),-13.-p.y);
 vec2 q=(p-vec2(7.,-14.5))/vec2(15.,8.2);float inf=(length(q)-1.)*8.;
 return max(min(strip,inf),(-5.3-p.x)*.8)+w;}
`;
export const edgeX=z=>2.35+(z<2?.045*(z-2)*(z-2)*.55:0)+.16*Math.max(z-2,0);
export const isDirt=(x,z)=>Math.min(Math.max(x-edgeX(z),-13-z),(Math.hypot((x-7)/15,(z+14.5)/8.2)-1)*8)<.12&&x>-5.3;
function inkGeo(g){ // welded normals so outlines do not split at hard corners
  const o=g.index?g.toNonIndexed():g.clone(),p=o.attributes.position;o.computeVertexNormals();const n=o.attributes.normal,m=new Map;const k=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2000)).join();
  for(let i=0;i<p.count;i++){const a=m.get(k(i))||m.set(k(i),V(0,0,0)).get(k(i));a.x+=n.getX(i);a.y+=n.getY(i);a.z+=n.getZ(i)}
  for(let i=0;i<p.count;i++){const a=m.get(k(i)).clone().normalize();n.setXYZ(i,a.x,a.y,a.z)}
  return o}
const inkM=new Map;export function ink(mesh,w=.006){const k=w+'';if(!inkM.has(k)){const m=new T.MeshBasicMaterial({color:0x221619,side:T.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed+=normalize(normal)*${w.toFixed(4)};`)};m.customProgramCacheKey=()=>'pi'+k;inkM.set(k,m)}
  const o=new T.Mesh(inkGeo(mesh.geometry),inkM.get(k));mesh.add(o);return mesh}
export function merge(list){ // [geometry, matrix?, color]
  const P=[],N=[],C=[],U=[];for(const [g0,m,c] of list){let g=g0.index?g0.toNonIndexed():g0.clone();if(m)g.applyMatrix4(m);const col=new T.Color(c??0xffffff);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...(g.attributes.uv?.array||new Float32Array(g.attributes.position.count*2)));for(let i=0;i<g.attributes.position.count;i++)C.push(col.r,col.g,col.b)}
  const o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('color',new T.Float32BufferAttribute(C,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2));return o}
export const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),Array.isArray(s)?V(...s):V(s,s,s));
const cyl=(a,b,r,r2=r,n=10)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r2,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));const c=a.clone().add(b).multiplyScalar(.5);g.translate(c.x,c.y,c.z);return g};
export {cyl};
const tube=(pts,r,n=24,k=8)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,k);
export {tube};
function canvasTex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
export {canvasTex};
export function bench(){const L=[],wood=[0x4a6a4a,0x426143,0x51734f,0x466647];
  for(let i=0;i<4;i++)L.push([new T.BoxGeometry(.105,.035,1.9),M(.10+i*.118,.455-.012*Math.abs(i-1.5)+(.015*(i==3)),0,0,0,0),wood[i%4]]);
  for(let i=0;i<4;i++)L.push([new T.BoxGeometry(.030,.095,1.9),M(-.005-i*.030,.56+i*.112,0,0,0,.26),wood[(i+1)%4]]);
  const iron=0x33302f;for(const z of[-.82,0,.82]){L.push([tube([[-.11,.0,z],[-.02,.16,z],[.03,.36,z],[-.03,.55,z],[-.12,.92,z]],.021),,iron],[tube([[.52,.0,z],[.44,.14,z],[.47,.30,z],[.44,.425,z],[.05,.42,z]],.021),,iron],[tube([[-.06,.68,z],[.16,.70,z],[.40,.69,z],[.52,.62,z],[.51,.50,z],[.44,.44,z]],.018),,iron],[tube([[-.02,.17,z],[.12,.30,z],[.26,.33,z],[.36,.27,z],[.45,.16,z]],.014),,iron],[new T.SphereGeometry(.032,10,8),M(-.11,.02,z,0,0,0,[1.4,.7,1.2]),iron],[new T.SphereGeometry(.032,10,8),M(.53,.02,z,0,0,0,[1.4,.7,1.2]),iron])}
  const m=new T.Mesh(merge(L),toon({vertexColors:true}));m.castShadow=m.receiveShadow=true;return ink(m,.006)}
export async function buildWorld(scene){
  const [sky,tl,leaves,clump,dirt,grass]=await Promise.all([load('sky.jpg'),load('treeline.png'),load('leaves.png'),load('clump.png'),load('dirt.jpg',true,1),load('grass.jpg',true,1)]);
  const W={colliders:[],fade:[]};
  // sky
  sky.wrapS=T.RepeatWrapping;const sg=new T.SphereGeometry(400,48,24,0,Math.PI*2,0,Math.PI*.56),u=sg.attributes.uv,p0=sg.attributes.position;
  for(let i=0;i<u.count;i++){const el=Math.asin(p0.getY(i)/400)*180/Math.PI,x=(i%49)/48;u.setXY(i,x*2,T.MathUtils.clamp((el+7)/66,0,1))}
  scene.add(new T.Mesh(sg,new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false,depthWrite:false})));scene.children.at(-1).renderOrder=-10;
  // painted tree line, two depths
  const ring=(r,h,rep,off,y,c)=>{const t=tl.clone();t.wrapS=T.RepeatWrapping;t.repeat.set(rep,1);t.offset.x=off;t.needsUpdate=true;const g=new T.CylinderGeometry(r,r,h,96,1,true);const m=new T.Mesh(g,new T.MeshBasicMaterial({map:t,side:T.BackSide,transparent:true,alphaTest:.35,color:c,fog:false}));m.position.set(4,h/2+y,-14);scene.add(m);return m};
  ring(92,25,3,.31,-.6,0xe6ecdf).renderOrder=-3;ring(72,16.5,4,.08,-.5,0xffffff).renderOrder=-2;
  // ground
  const gm=new T.MeshLambertMaterial({color:0xffffff});gm.onBeforeCompile=s=>{Object.assign(s.uniforms,{tD:{value:dirt},tG:{value:grass}});
    s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader='varying vec3 vW;uniform sampler2D tD,tG;\n'+FIELD+s.fragmentShader.replace('#include <map_fragment>',`
     vec2 p=vW.xz;float d=dirt(p);float far=smoothstep(14.,55.,length(p));
     vec3 D=mix(texture2D(tD,p*.29).rgb,texture2D(tD,p.yx*.113+.3).rgb,.42);D*=vec3(1.05,1.07,1.02)*(.93+.16*vn(p*.45))-.10*smoothstep(.55,.9,vn(p*1.3+9.));
     float wear=smoothstep(3.6,1.,length((p-vec2(0.,-1.))*vec2(1.,.35)));D*=mix(vec3(1.),vec3(1.05,1.03,1.),wear);
     vec3 G=mix(texture2D(tG,p*.33).rgb,texture2D(tG,p.yx*.07+.6).rgb,.45);G=mix(G,vec3(.56,.55,.17)*(.85+.3*vn(p*.25)),far*.7);
     float st=sin(p.x*.62+p.y*.10);G*=1.+.07*smoothstep(-.3,.3,st)*smoothstep(0.,2.,d);G*=vec3(.94,1.06,.86)*(.94+.2*vn(p*.16));
     // worn, dusty lip where grass meets dirt
     vec3 c=mix(D,G,smoothstep(-.02,.10,d));c*=1.-.30*smoothstep(.10,.0,abs(d-.02))*(1.-far);c=mix(c,D*.94,.45*smoothstep(.7,.0,d)*step(.02,d)*vn(p*9.));
     // chalk
     vec2 a=vec2(-1.55,-9.35),b=vec2(3.25,-5.3),ab=normalize(b-a);float t=dot(p-a,ab),o=abs(dot(p-a,vec2(-ab.y,ab.x)));
     float ch=smoothstep(.095,.065,o+(vn(p*22.)-.5)*.04)*step(.2,t)*step(t,length(b-a));vec2 b2=vec2(14.,-13.5),e=normalize(b2-a);float t2=dot(p-a,e),o2=abs(dot(p-a,vec2(-e.y,e.x)));
     ch=max(ch,smoothstep(.095,.065,o2+(vn(p*22.)-.5)*.04)*step(.2,t2)*step(t2,length(b2-a)));c=mix(c,vec3(.95,.90,.82),ch*(.55+.45*vn(p*14.)));
     // concrete apron by the gate
     float pad=max(abs(p.x+1.2)-4.4,abs(p.y-10.2)-5.);vec3 K=vec3(.80,.69,.58)*(.90+.12*vn(p*3.)+.10*vn(p*38.));float j=min(abs(fract((p.x+1.2)/2.2+.5)-.5)*2.2,abs(fract((p.y-5.2)/2.5+.5)-.5)*2.5);K*=1.-.38*smoothstep(.022,.008,j);
     c=mix(c,K,step(pad,0.));c*=1.-.45*smoothstep(.028,.012,abs(pad));
     diffuseColor.rgb*=c*c*(c*.305306011+.682171111)+c*.012522878;`).replace('#include <lights_fragment_end>','#include <lights_fragment_end>')};
  // textures above are sampled in linear space already, so undo the extra conversion for them
  gm.customProgramCacheKey=()=>'ground';dirt.colorSpace=grass.colorSpace=T.NoColorSpace;
  const gr=new T.Mesh(new T.PlaneGeometry(260,260),gm);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);
  // grass blades near the play area
  {const bl=new T.BufferGeometry;bl.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.12,1,0],3));bl.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));
   const pts=[];for(let i=0;i<60000&&pts.length<30000;i++){const near=i%3,x=near?R(1.6,12):R(1.8,20),z=near?R(-8,9):R(-7.5,14);if(isDirt(x,z)||(x<3.3&&z>5.2&&z<15.2))continue;pts.push([x,z])}
   for(let i=0;i<2500;i++){const x=-5.35+R(-.35,.25),z=R(-17,5);pts.push([x,z,1])}
   const m=new T.MeshLambertMaterial({side:T.DoubleSide,forceSinglePass:true});m.onBeforeCompile=s=>{s.uniforms.uWind=wind;s.vertexShader='uniform float uWind;varying float vT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=position.y;vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);transformed.z+=position.y*position.y*.5*sin(uWind*1.7+ip.x*.8+ip.z*.5);');s.fragmentShader='varying float vT;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.62+.55*vT;')};
   const I=new T.InstancedMesh(bl,m,pts.length),c=new T.Color,q=new T.Quaternion;pts.forEach(([x,z,t],i)=>{const h=t?R(.07,.24):R(.035,.085);q.setFromEuler(new T.Euler(R(-.35,.35),R(0,6.3),R(-.35,.35)));I.setMatrixAt(i,new T.Matrix4().compose(V(x,0,z),q,V(R(.010,.018),h,h)));I.setColorAt(i,c.setHSL(R(.155,.235),R(.42,.62),R(.27,.42)))});I.receiveShadow=true;I.frustumCulled=false;scene.add(I);
   const dg=new T.CircleGeometry(.017,6);dg.rotateX(-1.2);const D=new T.InstancedMesh(dg,new T.MeshLambertMaterial({color:0xfff8e6}),420);for(let i=0;i<420;i++){let x,z,a=0;do{x=R(2,14);z=R(-8,12)}while((isDirt(x,z)||(x<3.3&&z>5.2))&&a++<50);D.setMatrixAt(i,M(x,R(.05,.085),z,0,R(0,6),0,R(.7,1.3)))}D.frustumCulled=false;scene.add(D)}
  // fence
  const mesh=canvasTex(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.lineCap='round';for(const [c,l,o] of[['#1c1a1b',11,0],['#5b5450',3.5,-2]]){x.strokeStyle=c;x.lineWidth=l;for(const a of[-1,0,1]){x.beginPath();x.moveTo(a*w+o,o);x.lineTo(a*w+w+o,h+o);x.stroke();x.beginPath();x.moveTo(a*w+w+o,o);x.lineTo(a*w+o,h+o);x.stroke()}}},1);
  const FX=-5.05,fenceH=2.05,L=[];const run=(a,b,h,step)=>{const d=b.clone().sub(a),n=Math.max(1,Math.round(d.length()/step));for(let i=0;i<=n;i++){const p=a.clone().lerp(b,i/n);L.push([cyl(p,p.clone().setY(h+.06),.045,.045,12),,0x2b2829],[new T.SphereGeometry(.075,14,10),M(p.x,h+.12,p.z),0x2b2829])}
    for(const y of[h-.03,.10])L.push([cyl(a.clone().setY(y),b.clone().setY(y),.028,.028,8),,0x2b2829]);const g=new T.PlaneGeometry(d.length(),h-.1);const t=mesh.clone();t.repeat.set(d.length()/.115,(h-.1)/.115);t.needsUpdate=true;const m=new T.Mesh(g,new T.MeshLambertMaterial({map:t,alphaTest:.45,side:T.DoubleSide,forceSinglePass:true}));m.position.copy(a).add(b).multiplyScalar(.5).setY(h/2+.03);m.rotation.y=Math.atan2(-d.z,d.x);m.castShadow=true;scene.add(m);W.fade.push(m)};
  run(V(FX,0,9.2),V(FX,0,-16),fenceH,2.52);run(V(FX,0,9.2),V(-2.9,0,9.2),fenceH,2.2);run(V(1.5,0,9.2),V(9.5,0,9.2),fenceH,2.0);
  // gate leaf, swung open
  run(V(1.5,0,9.2),V(2.35,0,11.0),fenceH-.12,2);
  const fm=new T.Mesh(merge(L),toon({vertexColors:true}));fm.castShadow=fm.receiveShadow=true;scene.add(ink(fm,.006));
  // park sign: our own leaf, nobody's logo
  const sign=new T.Mesh(new T.BoxGeometry(.03,.46,.36),[0,1].map(()=>0)&&toon({map:canvasTex(256,320,(x,w,h)=>{x.fillStyle='#37503a';x.fillRect(0,0,w,h);x.strokeStyle='#d8c487';x.lineWidth=8;x.strokeRect(16,16,w-32,h-32);x.fillStyle='#e6d9ac';x.translate(w/2,h*.46);x.beginPath();const k=[[0,-92],[18,-52],[46,-64],[42,-26],[86,-22],[62,8],[72,30],[24,36],[10,48],[6,92],[-6,92],[-10,48],[-24,36],[-72,30],[-62,8],[-86,-22],[-42,-26],[-46,-64],[-18,-52]];k.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.fill()})}));sign.position.set(FX+.05,1.5,4.7);scene.add(ink(sign,.008));
  // benches and what is on them
  for(const z of[6.0,3.3,.3,-4.6,-7.4]){const b=bench();b.position.set(-4.62,0,z);scene.add(b);W.colliders.push([-4.35,z,.5,1.05])}
  W.props=props(scene);
  // bases
  for(const [x,z,r] of[[-1.7,-9.5,.7],[14.2,-13.6,.2],[7,-20,.5]]){const b=ink(new T.Mesh(new T.BoxGeometry(.5,.09,.5),toon({color:0xf4eadb})),.008);b.position.set(x,.045,z);b.rotation.y=r;b.castShadow=b.receiveShadow=true;scene.add(b)}
  // curb between path and grass
  {const cg=[];for(let z=5.1;z>-6.5;z-=.62){const a=V(edgeX(z)+.02,0,z),b=V(edgeX(z-.6)+.02,0,z-.6),d=b.clone().sub(a);cg.push([new T.BoxGeometry(d.length(),.07,.11),M((a.x+b.x)/2,.02,(a.z+b.z)/2,0,Math.atan2(-d.z,d.x),0),rnd()>.5?0xb59a82:0xa98d77])}const m=new T.Mesh(merge(cg),toon({vertexColors:true}));m.receiveShadow=true;scene.add(ink(m,.005))}
  // backstop across the field
  {const b=[],pt=(a,h,r=5)=>V(Math.sin(a)*r,h,-Math.cos(a)*r);const as=[-1.2,-.6,0,.6,1.2];as.forEach((a,i)=>{b.push([cyl(pt(a,0),pt(a,4),.05),,0x3a3634]);b.push([cyl(pt(a,4),pt(a,5.2,3.1),.045),,0x3a3634]);if(i)for(const h of[.1,2,4])b.push([cyl(pt(as[i-1],h),pt(a,h),.04),,0x3a3634]);if(i)b.push([cyl(pt(as[i-1],5.2,3.1),pt(a,5.2,3.1),.04),,0x3a3634])});for(const s of[-1,1])for(let k=0;k<5;k++){const x=s*(4.7+k*2);b.push([cyl(V(x,0,-1.8),V(x,1.4,-1.8),.04),,0x3a3634]);if(k<4)for(const h of[.1,1.4])b.push([cyl(V(x,h,-1.8),V(x+s*2,h,-1.8),.035),,0x3a3634])}
   const m=new T.Mesh(merge(b),new T.MeshLambertMaterial({vertexColors:true}));m.position.set(8,0,-56);scene.add(m);const tt=mesh.clone();tt.repeat.set(60,20);tt.needsUpdate=true;const mm=new T.Mesh(new T.CylinderGeometry(5,5,4,16,1,true,Math.PI-1.2,2.4),new T.MeshBasicMaterial({color:0x4a4a40,transparent:true,opacity:.30,side:T.DoubleSide,forceSinglePass:true}));mm.position.set(8,2,-56);scene.add(mm)}
  trees(scene,leaves,clump);
  // fallen leaves
  {const g=new T.PlaneGeometry(.13,.12),t=canvasTex(64,64,(x)=>{x.translate(32,34);x.fillStyle='#e3b43c';x.strokeStyle='#5e3d16';x.lineWidth=2.5;x.beginPath();const k=[[0,-28],[7,-12],[20,-17],[15,-3],[29,0],[15,8],[18,21],[3,14],[1,28],[-3,14],[-18,20],[-14,7],[-28,0],[-14,-4],[-19,-17],[-7,-12]];k.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.closePath();x.fill();x.stroke()});const I=new T.InstancedMesh(g,new T.MeshLambertMaterial({map:t,alphaTest:.5,side:T.DoubleSide,forceSinglePass:true}),46);for(let i=0;i<46;i++){const c=i%4;I.setMatrixAt(i,M(c?R(-4.9,2.4):R(-4,8),.012+i*.0002,R(-6,8),-Math.PI/2+R(-.1,.1),R(-.12,.12),R(0,6.3),R(.7,1.25)))}I.receiveShadow=true;scene.add(I)}
  return W}
function trees(scene,leaves,clump){
  const bark=0x6b4a35,b2=0x5d3f2e;const L=[[tube([[-7.0,-.1,2.4],[-6.9,1.4,2.3],[-7.1,2.9,2.1],[-6.7,4.2,1.9],[-6.4,5.6,1.7]],.30,30,12),,bark],[tube([[-6.95,2.7,2.2],[-6.1,3.7,2.5],[-4.9,4.45,2.9],[-3.3,4.75,3.3]],.13,20,8),,b2],[tube([[-6.8,3.7,2.0],[-5.7,4.5,.9],[-4.4,4.95,-.1],[-3.0,5.05,-1.0]],.11,20,8),,b2],[tube([[-6.6,4.6,1.8],[-7.6,5.6,.4],[-8.5,6.2,-1.]],.11,12,8),,b2],[tube([[-6.9,3.2,2.2],[-6.6,4.0,3.7],[-5.9,4.7,5.2],[-4.8,5.0,6.3]],.11,20,8),,b2],[tube([[-5.2,4.35,2.8],[-4.3,4.7,2.0],[-3.0,4.8,1.6]],.05,12,6),,b2],[tube([[-7.0,-.1,2.4],[-6.6,.1,2.9],[-6.3,-.05,3.2]],.14,10,8),,bark],[tube([[-7.0,.2,2.4],[-6.6,.08,2.0],[-6.35,-.05,1.7]],.13,10,8),,bark]];
  const m=new T.Mesh(merge(L),toon({vertexColors:true}));m.castShadow=m.receiveShadow=true;scene.add(ink(m,.012));
  // canopy: painted leaf sprays on cards, dense enough to throw dappled shade
  const g=new T.PlaneGeometry(1.75,.68);g.translate(0,-.27,0);const mat=new T.MeshBasicMaterial({map:leaves,alphaTest:.5,side:T.DoubleSide,forceSinglePass:true,color:0xf2f2ea});mat.onBeforeCompile=s=>{s.uniforms.uWind=wind;s.vertexShader='uniform float uWind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);transformed.y+=.035*sin(uWind*1.3+ip.x*3.+position.x*2.)*(1.-uv.y);transformed.x+=.03*sin(uWind*.9+ip.z*2.)*(1.-uv.y);')};
  const C=[[-3.3,4.8,3.3,1.5],[-4.9,4.6,2.9,1.3],[-3.0,5.1,-1.0,1.4],[-4.6,5.0,.0,1.4],[-3.1,4.9,1.6,1.2],[-4.9,5.1,6.2,1.4],[-6.0,4.8,5.0,1.3],[-8.3,6.1,-.8,1.7],[-6.4,6.1,1.7,2.0],[-7.4,5.4,3.6,1.6],[-6.4,5.4,-.4,1.5]],n=430,I=new T.InstancedMesh(g,mat,n),c=new T.Color;
  for(let i=0;i<n;i++){const [x,y,z,r]=C[i%C.length],a=R(0,6.28),e=R(-.6,1),q=Math.cbrt(R(.15,1))*r;I.setMatrixAt(i,M(x+Math.cos(a)*q*Math.sqrt(1-e*e*.8),y+e*q*.55,z+Math.sin(a)*q*Math.sqrt(1-e*e*.8),R(-.5,.5),R(0,6.3),R(-.35,.2),R(.6,1.05)));I.setColorAt(i,c.setScalar(R(.72,1.08)))}
  I.castShadow=true;I.frustumCulled=false;scene.add(I);
  // mid-distance park trees with real parallax
  const cg=new T.PlaneGeometry(1,1),cm=new T.MeshBasicMaterial({map:clump,alphaTest:.5,side:T.DoubleSide,forceSinglePass:true}),S=[[-14,-6,1],[-17,-20,1.2],[-13,-31,1.1],[-24,-9,1.3],[-15,9,1.15],[-10,-44,1.2],[27,-37,1.25],[34,-20,1.2],[29,2,1.2],[18,-50,1.15],[22,16,1.2],[8,24,1.2],[-8,22,1.3],[-1,-52,1.1]],K=46;const J=new T.InstancedMesh(cg,cm,S.length*K),tr=[];
  let k=0;for(const [x,z,s] of S){tr.push([tube([[x,-.1,z],[x+R(-.2,.2),1.6*s,z],[x+R(-.4,.4),3.6*s,z],[x,5.2*s,z]],.26*s,8,8),,0x5a4131],[tube([[x,2.4*s,z],[x+1.*s,3.6*s,z+.3],[x+1.8*s,4.6*s,z]],.11*s,6,6),,0x5a4131],[tube([[x,2.6*s,z],[x-1.*s,3.8*s,z-.3],[x-1.7*s,4.7*s,z]],.11*s,6,6),,0x5a4131]);
    for(let i=0;i<K;i++){const a=R(0,6.28),e=R(-.75,1),q=R(.55,1);const dx=Math.cos(a)*Math.sqrt(1-e*e)*2.9*q,dz=Math.sin(a)*Math.sqrt(1-e*e)*2.6*q,dy=e*2.2*q;const face=Math.atan2(-x+0,-z)+R(-.5,.5);J.setMatrixAt(k,M(x+dx*s,(5.3+dy)*s,z+dz*s,R(-.2,.2),face,R(-.6,.6),R(1.9,2.9)*s));const lit=.66+.36*T.MathUtils.clamp((dy*.5-dx*.25+dz*.12)*.45+.45,0,1);J.setColorAt(k++,c.setRGB(lit*1.02,lit,lit*.95))}}
  J.frustumCulled=false;scene.add(J);const tm=new T.Mesh(merge(tr),toon({vertexColors:true}));scene.add(ink(tm,.02));
  const sh=new T.InstancedMesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({color:0x2a3410,transparent:true,opacity:.34,depthWrite:false}),S.length);S.forEach(([x,z,s],i)=>sh.setMatrixAt(i,M(x+1.4*s,.02,z-1.2*s,-Math.PI/2,0,.6,[3.6*s,2.6*s,1])));scene.add(sh)}
// ---------- gear
export const soccerTex=()=>canvasTex(1024,512,(x,w,h)=>{const id=x.createImageData(w,h),ph=(1+Math.sqrt(5))/2,V0=[];for(const a of[-1,1])for(const b of[-1,1])V0.push([0,a,b*ph],[a,b*ph,0],[b*ph,0,a]);const n=V0.map(v=>{const l=Math.hypot(...v);return v.map(c=>c/l)});const F=[];for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++){const d=(a,b)=>n[a][0]*n[b][0]+n[a][1]*n[b][1]+n[a][2]*n[b][2];if(d(i,j)>.4&&d(j,k)>.4&&d(i,k)>.4){const c=[0,1,2].map(t=>n[i][t]+n[j][t]+n[k][t]),l=Math.hypot(...c);F.push(c.map(t=>t/l))}}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const th=i/w*2*Math.PI,f=j/h*Math.PI,p=[-Math.cos(th)*Math.sin(f),Math.cos(f),Math.sin(th)*Math.sin(f)];let b=[-9,-9],bk=0;n.forEach(v=>{const d=(v[0]*p[0]+v[1]*p[1]+v[2]*p[2])*1.0-.9355+.0;if(d+.9355>b[0]){b[1]=b[0];b[0]=d+.9355;bk=1}else if(d+.9355>b[1])b[1]=d+.9355});let hx=[-9,-9];F.forEach(v=>{const d=v[0]*p[0]+v[1]*p[1]+v[2]*p[2];if(d>hx[0]){hx[1]=hx[0];hx[0]=d}else if(d>hx[1])hx[1]=d});
    const pent=b[0]-.0,blk=pent>.9405,seam=!blk&&(pent>.9345||hx[0]-hx[1]<.012),g=.92+.12*Math.sin(i*.13+Math.sin(j*.11)*3)*Math.sin(j*.17)*.5+(Math.random()-.5)*.05;const c=seam?[46,38,36]:blk?[52*g,46*g,48*g]:[240*g,229*g,208*g];id.data.set([...c,255],(j*w+i)*4)}x.putImageData(id,0,0)});
export const orangeTex=()=>canvasTex(128,128,x=>{x.fillStyle='#f0941f';x.fillRect(0,0,128,128);x.translate(64,64);x.fillStyle='#fbe3b0';x.beginPath();x.arc(0,0,58,0,7);x.fill();for(let i=0;i<9;i++){x.save();x.rotate(i*Math.PI*2/9);x.fillStyle=i%2?'#f7a52c':'#f59a1c';x.beginPath();x.moveTo(0,-7);x.lineTo(-14,-46);x.quadraticCurveTo(0,-56,14,-46);x.closePath();x.fill();x.restore()}});
export function orangeBag(){const g=new T.Group,t=orangeTex(),cap=toon({map:t}),rind=toon({color:0xf08a1a});
  for(let i=0;i<9;i++){const s=new T.CylinderGeometry(.042,.042,.026,14,1,false,0,Math.PI);const m=ink(new T.Mesh(s,[rind,cap,cap]),.003);m.position.set(R(-.06,.06),-.235+Math.floor(i/3)*.034+R(0,.01),R(-.02,.02));m.rotation.set(R(1,2.1),R(-.6,.6),R(0,6));g.add(m)}
  const b=new T.PlaneGeometry(.215,.27,8,8),p=b.attributes.position;for(let i=0;i<p.count;i++){const v=(p.getY(i)+.135)/.27;p.setZ(i,.034*Math.sin(Math.min(1,(1-v)*1.6)*Math.PI*.5)*Math.cos(p.getX(i)/.215*Math.PI*.98));p.setX(i,p.getX(i)*(1-.35*v))}b.translate(0,-.145,0);b.computeVertexNormals();
  const pl=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,map:canvasTex(128,160,(x,w,h)=>{x.fillStyle='rgba(235,240,250,.20)';x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.75)';for(let i=0;i<9;i++){x.lineWidth=1+Math.random()*3;x.beginPath();x.moveTo(w*(.35+.3*Math.random()),4);x.lineTo(w*Math.random(),h*(.4+.5*Math.random()));x.stroke()}x.fillStyle='#4a68b8';x.fillRect(0,3,w,7);x.fillStyle='#d25068';x.fillRect(0,11,w,4);x.strokeStyle='#2a2024';x.lineWidth=4;x.strokeRect(1,1,w-2,h-2)})});
  const f=new T.Mesh(b,pl),k=new T.Mesh(b,pl);k.rotation.y=Math.PI;f.renderOrder=3;g.add(f,k);return g}
export function schedule(){const t=canvasTex(256,320,(x,w,h)=>{x.fillStyle='#f6eedd';x.fillRect(0,0,w,h);x.fillStyle='#26345f';x.font='bold 19px Arial';x.fillText('SPORTS DAY',18,30);x.font='11px Arial';x.fillText('(spontaneous)',150,30);const c=['#f3d76b','#a9d08e','#f4a98f','#9cc3e6','#f6eedd','#f3d76b'];for(let r=0;r<11;r++)for(let k=0;k<5;k++){x.fillStyle=c[(r*3+k*2+(r*k)%3)%6];x.fillRect(18+k*44,44+r*24,42,22);x.fillStyle='rgba(50,40,60,.6)';x.fillRect(22+k*44,53+r*24,16+((r*7+k*5)%18),3)}x.strokeStyle='#4a4048';x.lineWidth=3;x.strokeRect(1,1,w-2,h-2)});const g=new T.Group;
  for(let i=0;i<5;i++){const m=new T.Mesh(new T.PlaneGeometry(.215,.28),toon({map:t,side:T.DoubleSide,forceSinglePass:true}));m.position.set(i*.007-.01,i*.006,-i*.006);m.rotation.set(0,0,(i-2)*-.055);m.castShadow=true;g.add(m)}return g}
export function bat(c1=0xd9b27c,c2=0x2b2829){const p=[[0,0],[.024,.002],[.026,.012],[.013,.03],[.0125,.28],[.017,.42],[.030,.60],[.033,.78],[.031,.835],[.018,.853],[0,.856]].map(a=>new T.Vector2(...a));const g=new T.LatheGeometry(p,16);const col=[];const A=new T.Color(c2),B=new T.Color(c1),q=g.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i);const c=y<.30&&y>.02?A:B;col.push(c.r,c.g,c.b)}g.setAttribute('color',new T.Float32BufferAttribute(col,3));const m=new T.Mesh(g,toon({vertexColors:true}));m.castShadow=true;return ink(m,.004)}
export function softball(){const m=new T.Mesh(new T.SphereGeometry(.0485,24,16),toon({map:canvasTex(256,128,(x,w,h)=>{x.fillStyle='#dfe23a';x.fillRect(0,0,w,h);x.strokeStyle='#b03a2a';x.lineWidth=3;x.setLineDash([5,4]);for(const o of[0,1]){x.beginPath();for(let i=0;i<=w;i+=4)x.lineTo(i,h*(.5+.27*Math.sin(i/w*4*Math.PI+o*.55)));x.stroke()}})}));m.castShadow=true;return ink(m,.004)}
export function ball(){const m=new T.Mesh(new T.SphereGeometry(.112,40,28),toon({map:soccerTex()}));m.castShadow=m.receiveShadow=true;return ink(m,.005)}
function duffel(c,t){const L=[];const b=new T.CapsuleGeometry(.155,.34,10,20);b.rotateX(Math.PI/2);const p=b.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setY(i,Math.max(y,-.115)+.012*Math.sin(p.getZ(i)*24)*(y>0));p.setX(i,x*1.08+.008*Math.sin(p.getZ(i)*31+y*20))}b.computeVertexNormals();L.push([b,M(0,.118,0),c]);for(const z of[-.13,.13])L.push([new T.TorusGeometry(.170,.011,6,28),M(0,.10,z,0,0,0,[1.03,.98,1.7]),t]);L.push([tube([[0,.26,-.13],[.02,.37,-.09],[.03,.40,0],[.02,.37,.09],[0,.26,.13]],.011),,t]);const m=new T.Mesh(merge(L),toon({vertexColors:true}));m.castShadow=m.receiveShadow=true;return ink(m,.005)}
function glove(){const c=0x9a5a2c,d=0x7a4220,L=[];const s=(x,y,z,r,q,col=c)=>L.push([new T.SphereGeometry(1,14,10),M(x,y,z,0,0,q||0,r),col]);s(0,.07,0,[.085,.07,.045]);[-.075,-.032,.012,.055].forEach((x,i)=>s(x*1.25,.155+[.0,.018,.016,-.004][i],.0,[.026,.075,.030],-x*4,i%2?c:0xa5642f));s(.115,.085,.01,[.03,.07,.032],-.7);s(.078,.165,0,[.030,.045,.012],0,d);L.push([new T.TorusGeometry(.055,.012,6,18),M(0,.02,0,Math.PI/2),d]);const m=new T.Mesh(merge(L),toon({vertexColors:true}));m.castShadow=true;return ink(m,.004)}
function bottle(){const g=new T.LatheGeometry([[0,0],[.036,.002],[.038,.02],[.038,.07],[.034,.08],[.038,.09],[.038,.16],[.024,.185],[.024,.19]].map(a=>new T.Vector2(...a)),18);const o=new T.Group,m=new T.Mesh(g,toon({color:0xdfe6e8,transparent:true,opacity:.82}));m.castShadow=true;o.add(ink(m,.003));const c=ink(new T.Mesh(new T.CylinderGeometry(.02,.027,.045,14),toon({color:0x34323a})),.003);c.position.y=.205;o.add(c);return o}
function props(scene){const P={},put=(n,o,x,y,z,rx=0,ry=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);scene.add(o);P[n]=o};const by=.475,bx=-4.40;
  put('duffel',duffel(0x35487e,0xd9d6cf),bx-.02,by,6.58,0,.12);put('bottle',bottle(),bx+.08,by,6.22);put('glove',glove(),bx+.06,by+.045,6.00,-1.15,1.2,.1);put('soft',softball(),bx+.16,by+.049,5.84);
  put('bat1',bat(0xcfa873,0x2b2829),-4.02,.0,7.02,.28,0,.42);put('bat2',bat(0x4a78b8,0xd9b27c),-3.98,.0,7.22,.20,0,.40);
  put('duffel2',duffel(0x5a6a3c,0x3a3428),-4.42,0,7.75,0,.5);put('glove2',glove(),-3.95,.05,8.15,-1.2,.4,0);put('soft2',softball(),-3.6,.049,7.85);put('soft3',softball(),-2.2,.049,-3.1);put('basket',ink(new T.Mesh(new T.SphereGeometry(.12,28,20),toon({color:0xcf6f2e})),.005),-4.45,by+.12,-.2);
  return P}
