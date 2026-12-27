const HZ=380;
// A flat drawing cut into parts, bent by bones. Feet are planted on the ground and the legs reach for them.
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export class Spring{constructor(x=0,w=10,z=.8){this.x=this.t=x;this.v=0;this.w=w;this.z=z}step(dt){for(let n=Math.ceil(dt/.01),h=dt/n;n--;){this.v+=((this.t-this.x)*this.w*this.w-2*this.z*this.w*this.v)*h;this.x+=this.v*h}return this.x}snap(v){this.x=this.t=v;this.v=0}}
// affine [a,b,c,d,e,f]: x'=a x+c y+e
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
export const ap=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
export const scaleAt=y=>(y-HZ)/330*500;          // height of a grown man in plate pixels when he stands at y
export class Puppet{
  constructor(st,meta,img){this.st=st;this.m=meta;this.tex=st.tex(img);this.b=meta.bones.map(b=>({...b,r:0,sx:1,sy:1,tx:0,ty:0,M:null}));this.B={};this.b.forEach(b=>this.B[b.n]=b);
    this.parts=meta.parts.map(p=>{const v=new Float32Array(p.v);return{n:p.n,v,o:new Float32Array(v.length),b:p.b,w:p.w,mesh:st.mesh(v,new Float32Array(p.uv),new Uint16Array(p.i)),vis:true,warp:p.h}});this.P={};this.parts.forEach(p=>this.P[p.n]=p);this.warps=meta.warps||[];this.W=this.warps.map(()=>[0,0])}
  solve(R){for(const b of this.b){const c=Math.cos(b.r),s=Math.sin(b.r),x=b.x+b.tx,y=b.y+b.ty,L=[c*b.sx,s*b.sx,-s*b.sy,c*b.sy,0,0];L[4]=x-(L[0]*b.x+L[2]*b.y);L[5]=y-(L[1]*b.x+L[3]*b.y);b.M=mul(b.p<0?R:this.b[b.p].M,L)}}
  skin(){for(const p of this.parts){if(!p.vis)continue;const{v,o,b,w,warp}=p;for(let i=0,k=0;i<v.length;i+=2,k+=3){let x=v[i],y=v[i+1];if(warp)for(let h=0;h<this.W.length;h++){const q=warp[h][k/3];if(q){x+=q*this.W[h][0];y+=q*this.W[h][1]}}
    let X=0,Y=0;for(let j=0;j<3;j++){const q=w[k+j];if(!q)break;const M=this.b[b[k+j]].M;X+=q*(M[0]*x+M[2]*y+M[4]);Y+=q*(M[1]*x+M[3]*y+M[5])}o[i]=X;o[i+1]=Y}}}
  // two bones towards a target given in the parent's space; bend is the side the knee goes, fore how much the leg shortens instead of bending
  reach(a,b,e,tx,ty,bend,fore=.35){const A=this.B[a],C=this.B[b],E=this.B[e],l1=Math.hypot(C.x-A.x,C.y-A.y),l2=Math.hypot(E.x-C.x,E.y-C.y),dx=tx-A.x-A.tx,dy=ty-A.y-A.ty;let D=Math.hypot(dx,dy);const L=(l1+l2)*.999;let k=1;if(D>L)k=Math.min(D/L,1.06);else k=mix(1,Math.max(.72,D/L),fore);const a1=l1*k,a2=l2*k;D=Math.min(D,(a1+a2)*.9995);
    const c=clamp((a1*a1+D*D-a2*a2)/(2*a1*D),-1,1),th=Math.atan2(dy,dx)-bend*Math.acos(c),kx=Math.cos(th)*a1,ky=Math.sin(th)*a1,th2=Math.atan2(dy-ky,dx-kx);const r1=Math.atan2(C.y-A.y,C.x-A.x),r2=Math.atan2(E.y-C.y,E.x-C.x);A.r=th-r1;A.sy=k;C.r=th2-r2-A.r;C.sy=1;C.sx=1/Math.sqrt(k);C.tx=C.ty=0;return A.r+C.r}
  // a leg seen from behind or in front: it shortens, mostly in the shin, instead of bending
  fold(a,b,e,tx,ty,knee){const A=this.B[a],C=this.B[b],E=this.B[e],l1=Math.hypot(C.x-A.x,C.y-A.y),l2=Math.hypot(E.x-C.x,E.y-C.y),dx=tx-A.x-A.tx,dy=ty-A.y-A.ty,D=Math.hypot(dx,dy),q=clamp(D/(l1+l2),.3,1.07),k1=q>1?q:mix(1,q,.45),k2=Math.max(.3,(D-l1*k1)/l2),th=Math.atan2(dy,dx),off=knee*(1-Math.min(1,q))*l1,kx=dx*(l1*k1/D)-Math.sin(th)*off,ky=dy*(l1*k1/D)+Math.cos(th)*off;
    const r1=Math.atan2(C.y-A.y,C.x-A.x),r2=Math.atan2(E.y-C.y,E.x-C.x),t1=Math.atan2(ky,kx),t2=Math.atan2(dy-ky,dx-kx);A.r=t1-r1;A.sy=Math.hypot(kx,ky)/l1;C.r=t2-r2-A.r;C.sy=Math.hypot(dx-kx,dy-ky)/l2/A.sy;C.sx=1;C.tx=C.ty=0;return A.r+C.r}
  draw(o){for(const p of this.order||this.parts)if(p.vis){this.st.move(p.mesh,p.o);this.st.draw(p.mesh,this.tex,o)}}
  // flat shadow: same drawing, laid on the ground
  shadow(X,Y,sx=.62,sy=-.20){for(const p of this.parts)if(p.vis&&p.n!=='ground'){const o=p.o,q=p.s??=new Float32Array(o.length);for(let i=0;i<o.length;i+=2){const h=Y-o[i+1];q[i]=o[i]+h*sx;q[i+1]=Y-h*sy-(o[i]-X)*.0}this.st.move(p.mesh,q);this.st.draw(p.mesh,this.tex,{mode:2,a:[0,0,0,1]})}}
}
export class Walker{
  constructor(pup,o={}){this.p=pup;this.x=o.x||0;this.y=o.y||600;this.flip=o.flip||1;this.h=o.h||1;this.vx=0;this.vy=0;this.gx=0;this.gy=0;this.ph=0;this.t=Math.random()*9;this.m=new Spring(0,8,1);this.lean=new Spring(0,7,.7);this.head=new Spring(0,9,.6);this.bagS=new Spring(0,7,.16);this.hop=new Spring(0,14,.5);this.turn=1;this.o=o;this.max=o.speed||150;
    this.f=['L','R'].map(s=>({s,x:0,y:0,st:true,lift:0,pitch:0,fx:0,fy:0,k:0}));this.wear(pup);this.plant()}
  // put on another drawing of the same person; the feet stay where they are
  wear(pup){this.p=pup;const B=pup.B;for(const f of this.f){f.rx=B['ft'+f.s].x-pup.m.cx;f.ry=B['ft'+f.s].y-pup.m.foot;for(const v of'su')if(pup.P['shoe'+f.s+v])pup.P['shoe'+f.s+v].vis=false;pup.P['shoe'+f.s].vis=true}}
  get S(){return scaleAt(this.y)*this.h/this.p.m.h}
  plant(){for(const f of this.f){f.x=this.x+f.rx*this.S*this.flip*(this.o.narrow||1);f.y=this.y+f.ry*this.S*(this.o.dy??1);f.st=true;f.lift=0;f.pitch=0}}
  step(dt){const p=this.p,B=p.B,S=this.S;this.t+=dt;const a=1-Math.exp(-7*dt);const pvx=this.vx;this.vx+=(this.gx-this.vx)*a;this.vy+=(this.gy-this.vy)*a;this.x+=this.vx*dt;this.y+=this.vy*dt;
    const sp=Math.hypot(this.vx,this.vy*2.2)/S,go=sp>40;this.m.t=clamp(sp/420,0,1);const m=clamp(this.m.step(dt),0,1.2);     // speed in the drawing's own pixels
    const bk=p.m.back,away=clamp((Math.abs(this.vy)*2.2/Math.max(1,Math.hypot(this.vx,this.vy*2.2))-.55)/.3,0,1);this.away=away;const stride=mix(240,600,clamp(sp/1000,0,1)),rate=Math.max(sp/(stride*2),go?.85:0);if(go||this.f.some(f=>!f.st))this.ph+=dt*Math.max(rate,1.0);const D=.60;   // share of the cycle a foot is down
    this.f.forEach((f,i)=>{if(this.o.free===f.s){f.st=true;return}const q=((this.ph+(i?.5:0))%1+1)%1,hx=this.x+f.rx*S*this.flip*mix(1,bk?.62:.45,Math.min(1,m)),hy=this.y+f.ry*S*mix(1,.4,Math.min(1,m));
      if(f.st){if(q>=D&&(go||Math.hypot(f.x-hx,f.y-hy)>10*S)&&!(!go&&this.f[1-i].st===false)){f.st=false;f.fx=f.x;f.fy=f.y;f.u=0;const P=p.P['shoe'+f.s+'s'];if(P){const side=go&&!bk&&Math.abs(this.vx)>Math.abs(this.vy)*1.6;P.vis=side;p.P['shoe'+f.s].vis=!side}}
        f.pitch+=((go&&q>D-.16?ss(D-.16,D,q)*.42*m:0)-f.pitch)*(1-Math.exp(-22*dt));f.lift+=(0-f.lift)*(1-Math.exp(-30*dt))}
      if(!f.st){const T=(1-D)/Math.max(rate,1.0);f.u=Math.min(1,f.u+dt/T);const e=ss(0,1,f.u),left=(1-f.u)*T,ahead=left+(go?D/Math.max(rate,1.0)*.5:0);const X=hx+this.vx*ahead,Y=hy+this.vy*ahead;f.x=mix(f.fx,X,e);f.y=mix(f.fy,Y,e);f.lift=Math.sin(Math.PI*Math.pow(f.u,.8))*mix(16,92,Math.min(1,m))*S;f.pitch=mix(.55,-.20,ss(0,.7,f.u))*m;if(f.u>=1){f.st=true;f.lift=0;this.onstep?.()}}});
    // from behind, a shoe tips up and shows its sole: heel first while the toe is still down, then flat again before it lands
    if(bk)for(const f of this.f){const q=((this.ph+(f.s==='R'?.5:0))%1+1)%1,want=!go&&f.st?0:f.st?ss(D-.17,D,q)*.55:f.u<.3?mix(.55,1,ss(0,.3,f.u)):1-ss(.32,.80,f.u);f.k+=(want*Math.min(1,m*1.15)-f.k)*(1-Math.exp(-34*dt));const up=f.k>.12,a=p.P['shoe'+f.s],b=p.P['shoe'+f.s+'u'],h=B['ft'+f.s];a.vis=!up;b.vis=up;h.sy=up?mix(.42,.94,ss(.12,1,f.k)):1-f.k*.5;f.heel=up?Math.max(0,h.sy*292-137):0}
    const c=Math.cos(this.ph*4*Math.PI),bob=(1-c)*.5,dir=-1;     // two dips a cycle; everyone is drawn facing left, so knees go left
    this.lean.t=clamp(this.vx*this.flip/S/9000,-.05,.05);this.lean.step(dt);
    B.hips.ty=mix(0,(bk||away>.6?26:18)-26*bob,m)+Math.sin(this.t*1.7)*1.2;B.hips.tx=Math.sin(this.ph*2*Math.PI)*7*m;B.hips.r=Math.sin(this.ph*2*Math.PI)*.022*m;
    B.chest.r=this.lean.x-Math.sin(this.ph*2*Math.PI+.35)*.040*m;B.chest.sy=1+Math.sin(this.t*1.7)*.0045+Math.cos(this.ph*4*Math.PI+.7)*.006*m;B.chest.ty=Math.sin(this.t*1.7)*-1.5;
    this.head.t=-B.chest.r*.7+Math.sin(this.ph*2*Math.PI-.5)*.025*m+Math.sin(this.t*.8)*.012+(this.nod||0);this.head.step(dt);if(B.head){B.head.r=this.head.x;B.head.ty=Math.cos(this.ph*4*Math.PI-1.0)*3*m}
    if(B.bag){const ax=(this.vx-pvx)/Math.max(dt,.001)/S*this.flip;this.bagS.t=clamp(-ax*.00012,-.2,.2)-Math.sin(this.ph*2*Math.PI)*.07*m-B.chest.r;this.bagS.step(dt);B.bag.r=this.bagS.x}
    if(B.armR)B.armR.ty=Math.cos(this.ph*4*Math.PI+.9)*4*m+Math.sin(this.t*1.7+.6)*1.5;if(B.armL)B.armL.ty=Math.cos(this.ph*4*Math.PI+1.2)*3*m;
    this.extra?.(dt);
    // place the drawing, then let the legs find the feet
    const F=this.flip*this.turn,par=this.st?null:this.p.st.par(this.x,this.y);const[X,Y,k]=par,s=S*k;this.X=X;this.Y=Y;this.s=s;const R=[s*F,0,0,s,X-p.m.cx*s*F,Y-p.m.foot*s];
    const hipM=(()=>{const b=B.hips,c=Math.cos(b.r),n=Math.sin(b.r);return[b.x+b.tx,b.y+b.ty,c,n]})();
    for(const f of this.f){if(this.o.free===f.s)continue;const lx=(f.x-this.x)/S*this.flip+p.m.cx,ly=(f.y-f.lift*(bk?.55:1)-this.y)/S+p.m.foot-(bk?f.heel:0);const h=B['ft'+f.s],px=lx-Math.sin(f.pitch)*-0,py=ly-Math.abs(Math.sin(f.pitch))*38;const qx=px-hipM[0],qy=py-hipM[1],tx=B.hips.x+qx*hipM[2]+qy*hipM[3],ty=B.hips.y-qx*hipM[3]+qy*hipM[2];if(bk){const r=p.fold('th'+f.s,'sh'+f.s,'ft'+f.s,tx,ty,f.s==='L'?.10:-.10);h.r=-r-B.hips.r;const Q=B['sh'+f.s].sy*B['th'+f.s].sy;h.sy/=Q;continue}const r=p.reach('th'+f.s,'sh'+f.s,'ft'+f.s,tx,ty,dir*(this.o.knee||1),mix(this.o.fore??.35,.93,away));h.r=-r-B.hips.r+f.pitch*dir*(1-away*.8)}
    p.solve(R);p.skin()}
  at(x,y){return ap(this.p.b[0].M,x,y)}
}

// Someone who can walk anywhere: front drawing, its twin with the logo painted backwards (flipped, it reads right), and the back drawing.
// Changing direction is a quick paper turn.
export class Actor extends Walker{
  put(n){this.now=this.want=n;this.tw=1;const p=n==='l'?this.v.l:n==='r'?this.v.r:this.v.b;this.flip=n==='r'||n==='bl'?-1:1;if(p!==this.p)this.wear(p);this.plant()}
  constructor(v,o={}){super(v.l,o);this.v=v;this.now='l';this.want='l';this.tw=1}
  get face(){return this.now}
  look(to){this.want=to}
  step(dt){const sp=Math.hypot(this.gx,this.gy*2.2);if(sp>20){const a=Math.abs(this.gx),b=this.gy*2.2,R=this.want==='r'||this.want==='br',right=a>30?this.gx>0:R;const bk=b<0&&-b>a*(this.want[0]==='b'?.55:.85);this.want=bk?(right?'br':'bl'):(right?'r':'l')}
    if(this.want!==this.now){this.tw-=dt/.075;if(this.tw<=.08){this.tw=.08;this.now=this.want;const n=this.now,p=n==='l'?this.v.l:n==='r'?this.v.r:this.v.b;this.flip=n==='r'||n==='bl'?-1:1;const o=this.p;if(p!==o){this.wear(p);for(const b in o.B)if(p.B[b])Object.assign(p.B[b],{r:0,sx:1,sy:1,tx:0,ty:0})}for(const f of this.f)if(f.st){f.pitch=0}}}
    else this.tw=Math.min(1,this.tw+dt/.10);
    this.turn=ss(0,1,this.tw)*.94+.06;super.step(dt);
    if(this.p.m.back){const F=this.f[0].y-this.f[1].y,a=this.p.parts,L=F>0;if(this._l!==L||this._p!==this.p){this._l=L;this._p=this.p;const g=s=>a.filter(p=>/^(leg|shoe)/.test(p.n)&&p.n.includes(s,3)&&(p.n.replace(/^(leg|shoe)/,'')[0]===s));const l=[...g(L?'R':'L'),...g(L?'L':'R')];this.p.order=[...a.filter(p=>p.n==='bag'),...l,...a.filter(p=>p.n!=='bag'&&!/^(leg|shoe)/.test(p.n))]}}}
}
