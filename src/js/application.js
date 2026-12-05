function render(navigated=false){
 const {path,params,fragment}=state();let page=Object.hasOwn(pages,path)?pages[path]:null;
 if(!page){page={...pages['/'],title:'Seite nicht gefunden',body:'<h1 class="page-title">Seite nicht gefunden</h1><p><a href="#/">Der Verein</a></p>'};}
 const priorPath=displayedPath;displayedPath=path;closeMenu();
 if(dialog.open)dialog.close();
 header(page,path);
 main.innerHTML=page.body;main.lang=path==='/english.html'?'en':'de';main.dataset.page=path;
 prepContent();buildRail(page,path);addFinder(path,params);if(path===searchPath)runSearch(params);assembleEdition(page,path);
 document.title=page.title+' - Deutsch - Äthiopischer Verein e.V.';
 if(focusFragment(fragment))return;
 window.scrollTo(0,0);
 if(navigated&&priorPath!==path)main.focus({preventScroll:true});
}
document.getElementById('wordmark').src=assets[logo];
document.documentElement.style.setProperty('--wordmark','url("'+assets[logo]+'")');
document.getElementById('services').innerHTML=simpleLinks(nav[2].items);
document.getElementById('footer-links').innerHTML=simpleLinks(nav[2].items);
menuButton.addEventListener('click',()=>{mobileNav.hidden=!mobileNav.hidden;menuButton.setAttribute('aria-expanded',String(!mobileNav.hidden));});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!mobileNav.hidden){closeMenu();menuButton.focus();}else if(service.open){service.open=false;service.querySelector('summary').focus();}}});
document.addEventListener('input',e=>{if(e.target.matches('input[data-filter]'))updateFinder();});
document.addEventListener('change',e=>{if(e.target.matches('select[data-filter]'))updateFinder();});
document.addEventListener('submit',e=>{
 if(e.target.matches('.mod_search form')){e.preventDefault();const params=new URLSearchParams({keywords:e.target.elements.keywords.value.trim()});const next=route(searchPath,params);if(next!==location.hash)location.hash=next;else runSearch(params);}
});
document.addEventListener('click',e=>{
 if(!e.target.closest('.service'))service.open=false;
 if(e.target.closest('#mobile-nav a'))closeMenu();
 const samePage=e.target.closest('header a[href^="#/"]');
 if(samePage && samePage.hash===location.hash && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
  e.preventDefault();closeMenu();window.scrollTo(0,0);main.focus({preventScroll:true});return;
 }
 if(e.target.closest('.skip')){e.preventDefault();main.scrollIntoView();main.focus();return;}
 if(e.target.closest('[data-print]')){e.preventDefault();window.print();return;}
 if(e.target.closest('.more-results')){const params=state().params;params.set('anzahl',String((parseInt(params.get('anzahl'),10)||20)+20));setParams(params);runSearch(params);return;}
 if(e.target.closest('[data-reset]')){for(const el of main.querySelectorAll('[data-filter]'))el.value='';updateFinder();main.querySelector('input[data-filter]').focus();return;}
 const zoom=e.target.closest('[data-zoom]');
 if(zoom){lastPicture=zoom;const image=dialog.querySelector('img');image.src=assets[zoom.dataset.zoom];image.alt=zoom.dataset.alt||zoom.querySelector('img')?.alt||'';dialog.querySelector('p').textContent=image.alt;dialog.showModal();return;}
 const a=e.target.closest('a[data-image]');
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&e.button===0){e.preventDefault();lastPicture=a;const img=dialog.querySelector('img');img.src=assets[a.dataset.image];img.alt=a.textContent.trim()||a.title||'';dialog.querySelector('p').textContent=img.alt;dialog.showModal();}
});
dialog.querySelector('button').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>lastPicture?.focus());
matchMedia('(min-width:1031px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
window.addEventListener('hashchange',()=>render(true));
render();
let beforePrintOpen=[];
window.addEventListener('beforeprint',()=>{beforePrintOpen=[...main.querySelectorAll('details.ce_accordion:not([open])')];for(const d of beforePrintOpen)d.open=true;});
window.addEventListener('afterprint',()=>{for(const d of beforePrintOpen)d.open=false;beforePrintOpen=[];});
