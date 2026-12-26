/* Лічильник відвідувань KyivLot. Шле лише: випадковий номер браузера, звідки прийшли, тип пристрою і дії на сайті.
   Імен, телефонів та IP тут немає. Цифри видно в /admin → «Візити». Пристрої, де входили в адмінку, не рахуються (kl-me).
   Мітка джерела в посиланні: https://kyivlot.github.io/?ig (або ?tt ?tg ?fb ?olx ?shafa ?viber ?card), також utm_source. */
(()=>{
let API='https://script.google.com/macros/s/AKfycbymWbNse1o5w9imCu_d9KBuB0wJ6IGb-VgTw-JOiPOG_YpTLAEYbZfX6SA0Ufovjq-y1A/exec';
window.KLH=()=>{};
const q=new URLSearchParams(location.search),local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname),ua=navigator.userAgent;
if(local){API=q.get('api');if(!API)return}
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
if(ls.get('kl-me')||(navigator.webdriver&&!local)||/bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit/i.test(ua.replace(/cubot/i,'')))return;

/* звідки прийшли */
const TAGS=['ig','tt','tg','fb','olx','shafa','viber','card'];
const NAMES={instagram:'ig',tiktok:'tt',telegram:'tg',facebook:'fb',threads:'th',youtube:'yt'};
function source(){
 const u=(q.get('utm_source')||'').toLowerCase().replace(/[^a-z0-9._-]/g,'').slice(0,20);if(u)return NAMES[u]||u;
 const t=TAGS.find(k=>q.has(k));if(t)return t;
 let h='';try{const r=new URL(document.referrer);h=r.hostname.toLowerCase()}catch(e){}
 if(h===location.hostname)h='';
 const M=[[/instagram/,'ig'],[/tiktok|musical/,'tt'],[/telegram|^t\.me$/,'tg'],[/threads/,'th'],[/facebook|^fb\.|messenger|^m\.me$/,'fb'],[/olx\./,'olx'],[/shafa\./,'shafa'],[/viber/,'viber'],[/youtube|youtu\.be/,'yt'],[/google\.|googlequicksearch/,'google'],[/bing\.|duckduckgo|yahoo\.|ecosia/,'search']];
 for(const [r,n] of M)if(r.test(h))return n;
 if(/Instagram/.test(ua))return'ig';if(/musical_ly|BytedanceWebview|TikTok/i.test(ua))return'tt';if(/FBAN|FBAV/.test(ua))return'fb';if(/Telegram/i.test(ua))return'tg';if(/Viber/i.test(ua))return'viber';
 return h.replace(/^www\./,'').replace(/[^a-z0-9.-]/g,'').slice(0,40)||'direct'}
const src=source();
/* прибираємо ?ig з адреси, щоб скопійоване посилання не рахувалось як Instagram */
if(TAGS.some(k=>q.has(k))){const s=location.search.slice(1).split('&').filter(p=>!TAGS.includes(p.split('=')[0])).join('&');try{history.replaceState(history.state,'',location.pathname+(s?'?'+s:'')+location.hash)}catch(e){}}

const rnd=()=>Math.random().toString(36).slice(2,12).padEnd(10,'0');
let vid=ls.get('kl-v'),isNew=0;if(!/^[a-z0-9]{10}$/.test(vid||'')){vid=rnd();isNew=1;ls.set('kl-v',vid)}
/* візит = поки між діями менше 30 хв і джерело те саме */
let S=null;const save=()=>{S.t=Date.now();ls.set('kl-s',JSON.stringify(S))};
function visit(sr){try{S=JSON.parse(ls.get('kl-s')||'null')}catch(e){S=null}
 if(S&&Array.isArray(S.seen)&&Date.now()-S.t<18e5&&(sr==='direct'||sr===S.src)){save();return}
 S={src:sr,seen:[],t:0};save();queue.push('v')}
const dev=/iPad|Tablet/i.test(ua)||(/Android/i.test(ua)&&!/Mobile/i.test(ua))?'t':/Mobi|iPhone|Android/i.test(ua)?'m':'d';
let queue=[],tm=0;
function flush(){clearTimeout(tm);tm=0;if(!queue.length)return;
 const p=new URLSearchParams({h:1,v:vid,n:isNew,s:S.src,d:dev,e:queue.splice(0,40).join(' ')});isNew=0;
 fetch(API+'?'+p,{mode:'no-cors',keepalive:true,credentials:'omit'}).catch(()=>{})}
/* події: v візит, l101 відкрив лот, c101 у кошик, f оформлення, o замовлення, t Telegram, p дзвінок. Кожна раз за візит */
window.KLH=e=>{if(Date.now()-S.t>18e5)visit('direct');if(!/^(l\d+|c\d+|[fotp])$/.test(e)||S.seen.includes(e))return;S.seen.push(e);save();queue.push(e);if(!tm)tm=setTimeout(flush,2500)};
visit(src);if(queue.length)tm=setTimeout(flush,2500);
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');
 if(/^https:\/\/t\.me\/POPURKA/i.test(h))KLH('t');else if(/^tel:/.test(h))KLH('p')},true);
const m=location.pathname.match(/\/lot\/(\d+)/);if(m)KLH('l'+m[1]);
})();
