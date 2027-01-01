// Anthony, when the numbers don't add up. His own drawing, bent: the grin goes, one eyebrow goes up, the eyes go to the glass and back.
// A fine net lies over the middle of his face. Each look says where a few points of the drawing go, and the rest of the net follows smoothly.
import * as T from './v/three.module.js';import {Spring,ss} from './actor.js';
const X0=636,X1=1036,Y0=290,Y1=842,NX=68,NY=94,N=(NX+1)*(NY+1),mix=(a,b,t)=>a+(b-a)*t;
// looks: flat (no more grin), brow (one up, one down), gaze (to the glass), wide (eyes), open (talks with that mouth). x, y, then how far each one moves it
const LOOKS=['flat','brow','gaze','wide','open'],Z=[0,0],P=[
  // stay where they are: forehead, nose, temples
  [700,330],[850,320],[1000,325],[800,560],[812,585],[865,600],[910,578],[918,553],[860,500],[832,455],[872,458],[655,430],[655,560],[1026,470],
  // brows
  [805,424,Z,[11,18]],[760,415,Z,[6,13]],[725,424,Z,[2,8]],[685,440,Z,[0,3]],[848,424,Z,[3,3]],[885,415,Z,[-3,-7]],[912,402,Z,[0,-27]],[945,398,Z,[1,-39]],[980,402,Z,[3,-33]],[1006,418,Z,[4,-15]],[940,422,Z,[0,-24]],
  // eyes: corners, upper lids, lower lids, irises
  [702,478],[806,470],[895,461],[990,453],[735,456,Z,Z,Z,[0,-5]],[772,447,Z,[0,3],Z,[0,-8]],[798,459,Z,[0,2],Z,[0,-3]],[912,446,Z,[0,-2],Z,[0,-6]],[942,434,Z,[0,-4],Z,[0,-11]],[975,440,Z,[0,-3],Z,[0,-8]],
  [742,474,[0,3],Z,Z,[0,5]],[775,471,[0,3],Z,Z,[0,5]],[915,457,[0,3],Z,Z,[0,5]],[945,455,[0,3],Z,Z,[0,6]],[972,454,[0,3],Z,Z,[0,5]],[758,460,Z,Z,[12,1]],[945,446,Z,Z,[13,1]],
  [755,496,[0,5]],[945,480,[0,5]],
  // mouth: under the upper lip, over the lower lip, then the outsides of both
  [762,638,[27,41]],[800,640,[13,24]],[840,641,[3,12]],[870,641,[-1,9]],[900,635,[-5,16]],[930,627,[-10,31]],[972,611,[-34,67]],
  [780,654,[19,22],Z,Z,Z,[0,2]],[800,666,[13,1],Z,Z,Z,[0,9]],[830,674,[7,-16],Z,Z,Z,[0,17]],[860,676,[1,-22],Z,Z,Z,[0,20]],[890,671,[-5,-17],Z,Z,Z,[0,18]],[920,658,[-10,3],Z,Z,Z,[0,10]],[945,636,[-20,35],Z,Z,Z,[0,3]],
  [785,631,[15,26]],[865,631,[0,9]],[925,619,[-10,28]],[805,687,[12,-6],Z,Z,Z,[0,10]],[860,701,[1,-14],Z,Z,Z,[0,18]],[905,694,[-9,-10],Z,Z,Z,[0,13]],
  [860,738,[0,-7],Z,Z,Z,[0,14]],[860,790,[0,-2],Z,Z,Z,[0,9]],[780,740,[3,-1],Z,Z,Z,[0,5]],[940,740,[-3,-1],Z,Z,Z,[0,5]],
  // the folds a grin makes, and the cheeks it pushes up
  [739,620,[12,24]],[765,580,[4,11]],[987,598,[-17,30]],[955,570,[-7,16]],[706,620,[5,10]],[1014,600,[-5,10]],[718,540,[0,8]],[985,530,[0,8]]];
// thin plate spline: the smoothest net through all of these points
const solve=()=>{const n=P.length,m=n+3,U=r=>r?r*Math.log(r):0,A=[];for(let i=0;i<m;i++)A.push(new Float64Array(m+10));
  for(let i=0;i<n;i++){const[x,y]=P[i];for(let j=0;j<n;j++)A[i][j]=U((x-P[j][0])**2+(y-P[j][1])**2)*1e-4;A[i][n]=A[n][i]=1;A[i][n+1]=A[n+1][i]=(x-836)/200;A[i][n+2]=A[n+2][i]=(y-560)/200;for(let k=0;k<5;k++){const d=P[i][2+k]||Z;A[i][m+k*2]=d[0];A[i][m+k*2+1]=d[1]}}
  for(let c=0;c<m;c++){let p=c;for(let r=c+1;r<m;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];for(let r=0;r<m;r++)if(r!==c){const f=A[r][c]/A[c][c];if(f)for(let k=c;k<m+10;k++)A[r][k]-=f*A[c][k]}}
  const W=k=>A.map((r,i)=>r[m+k]/r[i]),w=[...Array(10)].map((_,k)=>W(k));
  // how far the point x, y goes in every look. Nothing moves at the edge of the net, so it can't be seen
  return(x,y,o,at)=>{const e=ss(0,34,x-X0)*ss(0,34,X1-x)*ss(0,30,y-Y0)*ss(0,34,Y1-y);for(let k=0;k<10;k++)o[at+k]=w[k][n]+w[k][n+1]*(x-836)/200+w[k][n+2]*(y-560)/200;for(let j=0;j<n;j++){const u=U((x-P[j][0])**2+(y-P[j][1])**2)*1e-4;for(let k=0;k<10;k++)o[at+k]+=w[k][j]*u}for(let k=0;k<10;k++)o[at+k]*=e}};
const LIP=[[764,639],[790,649],[815,655],[840,658],[866,659],[892,654],[918,644],[944,630],[970,612]];

export class Huh{
  constructor(F){this.F=F;const q=F.p.P.all,g=q.mesh.geometry.attributes.uv.array,v=q.v;let a=0,b=0;for(let i=0;i<v.length;i+=2){if(v[i]>v[a])a=i;if(v[i+1]>v[b+1])b=i}const u0=g[0],v0=g[1],ku=(g[a]-u0)/(v[a]-v[0]),kv=(g[b+1]-v0)/(v[b+1]-v[1]);
    const at=solve(),B=this.B=new Float32Array(N*2),D=this.D=new Float32Array(N*10),uv=new Float32Array(N*2),ix=[];for(let j=0,i=0;j<=NY;j++)for(let k=0;k<=NX;k++,i++){const x=mix(X0,X1,k/NX),y=mix(Y0,Y1,j/NY);B[i*2]=x;B[i*2+1]=y;uv[i*2]=u0+(x-v[0])*ku;uv[i*2+1]=v0+(y-v[1])*kv;if(k<NX&&j<NY){const s=i+NX+1;ix.push(i,s,i+1,i+1,s,s+1)}}
    const G=new T.BufferGeometry;G.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));G.setAttribute('uv',new T.BufferAttribute(uv,2));G.setIndex(ix);const m=this.m=new T.Mesh(G,new T.MeshBasicMaterial({map:q.mesh.material.map,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,alphaTest:.02}));m.frustumCulled=false;m.renderOrder=201;m.visible=false;F.root.add(m);
    // where the lips meet
    const n=LIP.length;this.L=new Float32Array(n*2);this.LD=new Float32Array(n*10);LIP.forEach(([x,y],i)=>{this.L[i*2]=x;this.L[i*2+1]=y;at(x,y,this.LD,i*10)});const I=[];for(let i=1;i<n;i++)I.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1);const H=new T.BufferGeometry;H.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));H.setIndex(I);const l=this.l=new T.Mesh(H,new T.MeshBasicMaterial({color:0x32130d,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));l.frustumCulled=false;l.renderOrder=201.1;l.visible=false;F.root.add(l);
    this.s={flat:new Spring(0,10,.9),brow:new Spring(0,13,.55),gaze:new Spring(0,26,.9),wide:new Spring(0,12,.7)};this.up=new Spring(0,6,.8);this.tw=new Spring(0,7,.7);this.hd=new Spring(0,6,.75);this.mode='';this.t=0;this.at=at;this.n=0}
  // the net is worked out a few rows at a time, long before it is needed
  some(n){for(let e=Math.min(N,this.n+n*(NX+1)),B=this.B;this.n<e;this.n++)this.at(B[this.n*2],B[this.n*2+1],this.D,this.n*10)}
  // look: the pause. twelve: his line after it. still: one more check. Anything else and he is himself again
  go(mode){if(mode!==this.mode){this.mode=mode;this.t=0}}
  reset(){this.mode='';for(const k in this.s)this.s[k].snap(0);this.up.snap(0);this.tw.snap(0);this.hd.snap(0);this.m.visible=this.l.visible=false}
  get on(){return this.m.visible}
  // what the head does: [turn, sideways, down], and the glass: [up, turn]
  get head(){return[this.hd.x,this.hd.x*150,this.up.x*5]}
  get glass(){return[this.up.x,this.tw.x]}
  // before the drawing is bent: who looks where
  think(dt){if(this.n<N)this.some(this.mode?NY+1:6);const S=this.s,t=this.t+=dt,at=(...l)=>{let v=l[0];for(let i=1;i<l.length;i+=2)if(t>=l[i])v=l[i+1];return v},M=this.mode;
    if(M==='look'){S.gaze.t=at(0,.18,1,1.42,0,2.05,1,2.85,0);S.flat.t=at(0,.62,1);S.brow.t=at(0,.80,1,2.05,.45,2.85,1.1);S.wide.t=at(0,.62,.5,1.42,1,2.05,.3,2.85,1);this.up.t=at(0,.35,1);this.tw.t=at(0,.55,-.16,2.05,.17,2.9,0);this.hd.t=at(0,.30,.045,1.42,.01,2.05,-.06,2.85,.035)}
    else if(M==='twelve'){S.gaze.t=0;S.flat.t=1;S.brow.t=1.1;S.wide.t=1;this.up.t=.5;this.tw.t=0;this.hd.t=at(.035,.9,-.025)}
    else if(M==='still'){S.gaze.t=at(1,1.05,0);S.flat.t=1;S.brow.t=at(.4,1.05,1.1);S.wide.t=at(.3,1.05,1);this.up.t=1;this.tw.t=at(-.16,.6,.14);this.hd.t=at(.045,1.05,-.03)}
    else{S.gaze.t=S.flat.t=S.brow.t=S.wide.t=this.up.t=this.tw.t=this.hd.t=0}
    for(const k in S)S[k].step(dt);this.up.step(dt);this.tw.step(dt);this.hd.step(dt)}
  // after it: lay the net over the face
  show(o){const S=this.s,f=S.flat.x,k=[f,S.brow.x,S.gaze.x,S.wide.x,o*Math.max(0,f)],u=Math.abs(k[0])+Math.abs(k[1])+Math.abs(k[2])+Math.abs(k[3]),on=u>.012;this.m.visible=on;this.m.material.opacity=ss(.01,.16,u);this.l.visible=on&&f>.55;if(!on)return;const M=this.F.p.B.head.M,q=this.m.geometry.attributes.position,a=q.array,{B,D}=this;
    const put=(x,y,d,i,a,j,w)=>{for(let n=0;n<5;n++){x+=d[i+n*2]*k[n];y+=d[i+n*2+1]*k[n]}y+=w||0;a[j]=(M[0]*x+M[2]*y+M[4]-800)/1000;a[j+1]=(1600-(M[1]*x+M[3]*y+M[5]))/1000};
    for(let i=0;i<N;i++)put(B[i*2],B[i*2+1],D,i*10,a,i*3);q.needsUpdate=true;
    if(this.l.visible){const n=LIP.length,p=this.l.geometry.attributes.position;for(let i=0;i<n;i++){const w=(.7+2.3*Math.sin(Math.PI*i/(n-1)))*(1+.4*k[4]);put(this.L[i*2],this.L[i*2+1],this.LD,i*10,p.array,i*6,-w);put(this.L[i*2],this.L[i*2+1],this.LD,i*10,p.array,i*6+3,w)}p.needsUpdate=true;this.l.material.opacity=ss(.55,.95,f)*(1-ss(.10,.32,k[4]))}}
}
