/* KyivLot: static SEO pages for lots (/lot/ID/). Used by tools/build and by /admin on every save. */
(function(g){
const SITE='https://kyivlot.github.io/';
const CATN={glasses:'Окуляри',watches:'Годинники',bags:'Сумки',shoes:'Взуття',tech:'Електроніка',auto:'Авто'};
const PRE={glasses:'Сонцезахисні окуляри ',watches:'Годинник '};
const ST={reserved:'Зарезервовано',few:'Залишилось мало',bulk:'Є в наявності, великий запас'};
const MORE={"101": "Тонка металева оправа робить окуляри легкими, тому окуляри зручно носити цілий день. Градієнтні лінзи темніші зверху і світліші знизу: зручно і за кермом, і в місті. Два образи в одній моделі: з накладкою Medusa вони виглядають статусно, без неї стримано.", "102": "Широка оправа добре сидить на більшості типів обличчя і підходить і чоловікам, і жінкам. Градієнтні лінзи зручні для міста та подорожей. Модель легко поєднується і з повсякденним, і з діловим одягом.", "103": "Піднята зовнішня лінія «котячого ока» візуально підтягує риси обличчя і додає образу жіночності. Темні лінзи добре захищають від яскравого сонця. Ідеально пасують до літніх суконь, тренчів і вечірніх образів.", "104": "Біла оправа з чорними дужками робить окуляри головним акцентом образу. Модель із лінійки Symbole з характерним геометричним силуетом. Добре виглядає з мінімалістичним одягом і на відпочинку.", "105": "Суцільна лінза-щит дає широкий огляд і добрий захист від сонця збоку. Золотиста металева оправа та Medusa по центру роблять модель помітною. Для тих, хто любить сміливий стиль.", "106": "Жовті лінзи роблять картинку яскравішою та контрастнішою, особливо в похмуру погоду. Фактурні дужки додають деталі, яку помічають зблизька. Підійде для літа, фестивалів і відпочинку.", "107": "Великий прямокутник у черепаховій оправі додає образу ретро-шарму. Світлі рожеві лінзи пасують для міста і не приховують очі повністю. Металеві вставки з Medusa на скронях виглядають дорого.", "108": "Черепаховий колір і сірі лінзи: універсальне поєднання, яке пасує до будь-якого одягу і тону шкіри. Велика прямокутна форма добре прикриває очі від сонця. Окуляри на щодень, які не набридають.", "109": "Коричнева оправа з коричневими лінзами дає м'яку теплу картинку і менше втомлює очі. Стримана модель без зайвого декору, лише фірмова Medusa на скронях. Добре виглядає і з діловим, і з повсякденним одягом.", "110": "Та сама виразна форма, що й у чорної версії Medusa Aviator, але у теплішій черепаховій оправі. Коричневі лінзи підходять для яскравого сонця і зручні за кермом. Підійде і чоловікам, і жінкам.", "111": "Повністю чорна модель: чорна оправа і чорні лінзи. Великий прямокутник добре захищає очі і пасує до будь-якого гардеробу. Металеві вставки з Medusa додають елегантності.", "112": "Безоправні лінзи і подвійний місток роблять окуляри дуже легкими, на обличчі вони майже не відчуваються. Поєднання золота і чорного виглядає дорого, але не крикливо. Підійде і чоловікам, і жінкам.", "113": "Металева оправа з пластиковими елементами поєднує легкість і міцність. Золото з чорним і Medusa на скронях дають впізнаваний стиль Versace без зайвого блиску. Універсальна модель на кожен день.", "201": "Годинник у фірмовій дерев'яній коробці виглядає як готовий подарунок. Металевий браслет зручно сидить на руці. Перед покупкою можемо надіслати додаткові фото або відео годинника зблизька.", "202": "Округлий корпус і заводна головка в захисній дузі з синім кабошоном: впізнаваний силует лінійки Ballon Bleu. Сріблястий циферблат з римськими цифрами пасує і до ділового, і до вечірнього образу. Перед покупкою можемо надіслати додаткові фото або відео.", "203": "Чорний циферблат без цифр з однією крапкою на позначці 12 став символом Movado. Корпус 40 мм пасує і на чоловічу, і на середню руку. Годинник для тих, хто цінує мінімалізм.", "204": "Той самий Movado Museum Classic 40 мм, але з комплектом, як на фото. Добрий варіант для подарунка. Перед покупкою можемо надіслати додаткові фото або відео.", "301": "Синя тканина шамбре з принтом Signature виглядає свіжо і не так марко, як світлі сумки. Регульований ремінь: носіть на поясі, через плече або навхрест на грудях. Вміщує телефон, гаманець, ключі та навушники.", "302": "Натуральна чорна шкіра з часом виглядає тільки краще. Компактний формат: телефон, гаманець, ключі та документи. Сумка на кожен день, яка пасує до будь-якого одягу.", "303": "Блискавка по периметру надійно закриває портмоне, нічого не випаде. Всередині відділення для карток, купюр і монет. Фірмовий канвас Signature стійкий до потертостей.", "401": "Фірмовий ремінець у формі літери H впізнають одразу. Верх з телячої шкіри, яка м'якне під ногу. Пасують до шортів, льняних штанів і літніх образів.", "402": "Гладка чорна шкіра легко чиститься і виглядає охайно. Мінімалістичний силует з написом Prada Milano збоку пасує і до джинсів, і до класичних штанів. Всесезонна модель.", "501": "Металевий корпус легкий і міцний. Знімний кабель легко замінити, якщо він пошкодиться. Навушники щільно сидять у вусі та добре ізолюють від шуму. Для оптових замовлень напишіть нам кількість.", "502": "IPL-технологія дозволяє робити процедури вдома, без походів у салон. Охолодження Sapphire Cooling робить процедуру комфортнішою. У комплекті захисні окуляри, тож усе потрібне для старту вже є.", "503": "Підійде для домашнього використання і для майстрів. Для оптових замовлень напишіть нам потрібну кількість.", "601": "Три шари захищають авто від дощу, снігу, пилу і пташиного посліду. Кріплення на липучках не дає вітру зірвати чохол. Фото конкретного чохла і його стану надсилаємо на запит, ціна залежить від стану.", "304": "Tabby впізнається з першого погляду завдяки металевій C. Червоний колір оживляє і повсякденний, і вечірній образ. Ланцюжок можна вкоротити й носити сумку на плечі.", "305": "Строга чорна шкіра з фактурою crossgrain не боїться подряпин і довго виглядає новою. Окремий гаманець на блискавці можна брати з собою без сумки. Ця модель є в одному екземплярі.", "306": "Принт вишень робить сумку помітною, але не крикливою. Вміщує телефон, картки та ключі. Підходить на прогулянку, побачення чи свято.", "307": "Компактний тоут, у який вміщуються телефон, гаманець, косметичка та документи. Вишитий тигр додає характеру класичній канві Coach.", "308": "Колаборація Coach і Peanuts для тих, хто цінує гумор у деталях. Розмір 22 зручний на кожен день: місткий, але не громіздкий.", "309": "Field Tote підходить для роботи й навчання: є місце для ноутбука, документів і щоденних речей. Широкий ремінь у смужку зручно лягає на плече навіть під вагою. Ця модель є в одному екземплярі.", "310": "Денім Signature робить сумку легкою за настроєм, а два ремені дають два образи: повсякденний зі шкіряним ременем і вечірній із ланцюжком. Ця модель є в одному екземплярі.", "311": "Маленька сумка-камера для телефона, карток і помади. Яскравий ремінь у смужку легко регулюється по довжині.", "312": "Мініатюрний саквояж виглядає охайно і в місті, і в поїздці. Можна носити в руці або через плече.", "313": "Колекційна модель для поціновувачів Disney: нашивки зі Злою Королевою з «Білосніжки». Вміщує телефон, картки та навушники.", "314": "Поясна сумка з канви GG, яку можна носити на поясі або через груди. Місткості достатньо для телефона, гаманця, ключів і документів."};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>String(Math.round(+n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const GAL={"g1": ["a3/g1-1.jpg", "ph/g1-2.jpg", "ph/g1-3.jpg", "ph/kit-v1.jpg", "ph/kit-v2.jpg", "ph/kit-v3.jpg"], "g2": ["a3/g2-1.jpg", "ph/g2-2.jpg", "ph/g2-3.jpg", "ph/kit-v1.jpg", "ph/kit-v2.jpg", "ph/kit-v3.jpg"], "g3": ["a3/g3-1.jpg", "ph/g3-2.jpg", "ph/g3-3.jpg", "ph/kit-v1.jpg", "ph/kit-v2.jpg", "ph/kit-v3.jpg"], "g4": ["a3/g4-1.jpg", "ph/g4-2.jpg", "ph/g4-3.jpg", "ph/kit-p1.jpg", "ph/kit-p2.jpg", "ph/kit-p3.jpg"], "g5": ["a3/g5-1.jpg", "ph/g5-2.jpg", "ph/g5-3.jpg", "ph/kit-v1.jpg", "ph/kit-v2.jpg", "ph/kit-v3.jpg"], "g6": ["a3/g6-1.jpg", "ph/g6-2.jpg", "ph/g6-3.jpg", "ph/kit-p1.jpg", "ph/kit-p2.jpg", "ph/kit-p3.jpg"], "g7": ["a3/g7-1.jpg", "ph/g7-2.jpg", "ph/g7-3.jpg", "ph/kit-v1.jpg", "ph/kit-v2.jpg", "ph/kit-v3.jpg"], "g8": ["a3/g8-1.jpg", "ph/g8-2.jpg", "ph/kit-v1.jpg", "ph/kit-v2.jpg", "ph/kit-v3.jpg"], "g9": ["a3/g9-1.jpg", "ph/g9-2.jpg", "ph/g9-3.jpg", "ph/kit-v1.jpg", "ph/kit-v2.jpg", "ph/kit-v3.jpg"], "g10": ["a3/g10-1.jpg", "ph/g10-2.jpg", "ph/g10-3.jpg", "ph/kit-v1.jpg", "ph/kit-v2.jpg", "ph/kit-v3.jpg"], "g11": ["a3/g11-1.jpg", "ph/g11-2.jpg", "ph/g11-3.jpg", "ph/kit-v1.jpg", "ph/kit-v2.jpg", "ph/kit-v3.jpg"], "g12": ["a3/g12-1.jpg", "ph/g12-2.jpg", "ph/g12-3.jpg", "ph/kit-v1.jpg", "ph/kit-v2.jpg", "ph/kit-v3.jpg"], "g13": ["a3/g13-1.jpg", "ph/g13-2.jpg", "ph/g13-3.jpg", "ph/kit-v1.jpg", "ph/kit-v2.jpg", "ph/kit-v3.jpg"], "w4": ["a3/w4-1.jpg", "ph/w4-2.jpg", "ph/w4-x1.jpg", "ph/w4-x2.jpg", "ph/w4-x3.jpg", "ph/w4-x4.jpg", "ph/w4-x5.jpg", "ph/w4-x6.jpg"], "w2": ["a3/w2-1.jpg", "ph/w2-2.jpg", "ph/w2-3.jpg", "ph/w2-4.jpg"], "w1": ["a3/w1-1.jpg", "ph/w1-2.jpg", "ph/w1-3.jpg", "ph/w1-4.jpg", "ph/mov-c.jpg", "ph/mov-w.jpg"], "w3": ["a3/w3-1.jpg", "ph/w3-2.jpg", "ph/w3-3.jpg", "ph/w3-4.jpg", "ph/mov-c.jpg", "ph/mov-w.jpg"], "b1": ["a3/b1-1.jpg", "ph/b1-2.jpg", "ph/b1-3.jpg", "ph/coach-docs.jpg"], "b2": ["a3/b2-1.jpg", "ph/b2-2.jpg", "ph/b2-3.jpg", "ph/b2-4.jpg", "ph/coach-docs.jpg"], "b3": ["a3/b3-1.jpg", "ph/b3-2.jpg", "ph/b3-3.jpg", "ph/b3-4.jpg"], "s1": ["a3/s1-1.jpg", "ph/s1-2.jpg", "ph/s1-3.jpg", "ph/s1-4.jpg"], "s2": ["a3/s2-1.jpg", "ph/s2-2.jpg", "ph/s2-3.jpg", "ph/s2-4.jpg"], "e1": ["a3/e1-1.jpg", "ph/e1-h1.jpg", "ph/e1-h2.jpg", "ph/e1-h3.jpg", "ph/e1-h4.jpg", "ph/e1-h5.jpg", "ph/e1-h6.jpg", "ph/e1-h7.jpg", "ph/e1-h8.jpg"], "e3": ["a3/e3-1.jpg", "ph/e3-2.jpg", "ph/e3-3.jpg", "ph/e3-4.jpg"], "e2": ["a3/e2-1.jpg", "ph/e2-2.jpg", "ph/e2-3.jpg"], "c1": ["a3/c1-1.jpg", "ph/c1-2.jpg", "ph/c1-3.jpg", "ph/c1-4.jpg"]};
const KITS={glasses:['ph/kit-v1.jpg','ph/kit-v2.jpg','ph/kit-v3.jpg'],bags:['ph/coach-docs.jpg']};
const GCK=[1,2,3,4].map(i=>`ph/kit-gc${i}.jpg`),KITN={versace:KITS.glasses,prada:['ph/kit-p1.jpg','ph/kit-p2.jpg','ph/kit-p3.jpg'],coach:KITS.bags,burberry:[1,2,3,4].map(i=>`ph/kit-bb${i}.jpg`),'gucci-red':[...GCK,'ph/kit-gr1.jpg','ph/kit-gr2.jpg'],'gucci-green':[...GCK,'ph/kit-gg1.jpg','ph/kit-gg2.jpg'],omega:[1,2,3,4,5,6].map(i=>`ph/w4-x${i}.jpg`)};
const kitPh=l=>[...(!l.kit?[]:l.kit===true?(KITS[l.cat]||[]):(KITN[l.kit]||[])),...(l.kitImg||[])]; // kitImg: свої фото комплекту з адмінки
const imgs=l=>l.img&&l.img.length?[...l.img,...kitPh(l)]:(GAL[l.p]||[`a3/${l.p}-1.jpg`]);
const full=l=>`${l.b} ${l.name}`;
const sold=l=>!!(l.sold||l.q===0);
const path=l=>`lot/${l.id}/index.html`;
const url=l=>`${SITE}lot/${l.id}/`;
const cut=(s,n)=>{s=String(s).replace(/\s+/g,' ').trim();if(s.length<=n)return s;s=s.slice(0,n-1);return s.slice(0,Math.max(s.lastIndexOf(' '),n-20)).replace(/[,.:;—-]+$/,'')+'…'};
function page(l,all){
 const name=full(l),pz=`${l.from?'від ':''}${fmt(l.c)} грн`,t1=`${PRE[l.cat]||''}${name}, ${pz} | KyivLot`,title=t1.length<=72?t1:`${name}, ${pz} | KyivLot`;
 const desc=cut(l.desc||`${PRE[l.cat]||''}${name}`,100)+` Ціна ${l.from?'від ':''}${fmt(l.c)} грн. Без передоплати, огляд на Новій пошті.`;
 const im=imgs(l),off=l.o&&l.o>l.c?Math.round((1-l.c/l.o)*100):0,so=sold(l);
 const status=so?'Продано':(ST[l.st]||(l.q>0&&l.q<=2?'Залишилось мало':'В наявності'));
 const tg='https://t.me/POPURKA?text='+encodeURIComponent(`Добрий день! Цікавить лот № ${l.id}: ${name}.`);
 const same=(all||[]).filter(x=>x.id!==l.id&&x.cat===l.cat&&!x.hide).slice(0,12);
 const other=Object.keys(CATN).filter(c=>c!==l.cat&&(all||[]).some(x=>x.cat===c&&!x.hide));
 const ld=[{'@context':'https://schema.org','@type':'Product',name,brand:{'@type':'Brand',name:l.b},sku:String(l.id),category:CATN[l.cat]||'',
   image:im.map(p=>SITE+p),description:cut(`${l.desc||''} ${MORE[l.id]||''}`,600),url:url(l),
   offers:{'@type':'Offer',priceCurrency:'UAH',price:String(l.c),itemCondition:'https://schema.org/NewCondition',
    availability:so?'https://schema.org/SoldOut':l.st==='reserved'?'https://schema.org/OutOfStock':'https://schema.org/InStock',url:url(l),
    shippingDetails:{'@type':'OfferShippingDetails',shippingDestination:{'@type':'DefinedRegion',addressCountry:'UA'}},
    seller:{'@type':'Organization',name:'KyivLot',url:SITE}}},
  {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[
   {'@type':'ListItem',position:1,name:'KyivLot',item:SITE},
   {'@type':'ListItem',position:2,name:CATN[l.cat]||'Каталог',item:SITE+'#grid'},
   {'@type':'ListItem',position:3,name,item:url(l)}]}];
 const specs=(l.specs||[]).filter(r=>r&&r[0]&&r[1]);
 return `<!DOCTYPE html>
<html lang="uk"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url(l)}">
<meta property="og:type" content="product"><meta property="og:site_name" content="KyivLot"><meta property="og:locale" content="uk_UA">
<meta property="og:title" content="${esc(name)} | KyivLot"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url(l)}"><meta property="og:image" content="${SITE+im[0]}">
<meta property="product:price:amount" content="${l.c}"><meta property="product:price:currency" content="UAH">
<meta name="theme-color" content="#0b0b0b"><meta name="color-scheme" content="light dark">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant:wght@500;600&family=Inter+Tight:wght@400;500;600;800&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>
<style>
:root{color-scheme:light dark;--bg:#ebe8e2;--paper:#f4f2ee;--plate:#eeeae2;--ink:#141414;--dim:#6f6b64;--line:#cfcac1;--acc:#b3261e;--gold:linear-gradient(135deg,#fff1bf,#e9c873 40%,#c79a3a 70%,#8a6a1f)}
*{box-sizing:border-box;margin:0}body{background:var(--bg);color:var(--ink);font:16px/1.55 'Inter Tight',system-ui,sans-serif}
a{color:inherit}.w{max-width:1180px;margin:0 auto;padding:0 20px}
header{background:#0b0b0b;color:#f3efe4}header .w{display:flex;align-items:center;justify-content:space-between;height:64px}
.lg{display:flex;align-items:center;gap:10px;text-decoration:none;font-weight:800;letter-spacing:.14em}.lg img{height:30px}
header nav a{margin-left:18px;text-decoration:none;font-size:14px;opacity:.85}header nav a:hover{opacity:1}
.bc{font-size:13px;color:var(--dim);padding:22px 0 14px}.bc a{text-decoration:none}.bc a:hover{text-decoration:underline}
.lot{display:grid;grid-template-columns:1.1fr 1fr;gap:40px;padding-bottom:50px}
.ph{background:var(--plate);border:1px solid var(--line);aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;padding:6%}
.cap{font-size:12px;color:var(--dim,#777);margin:8px 0 0}.ph img{max-width:100%;max-height:100%;object-fit:contain;mix-blend-mode:multiply}
.th{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:8px}.th span{display:block;min-width:0;overflow:hidden;cursor:pointer;aspect-ratio:1/1;background:var(--plate);border:1px solid var(--line);padding:6%}.th img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}
.no{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--dim)}.br{font-size:14px;letter-spacing:.18em;text-transform:uppercase;margin-top:14px}
h1{font:600 clamp(32px,4.4vw,52px)/1.05 Cormorant,Georgia,serif;margin:6px 0 18px}
.pr{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;padding:16px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.pr b{font-size:34px;font-weight:800}.pr s{color:var(--dim)}.pr i{font-style:normal;color:var(--acc);font-weight:600}
.stt{margin:14px 0;font-weight:600}.stt.sold{color:var(--acc)}
.cta{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:18px 0 26px}.cta a{display:block;text-align:center;padding:15px 10px;text-decoration:none;font-weight:600;border:1px solid var(--ink)}
.cta a.m{background:var(--ink);color:var(--paper)}.cta a:hover{opacity:.85}
h2{font:600 26px/1.2 Cormorant,Georgia,serif;margin:28px 0 10px}p{margin:0 0 12px}
table{width:100%;border-collapse:collapse;font-size:15px}td{padding:9px 0;border-bottom:1px dashed var(--line);vertical-align:top}td:first-child{color:var(--dim);width:45%;padding-right:12px}
ul.t{padding-left:18px}ul.t li{margin:4px 0}
.rel{border-top:1px solid var(--line);padding:26px 0 40px}.rel h2{margin-top:0}.rel nav{display:flex;flex-wrap:wrap;gap:8px}
.rel nav a{padding:8px 12px;border:1px solid var(--line);text-decoration:none;font-size:14px;background:var(--paper)}.rel nav a:hover{border-color:var(--ink)}
footer{background:#0b0b0b;color:#cfc8b8;font-size:14px;padding:26px 0}footer .w{display:flex;flex-wrap:wrap;gap:10px 22px;justify-content:space-between}footer a{text-decoration:none}footer b{background:var(--gold);-webkit-background-clip:text;background-clip:text;color:transparent}
@media (prefers-color-scheme:dark){:root{--bg:#0b0b0b;--paper:#111110;--ink:#f3efe4;--dim:#8a8579;--line:#2a2722}.cta a.m{background:#e3bf6a;color:#0b0b0b;border-color:#e3bf6a}.ph,.th span{border-color:#8a6a1f}}
@media (max-width:820px){.lot{grid-template-columns:1fr;gap:22px}.cta{grid-template-columns:1fr}header nav a.x{display:none}}
</style></head>
<body>
<header><div class="w"><a class="lg" href="/"><img src="/a/logo-tag.webp" alt="KyivLot" width="30" height="30">KYIVLOT</a>
<nav><a href="/#grid">Каталог</a><a class="x" href="/#how">Як замовити</a><a href="https://t.me/POPURKA" rel="noopener">Telegram</a></nav></div></header>
<main class="w">
<nav class="bc" aria-label="Навігація"><a href="/">KyivLot</a> / <a href="/#grid">${esc(CATN[l.cat]||'Каталог')}</a> / ${esc(name)}</nav>
<article class="lot">
<div><div class="ph"><img src="/${esc(im[0])}" alt="${esc((PRE[l.cat]||'')+name)}, лот № ${l.id}" width="900" height="900"></div>
${im.length>1?`<div class="th">${im.slice(0,12).map((p,i)=>`<span><img src="/${esc(p)}" alt="${esc(name)}, фото ${i+1}" loading="lazy"></span>`).join('')}</div>`:''}${im.includes('ph/coach-docs.jpg')?'<p class="cap">Фото комплекту: приклад чека з іншого замовлення.</p>':''}</div>
<div>
<div class="no">Лот № ${l.id}</div><div class="br">${esc(l.b)}</div>
<h1>${esc(l.name)}</h1>
<div class="pr"><b>${l.from?'від ':''}${fmt(l.c)} грн</b>${off?`<s>${fmt(l.o)} грн</s><i>−${off}%</i>`:''}</div>
<div class="stt${so?' sold':''}">${esc(status)}</div>
<div class="cta"><a class="m" href="/#lot-${l.id}">${so?'Дивитися фото':l.st==='reserved'?'Повідомити, коли з’явиться':'Купити на сайті'}</a><a href="${tg}" rel="noopener">Написати в Telegram</a></div>
<p>${esc(l.desc||'')}</p>${MORE[l.id]?`<p>${esc(MORE[l.id])}</p>`:''}
${specs.length?`<h2>Характеристики</h2><table>${specs.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>`:''}
<h2>Оплата і доставка</h2>
<ul class="t"><li>Без передоплати: оглядаєте товар у відділенні Нової пошти й оплачуєте після огляду.</li><li>Також можлива оплата переказом на картку.</li><li>Відправка Новою поштою по всій Україні в день замовлення або наступного дня.</li><li>Самовивіз у Києві: Поділ, Оболонь.</li><li>Якщо річ не підійшла, її можна <a href="/#return">повернути протягом 14 днів</a> з дня отримання, з бирками. Якщо помилка з нашого боку, доставку оплачуємо ми.</li><li>Додаткові фото й відео надсилаємо на запит.</li></ul>
</div></article>
${same.length?`<section class="rel"><h2>Інші лоти: ${esc((CATN[l.cat]||'').toLowerCase())}</h2><nav>${same.map(x=>`<a href="/lot/${x.id}/">${esc(full(x))}</a>`).join('')}</nav></section>`:''}
${other.length?`<section class="rel"><h2>Інші категорії</h2><nav>${other.map(c=>`<a href="/#grid">${CATN[c]}</a>`).join('')}</nav></section>`:''}
</main>
<footer><div class="w"><span>© 2026 <b>KyivLot</b> · Київ · <a href="tel:+380974229585">+380 97 422 95 85</a></span><span><a href="https://t.me/POPURKA" rel="noopener">Telegram</a> · <a href="https://www.instagram.com/kyivlot/" rel="noopener">Instagram</a> · <a href="https://www.tiktok.com/@kyivlot_" rel="noopener">TikTok</a> · <a href="https://kyivlot.olx.ua/uk/home/" rel="noopener">OLX</a> · <a href="https://shafa.ua/uk/member/user-670640445" rel="noopener">Shafa</a> · <a href="/#return">Повернення</a> · <a href="/?bug=lot-${l.id}" rel="nofollow">Повідомити про помилку</a></span></div></footer>
<script>document.querySelectorAll('.th img').forEach(t=>t.onclick=()=>{document.querySelector('.ph img').src=t.src})</script>
<script src="/hit.js" defer></script>
</body></html>
`}
function sitemap(lots){const v=lots.filter(l=>!l.hide);
 return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${SITE}</loc><changefreq>daily</changefreq><priority>1.0</priority></url>
${v.map(l=>`<url><loc>${url(l)}</loc><changefreq>weekly</changefreq><priority>${sold(l)?'0.3':'0.8'}</priority></url>`).join('\n')}
</urlset>
`}
function pages(lots){const v=lots.filter(l=>!l.hide),m={};v.forEach(l=>m[path(l)]=page(l,v));return m}
g.KLPAGE={page,pages,sitemap,path,url,kits:KITN};
})(typeof window!=='undefined'?window:globalThis);
