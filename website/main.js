import '../src/index.ts';
import api from './data/api.json';
import { descriptions, familyExample, categories, categoryFor, labelFor } from './examples.js';
import './styles.css';
import './tokens.css';
import './documentation.css';
import { parentTag, familyMembers, familyTokens, anatomy, designGuide } from './documentation.js';
import { gettingStarted, foundationContent } from './learning-pages.js';
import { tokenBrowser, bindTokenBrowser } from './tokens.js';
const brandArtwork = new URL('./assets/lightwave-wordmark.jpg', import.meta.url).href;

const main = document.querySelector('main');
const components = api.components;
const rootComponents = components.filter(c=>parentTag(c.tag)===c.tag);
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="12" height="12" rx="2"/><path d="M9 20h10a1 1 0 0 0 1-1V9"/></svg>';
const componentURL = tag => '#/component/' + parentTag(tag) + (parentTag(tag)!==tag?'/'+tag:'');
const codeBlock = code => '<div class="code-block"><div class="code-bar"><span>' + (/^(git |npm |#)/.test(code.trim()) ? 'TERMINAL' : /^(import |const |let |document\.|window\.)/.test(code.trim()) ? 'JAVASCRIPT' : code.includes('{') && !code.includes('<') ? 'CSS' : 'HTML') + '</span><button class="copy-button" type="button" data-copy>' + icon + '<span>Copy code</span></button></div><pre><code>' + escape(code) + '</code></pre></div>';
const description = c => descriptions[c.tag] ?? 'Composable ' + labelFor(c.tag).toLowerCase() + ' anatomy. Keep your meaningful content in light DOM.';
const announce = message => { document.querySelector('#announcement').textContent = message; };
function waveArt() {
 return '<img class="brand-artwork" src="'+brandArtwork+'" alt="Lightwave627 wordmark over an electric cyan pulse line" width="1280" height="720" fetchpriority="high" />';
}
function home() {
 return '<section class="hero"><div class="hero-copy"><p class="eyebrow"><span class="mini-wave" aria-hidden="true">≋</span> Web components / Lightwave627</p><h1>Build on the web.<br>Find your <em>wavelength.</em></h1><p class="hero-lead">Expressive components. Native foundations.<br>A lightweight system for interfaces that feel like you.</p><div class="hero-actions"><a class="primary-link" href="#/components">Explore components</a><a class="secondary-link" href="#/start">Start building</a></div><p class="hero-note"><a href="#/start">Install from npm →</a> A little HTML. A lot of possibility.</p></div><div class="hero-visual">' + waveArt() + '<div class="wave-caption"><span>THE WEB, ON YOUR WAVELENGTH</span><span>LW / ' + api.version + '</span></div><div class="floating-demo demo-surface"><div class="floating-heading"><span class="eyebrow">Compose your next interface.</span><lw-tag state="success">Ready to compose</lw-tag></div><h2>A clear signal.</h2><div class="floating-controls"><lw-button variant="filled" toggle>Make some waves</lw-button><lw-switch id="hero-glow" checked>Pulse effect</lw-switch></div><div class="tiny-code"><span>&lt;</span>lw-button <span>variant=</span><b>"filled"</b><span>&gt;</span></div></div></div></section><section class="proof-strip" aria-label="Library foundations"><span><b>' + components.length + '</b> composable elements</span><span>Native HTML at the core</span><span>Powered by Lit + TypeScript</span><span>Your framework. Your choice.</span></section><section class="section-wrap"><div class="section-heading"><div><p class="eyebrow">The building blocks</p><h2>Good interfaces start here.</h2></div><a class="text-link" href="#/components">Browse all components</a></div><div class="showcase-grid"><article class="showcase-card"><div class="mini-preview demo-surface"><lw-button variant="filled">Create something</lw-button><lw-button variant="outline">Keep exploring</lw-button></div><div class="showcase-caption"><div><h3><a href="#/component/lw-button">Buttons & actions</a></h3><p>Give every action the right emphasis.</p></div><span class="category-mark" aria-hidden="true">⌘</span></div></article><article class="showcase-card"><div class="mini-preview demo-surface switches"><lw-switch checked>Creative mode</lw-switch><lw-checkbox checked>Stay curious</lw-checkbox></div><div class="showcase-caption"><div><h3><a href="#/component/lw-switch">Inputs & choices</a></h3><p>Familiar behavior. A fresh expression.</p></div><span class="category-mark" aria-hidden="true">◉</span></div></article><article class="showcase-card"><div class="mini-preview demo-surface"><lw-progress mode="metered" value="72"><span slot="label">Something good is taking shape</span></lw-progress></div><div class="showcase-caption"><div><h3><a href="#/component/lw-progress">Feedback & states</a></h3><p>Keep people connected to what’s happening.</p></div><span class="category-mark" aria-hidden="true">≋</span></div></article></div></section><section class="composition-section section-wrap"><div><p class="eyebrow">Less ceremony. More possibility.</p><h2>Your markup.<br>Your meaning.<br><span class="muted">Our shared foundation.</span></h2><p>Write real headings, links, and buttons. Compose them with slots. Theme them with CSS. Lightwave takes care of the reusable pieces while your content stays yours.</p><a class="secondary-link" href="#/foundations">Explore the foundations</a></div>' + codeBlock('<lw-card>\n  <lw-card-header>\n    <span slot="overline">Your next idea</span>\n    <h2>Make something that matters.</h2>\n  </lw-card-header>\n  <p>Your content belongs to you.</p>\n  <lw-card-footer>\n    <lw-button variant="filled">Let’s build</lw-button>\n  </lw-card-footer>\n</lw-card>') + '</section>';
}
function catalog() {
 return '<div class="docs-layout">'+sidebar('components')+'<article class="doc-content catalog-page"><section class="page-intro section-wrap"><p class="eyebrow">The component collection</p><h1>Find your building block.</h1><p>Explore ' + rootComponents.length + ' component families, from everyday actions to composed navigation. Live examples and APIs, all in one place.</p></section><section class="section-wrap catalog"><div class="catalog-tools"><label class="search-field"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><input id="catalog-search" type="search" placeholder="Search components…" aria-label="Search component collection" /></label><span id="result-count" role="status"></span></div><div class="filter-row" aria-label="Filter by category">' + ['All',...Object.keys(categories)].map((name,i) => '<button type="button" class="filter-chip" data-category="' + name + '" aria-pressed="' + (i===0) + '">' + name + '</button>').join('') + '</div><div id="component-grid" class="component-grid"></div></section></article></div>';
}
function renderCatalog() {
 const input = document.querySelector('#catalog-search');
 if (!input) return;
 const query = input.value.trim().toLowerCase();
 const category = document.querySelector('[data-category][aria-pressed="true"]').dataset.category;
 const matches = rootComponents.filter(c => (category==='All' || categoryFor(c)===category) && (familyMembers(components,c.tag).map(m=>m.tag+' '+labelFor(m.tag)).join(' ')+' '+description(c)).toLowerCase().includes(query));
 document.querySelector('#result-count').textContent = matches.length + ' component families';
 document.querySelector('#component-grid').innerHTML = matches.length ? matches.map(c=>'<a class="component-tile" href="' + componentURL(c.tag) + '"><div class="tile-meta"><span class="tile-symbol" aria-hidden="true">' + ({Actions:'⌘',Containers:'▣',Inputs:'◉',Navigation:'⌗',Feedback:'≋',Display:'◇'}[categoryFor(c)]) + '</span><span>' + categoryFor(c) + '</span></div><h2>' + labelFor(c.tag) + '</h2><code>&lt;' + c.tag + '&gt;</code><p>' + escape(description(c)) + '</p><small class="tile-parts">'+familyMembers(components,c.tag).map(m=>labelFor(m.tag)).join(' · ')+'</small></a>').join('') : '<div class="empty-state"><h2>No matching components</h2><p>Try a different name or choose another category.</p><button class="secondary-link" data-reset-search>Clear filters</button></div>';
}
function sidebar(current) {
 const navLink=(path,label)=>'<a href="#/'+path+'"'+(current===path?' aria-current="page"':'')+'>'+label+'</a>';
 return '<details class="docs-sidebar"'+(window.innerWidth>850?' open':'')+'><summary>Browse documentation</summary><div class="sidebar-inner"><nav class="docs-overview" aria-label="Documentation sections">'+navLink('start','Get started')+navLink('foundations','Foundations')+navLink('components','Components')+'</nav><label class="sr-only" for="sidebar-search">Filter component navigation</label><input id="sidebar-search" type="search" placeholder="Find a component or part…" /><nav aria-label="Component documentation">'+Object.keys(categories).map(category=>'<div class="sidebar-group"><h2>'+category+'</h2>'+rootComponents.filter(c=>categoryFor(c)===category).map(c=>'<a href="'+componentURL(c.tag)+'"'+(current===c.tag?' aria-current="page"':'')+' data-nav-tag="'+familyMembers(components,c.tag).map(m=>m.tag+' '+labelFor(m.tag)).join(' ')+'">'+labelFor(c.tag)+'</a>').join('')+'</div>').join('')+'</nav><p id="nav-empty" hidden>No components found.</p></div></details>';
}
function table(headers, rows) {
 return '<div class="table-scroll" tabindex="0" role="region" aria-label="' + escape(headers[0]) + ' reference"><table><thead><tr>' + headers.map(h=>'<th scope="col">'+h+'</th>').join('') + '</tr></thead><tbody>' + rows.map(row=>'<tr>'+row.map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('') + '</tbody></table></div>';
}
const code = value => '<code>'+escape(value)+'</code>';
function apiDetails(c) {
 const properties = c.properties.length ? table(['Property / attribute','Type','Default','Reflects'],c.properties.map(p=>[code(p.name)+(p.attribute&&p.attribute!==p.name?'<small>'+code(p.attribute)+'</small>':'')+(p.description?'<small>'+escape(p.description)+'</small>':'')+(p.owner!==c.tag?'<small>Inherited from '+code(p.owner)+'</small>':''),code(p.type),code(p.default),p.reflects?'Yes':'No'])) : '<p class="muted">No additional reactive properties. Compose with the content and slots below.</p>';
 const slots = c.slots.length ? table(['Slot','Content'],c.slots.map(s=>[code(s.name),'Consumer-owned HTML. See the composition example.'])) : '<p class="muted">No shadow slots are declared. Use the light-DOM composition shown in the example.</p>';
 const methods = c.methods.length ? table(['Method signature','Details'],c.methods.map(m=>[code(m.signature),escape((m.description?.startsWith('[MDN Reference]')?'Forwards to the native platform API.':m.description) || 'Public method on '+m.owner)])) : '<p class="muted">No additional public methods.</p>';
 return '<h3>Properties & attributes</h3>'+properties+'<h3>Slots</h3>'+slots+'<h3>Methods</h3>'+methods+(c.getters.length?'<h3>Read-only accessors</h3>'+table(['Accessor','Type'],c.getters.map(g=>[code(g.name),code(g.type)])):'')+'<h3>Events</h3>'+(c.events.length?table(['Custom event','Detail type'],c.events.map(e=>[code(e.name),code(e.type)])):'<p class="muted">Use the native events from the underlying control. No custom events are declared.</p>')+(c.parts.length?'<h3>CSS parts</h3>'+c.parts.map(p=>code('::part('+p.name+')')).join(' '):'');
}
function componentPage(c) {
 const members=familyMembers(components,c.tag);
 const children=members.slice(1);
 const example=familyExample(c.tag);
 const more=children.map(child=>({child,example:familyExample(child.tag)})).filter(({example:ex})=>ex && ex.markup!==example.markup).filter(({example:ex},index,all)=>all.findIndex(item=>item.example.markup===ex.markup)===index);
 return '<div class="docs-layout">'+sidebar(c.tag)+'<article class="doc-content"><div class="breadcrumb"><a href="#/components">Components</a><span>/</span><span>'+categoryFor(c)+'</span></div><div class="doc-heading"><div><p class="eyebrow">'+categoryFor(c)+'</p><h1>'+labelFor(c.tag)+'</h1></div><code class="tag-label">&lt;'+c.tag+'&gt;</code></div><p class="doc-lead">'+escape(description(c))+'</p><nav class="section-nav" aria-label="On this page"><button data-scroll="design-guidance">Design guidance</button><button data-scroll="live-example">Examples</button>'+(children.length?'<button data-scroll="component-anatomy">Anatomy</button>':'')+'<button data-scroll="api-reference">API reference</button><button data-scroll="styling-reference">Styling</button></nav>'+designGuide(c.tag)+'<section id="live-example"><div class="subheading"><h2>Examples</h2><span class="eyebrow">Live component</span></div><p>Try the component, then use the markup in your application.</p><div class="example-frame"><div id="live-demo" class="example-preview demo-surface">'+example.markup+'</div>'+controls(c)+'</div><div id="example-code">'+codeBlock(example.markup)+'</div>'+(c.tag==='lw-dialog'?'<p>Open the dialog from your event handler:</p>'+codeBlock('document.querySelector("#demo-dialog").showModal(invoker);'):'')+more.map(({child,example:ex})=>'<details class="api-details"><summary>'+labelFor(child.tag)+' composition example</summary>'+codeBlock(ex.markup)+'</details>').join('')+'</section>'+(children.length?'<section id="component-anatomy"><h2>Anatomy & composition</h2><p>These parts belong to '+labelFor(c.tag)+'. Keep their content, examples, and contracts together as you build the composition.</p><div class="anatomy-map">'+members.map((m,i)=>i===0?'<button data-scroll="api-reference"><span>Container</span><code>'+m.tag+'</code></button>':'<a href="'+componentURL(m.tag)+'"><span>Part '+i+'</span><code>'+m.tag+'</code></a>').join('')+'</div>'+children.map(child=>'<article class="anatomy-description"><h3>'+labelFor(child.tag)+'</h3><p>'+anatomy[child.tag]+'</p><a href="'+componentURL(child.tag)+'">View '+code(child.tag)+' API →</a></article>').join('')+'</section>':'')+'<section id="api-reference"><div class="subheading"><h2>API reference</h2><span class="source-badge">From source</span></div><p class="muted">Boolean attributes are enabled by their presence. Omit them to turn them off.</p><h3 class="family-api-title">'+code(c.tag)+'</h3>'+apiDetails(c)+children.map(child=>'<details class="api-details family-api" id="api-'+child.tag+'"><summary>'+code(child.tag)+' <span>'+labelFor(child.tag)+'</span></summary><p>'+anatomy[child.tag]+'</p>'+apiDetails(child)+'</details>').join('')+'</section><section id="styling-reference"><h2>Styling</h2><p>Override CSS variables on the element that uses them. This table includes tokens used by '+(children.length?'the container and its parts.':'this component.')+'</p>'+tokenBrowser(familyTokens(components,c.tag))+'</section></article></div>';
}
function controls(c) {
 if(c.tag==='lw-button') return '<form class="preview-controls"><label>Variant<select id="button-variant"><option>filled</option><option>outline</option><option>text</option><option>basic</option></select></label><label class="check-label"><input id="button-disabled" type="checkbox" /> Disabled</label><label class="check-label"><input id="button-toggle" type="checkbox" /> Toggle</label><output id="button-state">Ready to interact</output></form>';
 if(c.tag==='lw-progress') return '<form class="preview-controls"><label>Progress <input id="progress-value" type="range" min="0" max="100" value="72" /></label><label class="check-label"><input id="progress-indeterminate" type="checkbox" /> Indeterminate</label></form>';
 return '';
}
function start() {
 return '<div class="docs-layout">'+sidebar('start')+'<article class="doc-content">'+gettingStarted(codeBlock,api.package)+'</article></div>';
}
function foundations() {
 return '<div class="docs-layout">'+sidebar('foundations')+'<article class="doc-content">'+foundationContent(codeBlock)+'</article></div>';
}
function render() {
 const route = location.hash === '#main-content' ? '/' : location.hash.slice(1) || '/';
 const requested = route.startsWith('/component/') ? components.find(c => c.tag===route.split('/')[2]) : null;
 const component = requested ? components.find(c=>c.tag===parentTag(requested.tag)) : null;
 const member = requested && requested.tag!==component.tag ? requested.tag : route.split('/')[3];
 if(requested && requested.tag!==component.tag) history.replaceState(null,'',componentURL(requested.tag));
 main.innerHTML = route==='/'?home():route==='/components'?catalog():route==='/start'?start():route==='/foundations'?foundations():component?componentPage(component):'<section class="page-intro section-wrap"><h1>That page is off-frequency.</h1><p>Find what you need in the component collection.</p><a class="primary-link" href="#/components">Browse components</a></section>';
 document.title = (component?labelFor(component.tag):({'/':'Web components, on your wavelength','/components':'Components','/start':'Get started','/foundations':'Foundations'}[route] ?? 'Page not found'))+' — Lightwave627';
 document.querySelectorAll('.top-nav a').forEach(a=> { const active=a.hash===location.hash || (a.hash==='#/components' && component); if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current'); });
 renderCatalog();
 if(member && component && familyMembers(components,component.tag).some(c=>c.tag===member)) queueMicrotask(()=>{const target=document.getElementById('api-'+member);if(target){target.open=true;target.scrollIntoView();target.querySelector('summary').focus({preventScroll:true});}});
 main.querySelector('#profile-form')?.addEventListener('submit',event=>{event.preventDefault();main.querySelector('#profile-result').textContent='Profile saved in this demo.';});
 if (component) bindTokenBrowser(main, familyTokens(components,component.tag));
 main.querySelector('#hero-glow')?.addEventListener('change', event=>main.querySelector('.hero-visual').classList.toggle('pulse-off', !event.currentTarget.checked));
 main.querySelector('#show-demo-toast')?.addEventListener('click',()=>main.querySelector('#demo-toast').show());
 main.querySelector('#catalog-search')?.addEventListener('input',renderCatalog);
 main.querySelector('#sidebar-search')?.addEventListener('input',event=>{
  let visible = 0;
  main.querySelectorAll('.sidebar-group').forEach(group=>{
   let groupVisible=0;
   group.querySelectorAll('a').forEach(a=>{ a.hidden=!(a.textContent+' '+a.dataset.navTag).toLowerCase().includes(event.target.value.toLowerCase()); if(!a.hidden)groupVisible++; });
   group.hidden=!groupVisible; visible+=groupVisible;
  }); document.querySelector('#nav-empty').hidden=visible>0;
 });
 main.querySelector('#open-demo-dialog')?.addEventListener('click',event=>main.querySelector('#demo-dialog').showModal(event.currentTarget));
 main.querySelector('.preview-controls')?.addEventListener('submit',event=>event.preventDefault());
 main.querySelector('.preview-controls')?.addEventListener('input',updatePlayground);
 main.querySelector('#live-demo lw-button')?.addEventListener('click',()=>{ const output=main.querySelector('#button-state');const b=main.querySelector('#live-demo lw-button');if(output)output.textContent=b.toggle?(b.pressed?'Pressed':'Not pressed'):'Button activated'; });
}
function updatePlayground() {
 const button=main.querySelector('#live-demo > lw-button');
 if(button && main.querySelector('#button-variant')) {
  button.variant=main.querySelector('#button-variant').value;
  button.disabled=main.querySelector('#button-disabled').checked;
  button.toggle=main.querySelector('#button-toggle').checked;
  main.querySelector('#button-state').textContent=button.disabled?'Disabled':button.toggle?'Toggle enabled':'Ready to interact';
  main.querySelector('#example-code').innerHTML=codeBlock('<lw-button variant="'+button.variant+'"'+(button.disabled?' disabled':'')+(button.toggle?' toggle':'')+'>Explore the system</lw-button>');
 }
 const progress=main.querySelector('#live-demo lw-progress');
 if(progress) {
  progress.value=Number(main.querySelector('#progress-value').value);
  progress.mode=main.querySelector('#progress-indeterminate').checked?'indeterminate':'metered';
  main.querySelector('#example-code').innerHTML=codeBlock('<lw-progress mode="'+progress.mode+'" value="'+progress.value+'" max="100">\n  <span slot="label">Uploading assets</span>\n</lw-progress>');
 }
}
document.addEventListener('click',async event=>{
 if(event.target.closest('.skip-link')) { event.preventDefault(); main.focus(); main.scrollIntoView(); return; }
 const copy=event.target.closest('[data-copy]');
 if(copy) {
  try { await navigator.clipboard.writeText(copy.closest('.code-block').querySelector('code').textContent); copy.querySelector('span').textContent='Copied';announce('Code copied to clipboard.'); setTimeout(()=>{if(copy.isConnected)copy.querySelector('span').textContent='Copy code';},1800); }
  catch { announce('Clipboard access is unavailable. Select the code to copy it manually.');copy.querySelector('span').textContent='Select code to copy'; }
 }
 const filter=event.target.closest('[data-category]');
 if(filter) { main.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b===filter)));renderCatalog(); }
 if(event.target.closest('[data-reset-search]')){main.querySelector('#catalog-search').value='';main.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category==='All')));renderCatalog();}
 const jump=event.target.closest('[data-scroll]');
 if(jump)document.getElementById(jump.dataset.scroll)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
});
const dialog=document.querySelector('#search-dialog');
const search=document.querySelector('#global-search');
function searchResults() {
 const query=search.value.trim().toLowerCase();
 const results=components.filter(c=>(c.tag+' '+description(c)+' '+c.properties.map(p=>p.name+' '+p.attribute).join(' ')+' '+c.slots.map(s=>s.name).join(' ')+' '+labelFor(c.tag)).toLowerCase().includes(query)).slice(0,15);
 document.querySelector('#search-results').innerHTML=results.length?results.map(c=>'<a href="'+componentURL(c.tag)+'"><span>'+(parentTag(c.tag)!==c.tag?labelFor(parentTag(c.tag))+' / ':'')+labelFor(c.tag)+'</span><code>'+c.tag+'</code></a>').join(''):'<p class="empty-state">No matching components. Try “button”, “card”, or a property name.</p>';
}
document.querySelector('#search-open').addEventListener('click',()=>{dialog.showModal();search.value='';searchResults();search.focus();});
document.querySelector('#search-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target.closest('a'))dialog.close();});
search.addEventListener('input',searchResults);
search.addEventListener('keydown',e=>{if(e.key==='Enter'){const first=document.querySelector('#search-results a');if(first){first.click();e.preventDefault();}}});
document.addEventListener('keydown',e=>{if(e.key==='/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.composedPath().some(el=>el instanceof HTMLElement && (['INPUT','TEXTAREA','SELECT'].includes(el.tagName)||el.isContentEditable))){e.preventDefault();document.querySelector('#search-open').click();}});
function setTheme(mode) {document.documentElement.dataset.theme=mode;document.documentElement.style.colorScheme=mode;document.querySelector('#theme-toggle').setAttribute('aria-label','Use '+(mode==='dark'?'light':'dark')+' theme');try{localStorage.setItem('lightwave-showcase-theme',mode);}catch{}}
let stored;try{stored=localStorage.getItem('lightwave-showcase-theme');}catch{}
setTheme(stored==='light'?'light':'dark');
document.querySelector('#theme-toggle').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='light'?'dark':'light'));
document.querySelector('#version').textContent='v'+api.version;
const desktopDocs = matchMedia('(min-width: 851px)');
desktopDocs.addEventListener('change',event=>{ const navigation=main.querySelector('.docs-sidebar'); if(navigation)navigation.open=event.matches; });
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);const title=main.querySelector('h1');title?.setAttribute('tabindex','-1');title?.focus({preventScroll:true});});
render();
