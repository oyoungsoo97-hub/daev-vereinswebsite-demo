function node(tag, className) {
 const el = document.createElement(tag);
 if (className) el.className = className;
 return el;
}

function panorama(page, home = false) {
 if (!page.banner) return null;
 const figure = node('figure', home ? 'street-view' : 'rubric-photo');
 const button = node('button');
 const img = node('img');
 const description = home ? 'Menschen, Fahrzeuge und Marktstände an einer unbefestigten Straße' : (page.alt || page.title);
 img.src = assets[page.banner];
 img.alt = description;
 button.type = 'button';
 button.dataset.zoom = page.banner;
 button.setAttribute('aria-label', description + ' – Bild vergrößern');
 button.append(img);
 figure.append(button);
 if (home) {
  const caption = node('span', 'picture-caption');
  caption.textContent = 'Gesamtes Straßenbild ansehen';
  button.setAttribute('aria-label', caption.textContent);
  button.append(caption);
 }
 return figure;
}

const forumArticle = '/artikel-1/articles/klein-miteinander-von-christen-und-muslimen.html';

function homeCover(page, original, heading) {
 const cover = node('section', 'journal-cover');
 cover.setAttribute('aria-labelledby', heading.id);
 const figure = node('figure', 'cover-figure');
 const frame = node('div', 'portrait-frame');
 const image = node('img', 'cover-portrait');
 image.src = assets['jones-addis'];
 image.alt = 'Zwei Freundinnen vor dem Nationalmuseum in Addis Abeba';
 const text = node('div', 'cover-copy wrap');
 const lead = original.querySelector('.opening-paragraph');
 if(heading.textContent==='Der Deutsch - Äthiopische Verein e.V.'){
  const first=node('span','name-first'),second=node('span','name-middle'),last=node('span','name-last');
  first.textContent='Der Deutsch -';second.textContent='Äthiopische';last.textContent='Verein e.V.';
  heading.replaceChildren(first,' ',second,' ',last);
 }
 text.append(heading);
 if (lead) text.append(lead);
 const credit = node('figcaption','cover-credit');
 credit.innerHTML = '<a class="photo-story" href="#' + forumArticle + '" aria-label="Zum Interview über christlich-muslimisches Zusammenleben">Zum Interview <span aria-hidden="true">→</span></a><span>Foto: <a href="https://www.flickr.com/photos/adam_jones/8744257382/" target="_blank" rel="noopener">Adam Jones</a> · Ausschnitt · <a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noopener">CC BY-SA 2.0</a></span>';
 frame.append(image);figure.append(frame,credit);cover.append(text,figure);
 main.append(cover);
 const street = panorama(page,true);
 if (street) {
  const notes=node('aside','reader-notes');
  const chapters=rail.querySelector('.section-list');
  const print=original.querySelector('.syndication');
  notes.setAttribute('aria-label','Zum Vereinsbeitrag');notes.append(street);
  if(chapters)notes.append(chapters);
  if(print){print.querySelector('a')?.append('Seite drucken');notes.append(print);}
  original.querySelector('.content-text')?.append(notes);
 }
}

function agendaList(){
 const agenda=node('section','journal-agenda');
 const heading=node('h2');heading.textContent='Termine';
 const list=node('ol','event-list');
 const programs=[
  {from:'2027-04-02',days:'2.–4.',month:'April 2027',city:'Frankfurt am Main',title:'Äthiopienseminar und Mitgliederversammlung',action:'Programm und Anreise',href:'#/termine.html'},
  {from:'2026-10-16',days:'16.–18.',month:'Oktober 2026',city:'Gießen',title:'Äthiopienseminar in Gießen',action:'Programm mit Besuch bei Kaffee Pura',href:'#/termine.html#abschnitt-2'}
 ];
 for(const event of programs){
  const row=node('li');
  const link=node('a','event-link');link.href=event.href;
  const date=node('time','event-date');date.dateTime=event.from;
  const day=node('strong');day.textContent=event.days;
  const month=node('span');month.textContent=event.month;date.append(day,month);
  const info=node('span','event-info'),city=node('small'),title=node('strong'),action=node('span','event-action');
  city.textContent=event.city;title.textContent=event.title;action.textContent=event.action;
  info.append(city,title,action);const arrow=node('span','event-arrow');arrow.setAttribute('aria-hidden','true');arrow.textContent='→';
  link.append(date,info,arrow);row.append(link);list.append(row);
 }
 agenda.append(heading,list);return agenda;
}

function archiveNote() {
 const section = node('section', 'archive-showcase');
 section.setAttribute('aria-label', 'DÄV-Infoblätter');
 const head = node('div', 'showcase-heading');
 head.innerHTML = '<h2>DÄV-Infoblätter</h2><a href="#/daev-infoblaetter.html">Alle 65 Ausgaben</a>';
 const form = node('form','journal-search');
 form.innerHTML = '<label for="journal-query">Titel oder Thema</label><div><input id="journal-query" type="search" name="q"><button class="submit" type="submit">Infoblätter durchsuchen</button></div>';
 form.addEventListener('submit', event => {
  event.preventDefault();
  location.hash = route(issuePath,new URLSearchParams({q:form.elements.q.value.trim()})).slice(1);
 });
 section.append(head,form,coverIndex().querySelector('ul'));
 return section;
}

function homeEdition(page, original, heading) {
 homeCover(page,original,heading);
 const journal=node('section','journal wrap');
 journal.setAttribute('aria-label','Der Verein und seine Angebote');
 const controls=node('div','journal-tabs');
 controls.setAttribute('role','tablist'); controls.setAttribute('aria-label','Vereinsangebote');
 const about=node('section','journal-about source-column');
 about.append(original);
 const agenda=agendaList();
 const join=node('section','journal-membership');
 const template=document.createElement('template');template.innerHTML=pages['/mitglied-werden.html'].body;
 const intro=template.content.querySelector('.content-text .rte>p');
 const invitation=node('div');
 invitation.innerHTML='<h2>Werden Sie Mitglied!</h2>';
 if(intro)invitation.append(intro.cloneNode(true));
 const detail=node('a');detail.href='#/mitglied-werden.html';detail.textContent='Zur vollständigen Mitgliedschaftsinfo';invitation.append(detail);
 join.append(invitation,feeForm(template.content));
 const entries=[['verein','Der Verein',about],['termine','Termine',agenda],['hefte','DÄV-Infoblätter',archiveNote()],['beitritt','Mitglied werden',join]];
 const ids=entries.map(([key])=>key);
 const buttons=[];
 function choose(index,focus=false,remember=false) {
  const returnToTabs=remember && journal.getBoundingClientRect().top < -2;
  entries.forEach(([, ,panel],i)=>{
   const active=i===index;
   panel.hidden=!active;buttons[i].setAttribute('aria-selected',String(active));buttons[i].tabIndex=active?0:-1;
  });
  if(returnToTabs)journal.scrollIntoView({block:'start'});
  if(focus)buttons[index].focus({preventScroll:true});
  if(remember){
   const params=state().params;
   if(index)params.set('ansicht',ids[index]);else params.delete('ansicht');
   history.replaceState(null,'',route('/',params));
  }
 }
 journal.append(controls);
 for(const [key,label,panel] of entries){
  const i=buttons.length;
  const tab=node('button');tab.type='button';tab.id='wahl-'+key;
  const name=node('span');name.textContent=label;tab.append(name);
  tab.setAttribute('role','tab');tab.setAttribute('aria-controls','journal-'+key);
  panel.id='journal-'+key;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tab.id);panel.tabIndex=0;
  tab.addEventListener('click',()=>choose(i,false,true));
  tab.addEventListener('keydown',e=>{
   const n=entries.length;
   const next={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
   if(next===undefined)return;e.preventDefault();choose(next,true,true);
  });
  controls.append(tab);buttons.push(tab);journal.append(panel);
 }
 const routeState=state();
 choose(routeState.fragment?0:Math.max(0,ids.indexOf(routeState.params.get('ansicht'))));
 main.append(journal);
 const directory=node('div','journal-directory wrap');directory.append(rail);main.append(directory);
}

function feeForm(original) {
 const section = node('section', 'contribution');
 section.setAttribute('aria-label', 'Jahresbeitrag und Formulare');
 const choices = [
  ['reg', 'Regulärer Beitrag', '60 €'],
  ['red', 'Ermäßigt auf Antrag', '30 €'],
  ['org', 'Juristische Personen', '90 €']
 ];
 section.innerHTML = '<fieldset><legend>Jahresbeitrag</legend>' +
  choices.map(([value, name, amount], index) =>
   '<label><input type="radio" name="beitragsart" value="' + value + '"' + (index === 0 ? ' checked' : '') + '><span>' + name + '</span><strong>' + amount + '</strong></label>'
  ).join('') + '</fieldset><div class="fee-docs" aria-live="polite"></div>';
 const join = original.querySelector('a[data-doc*="Beitrittsformular"]');
 const reduction = original.querySelector('a[data-doc*="Beitragsminderung"]');
 const links = section.querySelector('.fee-docs');
 function showDocuments() {
  const selected = section.querySelector('input:checked').value;
  const documents = selected === 'red' ? [join, reduction] : [join];
  links.replaceChildren();
  for (const doc of documents.filter(Boolean)) {
   const link = doc.cloneNode(true);
   link.removeAttribute('id');
   if(offline && link.dataset.doc) link.href=link.dataset.doc.split('/').map(encodeURIComponent).join('/');
   links.append(link);
  }
 }
 section.addEventListener('change', showDocuments);
 showDocuments();
 return section;
}

function coverIndex() {
 const section = node('section', 'cover-index');
 const list = node('ul');
 section.innerHTML = '<h2>Aus dem Bestand</h2>';
 for (const [id, year] of [['0-96', 1996], ['10-16', 2016], ['10-18', 2018]]) {
  const issue = issues.find(item => item.id === id);
  if (!issue) continue;
  const row = node('li');
  row.innerHTML = '<a href="' + esc(issue.location) + '"><span class="cover-mat"><img src="' + assets['cover-' + year] + '" alt=""></span><span class="issue-caption"><small>Infoblatt ' + esc(issue.number) + '</small><strong>' + esc(issue.title) + '</strong></span></a>';
  list.append(row);
 }
 section.append(list);
 return section;
}

function agendaOpening(original, heading, path) {
 const date = node('div', 'date-index');
 date.setAttribute('aria-hidden', 'true');
 date.innerHTML = '<span>02–04</span><small>April 2027</small>';
 const opening = node('div', 'agenda-opening');
 const headingBlock = node('div');
 const years = [...original.querySelectorAll('.content-text>h2[id], .page-title')].slice(0, 4);
 const links = node('nav', 'year-index');
 links.setAttribute('aria-label', 'Zum Veranstaltungsjahr');
 for (const item of years) {
  const year = item.textContent.match(/20\d\d/);
  if (!year) continue;
  const a = node('a');
  a.textContent = year[0]; a.href = route(path, new URLSearchParams(), item.id);
  links.append(a);
 }
 const anchor = heading.previousElementSibling;
 if (anchor?.classList.contains('jump-anchor')) headingBlock.append(anchor);
 headingBlock.append(heading, links);
 opening.append(date, headingBlock);
 return opening;
}

function breadcrumb(page, path) {
 const el = node('nav', 'breadcrumb wrap');
 el.setAttribute('aria-label', 'Seitenpfad');
 const list = node('ol');
 const home = node('li');
 home.innerHTML = '<a href="#/">Startseite</a>';
 list.append(home);
 const section = nav[0].items.find(item => item.label === page.active);
 const parents = [];
 if (section && section.href !== '#/' && section.href !== '#' + path) parents.push(section);
 if (path.startsWith('/nachrichten-leser/')) parents.push({href:'#/archiv.html',label:'Pressearchiv'});
 for (const item of parents) {
  const part = node('li');
  part.innerHTML = '<a href="' + esc(item.href) + '">' + esc(item.label) + '</a>';
  list.append(part);
 }
 const current = node('li');
 current.setAttribute('aria-current','page');
 current.textContent = page.title;
 list.append(current);el.append(list);
 return el;
}

function assembleEdition(page,path) {
 const original=main.firstElementChild;
 if(!original)return;
 const heading=original.querySelector('.page-title');
 if(path==='/' && heading){homeEdition(page,original,heading);return;}
 main.append(breadcrumb(page,path));
 const grid=node('div','reading-grid wrap');
 const copy=node('div','source-column');
 const isAgenda=path==='/termine.html',isJoin=path==='/mitglied-werden.html';
 if(heading && isAgenda) {
  copy.append(agendaOpening(original,heading,path));grid.classList.add('agenda-page');
 }
 if(isJoin && heading){
  const opening=node('div','join-intro');
  const lead=original.querySelector('.content-text .rte>p');
  const caption=node('div');caption.append(heading);
  if(lead)caption.append(lead);
  opening.append(caption,feeForm(original));copy.append(opening);
 }
 copy.append(original);grid.append(copy,rail);
 if(path===issuePath) {
  const opening=node('div','catalogue-opening wrap');
  const copyblock=node('div','catalogue-intro');
  const lead=heading?.closest('.content-text')?.querySelector('.rte>p');
  if(heading)copyblock.append(heading);
  if(lead)copyblock.append(lead);
  opening.append(copyblock,coverIndex());
  main.append(opening);
 }
 if(path===issuePath||path===pressPath){
  const finder=copy.querySelector('.finder');if(finder)finder.open=true;
 }
 const shot=panorama(page);if(shot)rail.append(shot);
 main.append(grid);
}
