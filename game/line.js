// One line for everything that can come later: the nearest first, a few at a time, and nothing while the first picture is still on its way.
const q=[];let n=0,shut=1,idle=[];
const run=()=>{while(!shut&&n<3&&q.length){let b=0;for(let i=1;i<q.length;i++)if(q[i].k<q[b].k)b=i;const j=q.splice(b,1)[0];n++;Promise.resolve().then(j.f).then(j.ok,j.no).finally(()=>{n--;run()})}if(!shut&&!n&&!q.length)for(const f of idle.splice(0))f()};
// k: how soon it is needed, about where in the park (metres). of: whose it is, so one run of the game can take its things back
export const later=(k,f,of)=>new Promise((ok,no)=>{q.push({k,f,of,ok,no});run()}),hold=()=>{shut=1},go=()=>{shut=0;run()},drop=of=>{for(let i=q.length;i--;)if(q[i].of===of)q.splice(i,1)},
  done=()=>new Promise(r=>{idle.push(r);run()});
// something didn't load: when to ask again. As soon as there is a connection, or in a few seconds if there seems to be one
export const again=()=>new Promise(r=>{addEventListener('online',()=>setTimeout(r,500),{once:true});setTimeout(r,navigator.onLine===false?60000:8000)});
