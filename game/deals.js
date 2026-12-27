// Two jokes that look like every phone game: BASJ Premium and a donation to the GOP. Nobody can pay for anything here:
// there is no form, no link and no price that does something, and both say so.
const CROWN='<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M3 26L1 6l10 8L20 2l9 12 10-8-2 20z" fill="#ffc94d" stroke="#221619" stroke-width="3" stroke-linejoin="round"/></svg>';
const SLICE='<svg viewBox="0 0 120 74" aria-hidden="true"><path d="M4 12h112a56 56 0 0 1-112 0z" fill="#f08a1a" stroke="#221619" stroke-width="5" stroke-linejoin="round"/><path d="M13 14h94a47 47 0 0 1-94 0z" fill="#fbe3b0"/><path d="M20 18h22l12 32a41 41 0 0 1-34-32zM48 18h24L60 50zM78 18h22a41 41 0 0 1-34 32z" fill="#f7a52c"/></svg>';
export function makeDeals({root,hud,I,A,ui,touch,game,quiet}){
  const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n},box=el('div');box.id='deal';box.hidden=true;root.append(box);
  const pill=el('button');pill.id='prem';pill.hidden=true;pill.innerHTML=CROWN;pill.append(el('span','','Go Premium'));if(!touch){const k=el('kbd','','P');pill.append(k)}root.append(pill);let on=null,t0=0,mini=0,back=null;
  const shut=()=>{if(!on)return;on=null;box.hidden=true;document.body.classList.remove('deal');I.pause=0;back?.focus?.({preventScroll:true});document.activeElement?.blur?.()};
  // one card: a picture, a few words, buttons. Taps in the first half second belong to the game, not to the card
  const card=(id,q)=>{const first=!on;on=id;box.className=id;box.replaceChildren();const c=el('div','box');c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label',q.h);const x=el('button','x');x.setAttribute('aria-label','Close');x.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>';x.onclick=()=>{if(performance.now()-t0>=450)box.no?.()};c.append(x);if(q.art){const a=el('div','art');a.innerHTML=q.art;c.append(a)}c.append(el('h2','',q.h));if(q.price)c.append(el('div','price',q.price));for(const p of q.p||[])c.append(el('p','',p));if(q.list){const u=el('ul');for(const l of q.list)u.append(el('li','',l));c.append(u)}
    const main=()=>c.querySelector('[data-main]');if(q.amt){const r=el('div','amt');q.amt.forEach(n=>{const b=el('button','',n);b.onclick=()=>{if(performance.now()-t0<450)return;q.pay()};if(!main()&&!r.firstChild)b.dataset.main=1;r.append(b)});c.append(r)}const g=el('div','go');q.b.forEach(([n,f],i)=>{const b=el('button','',n);b.onclick=()=>{if(performance.now()-t0<450)return;f()};if(!i&&!main())b.dataset.main=1;if(q.amt)b.className='quiet';g.append(b)});c.append(g);if(q.fine)c.append(el('small','',q.fine));box.append(c);t0=first?performance.now():performance.now()-250;q.no&&(box.no=q.no);
    if(first){quiet();game()?.card?.();I.pause=1;box.hidden=false;document.body.classList.add('deal');A.hit('egg')}box.querySelector('[data-main]').focus({preventScroll:true})};
  const D={
    get open(){return!!on},
    // one more orange
    offer(k){clearTimeout(mini);pill.hidden=!k;pill.classList.remove('mini');if(k){A.hit('pop');mini=setTimeout(()=>pill.classList.add('mini'),14000)}},
    premium(){if(on||pill.hidden)return;card('gold',{h:'BASJ Premium',price:'$49.99',art:CROWN+SLICE,list:['One (1) more orange','The ads stay','Ryan stays','A tiny crown'],fine:'This is a joke. There is no way to pay for this.',no:shut,b:[['Get one orange',D.paid],['I’m good',shut]]})},
    paid(){card('gold',{h:'Payment failed.',art:SLICE,p:['We never asked for your card.','No money was taken. Take the orange.'],no:D.took,b:[['Take the orange',D.took]]})},
    took(){shut();D.offer(0);hud.classList.add('rich');if(!hud.querySelector('.crown')){const s=el('i','crown');s.innerHTML=CROWN;hud.append(s)}game().gift();ui.hint('+1 orange. You feel the same.',5)},
    // somewhere around halfway: a text from a party that never stops texting, and is broke
    donate(who='Brad'){if(on)return;D.who=who;card('vote',{h:`${who}. The GOP needs your help.`,art:'<b>GOP</b><i>FINAL NOTICE</i>',p:['We’re $11 short on rent for the elephant.','This is your 14th final notice.'],amt:['$25','$50','$5,000'],pay:D.pay,fine:'This is a joke. It isn’t from the real GOP, and there’s no way to pay.',no:D.saw,b:[['Stop texting me',D.saw]]})},
    pay(){card('vote',{h:'Payment failed.',art:'<b>GOP</b><i>SO CLOSE</i>',p:['This is a video game.','The elephant says thanks anyway.'],fine:'Really. No money was taken.',no:D.done,b:[['Back to the game',D.done]]})},
    // he closed it. They noticed
    saw(){card('vote',{h:`${D.who}, we saw you close that.`,art:'<b>GOP</b><i>FINAL FINAL NOTICE</i>',p:['So did the elephant. He’s packing his things.'],amt:['Fine. $1'],pay:D.pay,fine:'This is a joke. It isn’t from the real GOP, and there’s no way to pay.',no:D.no,b:[['Close it again',D.no]]})},
    done(){shut();game().vote(1);ui.hint('You are now on every list.',5)},
    no(){shut();game().vote(0);ui.hint('You are unsubscribed. They’ll text you tonight.',5)},
    key(k,e){if(k==='x'){e.preventDefault();box.no?.()}else if((k==='a'||k==='b')&&e.target.tagName!=='BUTTON'){e.preventDefault();box.querySelector('[data-main]')?.click()}else if(e.key!=='Tab'&&!(e.target.tagName==='BUTTON'&&(k==='a'||k==='b')))e.preventDefault()},
    reset(){shut();D.offer(0);hud.classList.remove('rich');hud.querySelector('.crown')?.remove()}};
  pill.onclick=()=>{pill.blur();D.premium()};return D}
