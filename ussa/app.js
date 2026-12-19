const $=s=>document.querySelector(s);
let docs=[],sections={},routes=[];
const routeMap=()=>new URLSearchParams(location.search).get("page")||"home";
const clean=s=>(s||"").replace(/\s+/g," ").trim();
const icons={home:"⌂",levels:"◉",usss:"⬡",radio:"⌁",exam:"✦",codes:"§",laws:"▤",security:"⬡",regulations:"▣",links:"↗",all:"☷"};
async function load(){
 try{[docs,sections,routes]=await Promise.all(["documents.json","sections.json","routes.json"].map(x=>fetch(x).then(r=>{if(!r.ok)throw Error(x);return r.json()})));}
 catch(e){$("#view").innerHTML='<div class="empty">Не удалось загрузить базу. Убедитесь, что все JSON-файлы находятся рядом с index.html и сайт открыт через веб-сервер.</div>';return;}
 renderNav(); render();
}
function renderNav(){
 const groups=[...new Set(routes.map(r=>r[3]))];
 $("#nav").innerHTML=groups.map(g=>`<div class="nav-group"><h4>${g.toUpperCase()}</h4>${routes.filter(r=>r[3]===g).map(r=>`<a class="nav-link" data-page="${r[0]}" href="index.html?page=${r[0]}"><span class="ico">${r[2]}</span>${r[1]}</a>`).join("")}</div>`).join("");
}
function goto(id){location.href="index.html?page="+encodeURIComponent(id)}
function docsFor(id){
 const cats={codes:["Кодексы"],laws:["Законы"],security:["USSS и безопасность"],regulations:["Регламенты и уставы"],links:["Ссылки и материалы"]};
 return docs.filter(d=>id==="all"|| (cats[id]||[]).includes(d.category));
}
function titleFor(id){return (routes.find(r=>r[0]===id)||routes[0])[1]}
function heading(id,desc){return `<div class="eyebrow">${id==="home"?"MAJESTIC USSS ORLANDO":"БИБЛИОТЕКА MAJESTIC"}</div><h1>${titleFor(id)}</h1><p class="lead">${desc}</p>`}
function render(){
 const id=routeMap(), route=routes.find(r=>r[0]===id)||routes[0];
 $("#crumb").textContent=(route[3]==="Основное"?"Раздел":route[3])+" / "+route[1];
 document.querySelectorAll(".nav-link").forEach(a=>a.classList.toggle("active",a.dataset.page===id));
 if(id==="home") return home();
 if(["levels","usss","radio","exam","advocates","officials","prosecutors","pk","uk","ak-dk","zot","points"].includes(id)) return section(id,route);
 if(["codes","laws","security","regulations","links","all"].includes(id)) return library(id,route);
}
function home(){
 $("#view").innerHTML=`<div class="eyebrow">MAJESTIC • ORLANDO</div><div class="hero"><img src="assets/emblem.webp" onerror="this.style.display='none'"><div><h2>Справочник USSS Orlando</h2><p>Единая библиотека материалов, служебных памяток, кодексов, законов, регламентов и уставов. Выбирайте раздел или ищите по тексту документов.</p></div></div><div class="stats"><div class="stat"><b>${docs.length}</b><span>документов в базе</span></div><div class="stat"><b>${routes.length-1}</b><span>разделов интерфейса</span></div><div class="stat"><b>Локально</b><span>поиск работает в браузере</span></div></div><div class="section-head"><h2>Служебные разделы</h2></div><div class="grid">${["levels","usss","radio","exam"].map(k=>card(k)).join("")}</div><div class="section-head"><h2>База документов</h2></div><div class="grid">${["codes","laws","security","regulations","links","all"].map(k=>card(k)).join("")}</div><div class="source-note">Материалы загружены из предоставленных архивов. Интерфейс не подтверждает их юридическую актуальность: перед применением сверяйте редакции с официальными публикациями сервера.</div>`;
}
function card(k){let r=routes.find(x=>x[0]===k);return `<a class="card" href="index.html?page=${k}"><span class="ico">${r[2]}</span><h3>${r[1]}</h3><p>${r[4]}</p></a>`}
function section(id,r){
 const markup=sections[id]||"<p>Материал отсутствует в исходном архиве.</p>";
 $("#view").innerHTML=heading(id,r[4])+`<article class="article"><div class="article-body">${markup}</div></article><div class="source-note">Раздел перенесён из исходной памятки пользователя. Его содержание не проходило независимую проверку актуальности. Сверяйте ссылки на статьи с документами из библиотеки.</div>`;
}
function library(id,r){
 const list=docsFor(id);
 $("#view").innerHTML=heading(id,r[4])+`<div class="toolbar"><input class="search" id="q" placeholder="⌕  Поиск по документам, статьям и тексту…" autocomplete="off"><select class="filter" id="sort"><option value="az">По названию А–Я</option><option value="za">По названию Я–А</option><option value="cat">По категории</option></select></div><div class="muted" id="count"></div><div class="doc-list" id="results"></div><div class="source-note">В каталоге отображается текст из предоставленных архивов без подтверждения, что это последняя редакция. Названия, которые были повреждены в источнике, восстановлены по первым строкам соответствующего документа.</div>`;
 const draw=()=>{
  const q=clean($("#q").value).toLocaleLowerCase("ru"), sort=$("#sort").value;
  let found=list.filter(d=>!q||(d.title+" "+d.category+" "+d.body).toLocaleLowerCase("ru").includes(q));
  found.sort((a,b)=>sort==="za"?b.title.localeCompare(a.title,"ru"):sort==="cat"?a.category.localeCompare(b.category,"ru")||a.title.localeCompare(b.title,"ru"):a.title.localeCompare(b.title,"ru"));
  $("#count").textContent=`Найдено документов: ${found.length} из ${list.length}`;
  $("#results").innerHTML=found.length?found.map(d=>`<div class="doc-card" data-doc="${d.id}" tabindex="0"><div class="doc-icon">§</div><div class="doc-info"><h3>${escapeHtml(d.title)}</h3><p>${escapeHtml(d.category)} · ${d.body.length.toLocaleString("ru")} знаков</p></div><span class="tag">Открыть →</span></div>`).join(""):'<div class="empty">Ничего не найдено. Попробуйте изменить запрос.</div>';
  $("#results").querySelectorAll("[data-doc]").forEach(el=>{el.onclick=()=>openDoc(el.dataset.doc);el.onkeydown=e=>{if(e.key==="Enter")openDoc(el.dataset.doc)}});
 };
 $("#q").oninput=draw;$("#sort").onchange=draw;draw();
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function openDoc(id){
 const d=docs.find(x=>x.id===id);if(!d)return;
 $("#crumb").textContent="Документ / "+d.title;
 $("#view").innerHTML=`<button class="icon-btn" onclick="history.back()">← Назад к списку</button><div class="eyebrow" style="margin-top:30px">${escapeHtml(d.category)}</div><h1>${escapeHtml(d.title)}</h1><article class="article"><div class="article-body">${escapeHtml(d.body)}</div></article><div class="source-note">Источник: архив, переданный пользователем. Текст показан как получен; юридическая актуальность и полнота не подтверждены.</div>`;
 window.scrollTo(0,0);
}
$("#menu").onclick=()=>$("#sidebar").classList.toggle("open");
$("#print").onclick=()=>window.print();
$("#continue").onclick=()=>{localStorage.setItem("majestic-welcome-seen","1");$("#welcome").classList.add("hidden")};
window.addEventListener("popstate",render);
load().then(()=>{if(!localStorage.getItem("majestic-welcome-seen"))$("#welcome").classList.remove("hidden")});
