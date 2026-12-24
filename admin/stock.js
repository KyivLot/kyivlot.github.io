/* Склад в адмінці. Дані лежать в окремій гілці `stock` (сайт її не публікує) і зашифровані ключем адмінки:
   stock.json = {iv,ct} з усіма записами, ph/<назва> = фото (12 байт iv + AES-GCM).
   Лоти й подарунки беруться з сайту самі, тут зберігаються лише їхні коробки, кількість, нотатки й складські фото.
   Запис спершу лягає зашифрованим у пам'ять телефону, потім іде на GitHub, тож слабкий зв'язок його не губить. */
window.KLSTOCK=(()=>{
'use strict';
const BR='stock',FILE='stock.json';
const CN={glasses:'Окуляри',watches:'Годинники',bags:'Сумки',shoes:'Взуття',tech:'Електроніка',auto:'Авто',gifts:'Подарунки',kids:'Дитяче',other:'Інше'};
const CRU={glasses:'очки',watches:'часы',shoes:'обувь',tech:'техника электроника',gifts:'подарки',kids:'детское'};
const ALIAS={versace:'версаче',prada:'прада',gucci:'гуччи гуччі',burberry:'барбери берберри бербері',coach:'коач коуч',omega:'омега',cartier:'картье картьє',movado:'мовадо',balenciaga:'баленсиага баленсіага',sennheiser:'сеннхайзер зенхайзер'};
let X,base={v:1,items:{}},pend=new Map(),state='load',locked=false,running=false,again=false,retry=0;
let cat='',box='',lim=120,view='list',C=null;
const $=id=>document.getElementById(id);
const plural=(n,a,b,c)=>X.fmt(n)+' '+(n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c);
const uah=n=>X.fmt(n)+' ₴';

/* ---------- пам'ять телефону (лише зашифроване) ---------- */
let idbP;const idb=()=>idbP??=new Promise((ok,no)=>{const r=indexedDB.open('kl-stock',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const kv=async(mode,f)=>{const d=await idb();return new Promise((ok,no)=>{const t=d.transaction('kv',mode),r=f(t.objectStore('kv'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
const kget=k=>kv('readonly',s=>s.get(k)).catch(()=>null),kset=(k,v)=>kv('readwrite',s=>s.put(v,k)),kdel=k=>kv('readwrite',s=>s.delete(k)).catch(()=>{});
const seal=async o=>X.enc(X.S().key,JSON.stringify(o)),unseal=async o=>JSON.parse(await X.dec(X.S().key,o));
async function sealBytes(buf){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},X.S().key,buf)),o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);return o}
const unsealBytes=u=>crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},X.S().key,u.slice(12));

/* ---------- GitHub, гілка stock ---------- */
const fresh=p=>X.gh(p+(p.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'});
async function pull(){
 let ref;try{ref=await fresh(`/git/ref/heads/${BR}`)}catch(e){if(/ 404/.test(e.message))return{head:null,tree:null,has:new Set(),data:{v:1,items:{}}};throw e}
 const head=ref.object.sha,c=await fresh(`/git/commits/${head}`),t=await fresh(`/git/trees/${c.tree.sha}?recursive=1`),f=t.tree.find(x=>x.path===FILE);
 if(!f)throw new Error('у гілці складу немає файлу даних');
 const b=await X.gh(`/git/blobs/${f.sha}`);
 let data;try{data=await unseal(JSON.parse(new TextDecoder().decode(X.unb64(b.content))))}catch(e){locked=true;throw new Error('дані складу зашифровані іншим паролем')}
 locked=false;return{head,tree:c.tree.sha,has:new Set(t.tree.map(x=>x.path)),data}}
const files=r=>(r?.photos||[]).flatMap(p=>[p,p+'-t']);
const upl=new Map();
async function push(r,ops){
 const items={...r.data.items},tree=[];
 for(const [id,rec] of ops){const was=files(items[id]),now=files(rec);
  if(rec)items[id]=rec;else delete items[id];
  for(const p of was)if(!now.includes(p)&&r.has.has('ph/'+p))tree.push({path:'ph/'+p,mode:'100644',type:'blob',sha:null});
  for(const p of now)if(!r.has.has('ph/'+p)){
   if(!upl.has(p)){const u=await kget('ph:'+p);if(!u)continue;upl.set(p,(await X.gh('/git/blobs',{method:'POST',body:JSON.stringify({content:X.b64(u),encoding:'base64'})})).sha)}
   tree.push({path:'ph/'+p,mode:'100644',type:'blob',sha:upl.get(p)})}}
 const data={v:1,items},b=await X.gh('/git/blobs',{method:'POST',body:JSON.stringify({content:JSON.stringify(await seal(data)),encoding:'utf-8'})});
 tree.push({path:FILE,mode:'100644',type:'blob',sha:b.sha});
 const t=await X.gh('/git/trees',{method:'POST',body:JSON.stringify({...(r.tree?{base_tree:r.tree}:{}),tree})});
 const c=await X.gh('/git/commits',{method:'POST',body:JSON.stringify({message:'stock',tree:t.sha,parents:r.head?[r.head]:[]})});
 if(r.head)await X.gh(`/git/refs/heads/${BR}`,{method:'PATCH',body:JSON.stringify({sha:c.sha})});
 else await X.gh('/git/refs',{method:'POST',body:JSON.stringify({ref:'refs/heads/'+BR,sha:c.sha})});
 return data}
const keepPend=async()=>pend.size?kset('pending',await seal([...pend])):kdel('pending');
async function sync(){
 if(running){again=true;return}running=true;clearTimeout(retry);state=pend.size?'save':'load';status();
 try{
  for(let k=0;;k++){
   const r=await pull(),ops=[...pend];
   if(!ops.length){base=r.data;break}
   try{base=await push(r,ops)}catch(e){if(k<3&&/ (409|422)/.test(e.message)){await new Promise(z=>setTimeout(z,300*(k+1)));continue}throw e} // хтось зберіг раніше: беремо свіже й накладаємо свої зміни
   for(const [id,rec] of ops)if(pend.get(id)===rec)pend.delete(id);
   await keepPend();break}
  await kset('base',await seal(base)).catch(()=>{});state='ok'}
 catch(e){console.warn(e);state=locked?'locked':'off';err=e.message;if(!locked)retry=setTimeout(sync,30000)}
 running=false;draw();
 if(again){again=false;if(state==='ok')sync()}}
let err='';
function status(){const e=$('stS');if(!e)return;
 const n=pend.size?plural(pend.size,'зміна чекає','зміни чекають','змін чекають')+' у телефоні':'';
 e.textContent={load:'Оновлюю склад…',save:'Зберігаю…',ok:'Усе збережено',off:n?`Не відправлено: ${n}, відправлю сам, коли буде зв'язок`:`Немає зв'язку: ${err}`,locked:'Склад зашифровано іншим паролем адмінки. Нічого не змінюю, напиши Claude.'}[state];
 e.classList.toggle('bad',state==='off'||state==='locked');$('stR').classList.toggle('hide',state!=='off')}

/* ---------- фото ---------- */
const urls=new Map();
const photo=n=>{if(!urls.has(n))urls.set(n,(async()=>{let u=await kget('ph:'+n);
  if(!u){const j=await X.gh(`/contents/ph/${n}?ref=${BR}`);u=X.unb64(j.content);kset('ph:'+n,u).catch(()=>{})}
  return URL.createObjectURL(new Blob([await unsealBytes(u)],{type:'image/jpeg'}))})().catch(e=>{urls.delete(n);throw e}));return urls.get(n)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);lazy(e.target)}}),{rootMargin:'300px'});
const lazy=i=>photo(i.dataset.sp).then(u=>i.src=u).catch(()=>{i.alt='немає зв\'язку'});
const wire=(el,now)=>el.querySelectorAll('img[data-sp]').forEach(i=>now?lazy(i):io.observe(i));
async function shrink(file,s){const u=URL.createObjectURL(file);
 try{const im=new Image();im.src=u;await im.decode();const k=Math.min(1,s/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return await(await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('фото не читається')),'image/jpeg',.82))).arrayBuffer()}finally{URL.revokeObjectURL(u)}}

/* ---------- перелік: сайт + склад ---------- */
const recs=()=>{const o={...base.items};for(const [k,v] of pend)if(v)o[k]=v;else delete o[k];return o};
function items(){const R=recs(),out=[],seen=new Set();
 const add=(id,s,q,more)=>{const r=R[id];seen.add(id);out.push({id,...s,note:r?.note||'',photos:r?.photos||[],places:r?.places||[{box:'',qty:Number.isFinite(q)?q:null}],site:!r,siteQ:Number.isFinite(q)?q:null,at:r?.at||0,linked:true,...more})};
 for(const l of X.LOTS())add('lot-'+l.id,{lot:l.id,name:l.name,brand:l.b||'',cat:l.cat,price:+l.c||null,img:X.thumb(l)},l.q===''||l.q==null?NaN:+l.q,{info:l.sold?'на сайті «Продано»':l.hide?'чернетка':''});
 for(const g of X.GF().items)add('gift-'+g.id,{name:g.name,brand:'',cat:'gifts',price:null,img:g.img?.[0]?X.gsrc(g.img[0]):''},g.q==null?NaN:+g.q,{});
 for(const [id,r] of Object.entries(R))if(!seen.has(id)){const s=r.snap||r;out.push({id,lot:s.lot||null,name:s.name||'',brand:s.brand||'',cat:CN[s.cat]?s.cat:'other',price:s.price??null,img:'',note:r.note||'',photos:r.photos||[],places:r.places||[],site:false,siteQ:null,at:r.at||0,linked:false,info:r.snap?'лота вже немає на сайті':''})}
 return out}
const LOOK={а:'a',в:'b',с:'c',е:'e',н:'h',к:'k',м:'m',о:'o',р:'p',т:'t',х:'x',у:'y',і:'i'};
const norm=s=>String(s??'').toLowerCase().replace(/[авсенкмортхуі]/g,c=>LOOK[c]).replace(/ё/g,'e').replace(/[^\p{L}\p{N}\s]/gu,'');
const bk=s=>norm(s).replace(/\s/g,'');
const EN="qwertyuiop[]asdfghjkl;'zxcvbnm,.",RU='йцукенгшщзхъфывапролджэячсмитьбю',flip=s=>[...s.toLowerCase()].map(c=>RU[EN.indexOf(c)]||c).join('');
const total=d=>{const q=d.places.map(p=>p.qty).filter(Number.isFinite);return q.length?q.reduce((a,b)=>a+b,0):null};
const worth=d=>{const n=total(d);return n===null||d.price===null?null:n*d.price};
const tally=a=>{const t={n:a.length,pcs:0,sum:0,noq:0,nop:0,left:0};for(const d of a){t.pcs+=total(d)??0;t.sum+=worth(d)??0;const q=!d.places.length||d.places.some(p=>!Number.isFinite(p.qty)),p=d.price===null;t.noq+=q;t.nop+=p;t.left+=q||p}return t};
const lack=t=>[t.noq?'без кількості: '+t.noq:'',t.nop?'без ціни: '+t.nop:''].filter(Boolean).join(', ');
const pos=n=>plural(n,'позиція','позиції','позицій');
function found(all){const raw=$('stQ').value.trim(),A=norm(raw).split(/\s+/).filter(Boolean),B=norm(flip(raw)).split(/\s+/).filter(Boolean),one=bk(raw),sh=$('stShow').value,so=$('stSort').value;
 const hay=d=>[d.name,d.brand,ALIAS[d.brand.toLowerCase()],d.lot,CN[d.cat],CRU[d.cat],d.note].map(norm).join(' ')+' '+d.places.map(p=>bk(p.box)).join(' ');
 const cmp=(x,y)=>String(x).localeCompare(String(y),'uk',{numeric:true}),b1=d=>d.places.map(p=>p.box).filter(Boolean)[0]||'\uffff',lot=(x,y)=>(x.lot||1e9)-(y.lot||1e9)||cmp(x.name,y.name);
 return all.filter(d=>{const h=raw?hay(d):'';return(!cat||d.cat===cat)&&(!box||d.places.some(p=>bk(p.box)===bk(box)))&&(!raw||A.every(w=>h.includes(w))||B.length&&B.every(w=>h.includes(w))||one&&d.places.some(p=>bk(p.box).includes(one)))
  &&(!sh||sh==='nobox'&&!d.places.some(p=>p.box)||sh==='noqty'&&total(d)===null||sh==='site'&&d.site||sh==='nopic'&&!d.img&&!d.photos.length||sh==='zero'&&total(d)===0)})
 .sort({lot,box:(x,y)=>cmp(b1(x),b1(y))||lot(x,y),name:(x,y)=>cmp(x.brand+x.name,y.brand+y.name),qty:(x,y)=>(total(x)??1e9)-(total(y)??1e9)||lot(x,y),sum:(x,y)=>(worth(y)??-1)-(worth(x)??-1)||lot(x,y),new:(x,y)=>y.at-x.at||lot(x,y)}[so])}

/* ---------- екран ---------- */
const e=s=>X.esc(s);
function shell(){
 $('tStock').innerHTML=`<div class="tools"><input id="stQ" type="search" placeholder="Назва, код коробки, лот" aria-label="Пошук по складу" autocomplete="off"><label class="stScan pri"><span id="stSc">Сканувати</span><input type="file" id="stFile" accept="image/*" capture="environment"></label></div>
 <p class="stStat"><span id="stS" role="status"></span> <button id="stR" class="hide">Повторити</button></p>
 <p style="margin:0 0 12px"><label class="stScan"><span id="stIt">Завантажити перерахунок (Excel)</span><input type="file" id="stIf"></label></p>
 <div id="stImp" class="hide" role="region" aria-label="Перерахунок з файлу"></div>
 <div class="cats stView"><button data-v="list" aria-pressed="true">Товари</button><button data-v="sum" aria-pressed="false">Підсумки</button></div>
 <div id="stSum" class="hide"></div>
 <div id="stList"><div class="cats" id="stCats"></div>
 <div class="g2" style="margin-bottom:12px"><select id="stShow" aria-label="Що показати"><option value="">Усі товари</option><option value="nobox">Без коду коробки</option><option value="noqty">Без кількості</option><option value="site">Не перераховані</option><option value="nopic">Без фото</option><option value="zero">Закінчились</option></select>
 <select id="stSort" aria-label="Порядок"><option value="lot">За номером лота</option><option value="box">За коробками</option><option value="name">За назвою</option><option value="qty">Спершу мало</option><option value="sum">Спершу дорогі запаси</option><option value="new">Нещодавно змінені</option></select></div>
 <div class="stBox hide" id="stBox"></div><p class="note" id="stF"></p><div id="stRows"></div><button id="stMore" class="hide" style="margin-top:14px">Показати ще</button></div>
 <p style="margin-top:24px"><button id="stCsv">Завантажити для Excel</button></p>
 <p class="note">Кількість тут окрема від сайту: продав пару, зміни і тут, і в лоті.</p>
 <datalist id="stBoxes"></datalist>`;
 $('stQ').oninput=()=>{box='';lim=120;go('list')};$('stShow').onchange=$('stSort').onchange=()=>{lim=120;draw()};$('stMore').onclick=()=>{lim+=120;draw()};$('stR').onclick=sync;$('stCsv').onclick=csv;$('stIf').onchange=pick;
 $('tStock').querySelector('.stView').onclick=v=>{const b=v.target.closest('button');if(b)go(b.dataset.v)};
 $('stCats').onclick=v=>{const b=v.target.closest('button');if(b){cat=b.dataset.c;lim=120;draw()}};
 $('stRows').onclick=v=>{const t=v.target.closest('[data-b]'),r=v.target.closest('[data-id]');if(t)setBox(t.dataset.b);else if(r)open(r.dataset.id)};
 $('stBox').onclick=v=>{const b=v.target.closest('button');if(b)b.dataset.a==='put'?open(null,box):setBox('')};
 $('stSum').onclick=v=>{const r=v.target.closest('[data-c]');if(r){cat=r.dataset.c;box='';$('stQ').value=r.dataset.br;$('stShow').value='';lim=120;go('list');scrollTo(0,0)}};
 $('stNew').onclick=()=>open(null);
 $('stFile').onchange=()=>scan($('stFile'),$('stSc'),c=>{if(items().some(d=>d.places.some(p=>bk(p.box)===bk(c))))setBox(c);else open(null,c)});
}
const go=v=>{view=v;draw()};
const setBox=b=>{box=b;if(b){$('stQ').value='';cat='';$('stShow').value=''}lim=120;go('list')};
function draw(){if(!$('stRows'))return;status();const all=items();
 $('tStock').querySelectorAll('.stView button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===view));$('stList').classList.toggle('hide',view!=='list');$('stSum').classList.toggle('hide',view!=='sum');
 $('stBoxes').innerHTML=[...new Set(all.flatMap(d=>d.places.map(p=>p.box)).filter(Boolean))].sort().map(b=>`<option value="${e(b)}">`).join('');
 if(view==='sum')return drawSum(all);
 const v=found(all),F=tally(v);
 $('stCats').innerHTML=[['','Усі'],...Object.entries(CN)].filter(([k])=>!k||k===cat||all.some(d=>d.cat===k)).map(([k,n])=>`<button data-c="${k}" aria-pressed="${k===cat}">${n}</button>`).join('');
 $('stF').textContent=v.length?`${pos(F.n)}, ${X.fmt(F.pcs)} шт. на ${uah(F.sum)}${lack(F)?' ('+lack(F)+')':''}`:'Нічого не знайдено. Перевір пошук і фільтри або додай товар.';
 $('stBox').classList.toggle('hide',!box);
 if(box){const k=v.flatMap(d=>d.places).filter(p=>bk(p.box)===bk(box)&&Number.isFinite(p.qty));$('stBox').innerHTML=`<b>${e(box)}</b><span>${k.length?k.reduce((a,p)=>a+p.qty,0)+' шт. у коробці':'кількість не вказана'}</span><button data-a="put">Покласти сюди</button><button data-a="all">Усі коробки</button>`}
 $('stRows').innerHTML=v.slice(0,lim).map(d=>{const n=total(d),bs=[...new Set(d.places.map(p=>p.box).filter(Boolean))];
  return`<div class="row stRow" data-id="${e(d.id)}">${d.img?`<img src="${e(d.img)}" alt="" loading="lazy">`:d.photos.length?`<img data-sp="${e(d.photos[0])}-t" alt="">`:'<i class="stNo">без фото</i>'}<div><h3><small>${e([d.lot?'№ '+d.lot:'',d.brand,d.info].filter(Boolean).join(', '))}</small>${e(d.name||'Без назви')}</h3>${d.note?`<div class="note">${e(d.note)}</div>`:''}<div class="stCalc">${d.price===null?'ціна не вказана':worth(d)===null?uah(d.price)+' за штуку':`${uah(d.price)} × ${n} = ${uah(worth(d))}`}</div>${bs.map(b=>`<button class="stTag" data-b="${e(b)}">${e(b)}</button>`).join('')}</div><div class="pr"><span class="${n===0?'stZ':''}">${n===null?'—':n+' шт.'}</span>${n===null?'':d.site?'<small>із сайту</small>':d.siteQ!==null&&d.siteQ!==n?`<small class="stZ">на сайті ${d.siteQ}</small>`:''}</div></div>`}).join('');
 wire($('stRows'));$('stMore').classList.toggle('hide',v.length<=lim)}
function drawSum(all){const T=tally(all);
 const line=(n,t,h,c,b)=>`<button class="stR${h?' h':''}" data-c="${e(c)}" data-br="${e(b)}"><span>${e(n)}<small>${pos(t.n)}${lack(t)?', '+lack(t):''}</small></span><span>${t.noq===t.n&&!t.pcs?'—':X.fmt(t.pcs)+' шт.'}</span><span>${t.left===t.n&&!t.sum?'—':uah(t.sum)}</span></button>`;
 $('stSum').innerHTML=`<div class="stBig">${uah(T.sum)}</div><p style="margin:0">${plural(T.pcs,'штука','штуки','штук')}, ${pos(T.n)}</p>${T.left?`<p class="err">Не порахувались повністю ${pos(T.left)} (${lack(T)})</p>`:''}`+Object.entries(CN).map(([k,n])=>{const a=all.filter(d=>d.cat===k);if(!a.length)return'';const by=new Map;
  for(const d of a){const q=d.brand.trim().toLowerCase();by.has(q)||by.set(q,[d.brand.trim(),[]]);by.get(q)[1].push(d)}
  const br=[...by.values()].map(([b,l])=>[b,tally(l)]).sort((x,y)=>y[1].sum-x[1].sum||y[1].pcs-x[1].pcs);
  return line(n,tally(a),1,k,'')+(br.length>1||br[0][0]?br.map(([b,t])=>line(b||'Без бренду',t,0,k,b)).join(''):'')}).join('')}

/* ---------- картка ---------- */
let dt;const draft=()=>{if(!C)return;C.dirty=true;clearTimeout(dt);const c=C;dt=setTimeout(async()=>{if(C===c)kset('draft',await seal(c)).catch(()=>{})},300)};
function open(id,b){const d=id&&items().find(x=>x.id===id);
 C=d?{id,linked:d.linked,snapOnly:!d.linked&&!!recs()[id]?.snap,isNew:false,name:d.name,brand:d.brand,cat:d.cat,price:d.price??'',lot:d.lot,note:d.note,places:d.places.length?d.places.map(p=>({...p})):[{box:'',qty:null}],photos:[...d.photos]}
  :{id:'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),linked:false,isNew:true,name:'',brand:'',cat:cat||'glasses',price:'',lot:null,note:'',places:[{box:b??box,qty:null}],photos:[]};
 showEd()}
function showEd(){const c=C,fix=c.linked||c.snapOnly,d=fix&&items().find(x=>x.id===c.id);
 $('sed').innerHTML=`<header><button id="sBack" style="padding:7px 12px" aria-label="Назад">←</button><b style="letter-spacing:0;font:600 16px Arial;color:var(--ink)">${c.isNew?'Новий товар на складі':c.lot?'Лот № '+c.lot:'Товар на складі'}</b></header><div class="in">
 ${fix?`<div class="stFix">${d?.img?`<img src="${e(d.img)}" alt="">`:''}<div><b>${e(c.brand)}</b><br>${e(c.name)}<br>${c.price===''?'':uah(c.price)}<p class="note" style="margin:4px 0 0">Назва й ціна беруться з сайту.</p></div></div>`:''}
 <h4>Коробка і кількість</h4><div id="sPl"></div><button id="sAddPl" style="align-self:flex-start">Лежить ще в одній коробці</button>
 ${fix?'':`<label>Назва<input id="s_name" value="${e(c.name)}"></label><div class="g2"><label>Бренд<input id="s_brand" list="brands" value="${e(c.brand)}"></label><label>Ціна за штуку, ₴<input id="s_price" inputmode="numeric" value="${e(c.price)}"></label></div>
 <label>Категорія<select id="s_cat">${Object.entries(CN).map(([k,n])=>`<option value="${k}"${k===c.cat?' selected':''}>${n}</option>`).join('')}</select></label>`}
 <label>Напис від руки або нотатка<textarea id="s_note" rows="2">${e(c.note)}</textarea></label>
 <h4>Складські фото</h4><div class="phs" id="sPh"></div>
 <p class="err" id="sEr" role="alert"></p>${c.isNew||c.linked?'':'<button class="dng" id="sDel" style="align-self:flex-start">Видалити зі складу</button>'}
 </div><div class="bar">${c.isNew?'<button id="sNext" style="flex:1">Зберегти і ще</button>':''}<button class="pri" id="sOk" style="flex:1">Зберегти</button></div>`;
 for(const k of['name','brand','price','cat','note']){const i=$('s_'+k);if(i)i.oninput=()=>{if(k==='price')i.value=i.value.replace(/\D/g,'').slice(0,8);c[k]=i.value;draft()}}
 $('sBack').onclick=()=>history.back();$('sOk').onclick=()=>save(false);if($('sNext'))$('sNext').onclick=()=>save(true);
 $('sAddPl').onclick=()=>{c.places.push({box:'',qty:null});draft();pls()};
 if($('sDel'))$('sDel').onclick=async()=>{if(!confirm(`Видалити «${c.name}» зі складу? Якщо товар просто закінчився, постав кількість 0.`))return;await put(c.id,null);close();X.toast('Видалено')};
 pls();phs();if(!$('sed').classList.contains('on')){$('sed').classList.add('on');history.pushState({sed:1},'')}$('sed').scrollTop=0}
function pls(){const c=C,w=$('sPl');w.innerHTML=c.places.map((p,i)=>`<div class="stPl" data-i="${i}"><input class="stCode" value="${e(p.box)}" placeholder="Код коробки" list="stBoxes" autocomplete="off" autocapitalize="characters" aria-label="Код коробки"><div class="stSt"><button data-n="-1" aria-label="Менше">−</button><input class="stN" inputmode="numeric" value="${p.qty??''}" placeholder="?" aria-label="Кількість"><button data-n="1" aria-label="Більше">+</button></div><label class="stScan"><span>Сканувати штрихкод</span><input type="file" accept="image/*" capture="environment"></label>${c.places.length>1?'<button data-rm>Прибрати коробку</button>':''}</div>`).join('');
 w.querySelectorAll('.stPl').forEach(r=>{const p=c.places[+r.dataset.i],b=r.querySelector('.stCode'),q=r.querySelector('.stN'),f=r.querySelector('[type=file]');
  b.oninput=()=>{p.box=b.value;draft()};q.oninput=()=>{const s=q.value.replace(/\D/g,'').slice(0,5);q.value=s;p.qty=s===''?null:+s;draft()};
  r.querySelectorAll('[data-n]').forEach(x=>x.onclick=()=>{p.qty=Math.max(0,(p.qty??0)+ +x.dataset.n);q.value=p.qty;draft()});
  f.onchange=()=>scan(f,f.previousElementSibling,code=>{p.box=code;b.value=code;draft()});
  const m=r.querySelector('[data-rm]');if(m)m.onclick=()=>{c.places.splice(+r.dataset.i,1);draft();pls()}})}
function phs(){const c=C,w=$('sPh');w.innerHTML=c.photos.map((p,i)=>`<div class="ph"><img data-sp="${e(p)}" alt="Фото ${i+1}"><div class="b"><button data-x="${i}" aria-label="Прибрати фото">×</button></div></div>`).join('')+`<label class="addph">+ Зняти або вибрати<input type="file" id="sFile" accept="image/*" multiple></label>`;wire(w,true);
 w.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{c.photos.splice(+b.dataset.x,1);draft();phs()});
 $('sFile').onchange=async v=>{const fs=[...v.target.files];X.busy('Обробка фото…');try{for(const f of fs){const n=Date.now().toString(36)+Math.random().toString(36).slice(2,8);await kset('ph:'+n,await sealBytes(await shrink(f,1200)));await kset('ph:'+n+'-t',await sealBytes(await shrink(f,160)));c.photos.push(n)}draft()}catch(x){$('sEr').textContent='Фото не додалось: '+x.message}X.busy();if(C===c)phs()}}
async function put(id,rec){pend.set(id,rec);if(!locked){state='save';status()}await keepPend();draw();sync()}
async function save(more){const c=C;if(!c.linked&&!c.snapOnly&&!c.name.trim()){$('sEr').textContent='Впиши назву, щоб товар можна було знайти.';$('s_name').focus();return}
 if(locked){$('sEr').textContent='Склад зашифровано іншим паролем. Зберегти не можна, щоб не затерти старі дані.';return}
 const pl=c.places.map(p=>({box:p.box.trim().toUpperCase(),qty:p.qty??null})).filter((p,i,a)=>p.box||p.qty!==null||a.length===1),main={name:c.name.trim(),brand:c.brand.trim(),cat:c.cat,price:c.price===''||c.price==null?null:+c.price,...(c.lot?{lot:c.lot}:{})};
 const rec={...(c.linked||c.snapOnly?{snap:main}:main),places:pl.length?pl:[{box:'',qty:null}],note:c.note.trim(),photos:c.photos,at:Date.now()};
 try{await put(c.id,rec)}catch(x){$('sEr').textContent='Телефон не дав зберегти: '+x.message;return}
 const last=rec.places.at(-1).box;
 if(more){C=null;clearTimeout(dt);kdel('draft');X.toast('Збережено');open(null,last);$('s_name').focus()}else{close();X.toast('Збережено')}}
function close(){C=null;clearTimeout(dt);kdel('draft');$('sed').classList.remove('on');if(history.state?.sed)history.back()}
addEventListener('popstate',()=>{if(!C||!$('sed').classList.contains('on'))return;if(C.dirty&&!confirm('Вийти без збереження?')){history.pushState({sed:1},'');return}C=null;clearTimeout(dt);kdel('draft');$('sed').classList.remove('on')});

/* ---------- штрихкод: знімок читається прямо в телефоні ---------- */
let zx;const reader=()=>zx??=(async()=>{await new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/zxing.js';s.onload=ok;s.onerror=no;document.head.append(s)});await ZXingWASM.prepareZXingModule({overrides:{locateFile:()=>new URL('lib/zxing_reader.wasm',document.baseURI).href},fireImmediately:true});return ZXingWASM})().catch(x=>{zx=null;throw x});
async function readCode(file){const Z=await reader(),u=URL.createObjectURL(file);
 try{const im=new Image();im.src=u;await im.decode();const W=im.naturalWidth,H=im.naturalHeight,c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
  // наліпка часто під кутом, тому знімок довертаємо; потім те саме для середини кадру більшим
  for(const [part,max] of[[1,1900],[1,1000],[.5,1900],[.5,800]])for(const a of[0,15,-15,30,-30,45,8,-8,22,-22,38,-38]){
   const w=W*part,h=H*part,k=Math.min(1,max/Math.max(w,h)),r=a*Math.PI/180,co=Math.abs(Math.cos(r)),si=Math.abs(Math.sin(r));
   c.width=(w*co+h*si)*k;c.height=(w*si+h*co)*k;x.fillStyle='#444';x.fillRect(0,0,c.width,c.height);x.translate(c.width/2,c.height/2);x.rotate(r);x.scale(k,k);x.drawImage(im,(W-w)/2,(H-h)/2,w,h,-w/2,-h/2,w,h);
   const f=(await Z.readBarcodes(x.getImageData(0,0,c.width,c.height),{formats:['Code39','Code128','EAN13','EAN8','UPCA','QRCode'],tryHarder:true,maxNumberOfSymbols:8})).filter(q=>q.isValid&&/^[\w .\/-]{4,40}$/.test(q.text));
   if(f.length){const d=q=>Math.hypot((q.position.topLeft.x+q.position.bottomRight.x)/2-c.width/2,(q.position.topLeft.y+q.position.bottomRight.y)/2-c.height/2);return f.sort((p,q)=>d(p)-d(q))[0].text.trim().toUpperCase()}
   await new Promise(z=>setTimeout(z))}
  return null}finally{URL.revokeObjectURL(u)}}
async function scan(inp,txt,done){const f=inp.files[0],t=txt.textContent;inp.value='';if(!f)return;txt.textContent='Читаю…';inp.disabled=true;
 try{const c=await readCode(f);if(c){done(c);X.toast('Код '+c)}else X.toast('Код не прочитався. Зніми наліпку ближче й рівніше.')}catch(x){X.toast('Сканер не завантажився. Перевір зв\'язок або впиши код.')}
 txt.textContent=t;inp.disabled=false}

function csv(){const q=v=>{let s=String(v??'');if(/^[=+@-]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
 const rows=[['Лот','Бренд','Назва','Категорія','Коробка','Кількість','Ціна','Сума','Нотатка'],...found(items()).flatMap(d=>d.places.map(p=>[d.lot,d.brand,d.name,CN[d.cat],p.box,p.qty,d.price,d.price!==null&&Number.isFinite(p.qty)?d.price*p.qty:'',d.note]))];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(';')).join('\r\n')],{type:'text/csv'}));a.download='sklad-kyivlot.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}

/* ---------- перерахунок з файлу Excel: читається в телефоні, перед записом показує, що зміниться ---------- */
async function unzip(buf,want){const u=new Uint8Array(buf),v=new DataView(buf),out=new Map();
 let z=u.length-22;while(z>=0&&v.getUint32(z,true)!==0x06054b50)z--;
 if(z<0)throw new Error('це не файл Excel (.xlsx)');
 for(let n=v.getUint16(z+10,true),o=v.getUint32(z+16,true);n--;){const m=v.getUint16(o+10,true),size=v.getUint32(o+20,true),nl=v.getUint16(o+28,true),at=v.getUint32(o+42,true),name=new TextDecoder().decode(u.subarray(o+46,o+46+nl));
  o+=46+nl+v.getUint16(o+30,true)+v.getUint16(o+32,true);if(!want(name))continue;
  const d=at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true),b=new Blob([u.subarray(d,d+size)]);
  out.set(name,await new Response(m?b.stream().pipeThrough(new DecompressionStream('deflate-raw')):b).text())}
 return out}
async function sheets(file){const z=await unzip(await file.arrayBuffer(),n=>/^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/.test(n)),
  xml=t=>new DOMParser().parseFromString(t,'application/xml'),all=(n,t)=>[...n.getElementsByTagNameNS('*',t)],text=n=>all(n,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join('');
 const ss=z.has('xl/sharedStrings.xml')?all(xml(z.get('xl/sharedStrings.xml')),'si').map(text):[];z.delete('xl/sharedStrings.xml');
 return[...z].sort((a,b)=>a[0].localeCompare(b[0],'en',{numeric:true})).map(([,t])=>all(xml(t),'row').map(r=>{const o=[];all(r,'c').forEach((c,i)=>{const a=(c.getAttribute('r')||'').replace(/\d/g,''),k=a?[...a].reduce((s,x)=>s*26+x.charCodeAt(0)-64,0)-1:i,t=c.getAttribute('t');
  o[k]=(t==='inlineStr'?text(c):t==='s'?ss[+all(c,'v')[0]?.textContent]??'':all(c,'v')[0]?.textContent??'').trim()});return o}))}
const COLS={name:/^(товар|назва|название)/i,box:/^(код|коробка)/i,qty:/^(кол|к-сть|кільк)/i,lot:/^лот/i,note:/^(примеч|приміт|нотат)/i};
const GIFT=[['brushes',/кист|пенз/i],['curler',/ресни|вій|вії/i]];
const same=(a,b)=>{const k=l=>l.map(p=>bk(p.box)+':'+p.qty).sort().join('|');return k(a)===k(b)};
// рядки файлу -> записи складу: той самий лот у кількох рядках стає кількома коробками
function plan(tabs){let rows,ix;
 for(const t of tabs){const h=t.findIndex(r=>['name','box','qty','lot'].every(k=>r.some(c=>COLS[k].test(c||''))));if(h>=0){ix=Object.fromEntries(Object.entries(COLS).map(([k,x])=>[k,t[h].findIndex(c=>x.test(c||''))]));rows=t.slice(h+1);break}}
 if(!rows)throw new Error('у файлі немає колонок «Товар», «Код», «Кол-во», «Лот»');
 const now=items(),byId=new Map(now.map(d=>[d.id,d])),R=recs(),got=new Map(),bad=[],kind=new Map(),pre=b=>b.slice(0,5);
 const list=rows.map(r=>{const v=k=>ix[k]<0?'':r[ix[k]]||'',b=v('box');return{name:v('name'),box:/^без кода|^без коду/i.test(b)?'':b.toUpperCase(),qty:v('qty'),lot:v('lot'),note:v('note')}}).filter(r=>r.name||r.box||r.lot);
 for(const r of list){const d=byId.get('lot-'+r.lot);if(d&&r.box)kind.set(pre(r.box),d.cat)}
 for(const r of list){let id;const g=/^(подар|gift)/i.test(r.lot)&&GIFT.find(([,x])=>x.test(r.name));
  if(!/^\d{1,5}$/.test(r.qty)){bad.push([r,'незрозуміла кількість']);continue}
  if(/^\d+$/.test(r.lot)){id='lot-'+r.lot;if(!byId.has(id)){bad.push([r,`лота № ${r.lot} немає на сайті`]);continue}}
  else if(/^(подар|gift)/i.test(r.lot)){id=g&&'gift-'+g[0];if(!byId.has(id)){bad.push([r,'такого подарунка немає на сайті']);continue}}
  else{const own=r.box?now.find(d=>!d.linked&&d.places.some(p=>bk(p.box)===bk(r.box))):now.find(d=>!d.linked&&[d.name,d.brand+' '+d.name].some(s=>norm(s)===norm(r.name)));id=own?own.id:'x-'+(bk(r.box)||bk(r.name))}
  const x=got.get(id)||{id,name:byId.get(id)?.name||r.name,places:[],note:[]};got.set(id,x);
  const p=x.places.find(p=>bk(p.box)===bk(r.box));if(p)p.qty+=+r.qty;else x.places.push({box:r.box,qty:+r.qty});
  if(r.note&&!x.note.includes(r.note))x.note.push(r.note);x.cat=kind.get(pre(r.box))||'other'}
 const fresh=[],diff=[],eq=[];
 for(const x of got.values()){const d=byId.get(x.id),old=R[x.id],note=[old?.note,...x.note.filter(n=>!old?.note?.includes(n))].filter(Boolean).join('. ');
  const brand=[...new Set(now.map(d=>d.brand).filter(Boolean))].find(b=>norm(x.name).startsWith(norm(b)))||'';
  const head=old?{...old}:d?{snap:{name:d.name,brand:d.brand,cat:d.cat,price:d.price,...(d.lot?{lot:d.lot}:{})}}:{name:x.name.slice(brand.length).trim()||x.name,brand,cat:x.cat,price:null};
  x.lot=d?.lot;if(d)x.name=[d.brand,d.name].filter(Boolean).join(' ');x.was=old?.places;x.rec={...head,places:x.places,note,photos:old?.photos||[]};
  (!old?fresh:same(old.places||[],x.places)?eq:diff).push(x)}
 return{fresh,diff,eq,bad,miss:now.filter(d=>d.lot&&d.linked&&!got.has(d.id))}}
const pcs=a=>a.reduce((n,x)=>n+x.places.reduce((m,p)=>m+p.qty,0),0),shown=l=>l.map(p=>`${p.box||'без коду'}: ${p.qty??'?'}`).join(', ');
async function pick(){const inp=$('stIf'),f=inp.files[0],w=$('stImp'),t=$('stIt');inp.value='';if(!f)return;t.textContent='Читаю…';inp.disabled=true;
 const fail=m=>{w.innerHTML=`<p class="err" role="alert">${e(m)}</p>`};w.classList.remove('hide');w.innerHTML='';
 try{const tabs=await sheets(f);
  // порівнювати можна лише зі свіжим складом, інакше легко затерти записане з іншого пристрою
  sync();while(running)await new Promise(z=>setTimeout(z,100));
  if(state!=='ok')fail(locked?'Склад зашифровано іншим паролем. Записувати не можна, щоб не затерти старі дані.':'Немає зв\'язку, тому не можу звірити файл зі складом. Спробуй ще раз, коли з\'явиться інтернет.');
  else ask(plan(tabs),f.name)}
 catch(x){console.warn(x);fail('Файл не прочитався: '+x.message)}
 t.textContent='Завантажити перерахунок (Excel)';inp.disabled=false}
function ask(P,name){const w=$('stImp'),n=P.fresh.length,own=P.fresh.filter(x=>x.id.startsWith('x-')).length;
 w.innerHTML=`<p class="note">Файл ${e(name)}</p>
 ${n?`<p>Запишу ${pos(n)}, ${X.fmt(pcs(P.fresh))} шт.${own?` Серед них без картки на сайті: ${own}.`:''}</p>`:P.diff.length?'':'<p>Усе з файлу вже є на складі. Записувати нічого.</p>'}
 ${n&&P.eq.length?`<p class="note">Уже записано так само: ${P.eq.length}.</p>`:''}
 ${P.diff.length?`<p><b>Тут уже є твої записи, і вони інші.</b> Познач, що замінити на дані з файлу. Без позначки лишаю твоє.</p>${P.diff.length>1?'<label class="stCh"><input type="checkbox" id="stAll"><span><b>Замінити всі</b></span></label>':''}${P.diff.map((x,i)=>`<label class="stCh"><input type="checkbox" data-d="${i}"><span>${e((x.lot?'№ '+x.lot+' ':'')+x.name)}<small>зараз ${e(shown(x.was||[]))}</small><small>у файлі ${e(shown(x.places))}</small></span></label>`).join('')}`:''}
 ${P.miss.length?`<p class="note">Немає у файлі, не чіпаю: лоти ${P.miss.map(d=>d.lot).join(', ')}.</p>`:''}
 ${P.bad.length?`<p class="err">Пропускаю рядки (${P.bad.length}): ${P.bad.map(([r,m])=>e(`${r.name||r.box}, ${m}`)).join('; ')}.</p>`:''}
 <div class="stGo">${n||P.diff.length?'<button class="pri" id="stOk">Записати на склад</button>':''}<button id="stNo">${n||P.diff.length?'Скасувати':'Закрити'}</button></div>`;
 const ch=[...w.querySelectorAll('[data-d]')],ok=$('stOk'),done=()=>{w.classList.add('hide');w.innerHTML=''},upd=()=>{if(ok)ok.disabled=!n&&!ch.some(c=>c.checked);if($('stAll'))$('stAll').checked=ch.every(c=>c.checked)};
 ch.forEach(c=>c.onchange=upd);if($('stAll'))$('stAll').onchange=v=>{ch.forEach(c=>c.checked=v.target.checked);upd()};upd();$('stNo').onclick=done;
 if(ok)ok.onclick=async()=>{ok.disabled=true;const go1=[...P.fresh,...ch.filter(c=>c.checked).map(c=>P.diff[+c.dataset.d])],at=Date.now();
  try{for(const x of go1)pend.set(x.id,{...x.rec,at});await keepPend()}catch(x){ok.disabled=false;X.toast('Телефон не дав зберегти: '+x.message);return}
  done();state='save';go('list');sync();X.toast('Записано: '+pos(go1.length))}}

return{
 async init(ctx){X=ctx;shell();
  try{const p=await kget('pending');if(p)pend=new Map(await unseal(p))}catch(x){}
  try{const b=await kget('base');if(b)base=await unseal(b)}catch(x){}
  draw();addEventListener('online',sync);await sync();
  try{const d=await kget('draft');if(d&&!C){const c=await unseal(d);X.openTab('stock');C=c;showEd();$('sEr').textContent='Це чернетка, яку не встигли зберегти.'}}catch(x){}},
 show(){draw();if(state!=='save'&&state!=='load')sync()}
}})();
