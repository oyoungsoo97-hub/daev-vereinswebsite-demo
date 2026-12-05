'use strict';
const {pages,assets,nav,logo,issues}=JSON.parse(document.getElementById('bestand').textContent);
const offline=document.documentElement.dataset.offline==='true';
const main=document.getElementById('hauptinhalt');
const rail=document.getElementById('rail');
const mobileNav=document.getElementById('mobile-nav');
const menuButton=document.querySelector('.mobile-toggle');
const service=document.querySelector('.service');
const dialog=document.getElementById('picture-view');
const pressPath='/archiv.html';
const issuePath='/daev-infoblaetter.html';
const searchPath='/suchen.html';
const libraryPaths=new Set(issues.map(issue=>issue.location.slice(1).split('#')[0]));
const paths=Object.keys(pages);
const legacy={start:'/',verein:'/',termine:'/termine.html',mitgliedschaft:'/mitglied-werden.html',archiv:issuePath,kontakt:'/kontakt.html',suche:searchPath,english:'/english.html',nachweise:'/'};
const indexes=new Map();
history.scrollRestoration='manual';
let displayedPath='';
let lastPicture=null;
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function plain(s){return s.toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');}
function state(){
 let raw=location.hash.slice(1)||'/';
 const split=raw.indexOf('#'),fragment=split<0?'':raw.slice(split+1);
 if(split>=0)raw=raw.slice(0,split);
 const query=raw.indexOf('?');let path=query<0?raw:raw.slice(0,query);
 const params=new URLSearchParams(query<0?'':raw.slice(query+1));
 if(Object.hasOwn(legacy,path))path=legacy[path];
 if(path.startsWith('ausgabe/')){
  const issue=issues.find(x=>x.id===path.slice(8));
  if(issue){const [p,anchor]=issue.location.slice(1).split('#');return {path:p,params,fragment:anchor};}
 }
 if(path.startsWith('termin/')){
  const anchor=path.endsWith('giessen')?'abschnitt-2':'abschnitt-1';
  return {path:'/termine.html',params,fragment:anchor};
 }
 return {path,params,fragment};
}
function route(path,params=new URLSearchParams(),fragment=''){
 const cleaned=new URLSearchParams(params);
 for(const [key,val] of [...cleaned])if(!val)cleaned.delete(key);
 return '#'+path+(cleaned.size?'?'+cleaned:'')+(fragment?'#'+fragment:'');
}
function setParams(params){
 const {path}=state(),next=route(path,params);
 if(location.hash!==next)history.replaceState(null,'',next);
}
function navLinks(entries,path,children=false){
 return entries.map(item=>`<li><a href="${esc(item.href)}"${item.href==='#'+path?' aria-current="page"':''}>${esc(item.label)}</a>${children&&item.children.length?`<ul>${navLinks(item.children,path,true)}</ul>`:''}</li>`).join('');
}
function simpleLinks(entries){
 return entries.map(x=>`<a href="${esc(x.href)}">${esc(x.label)}</a>`).join('');
}
function closeMenu(){
 mobileNav.hidden=true;menuButton.setAttribute('aria-expanded','false');service.open=false;
}
const pictureMap=new Map();
function originalImageUrl(id){
 if(!pictureMap.has(id)){
  const [type,encoded]=assets[id].split(',');
  const raw=atob(encoded),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
  pictureMap.set(id,URL.createObjectURL(new Blob([bytes],{type:type.slice(5).split(';')[0]})));
 }
 return pictureMap.get(id);
}
function prepContent(){
 for(const img of main.querySelectorAll('img[data-asset]'))img.src=assets[img.dataset.asset];
 if(offline){
  for(const a of main.querySelectorAll('a[data-doc]'))a.setAttribute('href',a.dataset.doc.split('/').map(encodeURIComponent).join('/'));
 }
 for(const a of main.querySelectorAll('[data-image]'))a.href=originalImageUrl(a.dataset.image);
 const first=main.querySelector('details.ce_accordion');if(first)first.open=true;
}
function buildRail(page,path){
 const groups=page.side.map(group=>`<section><h2>${esc(group.label)}</h2><ul>${navLinks(group.items,path)}</ul></section>`).join('');
 const headings=[...main.querySelectorAll('.content-text>h2[id], .content-text>h3[id]')].filter(n=>n.textContent.trim());
 const sectionNav=headings.length>=3&&headings.length<=40?`<details class="section-list"><summary>Auf dieser Seite</summary><ul>${headings.map(h=>`<li><a href="${esc(route(path,new URLSearchParams(),h.id))}">${esc(h.textContent.trim())}</a></li>`).join('')}</ul></details>`:'';
 rail.innerHTML=groups+sectionNav+(page.flag?`<div class="rail-flag"><img src="${assets[page.flag]}" alt="Äthiopische und deutsche Flagge" width="278" height="165"></div>`:'');
}
function header(page,path){
 document.getElementById('primary').innerHTML=nav[0].items.map(item=>`<a href="${esc(item.href)}" class="${item.label===page.active?'active':''}"${item.href==='#'+path?' aria-current="page"':''}>${esc(item.label)}</a>`).join('');
 for(const link of document.querySelectorAll('.phone-shortcuts a')) {
  if(link.getAttribute('href') === '#'+path) link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 }
 mobileNav.innerHTML=nav.map(g=>`<div class="menu-group"><h2>${esc(g.label)}</h2><ul>${navLinks(g.items,path,true)}</ul></div>`).join('');
}
function fields(kind,params,years){
 const label=kind==='press'?'Meldungen filtern':'Infoblätter durchsuchen';
 const searchLabel=kind==='press'?'Suchbegriff':'Titel oder Thema';
 return `<details class="finder" data-kind="${kind}" ${params.get('q')||params.get('jahr')?'open':''}><summary>${label}</summary><div class="finder-contents"><div class="filter-fields"><label>${searchLabel}<input type="search" data-filter="q" value="${esc(params.get('q'))}"></label><label>Jahrgang<select data-filter="jahr"><option value="">Alle Jahrgänge</option>${years.map(y=>`<option value="${y}" ${String(y)===params.get('jahr')?'selected':''}>${y}</option>`).join('')}</select></label></div><p class="tool-status" role="status"></p><div class="finder-results"></div></div></details>`;
}
function addFinder(path,params){
 const isPress=path===pressPath;
 if(!isPress&&!libraryPaths.has(path))return;
 const yearValues=isPress?[...main.querySelectorAll('.layout_latest time')].map(t=>t.dateTime.slice(0,4)):issues.map(i=>i.year);
 const years=[...new Set(yearValues)].sort((a,b)=>b-a);
 const heading=main.querySelector('.page-title');if(!heading)return;
 heading.insertAdjacentHTML('afterend',fields(isPress?'press':'issues',params,years));filterArchive();
}
function filterArchive(){
 const box=main.querySelector('.finder');if(!box)return;
 const q=plain(box.querySelector('[data-filter=q]').value.trim()),year=box.querySelector('select').value;
 const words=q.split(/\s+/).filter(Boolean);
 const matches=text=>words.every(w=>plain(text).includes(w));
 const list=box.querySelector('.finder-results');let count=0;let singular;let plural;
 if(box.dataset.kind==='press'){
  singular='Meldung';plural='Meldungen';
  for(const row of main.querySelectorAll('.layout_latest')){
   const date=row.querySelector('time')?.dateTime||'';
   row.hidden=!((!year||date.startsWith(year))&&matches(row.textContent));if(!row.hidden)count++;
  }
  list.innerHTML='';
 }else{
  singular='Ausgabe';plural='Ausgaben';
  const filtered=issues.filter(x=>(!year||String(x.year)===year)&&matches([x.title,x.number,x.year,...x.toc.map(t=>t.title)].join(' ')));
  count=filtered.length;
  list.innerHTML=(q||year)?'<ul class="find-list">'+filtered.map(i=>{
   const hit=q&&i.toc.find(t=>matches(t.title));
   const file=offline?i.localFile.split('/').map(encodeURIComponent).join('/'):i.url;
   const meta=[i.pages ? i.pages+' Seiten' : '', i.size].filter(Boolean).join(' · ');
   return `<li><div><a href="${esc(i.location)}">${esc(i.number)} · ${esc(i.title)}</a>${hit?`<small>S. ${esc(hit.page)} · ${esc(hit.title)}</small>`:''}</div><a class="pdf-result" href="${esc(file)}" target="_blank" rel="noopener" aria-label="PDF der Ausgabe ${esc(i.number)} öffnen">PDF öffnen</a><small class="result-meta">${esc(meta)}</small></li>`;
  }).join('')+'</ul>':'';
 }
 box.querySelector('.tool-status').textContent=count+' '+(count===1?singular:plural);
 if(q||year)list.insertAdjacentHTML('beforeend','<button class="tool-reset" type="button" data-reset>Filter zurücksetzen</button>');
}
function updateFinder(){
 const box=main.querySelector('.finder'),params=state().params;
 for(const el of box.querySelectorAll('[data-filter]'))params.set(el.dataset.filter,el.value);
 setParams(params);filterArchive();
}
function runSearch(params){
 const form=main.querySelector('.mod_search form');
 if(!form)return;
 const input=form.elements.keywords;
 const query=(params.get('keywords')||params.get('q')||'').trim();
 input.value=query;
 let out=main.querySelector('.search-output');
 if(!out){out=document.createElement('section');out.className='search-output';form.after(out);}
 if(!query){out.replaceChildren();return;}
 const terms=plain(query).split(/\s+/).filter(Boolean),found=[];
 for(const path of paths){
  const page=pages[path];
  if(!indexes.has(path))indexes.set(path,plain(page.text));
  const content=indexes.get(path),title=plain(page.title);
  if(!terms.every(w=>title.includes(w)||content.includes(w)))continue;
  const score=terms.filter(w=>title.includes(w)).length*5+(title===plain(query)?9:0);
  const position=Math.max(0,content.indexOf(terms[0])-55);
  const snippet=(position?'… ':'')+page.text.slice(position,position+194)+(page.text.length>position+194?' …':'');
  found.push({path,score,title:page.title,snippet});
 }
 found.sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title,'de'));
 const amount=Math.max(20,(parseInt(params.get('anzahl'),10)||20));
 out.innerHTML=`<p class="tool-status" role="status">${found.length} Treffer</p><ul class="search-results">${found.slice(0,amount).map(x=>`<li><a href="#${esc(x.path)}">${esc(x.title)}</a><small>${esc(x.snippet)}</small></li>`).join('')}</ul>${found.length>amount?'<button type="button" class="action more-results">Weitere Treffer anzeigen</button>':''}`;
}
function focusFragment(fragment){
 if(!fragment)return false;
 let id=fragment;try{id=decodeURIComponent(fragment);}catch{}
 const element=document.getElementById(id)||[...main.querySelectorAll('[name]')].find(x=>x.getAttribute('name')===id);
 if(!element)return false;
 for(let p=element.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
 element.scrollIntoView({block:'start'});if(!element.matches('a,button,input,select,summary'))element.setAttribute('tabindex','-1');element.focus({preventScroll:true});return true;
}
