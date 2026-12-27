import * as T from './v/three.module.js';
// Loads one painted, skinned character and draws it with banded light and an ink outline.
const V3=T.Vector3,Q=T.Quaternion;
export const wind={value:0},breeze={value:.25},fill={value:.12};
const ramp=(()=>{const n=64,d=new Uint8Array(n*4);for(let i=0;i<n;i++){const x=(i/(n-1))*2-1; // N.L is remapped to 0..1 by three
  const s=(a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  const v=.0+.72*s(-.06,.06)+.28*s(.42,.58);d.set([v*255,v*255,v*255,255],i*4)}
  const t=new T.DataTexture(d,n,1);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
export function toon(opts,o={}){
  const m=new T.MeshToonMaterial({gradientMap:ramp,...opts});
  m.onBeforeCompile=s=>{
    s.uniforms.uWind=wind;s.uniforms.uBreeze=breeze;s.uniforms.uFill=o.fill?fill:{value:0};
    if(o.sway){s.vertexShader='attribute float sway;uniform float uWind,uBreeze;\n'+s.vertexShader.replace('#include <begin_vertex>',SWAY)}
    s.fragmentShader='uniform float uFill;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float rim=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);
      outgoingLight+=diffuseColor.rgb*vec3(1.,.82,.55)*rim*${(o.rim??.35).toFixed(2)};
      outgoingLight*=${(o.fill?.80:1).toFixed(2)};outgoingLight+=diffuseColor.rgb*vec3(1.,.93,.88)*uFill*smoothstep(1.05,.45,dot(outgoingLight,vec3(.333))/max(dot(diffuseColor.rgb,vec3(.333)),.02));
      #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'toon'+(o.fill?1:0)+(o.sway?1:0)+(o.rim??.35);return m}
const SWAY=`#include <begin_vertex>
  {float k=sway*sway*uBreeze;float ph=position.y*26.+position.x*21.;
   transformed+=vec3(.011*k*sin(uWind*4.1+ph)+.010*k*sign(position.x),.013*k*(.5+sin(uWind*5.+ph*1.3)),-.021*k*(1.+.55*sin(uWind*3.6+ph)));}`;
function inkMat(u,sway){const m=new T.MeshBasicMaterial({color:0x221619,side:T.BackSide});
  m.onBeforeCompile=s=>{s.uniforms.uInk=u;s.uniforms.uWind=wind;s.uniforms.uBreeze=breeze;
    s.vertexShader='uniform float uInk;attribute float ik;'+(sway?'attribute float sway;uniform float uWind,uBreeze;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>',(sway?SWAY:'#include <begin_vertex>')+'\n transformed+=normalize(normal)*uInk*(ik*1.5-.5)'+(sway?'*.4':'')+';')};
  m.customProgramCacheKey=()=>'ink'+(sway?1:0);return m}
const tex=(u,l)=>new Promise((r,j)=>l.load(u,t=>{t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=8;r(t)},0,j));
// the mesh travels as gzipped base64 inside JSON, because some hosts only hand out .bin files as downloads
const unpack=async({gz})=>{const t=atob(gz),b=new Uint8Array(t.length);for(let i=0;i<t.length;i++)b[i]=t.charCodeAt(i);return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()};
// every pair of legs is cut from the same files, so they are read and kept in memory once
const kept={};
const files=(id,base)=>kept[base+id]??=(()=>{const L=new T.TextureLoader(),img=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u});
  return Promise.all([fetch(base+id+'.json').then(r=>r.json()),fetch(base+id+'_mesh.json').then(r=>r.json()).then(unpack),tex(base+id+'_body.jpg',L),tex(base+id+'_hair.jpg',L),img(base+id+'_face.jpg'),img(base+id+'_clean.jpg')]).catch(e=>{delete kept[base+id];throw e})})();
export async function loadCharacter(id,base='a3/'){
  const[meta,raw,body,hair,face,clean]=await files(id,base),bin=raw.slice(0);
  const root=new T.Group(),bones=[],B={};
  meta.bones.forEach((b,i)=>{const o=new T.Bone();o.name=b.n;o.rest=new V3(...b.pos);bones.push(o);B[b.n]=o;
    const p=b.p<0?new V3():bones[b.p].rest;o.position.copy(o.rest).sub(p);o.restLocal=o.position.clone();(b.p<0?root:bones[b.p]).add(o)});
  root.updateMatrixWorld(true);const skel=new T.Skeleton(bones);
  const cv=document.createElement('canvas');cv.width=cv.height=1024;const ftex=new T.CanvasTexture(cv);ftex.colorSpace=T.SRGBColorSpace;ftex.flipY=false;ftex.anisotropy=8;
  const ink={value:.003},mats={body:toon({map:body},{fill:1}),face:toon({map:ftex},{rim:.2,fill:1}),head:toon({map:body},{rim:.2,fill:1}),hair:toon({map:hair},{sway:1,rim:.5,fill:1}),cap:toon({map:body},{fill:1}),hairs:toon({map:body},{rim:.3,fill:1})};
  const inkA=inkMat(ink),inkB=inkMat(ink,1),parts={};
  for(const m of meta.meshes){const g=new T.BufferGeometry(),A=(C,k,n,z,nm)=>new T.BufferAttribute(new C(bin,m[k],m.nv*n),z,nm);
    g.setAttribute('position',A(Float32Array,'v',3,3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(bin,m.n,m.nv*4),4),3,0,true));
    g.setAttribute('uv',A(Uint16Array,'uv',2,2,true));g.setAttribute('skinIndex',A(Uint8Array,'si',4,4));g.setAttribute('skinWeight',A(Uint8Array,'sw',4,4,true));
    g.setAttribute('ik',A(Uint8Array,'ik',1,1,true));
    if(m.sway!==undefined)g.setAttribute('sway',A(Uint8Array,'sway',1,1,true));
    g.setIndex(new T.BufferAttribute(new Uint32Array(bin,m.i,m.ni),1));
    const s=new T.SkinnedMesh(g,mats[m.mat]);s.bind(skel,new T.Matrix4());s.castShadow=true;s.receiveShadow=m.mat!=='face';s.frustumCulled=false;root.add(s);
    const o=new T.SkinnedMesh(g,m.sway!==undefined?inkB:inkA);o.bind(skel,new T.Matrix4());o.frustumCulled=false;root.add(o);(parts[m.name]??=[]).push(s,o)}
  if(parts.hairtop)parts.hairtop.forEach(o=>o.visible=false);
  return{id,root,B,bones,meta,parts,ink,mats,faceCanvas:cv,faceTex:ftex,faceImg:face,cleanImg:clean}}
