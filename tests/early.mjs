// change outfit on the very first line, hear his bits, then the main talk picks up again. early.mjs out w h who [leave]
import fs from 'fs';let s=fs.readFileSync('/home/user/build/tools2/talk.mjs','utf8');const i=s.indexOf('const F=[];')+11,j=s.indexOf('await b.close()');
const[,,o,w,h,who,mode]=process.argv;process.argv=[process.argv[0],'x',o,w,h,'','26','6'];
s=s.slice(0,i)+`
await p.evaluate(async n=>{for(const c of g.crew)if(c.n!==n)c.done=1;const c=g.crew.find(c=>c.n===n);await g.S.prep([n,...(n==='dou'?['alt']:[])]);g.b.x=c.x-1.5;for(let k=0;k<160;k++)sim(1/60);draw()},'${who}');
const snap=async()=>{const f=out+'.'+F.length+'.jpg';await p.screenshot({path:f,type:'jpeg',quality:85});F.push(f)};await snap();
const R=await p.evaluate(async m=>{const R=[],T=()=>g.st.talk,c=T().c,L=()=>{const l=T()?.L[T().i];return l?(l[0]+': '+(l[1].slice?l[1].slice(0,46):l[1])):'-'};R.push('start '+L()+' | bar '+document.querySelector('#talk').innerText.replace(/\\n/g,' '));I.hit.c=1;sim(1/60);for(let k=0;k<110;k++)sim(1/60);R.push('after C '+L()+' want '+c.want+' hey '+g.st.hey);
 if(m==='leave'){I.hit.x=1;for(let k=0;k<30;k++)sim(1/60);R.push('left; talk '+!!T()+' hey '+g.st.hey+' look '+c.look);I.hit.b=1;for(let k=0;k<160;k++)sim(1/60);R.push('back in '+L())}
 globalThis.R=R;globalThis.L_=L;return R},'${mode||''}');await p.evaluate(()=>draw());await snap();
for(let k=0;k<26;k++){const e=await p.evaluate(()=>{const T=g.st.talk;if(!T||T.ask){R.push('end ask='+!!T?.ask+' hey '+g.st.hey+' over '+g.crew.find(c=>c.n===(T?.c?.n))?.over);return 1}T.t=99;for(let k=0;k<50;k++)sim(1/60);R.push(L_()+(g.S.gag&&g.S.shot==='g'?' ['+g.S.gag+']':' ['+(g.S.cur?.n||'')+']')+' hey '+g.st.hey);draw()});if(e)break;if(k%2===0)await snap()}
console.log((await p.evaluate(()=>R)).join('\\n'));`+s.slice(j);
fs.writeFileSync('/tmp/s/early_run_'+who+(mode||'')+w+'.mjs',s);await import('/tmp/s/early_run_'+who+(mode||'')+w+'.mjs');
