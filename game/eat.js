// Left standing, he has some cereal. Four paintings on one pair of legs; each melts into the next fast enough to read as one move.
//          painting, how long it stays
const LOOP=[[4,.7],[1,1.0],[2,.30],[3,.62],[4,2.7]],MELT=.13,IN=.30,OUT=.15,cl=(x,a,b)=>x<a?a:x>b?b:x;
export function makeEat(p,sfx){
  const F=[1,2,3,4].map(i=>p.P['f'+i]);let a=0,t=0,i=0,cur=4,old=0,m=1,on=0;p.root.visible=false;for(const q of p.parts)q.mesh.material.depthTest=false;
  return{p,get on(){return on},get busy(){return a>0},
    // go: he is standing there with nothing to do. Gives back how narrow the drawing is: getting the bowl out is the same quick turn as looking round
    step(dt,go,side){if(go&&!a){t=i=0;cur=4;old=0;m=1}a=cl(a+(go?dt/IN:-dt/OUT),0,1);on=a>.5?1:0;p.root.visible=!!on;if(!a)return 1;
      if(on){t+=dt;if(t>LOOP[i][1]){t=0;i=i>=4?1:i+1;old=cur;cur=LOOP[i][0];m=old===cur?1:0;if(cur===4)sfx('crunch')}m=Math.min(1,m+dt/MELT);
        // what he put down stands on the side he had it on
        if(side<0){p.B.poster.tx=-785;p.B.bag.tx=709}else p.B.poster.tx=p.B.bag.tx=0;
        const c=F[cur-1],o=F[old-1];F.forEach((q,k)=>{q.vis=q===c||q===o&&m<1;q.mesh.renderOrder=100.3+(q===c?.2:0);q.mesh.material.opacity=q===c?cl(m*2,0,1):cl(2-m*2,0,1)});
        // chewing: small nods that die down. Scooping: he leans in a little
        const B=p.B,q=cur===4&&t>.15?Math.exp(-(t-.15)*.55)*Math.sin((t-.15)*13):0;B.head.ty=q*2.6;B.head.r=q*.006+(cur===4?Math.sin(t*2)*.008:0);B.chest.ty=cur===1?Math.sin(Math.min(1,t/.9)*3.1416)*4:0;p.show()}
      return 1-.34*Math.sin(a*Math.PI)}}}
