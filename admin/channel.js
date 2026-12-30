/* «Крутити в каналі»: який лот бот @kyivlot повторює раз на 3 дні (випадковий з увімкнених, що є в наявності).
   У data/lots.js потрапляє лише поле ch (true/false), і тільки коли воно відрізняється від звичайного:
   звичайний товар крутиться, брендовий ні. Брендовий вмикається після номера накладної та інвойсу.
   Документи лежать в окремій гілці `docs` (сайт її не публікує), зашифровані ключем адмінки:
   docs.json = {iv,ct}: {items:{№ лота:{n,k,file,name,type,d}}}, f/<назва> = файл (12 байт iv + AES-GCM).
   BRAND має збігатися з CH.AGAIN_SKIP у Channel.gs бота. */
window.KLCHAN=(()=>{
'use strict';
const BR='docs',FILE='docs.json',MAX=10*1048576;
const BRAND=/versace|gucci|burberry|prada|miu ?miu|coach|omega|cartier|movado|rolex|tissot|herm[eè]s|balenciaga|sennheiser|dior|chanel|fendi|celine|loewe|ysl|laurent|vuitton|bottega|givenchy|valentino|dolce|armani|michael ?kors|tom ford|ray.?ban|nike|adidas|jordan|dyson|apple/i;
let X,items=null,E=null,busy=false,seq=0;
const $=id=>document.getElementById(id);
const isBrand=(b,n)=>BRAND.test((b||'')+' '+(n||''));
const on=l=>l.ch===true||(l.ch!==false&&!isBrand(l.b,l.name));
const cur=()=>({id:+$('fId').value,b:$('fB').value.trim(),name:$('fName').value.trim()});
const key=l=>l.b+' '+l.name;                            // документ діє для цього товару, а не для номера, який могли зайняти знову
const valid=l=>{const r=items&&items[l.id];return!!(r&&r.n&&r.file&&r.k===key(l))};

/* ---------- гілка docs ---------- */
const fresh=p=>X.gh(p+(p.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'});
async function pull(){
 let ref;try{ref=await fresh(`/git/ref/heads/${BR}`)}catch(e){if(/ 404/.test(e.message))return{head:null,tree:null,has:new Set(),items:{}};throw e}
 const head=ref.object.sha,c=await fresh(`/git/commits/${head}`),t=await fresh(`/git/trees/${c.tree.sha}?recursive=1`),f=t.tree.find(x=>x.path===FILE);
 if(!f)throw new Error('у гілці документів немає файлу даних');
 const b=await X.gh(`/git/blobs/${f.sha}`);
 let d;try{d=JSON.parse(await X.dec(X.S().key,JSON.parse(new TextDecoder().decode(X.unb64(b.content)))))}catch(e){throw new Error('документи зашифровані іншим паролем')}
 return{head,tree:c.tree.sha,has:new Set(t.tree.map(x=>x.path)),items:d.items||{}}}
async function write(id,rec,bytes){                      // rec=null: видалити
 let sha;
 if(bytes){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},X.S().key,bytes)),o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);
  sha=(await X.gh('/git/blobs',{method:'POST',body:JSON.stringify({content:X.b64(o),encoding:'base64'})})).sha}
 for(let k=0;;k++){
  const r=await pull(),all={...r.items},was=all[id],tree=[];
  if(rec)all[id]=rec;else delete all[id];
  if(was&&was.file!==rec?.file&&r.has.has('f/'+was.file))tree.push({path:'f/'+was.file,mode:'100644',type:'blob',sha:null});
  if(sha)tree.push({path:'f/'+rec.file,mode:'100644',type:'blob',sha});
  const b=await X.gh('/git/blobs',{method:'POST',body:JSON.stringify({content:JSON.stringify(await X.enc(X.S().key,JSON.stringify({v:1,items:all}))),encoding:'utf-8'})});
  tree.push({path:FILE,mode:'100644',type:'blob',sha:b.sha});
  const t=await X.gh('/git/trees',{method:'POST',body:JSON.stringify({...(r.tree?{base_tree:r.tree}:{}),tree})});
  const c=await X.gh('/git/commits',{method:'POST',body:JSON.stringify({message:'docs',tree:t.sha,parents:r.head?[r.head]:[]})});
  try{if(r.head)await X.gh(`/git/refs/heads/${BR}`,{method:'PATCH',body:JSON.stringify({sha:c.sha})});
   else await X.gh('/git/refs',{method:'POST',body:JSON.stringify({ref:'refs/heads/'+BR,sha:c.sha})});items=all;return}
  catch(e){if(k<3&&/ (409|422)/.test(e.message)){await new Promise(z=>setTimeout(z,300*(k+1)));continue}throw e}}}

/* ---------- блок у редакторі лота ---------- */
let touched=false,wasBrand=false,err='';
function init(x){X=x;
 $('chBox').innerHTML=`<label class="ck"><input type="checkbox" id="fCh"> Крутити в каналі: повторний пост раз на 3 дні, лот обирається випадково</label>
 <div id="chDoc" class="hide" style="margin-top:10px"><p class="note" id="chT" style="margin:0 0 8px"></p>
 <div class="g2"><label>Номер накладної<input id="chN" autocomplete="off"></label><label>Інвойс (фото або PDF, до 10 МБ)<input id="chF" type="file" accept="image/*,application/pdf"></label></div>
 <div class="stGo"><button id="chS">Зберегти документ</button><button id="chV" class="hide">Відкрити інвойс</button><button id="chD" class="dng hide">Видалити документ</button></div>
 <p class="err" id="chE"></p></div>`;
 $('fCh').onchange=()=>{touched=true;draw()};
 $('chS').onclick=save;$('chV').onclick=view;$('chD').onclick=drop;
 for(const i of['fB','fName','fId'])$(i).addEventListener('input',()=>{if(!E)return;const b=isBrand(cur().b,cur().name);if(b!==wasBrand){wasBrand=b;touched=false;$('fCh').checked=b?E.ch===true:E.ch!==false}draw()})}
async function open(l){E=l;touched=false;err='';busy=false;wasBrand=isBrand(l.b,l.name);$('fCh').checked=on(l);$('chN').value='';$('chF').value='';
 const my=++seq;draw(true);if(items){draw();return}
 try{const r=await pull();if(!items)items=r.items}catch(e){err='Документи не завантажились: '+e.message}
 if(my===seq&&E)draw(true)}
function draw(fill){const l=cur(),nd=isBrand(l.b,l.name),r=items&&items[l.id],ok=valid(l),c=$('fCh');
 $('chDoc').classList.toggle('hide',!nd);
 if(fill&&r&&!$('chN').value)$('chN').value=r.n;
 c.disabled=nd&&!ok&&!c.checked;
 $('chT').textContent=!nd?'':ok?`Накладна № ${r.n} від ${r.d}, інвойс «${r.name}» збережено. Галочку можна вмикати.`
  :r?`Під цим номером збережено документ на «${r.k}». Якщо це той самий товар, натисніть «Зберегти документ» ще раз.`
  :!items&&!err?'Завантажую документи…':'Для брендового товару галочка вмикається після номера накладної та інвойсу. Вони зберігаються зашифрованими, на сайт не потрапляють.';
 $('chV').classList.toggle('hide',!r);$('chD').classList.toggle('hide',!r);$('chE').textContent=err;
 for(const b of['chS','chV','chD'])$(b).disabled=busy||!items}
async function run(f){if(busy||!items)return;busy=true;err='';const my=seq;X.busy('Зберігаю…');draw();try{await f()}catch(e){if(my===seq)err=e.message}X.busy();busy=false;if(my===seq&&E)draw()}
const save=()=>run(async()=>{const l=cur(),n=$('chN').value.trim(),f=$('chF').files[0],r=items[l.id];
 if(!l.id||!l.b||!l.name)throw new Error('Спершу вкажіть № лота, бренд і назву.');
 if(!/\d/.test(n))throw new Error('Вкажіть номер накладної.');
 if(!f&&!r)throw new Error('Додайте інвойс: фото або PDF.');
 if(f&&!/^image\/|^application\/pdf$/.test(f.type))throw new Error('Інвойс має бути фото або PDF.');
 if(f&&f.size>MAX)throw new Error('Файл більший за 10 МБ.');
 if(f&&!f.size)throw new Error('Файл порожній.');
 const d=new Date().toLocaleDateString('uk-UA',{timeZone:'Europe/Kyiv'});
 await write(l.id,f?{n,k:key(l),d,file:Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join(''),name:f.name,type:f.type}:{...r,n,k:key(l)},f&&await f.arrayBuffer());
 $('chF').value='';X.toast('Документ збережено. Тепер можна ввімкнути галочку')});
const view=()=>{const r=items[cur().id],w=window.open('','_blank');run(async()=>{
 try{const j=await X.gh(`/contents/f/${r.file}?ref=${BR}`);const s=j.content?j:await X.gh('/git/blobs/'+j.sha),u=X.unb64(s.content); // понад 1 МБ contents віддає без вмісту
 const url=URL.createObjectURL(new Blob([await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},X.S().key,u.slice(12))],{type:r.type}));
 if(w)w.location=url;else location.href=url}catch(e){w&&w.close();throw e}})};
const drop=()=>{if(!confirm('Видалити накладну та інвойс цього лота? Він перестане крутитися в каналі.'))return;run(async()=>{await write(cur().id,null);$('chN').value='';$('fCh').checked=false;X.toast('Видалено. Натисніть «Готово» і збережіть на сайт')})};
/* запис у лот: поле ch лише коли відрізняється від звичайного */
function read(l){const c=$('fCh').checked,b=isBrand(l.b,l.name);if(c===!b)delete l.ch;else l.ch=c}
const check=l=>l.ch===true&&isBrand(l.b,l.name)&&items&&!valid(l)?'Щоб крутити в каналі брендовий товар, збережіть номер накладної та інвойс.':'';
return{init,open,read,check,on,close(){E=null;seq++}}
})();
