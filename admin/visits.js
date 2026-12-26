/* Вкладка «Візити»: цифри лічильника hit.js. Записи віддає бот замовлень (Code.gs v7, лист «Візити» в таблиці замовлень).
   Ключ рахується з токена GitHub, на сайті лежить тільки його відбиток admin/stats.json, тож без входу в адмінку цифр не видно. */
window.KLVISITS=(()=>{
'use strict';
let API='https://script.google.com/macros/s/AKfycbymWbNse1o5w9imCu_d9KBuB0wJ6IGb-VgTw-JOiPOG_YpTLAEYbZfX6SA0Ufovjq-y1A/exec';
if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname))API=new URLSearchParams(location.search).get('api')||API;
const SRC={ig:'Instagram',tt:'TikTok',tg:'Telegram',fb:'Facebook',th:'Threads',yt:'YouTube',olx:'OLX',shafa:'Shafa',viber:'Viber',card:'Візитка',google:'Google',search:'Інші пошуковики',direct:'Напряму або невідомо'};
const DEV={m:'телефон',t:'планшет',d:"комп'ютер"},PER=[[1,'Сьогодні'],[7,'7 днів'],[30,'30 днів'],[90,'90 днів']];
const CSS=`.vT{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--line);border:1px solid var(--line);margin:14px 0}.vT div{background:var(--bg);padding:12px}.vT b{display:block;font:700 26px/1.1 Arial}.vT span{font-size:12px;color:var(--dim)}
.vC{display:flex;align-items:flex-end;gap:2px;height:130px;border-bottom:1px solid var(--line);margin-top:26px;position:relative}.vC button{flex:1;min-width:0;height:100%;padding:0;border:0;display:flex;align-items:flex-end;justify-content:center}.vC i{display:block;width:100%;max-width:24px;background:var(--acc);border-radius:4px 4px 0 0!important}.vC button:hover i,.vC button:focus-visible i{background:var(--ink)}.vC button:focus-visible{outline:1px solid var(--dim)}
.vX{display:flex;justify-content:space-between;font-size:12px;color:var(--dim);margin:4px 0 0}.vS{font-size:13px;color:var(--dim);min-height:1.4em;margin:12px 0 -14px}
.vL{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:9px 0;border-bottom:1px solid var(--line);font-size:15px}.vL em{grid-column:1/-1;height:4px;background:var(--acc);border-radius:0 2px 2px 0!important}.vL small{color:var(--dim)}
.vR{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}.vR img{width:44px;height:44px;object-fit:contain;background:#eeeae2}.vR small{color:var(--dim);display:block}
.vF{padding:9px 0;border-bottom:1px solid var(--line);font-size:14px}.vF small{color:var(--dim)}#tVisits h4{margin-top:26px}#vPer button{flex:1;padding:9px 6px;font-size:13px}#tVisits>.err{margin:14px 0}`;
const el=document.createElement('style');el.textContent=CSS;document.head.appendChild(el);
let X,rows=null,per=7,at=0,run=0,tm=0,msg='';
const box=()=>document.getElementById('tVisits');
const F=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit'});
const T=new Intl.DateTimeFormat('uk-UA',{timeZone:'Europe/Kyiv',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const day=t=>F.format(t),dm=k=>k.slice(8)+'.'+k.slice(5,7);
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
/* останні n календарних днів за Києвом, від найстаршого */
function days(n,now=Date.now()){const [y,m,d]=day(now).split('-').map(Number);return Array.from({length:n},(_,i)=>new Date(Date.UTC(y,m-1,d-(n-1-i))).toISOString().slice(0,10))}
/* один візит = рядок з «v» і все, що той самий відвідувач робив до наступного «v» */
function visitsOf(R){const last={},V=[];for(const [t,v,n,s,d,e] of [...R].sort((a,b)=>a[0]-b[0])){const a=e.split(' ');let x=last[v];
  if(!x||a.includes('v')){x=last[v]={t,v,isNew:!!n,s,d,ev:[]};V.push(x)}a.forEach(k=>{if(k!=='v'&&!x.ev.includes(k))x.ev.push(k)})}return V}
function calc(R,n,now){const D=days(n,now),set=new Set(D),V=visitsOf(R).filter(x=>set.has(x.day=day(x.t)));
 const uniq=a=>new Set(a.map(x=>x.v)).size,has=r=>V.filter(x=>x.ev.some(e=>r.test(e))).length;
 const by=k=>{const m={};V.forEach(x=>(m[x[k]]=m[x[k]]||[]).push(x));return m},dd=by('day');
 const L={};V.forEach(x=>x.ev.forEach(e=>{const m=e.match(/^([lc])(\d+)$/);if(m){const o=L[m[2]]=L[m[2]]||{l:0,c:0};o[m[1]]++}}));
 return{V,people:uniq(V),visits:V.length,lot:has(/^l/),cart:has(/^c/),form:has(/^f$/),msg:has(/^[tp]$/),order:has(/^o$/),
  chart:D.map(k=>({k,n:uniq(dd[k]||[]),v:(dd[k]||[]).length})),src:Object.entries(by('s')).map(([k,a])=>({k,n:a.length,o:a.filter(x=>x.ev.some(e=>/^[tpo]$/.test(e))).length})).sort((a,b)=>b.n-a.n),
  lots:Object.entries(L).map(([id,o])=>({id:+id,...o})).sort((a,b)=>b.l-a.l||b.c-a.c),dev:Object.entries(by('d')).map(([k,a])=>[k,a.length]).sort((a,b)=>b[1]-a[1])}}
const sn=s=>X.esc(SRC[s]||s);
function path(ev){const l=[],o=[];ev.forEach(e=>{const m=e.match(/^([lc])(\d+)$/);if(m)(m[1]==='l'?l:o).push(m[1]==='l'?'№ '+m[2]:`у кошик № ${m[2]}`);else o.push({f:'відкрив оформлення',o:'ЗАМОВЛЕННЯ',t:'натиснув Telegram',p:'натиснув телефон'}[e])});
 return[l.length?'дивився '+l.join(', '):'',...o].filter(Boolean).join(' · ')||'лише головна'}
function draw(){const top=`<div class="cats" id="vPer">${PER.map(([n,t])=>`<button data-n="${n}" aria-pressed="${n===per}">${t}</button>`).join('')}<button id="vUp">Оновити</button></div>`;
 if(!rows){box().innerHTML=top+`<p class="${msg?'err':'note'}">${X.esc(msg||'Завантажую цифри…')}</p>`;return}
 const c=calc(rows,per),mx=Math.max(1,...c.chart.map(d=>d.n)),ms=Math.max(1,...c.src.map(s=>s.n)),tile=(n,t)=>`<div><b>${X.fmt(n)}</b><span>${t}</span></div>`;
 const all=c.chart,sum=d=>`${dm(d.k)}: людей ${d.n}, візитів ${d.v}`;
 box().innerHTML=top+(msg?`<p class="err">${X.esc(msg)}</p>`:'')+`<div class="vT">${tile(c.people,'людей')}${tile(c.visits,'візитів')}${tile(c.lot,'дивились лоти')}${tile(c.cart,'додали в кошик')}${tile(c.msg,'написали або подзвонили')}${tile(c.order,'замовили')}</div>`
 +(per>1?`<h4>Люди по днях</h4><p class="vS" id="vTip" aria-live="polite">Найбільше за день: ${c.visits?mx:0}</p><div class="vC">${all.map((d,i)=>`<button data-i="${i}" aria-label="${sum(d)}"><i style="height:${d.n?Math.max(3,d.n/mx*100):0}%"></i></button>`).join('')}</div><div class="vX"><span>${dm(all[0].k)}</span><span>${dm(all.at(-1).k)}</span></div>`:'')
 +(c.visits?`<h4>Звідки прийшли (візити)</h4>${c.src.slice(0,12).map(s=>`<div class="vL"><span>${sn(s.k)}${s.o?` <small>· написали або замовили: ${s.o}</small>`:''}</span><b>${s.n}</b><em style="width:${s.n/ms*100}%"></em></div>`).join('')}
 <p class="note">З чого заходять: ${c.dev.map(([k,n])=>`${DEV[k]||'інше'} ${Math.round(n/c.visits*100)}%`).join(', ')}</p>
 ${c.lots.length?`<h4>Що дивляться</h4>${c.lots.slice(0,15).map(o=>{const l=X.LOTS.find(x=>x.id===o.id);return`<div class="vR">${l?`<img src="${X.esc(X.thumb(l))}" alt="" loading="lazy">`:'<span></span>'}<div><small>№ ${o.id}${l?' · '+X.esc(l.b):''}</small>${l?X.esc(l.name):'лот видалено'}</div><div style="text-align:right"><b>${o.l}</b><small>${o.c?'у кошик: '+o.c:'переглядів'}</small></div></div>`}).join('')}`:''}
 <h4>Останні візити</h4>${c.V.slice(-25).reverse().map(x=>`<div class="vF"><b>${sn(x.s)}</b> <small>${T.format(x.t)} · ${DEV[x.d]||''}${x.isNew?' · вперше':' · повернувся'}</small><br>${X.esc(path(x.ev))}</div>`).join('')}`:'<p class="note">За цей період візитів ще немає.</p>')
 +'<p class="note" style="margin-top:20px">Не рахуються: пристрої, де Ви входили в адмінку, і боти. Якщо людина прийшла з Telegram або застосунку без мітки, джерело може бути «Напряму». Щоб джерело було точним, ставте в профілях посилання з міткою: kyivlot.github.io/?ig, /?tt, /?tg, /?fb, /?olx.</p>'}
async function pull(){const my=++run;clearTimeout(tm);msg='';if(!rows)draw();
 try{const S=X.S,key=await sha('kl-stats:'+S.token),h=await sha(key);
  const f=await X.readFile('admin/stats.json');let cur='';try{cur=JSON.parse(f.text).h}catch(e){}
  let fresh=false;if(cur!==h){await X.commit([{path:'admin/stats.json',text:JSON.stringify({h})+'\n'}],'Admin: доступ до статистики візитів');fresh=true}
  const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'stats',key})}).then(r=>r.json());
  if(my!==run)return;
  if(r.ok&&r.stats){rows=r.rows;at=Date.now()}
  else if(r.stats&&r.error==='key'){msg='Вмикаю доступ, це займає 1–2 хвилини. Цифри з\'являться самі.';if(!box().classList.contains('hide'))tm=setTimeout(pull,fresh?40000:20000)}
  else msg='Лічильник ще не увімкнено: у Google Apps Script треба вставити новий Code.gs (v7) і зробити нову версію.'}
 catch(e){if(my!==run)return;msg='Не вдалося завантажити цифри: '+e.message}
 draw()}
document.addEventListener('click',e=>{if(!e.target.closest('#tVisits'))return;const p=e.target.closest('[data-n]');if(p){per=+p.dataset.n;draw();return}if(e.target.closest('#vUp')){e.target.textContent='…';pull();return}tip(e)});
const tip=e=>{const b=e.target.closest&&e.target.closest('.vC button');if(!b||!document.getElementById('vTip'))return;document.getElementById('vTip').textContent=b.getAttribute('aria-label')};
document.addEventListener('mouseover',tip);document.addEventListener('focusin',tip);
return{show(ctx){X=ctx;draw();if(!rows||msg||Date.now()-at>6e4)pull()},calc,days}
})();
