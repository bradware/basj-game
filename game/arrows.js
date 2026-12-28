// Arrow keys on the screens with buttons: the highlight goes to the nearest button in that direction, and the opposite arrow goes back to where it came from.
// The first press only shows where you are: on the main button. The mouse takes the highlight away again.
const D={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},B=document.body.classList;let from=null;
export const keys=()=>B.contains('kb'),off=()=>{if(!keys())return;B.remove('kb');from=null;document.activeElement?.blur?.()};
addEventListener('pointermove',e=>{if(e.movementX||e.movementY)off()},{passive:true});addEventListener('pointerdown',off,{capture:true,passive:true});
const seen=b=>b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden';
export function arrows(e,list,main){const d=D[e.key];if(!d)return 0;e.preventDefault();/* still held down from walking */if(e.repeat)return 1;const L=[...list].filter(seen),a=document.activeElement;if(!L.length)return 1;const go=b=>{b.focus({preventScroll:true});return b};
  if(!keys()||!L.includes(a)){B.add('kb');from=null;return go(L.includes(a)?a:main||L[0])}
  if(from&&from.d[0]===-d[0]&&from.d[1]===-d[1]&&L.includes(from.b)){const b=from.b;from={b:a,d};return go(b)}
  // from the Brads it is down to Play, whoever is picked
  if(d[1]>0&&main&&a.closest('.who')){from={b:a,d};return go(main)}
  const r=a.getBoundingClientRect(),h=d[0]!==0,s=h?d[0]:d[1],lo=h?'left':'top',hi=h?'right':'bottom',pl=h?'top':'left',ph=h?'bottom':'right';let best=null,bs=1e9;
  for(const b of L){if(b===a)continue;const q=b.getBoundingClientRect(),gap=s>0?q[lo]-r[hi]:r[lo]-q[hi];if(gap<-6)continue;const side=Math.max(0,q[pl]-r[ph],r[pl]-q[ph]),off=Math.abs((q[pl]+q[ph])-(r[pl]+r[ph]))/2,v=Math.max(0,gap)+off*.3+side*1.5+(side>0?3000:0);if(v<bs){bs=v;best=b}}
  if(!best)return 1;const w=best.closest('.who');if(w&&!w.contains(a))best=w.querySelector('[aria-pressed=true]')||best;from={b:a,d};return go(best)}
