const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* La settimana dei bambini: navigazione a cascata. Eventi da daily-catalog.js (DATA), posti da luoghi.js (LUOGHI), aiuti da aiuti.js (AIUTI). */
const {romeDate, weekDates, occurrenceDate, upcoming} = Calendar;
const WEEK = weekDates();
const EV_CATS = [['storie',['Lettura']],['lab',['Laboratorio','Laboratori']],['show',['Teatro','Circo','Spettacoli','Cinema','Musica']],['musei',['Museo','Musei e scienza','Natura']],['feste',['Festa','Comuni']],['musica',['Sport']],['varie',['Gioco e parchi','Associazioni e ludoteche']]];
const romeTime = v => new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(v));
const norm = s => String(s||'').normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function buildEvents(all){
  const orgs = Object.fromEntries(DATA.organizations.map(o=>[o.id,o.name]));
  return DATA.verifiedEvents.filter(e=>e.status==='published'&&!e.isExample).map(e=>{
    const raw = e.occurrences.filter(o=>(all||WEEK.includes(occurrenceDate(o)))&&upcoming(o,e)).sort();
    const lab = o => o.length===10||e.timeUnknown ? occurrenceDate(o) : occurrenceDate(o)+'T'+romeTime(o);
    const occ = raw.map(lab);
    const c = (typeof GRUPPI!=='undefined'&&GRUPPI[e.id]) || (EV_CATS.find(([,from])=>from.includes(e.category))||['varie'])[0];
    return {id:e.id,t:e.title,c,img:e.illustration,cell:e.illustrationCell,age:e.ageLabel,a0:e.ageMinMonths,a1:e.ageMaxMonths,free:e.costBand==='free',
      com:e.municipality,venue:e.venue,occ,raw:Object.fromEntries(raw.map(o=>[lab(o),o])),url:e.url,oid:e.organizationId,org:orgs[e.organizationId]||'',d:e.description||'',cost:e.costLabel||'',booking:e.booking||'',checked:e.verifiedAt||''};
  }).filter(e=>e.occ.length);
}
const NAV = {events:buildEvents(), later:buildEvents(true), places:LUOGHI.places};
// collega ogni evento al posto che lo organizza o lo ospita (stesso nome e stesso comune)
for(const e of NAV.events){
  const keys = [norm(e.org), norm((e.venue||'').split('·')[0])];
  const p = NAV.places.find(p=>{ const pn=norm(p.n); if(pn.length<6) return false; if(p.com&&e.com&&norm(p.com)!==norm(e.com)) return false;
    return keys.some(k=>k&&(pn===k||(k.length>8&&(k.includes(pn)||pn.includes(k))))); });
  if(p){ e.place=p.id; (p.ev=p.ev||[]).push(e.id); }
}
// illustrazione dell'evento: immagine intera o una delle 16 caselle di un foglio 4×4
const evArt = (e, cls) => !e.img ? '' : `<span class="${cls} art" role="img" aria-label="Illustrazione: ${esc(e.t)}" style="background-image:url(${esc(e.img)});${Number.isInteger(e.cell)?`background-size:400% 400%;background-position:${e.cell%4*100/3}% ${Math.floor(e.cell/4)*100/3}%`:'background-size:cover;background-position:center'}"></span>`;
const SVG = {
  negozi:'<svg viewBox="0 0 48 48"><path d="M10 17h28l-2 24H12z" fill="#ff8b51" stroke="#143442" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 20v-6a6 6 0 0 1 12 0v6" fill="none" stroke="#143442" stroke-width="2.5" stroke-linecap="round"/><circle cx="24" cy="30" r="4" fill="#ffda55" stroke="#143442" stroke-width="2"/></svg>',
  aiuti:'<svg viewBox="0 0 48 48"><path d="M8 24 24 10l16 14v16H8z" fill="#b7a1ef" stroke="#143442" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 36s-7-4.5-7-9a3.6 3.6 0 0 1 7-1.3A3.6 3.6 0 0 1 31 27c0 4.5-7 9-7 9z" fill="#ff8a9b" stroke="#143442" stroke-width="2"/></svg>',
  feste:'<svg viewBox="0 0 48 48"><rect x="11" y="24" width="26" height="15" rx="3" fill="#ffa6b6" stroke="#143442" stroke-width="2.5"/><path d="M11 30h26" stroke="#143442" stroke-width="2"/><path d="M19 24v-6M24 24v-6M29 24v-6" stroke="#143442" stroke-width="2.5"/><path d="M19 14l1 2M24 13l0 2M29 14l-1 2" stroke="#ff8b51" stroke-width="3" stroke-linecap="round"/></svg>',
  vestiti:'<svg viewBox="0 0 48 48"><path d="M18 10l-9 6 4 7 4-2v18h14V21l4 2 4-7-9-6c-1 3-3 5-6 5s-5-2-6-5z" fill="#54b9f2" stroke="#143442" stroke-width="2.5" stroke-linejoin="round"/></svg>',
  comune:'<svg viewBox="0 0 48 48"><path d="M24 4v8" stroke="#143442" stroke-width="2"/><path d="M24 4h9l-2 2.5 2 2.5h-9z" fill="#e2392f"/><path d="M6 20 24 11l18 9z" fill="#f2be12" stroke="#143442" stroke-width="2.4" stroke-linejoin="round"/><rect x="8" y="20" width="32" height="4" fill="#fff" stroke="#143442" stroke-width="2"/><path d="M12 24v13M19 24v13M29 24v13M36 24v13" stroke="#143442" stroke-width="3.2"/><rect x="6" y="37" width="36" height="5" rx="1" fill="#fff" stroke="#143442" stroke-width="2.2"/></svg>',
  salute:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#fff" stroke="#143442" stroke-width="2.4"/><path d="M20 12h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#e2392f" stroke="#143442" stroke-width="2" stroke-linejoin="round"/></svg>',
  bonus:'<svg viewBox="0 0 48 48"><ellipse cx="20" cy="36" rx="13" ry="5" fill="#f2be12" stroke="#143442" stroke-width="2.2"/><ellipse cx="20" cy="30" rx="13" ry="5" fill="#f2be12" stroke="#143442" stroke-width="2.2"/><ellipse cx="20" cy="24" rx="13" ry="5" fill="#ffd84a" stroke="#143442" stroke-width="2.2"/><circle cx="33" cy="16" r="10" fill="#ffd84a" stroke="#143442" stroke-width="2.2"/><path d="M36 12.5a5 5 0 1 0 0 7M28.5 15h6M28.5 17.5h6" fill="none" stroke="#143442" stroke-width="2" stroke-linecap="round"/></svg>',
  regione:'<svg viewBox="0 0 48 48"><circle cx="36" cy="12" r="5" fill="#ffd84a"/><path d="M3 40 17 16l8 12 6-8 14 20z" fill="#6aa9d8" stroke="#143442" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 16l-4 7 4-2 3 3z" fill="#fff"/><path d="M3 40h42" stroke="#4ccd73" stroke-width="5"/></svg>',
  metro:'<svg viewBox="0 0 48 48"><rect x="5" y="20" width="12" height="20" fill="#9ecbff" stroke="#143442" stroke-width="2.2"/><rect x="17" y="8" width="14" height="32" fill="#c79bff" stroke="#143442" stroke-width="2.2"/><rect x="31" y="16" width="12" height="24" fill="#ffb27a" stroke="#143442" stroke-width="2.2"/><path d="M21 14h6M21 20h6M21 26h6M9 26h4M35 22h4M35 28h4" stroke="#143442" stroke-width="2"/></svg>',
  ragazzi:'<svg viewBox="0 0 48 48"><path d="M17 12a7 7 0 0 1 14 0" fill="none" stroke="#143442" stroke-width="2.6"/><rect x="10" y="12" width="28" height="30" rx="8" fill="#3fd17a" stroke="#143442" stroke-width="2.4"/><rect x="15" y="26" width="18" height="11" rx="3" fill="#ffd84a" stroke="#143442" stroke-width="2"/><path d="M15 30h18" stroke="#143442" stroke-width="2"/></svg>',
  onu:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" fill="#5ac6e8" stroke="#143442" stroke-width="2.4"/><path d="M8 24h32M24 8c-7 8-7 24 0 32M24 8c7 8 7 24 0 32M11 15h26M11 33h26" fill="none" stroke="#fff" stroke-width="2"/><circle cx="24" cy="24" r="16" fill="none" stroke="#143442" stroke-width="2.4"/></svg>',
  ue:'<svg viewBox="0 0 48 48"><rect x="4" y="9" width="40" height="30" rx="4" fill="#2f5bd3" stroke="#143442" stroke-width="2.2"/>'+[...Array(12)].map((_,i)=>{const a=i*Math.PI/6;return `<circle cx="${(24+9*Math.cos(a)).toFixed(1)}" cy="${(24+9*Math.sin(a)).toFixed(1)}" r="1.9" fill="#ffd84a"/>`}).join('')+'</svg>',
  arrow:'<svg viewBox="0 0 40 40"><path d="M7 20h22M20 9l11 11-11 11" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  back:'<svg viewBox="0 0 40 40"><path d="M33 20H11M20 9 9 20l11 11" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  play:'<svg viewBox="0 0 20 20"><path d="M5 3l12 7-12 7z" fill="currentColor"/></svg>',
};
const HAT = '<svg viewBox="0 0 32 28" aria-hidden="true"><path d="M5 22C6 12 11 4 19 3c5 0 8 4 9 10-2-3-4-4-6-4-3 1-4 6-4 13z" fill="#d62828"/><path d="M12 7c2-2 5-3 7-3" stroke="#ff5a5a" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/><rect x="2" y="20" width="19" height="6.5" rx="3.2" fill="#fff"/><circle cx="27.5" cy="15" r="3.6" fill="#fff"/></svg>';
const ic = k => `<img class="pi" src="ico/${k}.webp" alt="">`;
const scene = k => `<img class="scene" src="scene/${k}.webp" alt="">`;

const state = {free:false, to:false, map:false, day:null, cat:null, cs:'c', wk:0};
const resetFilters = () => { state.free=false; state.to=false; state.map=false; };
// Gratuito: solo se la fonte dice gratis (prezzo sconosciuto non conta). Torino: solo eventi nel Comune di Torino.
const evOK = e => (!state.free||e.free) && (!state.to||e.com==='Torino');
const plOK = p => !state.free||p.pr==='gratis';

const EVCATS = [
  {id:'show',t:'Spettacoli',s:'Spettacoli',icon:'spettacoli',g:'var(--c7)'},
  {id:'storie',t:'Storie e libri',s:'Storie',icon:'storie',g:'var(--c6)'},
  {id:'lab',t:'Laboratori e lavoretti',s:'Laboratori',icon:'lab',g:'var(--c3)'},
  {id:'musei',t:'Musei, scienza e natura',s:'Musei',icon:'museo',g:'var(--c5)'},
  {id:'musica',t:'Musica e movimento',s:'Musica',icon:'danza',g:'var(--c2)'},
  {id:'feste',t:'Feste e mercatini',s:'Feste',icon:'feste',g:'var(--c4)'},
  {id:'varie',t:'Varie',s:'Varie',icon:'giochi',g:'var(--c8)'},
];
const SEC = {
  'Dove andare':{id:'dove',nav:'Posti',g:'var(--c3)',nc:'#6fb6ff',icon:'posti',txt:'Posti aperti quasi sempre, per un pomeriggio libero o un giorno di pioggia: musei, parchi, biblioteche, ludoteche, fattorie.',tip:'Le biblioteche civiche e le eduteche del Comune sono gratis.'},
  'Corsi e sport':{id:'corsi',nav:'Corsi',g:'var(--c5)',nc:'#b5e04a',icon:'corsi',txt:'Attività da fare tutto l’anno, una o due volte a settimana. Servono soprattutto a settembre e a gennaio, quando si iscrivono i bambini.',tip:'Molte scuole fanno una lezione di prova gratuita: chiedetela.'},
  'Negozi e feste':{id:'negozi',nav:'Negozi',g:'var(--c7)',nc:'#ffa04d',icon:'negozi',txt:'Giocattoli, vestiti, usato e posti per la festa di compleanno.',tip:'L’usato per bambini dura poco e costa poco: c’è una categoria apposta.'},
};
const CAT = {
  'Musei e castelli':'castello','Parchi con aree gioco':'giochi-parco','Biblioteche':'biblioteca','Ludoteche ed eduteche':'ludoteche','Fattorie, natura e parchi avventura':'fattoria',
  'Giochi al coperto e piscine':'giochi-coperto','Teatro, circo, musica, arte':'arte','Scienza, scacchi, lingue, coding':'scacchi','Ginnastica, arti marziali, arrampicata':'sport2',
  'Danza, equitazione, pattinaggio, squadra':'danza','Nuoto':'nuoto','Abbigliamento e usato':'vestiti','Giocattoli e librerie':'giocattoli','Feste di compleanno':'feste'};
const GLOSS = ['var(--c1)','var(--c2)','var(--c3)','var(--c4)','var(--c5)','var(--c6)','var(--c7)','var(--c8)','var(--c9)'];
const AIUTI_IC = {scuola:'a-scuola',salute:'a-salute',disabilita:'a-disabilita',bonus:'a-bonus',famiglia:'a-famiglia',ragazzi:'a-ragazzi',quotidiani:'a-quotidiani'};
// giorni mostrati: questa settimana (state.wk=0) o la seguente (state.wk=1), con la freccia accanto ai giorni.
// Più in là no (Manlio 22/12: le settimane lontane sono quasi vuote); quegli eventi compaiono da soli quando si avvicinano.
const dayRow = id => {const d=new Date(id+'T12:00:00Z');return [d.toLocaleDateString('it-IT',{weekday:'short',timeZone:'UTC'}).replace('.','').toUpperCase(),String(d.getUTCDate()),id];};
const winDates = () => { if(!state.wk) return WEEK; const d=new Date(WEEK[0]+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+7*state.wk); return weekDates(d); };
const days = () => winDates().map(dayRow);
const LAST = NAV.later.reduce((m,e)=>e.occ.reduce((x,o)=>o.slice(0,10)>x?o.slice(0,10):x,m),'');
const wkOf = id => Math.max(0,Math.floor((Date.parse(id+'T12:00:00Z')-Date.parse(WEEK[0]+'T12:00:00Z'))/6048e5));
const WKMAX = LAST ? Math.min(1,wkOf(LAST)) : 0;
// eventi della settimana mostrata, con le sole date di quei giorni
const winEvents = () => { if(!state.wk) return NAV.events; const w=winDates();
  return NAV.later.map(e=>({...e,occ:e.occ.filter(o=>w.includes(o.slice(0,10)))})).filter(e=>e.occ.length); };
const wkTitle = () => { const w=winDates(), f=id=>new Date(id+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'long'}); return `${f(w[0])} – ${f(w[6])}`; };
const dayName = (id,o) => new Date(id+'T12:00:00Z').toLocaleDateString('it-IT',{timeZone:'UTC',...o});
const DC = ['#5ac6e8','#f2d14d','#4ccd73','#ff8b51','#c79bff','#9adf6c','#ff8fb0'];

/* Organizzatori (pagina di prova, non nel menu: index.html#organizzatori). Prima chi ha appuntamenti in arrivo, poi tutti gli altri. */
const ORG_IC = {'Biblioteche e librerie':'biblioteca','Lettura':'biblioteca','Musei e scienza':'museo','Museo':'museo','Teatro':'spettacoli','Circo':'spettacoli','Musica':'spettacoli','Spettacoli e attività per famiglie':'spettacoli','Natura':'parco','Gioco e parchi':'giochi-parco','Comuni':'comune','Case del Quartiere':'ludoteche','Associazioni e ludoteche':'ludoteche','Festa':'feste','Festival ed eventi di stagione':'feste'};
function orgsNode(){
  const kids = DATA.organizations.filter(o=>o.category!=='Canali di scoperta').map(o=>{
    const ev = NAV.later.filter(e=>e.oid===o.id).sort((a,b)=>a.occ[0]<b.occ[0]?-1:1);
    const k = norm(o.name);
    const p = NAV.places.find(p=>{ const pn=norm(p.n); return p.logo && pn.length>=6 && (pn===k||(k.length>8&&(k.includes(pn)||pn.includes(k)))); });
    return {id:'o-'+o.id,t:o.name,kind:'org',leaf:true,g:'var(--c4)',icon:ORG_IC[o.category]||'lab',logo:p?.logo,dk:p?.dk,url:o.url,items:()=>ev};
  }).sort((a,b)=>b.items().length-a.items().length||a.t.localeCompare(b.t,'it'));
  kids.forEach((n,i)=>n.g=GLOSS[(i*2+1)%9]);
  return {id:'organizzatori',t:'Organizzatori',g:'var(--c4)',icon:'eventi',kind:'orgs',kids,items:()=>kids};
}
function buildTree(){
  const root = {id:'home',t:'Prima pagina',kids:[]};
  root.kids.push({id:'settimana',t:'Questa settimana!',nav:'Eventi',g:'var(--c4)',nc:'#ffd23f',icon:'eventi',kind:'week',items:()=>NAV.events,kids:[]});
  for(const [name,s] of Object.entries(SEC)){
    const pl = NAV.places.filter(p=>p.s===name);
    const node = {...s,t:name,kind:'places',items:()=>pl,kids:[]};
    node.kids = [...new Set(pl.map(p=>p.k))].map((k,i)=>({id:s.id+'-'+i,t:k,g:GLOSS[(i*2+1)%9],icon:CAT[k]||'gioco',kind:'places',items:()=>pl.filter(p=>p.k===k),leaf:true}));
    root.kids.push(node);
  }
  const voce = (v,icon) => ({id:'v-'+v.id,t:v.t,kind:'voce',icon:v.id==='U01'?icon:'v-'+v.id,v});
  const aiuti = {id:'aiuti',t:'Servizi',nav:'Servizi',g:'var(--c8)',nc:'#c9a8ff',icon:'aiuti',kind:'aiuti',kids:[],items:()=>AIUTI.cats.flatMap(c=>c.voci)};
  aiuti.kids = AIUTI.cats.map((c,i)=>{ const icon=AIUTI_IC[c.id]||'aiuti';
    const n = {id:'aiuti-'+c.id,t:c.t,g:GLOSS[i%9],icon,kind:'aiuti',leaf:true,items:()=>c.voci};
    n.kids = c.voci.map(id=>voce(AIUTI.voci[id],icon)); return n; });
  root.kids.splice(1,0,aiuti);
  const urg = voce(AIUTI.voci.U01,'a-urgente'); urg.parent = aiuti;
  const orgs = orgsNode(); orgs.parent = root;
  const index = {[urg.id]:urg};
  (function walk(n,parent){n.parent=parent;index[n.id]=n;(n.kids||[]).forEach(k=>walk(k,n));})(orgs,root); (function walk(n,parent){n.parent=parent;index[n.id]=n;(n.kids||[]).forEach(k=>walk(k,n));})(root,null);
  return {root,index};
}
const {root,index} = buildTree();
let cur = root;
const pathOf = n => { const p=[]; for(let x=n;x;x=x.parent) p.unshift(x); return p; };
const section = n => pathOf(n)[1];
const count = n => n.kind==='week'?n.items().filter(evOK).length : n.kind==='places'?n.items().filter(plOK).length : n.items().length;
const unit = n => n.kind==='week'?'eventi':n.kind==='aiuti'?'voci':'posti';

/* ---- barra in alto: logo, sezioni, Indietro ---- */
function topHTML(){
  const L = 'bambini'.split(''); const cols=['#ff5a5f','#ffb000','#3fd17a','#2fa3ff','#c46bff','#ff7a1a','#2fd0c4'];
  const logo = `<button class="logo" data-go="home" aria-label="Prima pagina"><small>la settimana dei</small><b>${L.map((l,i)=>`<span class="${i===6?'pk':''}" style="color:${cols[i]};--y:${i%2?'-1px':'1px'}">${i===6?'ı'+HAT:l}</span>`).join('')}</b></button>`;
  const sec = section(cur);
  const nav = root.kids.map(n=>`<button data-open="${n.id}" style="--nc:${n.nc}" aria-current="${sec===n}">${ic(n.icon)}<span>${n.nav}</span></button>`).join('');
  let h = `<header class="top"><div class="in">${logo}<nav class="nav" aria-label="Sezioni">${nav}</nav></div>`;
  if(cur!==root){
    const p = pathOf(cur);
    h += `<div class="back"><div class="in"><span class="path">${p.slice(0,-1).map(n=>`<button data-go="${n.id}">${esc(n===root?'Prima pagina':n.t)}</button><i>›</i>`).join('')}<b>${esc(cur.kind==='week'&&state.wk?wkTitle():cur.t)}</b></span></div></div>`;
  }
  return h + '</header>';
}
function daysHTML(){
  const we = id => [0,6].includes(new Date(id+'T12:00').getDay());
  let h = '', g = '';
  const W = days();
  W.forEach((d,i)=>{ const id=d[2], b=`<button class="day" data-day="${id}" aria-pressed="${state.day===id}" style="--dc:${DC[i]}"><span>${d[0]}</span><b>${d[1]}</b></button>`;
    if(we(id)) g += b; else { if(g){ h += `<div class="wg">${g}</div>`; g=''; } h += b; } });
  if(g) h += `<div class="wg">${g}</div>`;
  const prev = state.wk ? `<button class="wkb" data-wk="-1" aria-label="Settimana prima">${SVG.back}</button>` : '';
  const next = state.wk < WKMAX ? `<button class="wkb" data-wk="1" aria-label="Settimana dopo">${SVG.arrow}</button>` : '';
  return `<div class="days ${state.day?'picked':''}">${prev}${h}${next}</div>`;
}
function filtersHTML(){
  if(cur.kind==='aiuti'||cur.kind==='voce') return '';
  return '';
}
function render(anim){
  let h = topHTML();
  if(cur===root){
    h += `<section class="strip"><div class="in"><div style="height:18px"></div>${daysHTML()}</div></section>`;
    h += `<main class="panel"><div class="in ${anim?'enter':''}">${homeHTML()}${note()}</div></main>`;
  } else {
    const sub = cur.kind==='voce' ? esc(cur.v.sub) : '';
    if(cur.kind==='week') h += `<section class="strip wk"><div class="in"><h1 class="vh">${esc(state.wk?wkTitle():cur.t)}</h1>${weekTopHTML()}<div style="height:10px"></div>${daysHTML()}${togHTML()}</div></section>`;
    else h += `<section class="strip"><div class="in">${scene(cur.icon)}<div class="head" style="--g:${cur.g}"><span class="hi">${ic(cur.icon)}</span><h1 class="big-t">${esc(cur.t)}${sub?`<small>${sub}</small>`:''}</h1></div></div></section>`;
    h += `<main class="panel"><div class="in ${anim?'enter':''}">${cur.kind==='week'?weekHTML():cur.kind==='voce'?voceHTML(cur):nodeHTML(cur)}${note()}</div></main>`;
  }
  $('#app').innerHTML = h;
  if($('#emap')) centerMap();
}
/* ---- mappa: cartina già pronta (img/mappa-eventi, fatta con scripts/mappa-base.py) e segni messi sopra con le coordinate
   trovate durante il giro eventi (coordinate-eventi.js). Il telefono non scarica nient'altro. ---- */
const PIN = {storie:'#e0177a',lab:'#3f8fe3',show:'#ee7c14',musei:'#5f9e10',musica:'#7a4fd6',feste:'#e23a3a',varie:'#22a39a'};
function mercator(lat,lon,z){ const n=256*2**z, r=lat*Math.PI/180; return [(lon+180)/360*n, (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n]; }
let mapSpots = [];
function evMapHTML(list){
  const at = e => state.day ? e.occ.find(o=>o.startsWith(state.day)) : e.occ[0];
  const pos = (e,m) => { const [x,y]=mercator(...COORD[e.venue],m.z); return [x-m.x0,y-m.y0]; };
  const inside = (e,m) => { const [x,y]=pos(e,m); return x>8&&y>8&&x<m.w-8&&y<m.h-8; };
  const withC = list.filter(e=>COORD[e.venue]);
  const m = state.to || withC.every(e=>inside(e,MAPPA.torino)) ? MAPPA.torino : MAPPA.dintorni;
  const spots = [];
  for(const e of withC.filter(e=>inside(e,m))){
    const [x,y] = pos(e,m), s = spots.find(s=>Math.hypot(s.x-x,s.y-y)<14);
    if(s) s.ev.push(e); else spots.push({x,y,ev:[e]});
  }
  mapSpots = spots; mapBase = m;
  return `<div class="emap" id="emap"></div>`;
}
// la cartina è un'immagine già pronta: Leaflet (nel sito, in vendor/) serve solo per spostarla e ingrandirla con due dita
let mapBase = null, leafletReady = null;
function loadLeaflet(){
  if(window.L) return Promise.resolve();
  return leafletReady = leafletReady || new Promise((ok,ko)=>{
    const c=document.createElement('link'); c.rel='stylesheet'; c.href='vendor/leaflet/leaflet.css'; document.head.appendChild(c);
    const s=document.createElement('script'); s.src='vendor/leaflet/leaflet.js'; s.onload=ok; s.onerror=ko; document.head.appendChild(s);
  });
}
function centerMap(){
  const box = $('#emap'), m = mapBase, spots = mapSpots; if(!box||!m) return;
  loadLeaflet().then(()=>{
    if(!box.isConnected) return;
    const map = L.map(box,{crs:L.CRS.Simple,zoomSnap:0.25,attributionControl:true,scrollWheelZoom:false,maxBoundsViscosity:1,bounceAtZoomLimits:false});
    const all = [[-m.h,0],[0,m.w]];
    L.imageOverlay(m.img, all).addTo(map);
    map.attributionControl.setPrefix(false).addAttribution('© OpenStreetMap');
    map.setMaxBounds(all);
    spots.forEach((s,i)=>{ const n=s.ev.length, cs=[...new Set(s.ev.map(e=>e.c))];
      const icon = L.divIcon({className:'mpin',html:`<span style="--pc:${cs.length===1?PIN[cs[0]]:'#26201f'}"><b>${n>1?n:''}</b></span>`,iconSize:[34,42],iconAnchor:[17,40]});
      L.marker([-s.y,s.x],{icon,title:s.ev.map(e=>e.t).join(' · ')}).on('click',()=>showPin(i)).addTo(map); });
    const fit = map.getBoundsZoom(all,true);
    map.setMinZoom(map.getBoundsZoom(all,false)); map.setMaxZoom(fit+2.5);
    if(spots.length){ const b=L.latLngBounds(spots.map(s=>[-s.y,s.x])); map.fitBounds(b,{padding:[34,34],maxZoom:fit+1}); }
    else map.fitBounds(all);
  }).catch(()=>box.remove());
}
function showPin(i){
  const s = mapSpots[i]; if(!s) return;
  const at = e => state.day ? e.occ.find(o=>o.startsWith(state.day)) : e.occ[0];
  const byPlace = {}; for(const e of s.ev){ const k=(e.venue||'').split('·')[0].trim(); (byPlace[k]=byPlace[k]||[]).push(e); }
  sheet(Object.entries(byPlace).map(([pl,ev])=>`<h3>${esc(pl)}</h3>${ev.sort((a,b)=>at(a)<at(b)?-1:1).map(e=>`<button class="mev" data-ev="${e.id}">${evArt(e,'mth')}<span><em>${esc(dayLabel(at(e)))}</em><strong>${esc(e.t)}</strong></span></button>`).join('')}`).join(''));
}
const note = () => `<p class="note">Torino e dintorni. Date, orari e prezzi degli eventi sono controllati sui siti di chi li organizza: le fonti sono nelle schede. Orari e aperture dei posti possono cambiare, controllate sul loro sito prima di andare. Loghi dei rispettivi proprietari. <a href="calendario.html">Calendario della settimana con l’orologio delle età</a></p>`;
function evCard(e){
  return `<button class="card" data-ev="${e.id}"><span class="pic">${e.img?`${evArt(e,'ph')}`:''}${shortAge(e)?`<span class="age">${esc(shortAge(e))}</span>`:''}${e.free?'<span class="age free">gratis</span>':''}</span>
    <span class="t">${esc(e.t)}</span><span class="m">${esc(dayLabel(state.day?e.occ.find(o=>o.startsWith(state.day)):e.occ[0]))} · ${esc(e.com)}</span><span class="play">${SVG.play} Scopri</span></button>`;
}
function shortAge(e){ if(e.a0==null&&e.a1==null) return /tutt|tout/i.test(e.age||'')?'tutti':''; const a=e.a0!=null?Math.floor(e.a0/12):0, b=e.a1!=null?Math.ceil(e.a1/12):null; return b!=null?`${a}–${b}`:`${a}+`; }
function homeHTML(){
  const soon = NAV.events.slice().sort((a,b)=>a.occ[0]<b.occ[0]?-1:1);
  const pick = soon.find(e=>e.img&&!Number.isInteger(e.cell)) || soon[0];
  if(!pick) return `<div class="empty">In questi giorni non abbiamo ancora eventi. Intanto guardate i posti qui sotto.</div><h2>E poi, tutto l’anno</h2>${catsHTML(root.kids.slice(1))}`;
  let h = `<article class="feat">${evArt(pick,'fimg')}<div class="tx"><span class="kick">Da non perdere</span><h3>${esc(pick.t)}</h3><p>${esc(pick.d.split('. ')[0])}.</p>
    <button class="play" data-ev="${pick.id}">${SVG.play} Scopri</button></div></article>`;
  const ev = soon.filter(e=>e.img&&e!==pick).slice(0,6);
  h += `<h2>In arrivo</h2><div class="grid">${ev.map(evCard).join('')}</div>`;
  h += `<h2>E poi, tutto l’anno</h2>${catsHTML(root.kids.slice(1))}`;
  return h;
}

const DESC = {'Dove andare':'Musei, parchi, biblioteche, fattorie','Corsi e sport':'Teatro, nuoto, musica, lingue, judo','Negozi e feste':'Giocattoli, vestiti, usato, compleanni','Servizi':'Scuola, salute, bonus, famiglia, ragazzi',
  'Musei e castelli':'Musei per bambini, castelli e regge','Parchi con aree gioco':'Prati, giochi e alberi','Biblioteche':'Libri da leggere e prendere in prestito','Ludoteche ed eduteche':'Stanze piene di giochi, con educatori',
  'Fattorie, natura e parchi avventura':'Animali, orti, percorsi sugli alberi','Giochi al coperto e piscine':'Per i giorni di pioggia','Teatro, circo, musica, arte':'Palco, strumenti, colori',
  'Scienza, scacchi, lingue, coding':'Inglese, scacchi, programmazione','Ginnastica, arti marziali, arrampicata':'Muoversi, cadere bene, arrampicare','Danza, equitazione, pattinaggio, squadra':'Danza, cavalli, pattini, squadra',
  'Nuoto':'Corsi in piscina, dai neonati in su','Abbigliamento e usato':'Vestiti nuovi e di seconda mano','Giocattoli e librerie':'Giochi e libri per ragazzi','Feste di compleanno':'Sale e animatori per la festa'};
for(const c of AIUTI.cats) DESC[c.t]=c.d;
const RT = ['-1.5deg','1.2deg','1deg','-1.2deg','-1deg','1.5deg'];
function catsHTML(list){
  const st = state.cs;
  return `<div class="cg ${st}">${list.map((n,i)=>{
    const c = (n===root.kids[1]||n===root.kids[2]||n===root.kids[3]) ? n.items().length : count(n);
    const u = unit(n);
    if(st==='a'){ const lg = n.kind==='places'?[...new Set(n.items().filter(p=>p.logo&&!p.dk).map(p=>p.logo))].slice(0,3):[];
      return `<button class="cA" data-open="${n.id}" style="--g:${n.g}"><span class="hd">${ic(n.icon)}<em>${c}</em></span><b>${esc(n.t)}</b><span class="lgs">${lg.length?lg.map(l=>`<img src="${l}" alt="">`).join(''):`<i>${esc(DESC[n.t]||c+' '+u)}</i>`}</span></button>`; }
    if(st==='b') return `<button class="cB" data-open="${n.id}" style="--g:${n.g}"><span class="ic">${ic(n.icon)}</span><span class="tx"><b>${esc(n.t)}</b>${DESC[n.t]?`<small>${esc(DESC[n.t])}</small>`:''}</span><em>${c}<span>${u}</span></em></button>`;
    return `<button class="cC" data-open="${n.id}" style="--g:${n.g};--r:${RT[i%6]}">${ic(n.icon)}<b>${esc(n.t)}</b><small><span class="nm">${c}</span></small></button>`;
  }).join('')}</div>`;
}
// in alto nella pagina Eventi, al posto dell'illustrazione e del titolo: categorie e tasti
function weekTopHTML(){
  return `<div class="grow ${state.cat?'picked':''}">${EVCATS.map(c=>`<button class="glossy" data-cat="${c.id}" aria-pressed="${state.cat===c.id}" style="--g:${c.g}">${ic(c.icon)}<span>${c.s}</span></button>`).join('')}</div>`;
}
function togHTML(){
  return `<div class="trow"><button class="tog" data-free aria-pressed="${state.free}">Gratuito</button><button class="tog" data-to aria-pressed="${state.to}">Torino</button><button class="tog" data-map aria-pressed="${state.map}">Mappa</button></div>`;
}
function weekHTML(){
  let h = '';
  if(state.day) h += `<div class="allrow"><button class="go-arrow sm" data-allev>Tutti <i>${SVG.arrow}</i></button></div>`;
  const v = winEvents().filter(e=>!state.cat||e.c===state.cat).filter(evOK);
  if(state.map){ const vd = v.filter(e=>!state.day||e.occ.some(o=>o.startsWith(state.day))); if(vd.some(e=>COORD[e.venue])) h += evMapHTML(vd); }
  let any = false;
  for(const [,,day] of days()){
    if(state.day && state.day!==day) continue;
    const of = v.filter(e=>e.occ.some(o=>o.startsWith(day))).sort((a,b)=>(a.occ.find(o=>o.startsWith(day))>b.occ.find(o=>o.startsWith(day))?1:-1));
    if(!of.length) continue; any = true;
    const keep = state.day; state.day = day;
    h += `<div class="dayh">${new Date(day+'T12:00').toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})}</div><div class="grid">${of.map(evCard).join('')}</div>`;
    state.day = keep;
  }
  return h + (any?'':`<div class="empty" style="margin-top:14px">Nessun evento con questi filtri. Provate a togliere un filtro.</div>`);
}
let typeSel = null;
const longDay = o => { const d=new Date(o.slice(0,10)+'T12:00'); const t=o.slice(11,16); return d.toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'})+(t?' · '+t:''); };
function orgsHTML(n){
  return `<div style="height:14px"></div><div class="cg c">${n.kids.map((k,i)=>`<button class="cC" data-open="${k.id}" style="--g:${k.g};--r:${RT[i%6]}">${k.logo?`<span class="olg ${k.dk?'dark':''}"><img src="${k.logo}" alt=""></span>`:ic(k.icon)}<b>${esc(k.t)}</b><small><span class="nm">${k.items().length}</span></small></button>`).join('')}</div>`;
}
function orgHTML(n){
  const ev = n.items();
  let h = `<div style="height:14px"></div>`;
  if(ev.length) h += `<div class="grid">${ev.map(e=>evCard(e).replace(/<span class="m">.*?<\/span>/,`<span class="m">${esc(longDay(e.occ[0]))} · ${esc(e.com)}</span>`)).join('')}</div>`;
  if(n.url) h += `<p style="margin-top:16px">${link(n.url,'Sito di chi lo organizza')}</p>`;
  return h;
}
function nodeHTML(n){
  if(n.kind==='orgs') return orgsHTML(n);
  if(n.kind==='org') return orgHTML(n);
  let h = filtersHTML();
  if(n.kind==='aiuti' && n.leaf) return h + `<div style="height:14px"></div>${vociHTML(n.kids)}`;
  if(n.kids && n.kids.length) h += `<div style="height:14px"></div>${catsHTML(n.kids)}`;
  if(n.id==='aiuti') h += urgHTML();
  if(n.leaf && n.kind==='places'){
    const it = n.items(), v = it.filter(plOK);
    const types = [...new Set(it.map(p=>p.ty).filter(Boolean))];
    h += `<div style="height:14px"></div>`;
    const w = v.filter(p=>!typeSel||p.ty===typeSel).sort((a,b)=>(b.ev?1:0)-(a.ev?1:0)||(b.logo?1:0)-(a.logo?1:0)||a.n.localeCompare(b.n));
    const pc = section(n).g;
    h += w.length ? `<div class="grid">${w.map(p=>`<button class="card" data-pl="${p.id}"><span class="pic ${p.logo&&!p.ll?'haslogo':''} ${p.dk?'dark':''}" style="--pc:color-mix(in srgb,${pc},#fff 55%)">${p.ll?`<img class="pimg mapt" src="img/mappe/t${p.id}.webp" alt="" loading="lazy"><i class="dot"></i><img class="mico" src="ico/giochi-parco.webp" alt="">${p.logo||p.ente?`<img class="by" src="${p.logo||p.ente}" alt="">`:''}`:p.logo?`<img class="lg" src="${p.logo}" alt="Logo di ${esc(p.n)}">`:`<img class="pimg" src="ico/${n.icon}.webp" alt="">`}${p.ente&&!p.ll?`<img class="by" src="${p.ente}" alt="Gestito da un ente pubblico">`:''}<span class="age">${p.a0!=null?`${p.a0}–${p.a1??'+'}`:'tutti'}</span>${p.pr==='gratis'?'<span class="age free">gratis</span>':''}</span>
      <span class="t">${esc(p.n)}</span><span class="m">${esc(p.ty||'')} · ${esc(p.com||'')}${p.ev?` · <b style="color:#b04a17">${p.ev.length} ${p.ev.length>1?'eventi':'evento'}</b>`:''}</span><span class="play">${SVG.play} Scopri</span></button>`).join('')}</div>`
      : `<div class="empty">Nessun posto con questi filtri. Provate a togliere un filtro.</div>`;
  }
  return h;
}
/* ---- aiuti: categorie, voci, aiuto urgente ---- */
const urgHTML = () => `<button class="urg" data-open="v-U01">${ic('a-urgente')}<b>Serve aiuto urgente?</b><span>112, pronto soccorso dei bambini, numeri per chi ha paura</span></button>`;
const vociHTML = list => `<div class="grid">${list.map(n=>`<button class="card" data-open="${n.id}"><span class="pic"><img class="pimg" src="scene/${n.icon}.webp" alt=""></span><span class="t">${esc(n.t)}</span><span class="m">${esc(n.v.sub)}</span><span class="play">${SVG.play} Scopri</span></button>`).join('')}</div>`;
function voceHTML(n){
  const v = n.v, rel = v.rel.filter(id=>id!=='U01'&&AIUTI.voci[id]).map(id=>index['v-'+id]);
  return `<article class="voce">${v.html}</article>${v.note?`<p class="vnote">${esc(v.note)}</p>`:''}${rel.length?`<h2>Guardate anche</h2>${vociHTML(rel)}`:''}`;
}
function dayLabel(o){ if(!o) return ''; const d=new Date(o.slice(0,10)+'T12:00'); const t=o.slice(11,16); return d.toLocaleDateString('it-IT',{weekday:'short',day:'numeric'})+(t?' · '+t:''); }

/* ---- schede ---- */
// una scheda evento ha il suo indirizzo (#evento-...): chiuderla torna indietro nella cronologia
let evPushed = false;
function closeSheet(){ if(!document.querySelector('.sheet')) return; if(evPushed){ evPushed=false; history.back(); } else document.querySelector('.sheet')?.remove(); }
function sheet(html){
  const d=document.createElement('div'); d.className='sheet'; d.innerHTML=`<div role="dialog" aria-modal="true"><button class="close" data-x>${SVG.back.replace('<svg','<svg width="16" height="16"')} Torna all’elenco</button>${html}</div>`;
  d.addEventListener('click',ev=>{ if(ev.target===d||ev.target.closest('[data-x]')) closeSheet(); });
  document.body.appendChild(d); d.querySelector('.close').focus();
}
const link = (url,label) => { try{ if(!['https:','http:'].includes(new URL(url).protocol)) return ''; }catch(e){ return ''; } return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`; };
const evById = id => NAV.events.find(e=>e.id===id) || NAV.later.find(e=>e.id===id);
const evFull = id => NAV.later.find(e=>e.id===id) || NAV.events.find(e=>e.id===id);
const evOcc = e => { const w=winDates(), o=e.occ.filter(o=>w.includes(o.slice(0,10))); return o.length?o:e.occ; };
const evUrl = id => location.origin+location.pathname+'#evento-'+encodeURIComponent(id);
const ICO = {
  share:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3" fill="currentColor"/><circle cx="6" cy="12" r="3" fill="currentColor"/><circle cx="18" cy="19" r="3" fill="currentColor"/><path d="M8.6 13.4l6.8 4M15.4 6.6l-6.8 4" stroke="currentColor" stroke-width="2.2"/></svg>',
  cal:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  q:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  d:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-7.2 7-12.5A7 7 0 0 0 5 9.5C5 14.8 12 22 12 22z" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="9.5" r="2.6" fill="currentColor"/></svg>',
  e:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="3.4" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M5 21c.6-4.4 3.3-7 7-7s6.4 2.6 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  p:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8L3 12z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="7.5" cy="8.5" r="1.6" fill="currentColor"/></svg>'};
// scheda evento: giorni raggruppati (stesso giorno = orari insieme), luogo senza comune ripetuto, prezzo con avvertenza a parte
const linkOk = u => { try{ return ['https:','http:'].includes(new URL(u).protocol); }catch(e){ return false; } };
function evGiorni(occ){
  const by = {}; for(const o of occ){ const d=o.slice(0,10); (by[d]=by[d]||[]); if(o.length>10) by[d].push(o.slice(11,16)); }
  return Object.entries(by).map(([d,h])=>({g:new Date(d+'T12:00').toLocaleDateString('it-IT',{weekday:'short',day:'numeric'}), h:h.join(' e ')}));
}
const evNomeLuogo = e => (e.venue||'').split('·')[0].trim() || e.com;
const evIndirizzo = e => { let a=((e.venue||'').split('·')[1]||'').trim(); if(a && e.com && !norm(a).includes(norm(e.com))) a+=', '+e.com; return a||e.com||''; };
function evPrezzo(e){
  let c = (e.cost||'').trim(); if(!c) return ['Non indicato',''];
  if(e.free && /^(gratuit|gratis|ingresso (libero|gratuito))/i.test(c) && c.length<20) return ['Gratis',''];
  const m = c.match(/^(.*?)[.;]?\s*(Da verificare.*)$/i); let a=c, b='';
  if(m && m[1]){ a=m[1]; b=m[2].replace(/\.?$/,'.'); }
  a = a.replace(/^Prezzo non indicato/i,'Non indicato');
  return [a,b];
}
function evPrenota(b){ // un indirizzo web diventa un link corto «Prenota online»
  const m = b.match(/https?:\/\/[^\s)]+/); if(!m || !linkOk(m[0])) return esc(b);
  const t = b.replace(m[0],'').replace(/[\s:·,]+$/,'').trim();
  return `${esc(t)} <a href="${esc(m[0])}" target="_blank" rel="noopener noreferrer">Prenota online ↗</a>`;
}
function showEvent(id, push=true){
  const e = evFull(id); if(!e) return; const pl = e.place!=null ? NAV.places[e.place] : null;
  const occ = evOcc(e);
  if(push){ try{ history.pushState({...(history.state||{}),ev:id},'','#evento-'+encodeURIComponent(id)); evPushed=true; }catch(err){} }
  const gs = evGiorni(occ), wide = gs.length>2 ? ' wide' : '', pz = evPrezzo(e);
  sheet(`${evArt(e,'hero')}<h3>${esc(e.t)}</h3>${e.d?`<p class="desc">${esc(e.d)}</p>`:''}
    <div class="rb">
      <div class="q${wide}"><b>${ICO.q}Quando</b><span>${gs.map(g=>esc(g.g+(g.h?' · '+g.h:''))).join('<br>')}</span></div>
      <div class="d${wide}"><b>${ICO.d}Dove</b><span>${esc(evNomeLuogo(e))}</span><small>${esc(evIndirizzo(e))} · <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(evNomeLuogo(e)+', '+evIndirizzo(e))}" target="_blank" rel="noopener noreferrer">Mappa ↗</a></small></div>
      <div class="e"><b>${ICO.e}Età</b><span>${esc(/non indicat/i.test(e.age||'')||!e.age?'Non indicata':e.age)}</span></div>
      <div class="p"><b>${ICO.p}Prezzo</b><span>${esc(pz[0])}</span>${pz[1]?`<em class="avv">${esc(pz[1])}</em>`:''}</div>
    </div>
    ${e.booking&&!/^non indicat/i.test(e.booking)?`<div class="bk"><b>Prenotazione:</b> ${evPrenota(e.booking)}</div>`:''}
    <div class="acts"><button class="act" data-share="${esc(e.id)}">${ICO.share}<span>Condividi</span></button><button class="act" data-cal="${esc(e.id)}">${ICO.cal}<span>Aggiungi al calendario</span></button></div>
    ${occ.length>1?`<div class="when" hidden>${occ.map(o=>`<button data-calo="${esc(o)}" data-calev="${esc(e.id)}" aria-current="${!!state.day&&o.startsWith(state.day)}">${esc(dayLabel(o))}</button>`).join('')}</div>`:''}
    ${linkOk(e.url)?`<a class="orgb" href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">Sito di chi lo organizza ↗</a>`:''}
    ${pl?`<button class="go" data-pl="${pl.id}">Scopri questo posto: ${esc(pl.n)} →</button>`:''}
    <p class="src">${esc(e.org)}${e.checked?` · controllato il ${esc(e.checked.split('-').reverse().join('/'))}`:''}</p>`);
}
const mapHTML = p => `<div class="pmap"><img src="img/mappe/${p.id}.webp" alt="Mappa: ${esc(p.n)}" loading="lazy"><i class="dot"></i><img class="mico" src="ico/giochi-parco.webp" alt=""><small>© OpenStreetMap</small></div><a class="howto" href="https://www.google.com/maps/dir/?api=1&destination=${p.ll[0]},${p.ll[1]}" target="_blank" rel="noopener noreferrer">Come arrivare</a>`;
function showPlace(id){
  const p = NAV.places[id];
  sheet(`${p.logo||p.ente?`<img src="${p.logo||p.ente}" alt="" style="max-height:70px;max-width:60%;display:block;margin:4px 0;padding:6px 8px;border-radius:8px;background:${p.dk?'#26201f':'#fff'}">`:''}<h3>${esc(p.n)}</h3><p><strong>${esc(p.ty||'')} · ${esc(p.com||'')}${p.a0!=null?` · ${p.a0}–${p.a1??'+'} anni`:''}${p.pr?` · ${esc(p.pr)}`:''}</strong></p>
    ${p.ind?`<p>${esc(p.ind)}</p>`:''}${p.ll?mapHTML(p):''}<p>${esc(p.d)}</p>${p.url?`<p>${link(p.url,'Sito del posto')}</p>`:''}
    ${p.ev?`<h2>Prossimi eventi qui</h2>${p.ev.map(id=>{const e=evById(id);return `<button class="go" data-ev="${e.id}">${esc(e.t)} · ${dayLabel(e.occ[0])}</button>`}).join('')}`:''}`);
}

function go(n, push=true, keepDay=false){
  typeSel = null; resetFilters(); state.cat = null; if(!keepDay){ state.day = null; state.wk = 0; }
  cur = n; render(true); window.scrollTo(0,0);
  evPushed = false;
  if(push) try{ history.pushState({id:n.id,day:state.day,wk:state.wk},'',n===root?location.pathname:'#'+n.id); }catch(e){}
}
document.addEventListener('click',ev=>{
  const t = ev.target.closest('button'); if(!t) return;
    if(t.dataset.open) go(index[t.dataset.open]);
  else if(t.dataset.go) go(index[t.dataset.go]);
  else if(t.dataset.wk){ state.wk=Math.min(WKMAX,Math.max(0,state.wk+(+t.dataset.wk))); state.day=null; render(); saveState(); }
  else if(t.dataset.share){ shareEv(t.dataset.share,t); }
  else if(t.dataset.cal){ const e=evFull(t.dataset.cal), w=t.closest('div[role=dialog]')?.querySelector('.when'); if(w) w.hidden=!w.hidden; else addToCal(e,evOcc(e)[0]); }
  else if(t.dataset.calo){ addToCal(evFull(t.dataset.calev),t.dataset.calo); }
  else if(t.dataset.day){
    if(cur===root){ state.day=t.dataset.day; t.parentElement.classList.add('picked'); t.setAttribute('aria-pressed','true'); setTimeout(()=>go(index.settimana,true,true),260); }
    else { state.day = state.day===t.dataset.day?null:t.dataset.day; render(); saveState(); }
  }
  else if(t.dataset.cat){ state.cat = state.cat===t.dataset.cat?null:t.dataset.cat; render(); }
  else if(t.dataset.allev!==undefined){ state.cat=null; state.day=null; render(); saveState(); }
  else if(t.dataset.free!==undefined){ state.free=!state.free; render(); }
  else if(t.dataset.to!==undefined){ state.to=!state.to; render(); }
  else if(t.dataset.map!==undefined){ state.map=!state.map; render(); }
  else if(t.dataset.pin!==undefined){ showPin(+t.dataset.pin); }
  else if(t.dataset.ty!==undefined){ typeSel=t.dataset.ty||null; render(); }
  else if(t.dataset.ev){ document.querySelector('.sheet')?.remove(); showEvent(t.dataset.ev); }
  else if(t.dataset.pl){ document.querySelector('.sheet')?.remove(); showPlace(+t.dataset.pl); }
  else if(t.dataset.voce){ const n=index['v-'+t.dataset.voce]; if(n) go(n); }
});
addEventListener('popstate',e=>{
  const s = e.state||{}, sw = Math.min(WKMAX,s.wk||0), sd = (s.wk||0)>WKMAX ? null : (s.day||null); document.querySelector('.sheet')?.remove(); evPushed = false;
  if(index[s.id]===cur && sd===state.day && sw===state.wk){ if(s.ev){ evPushed=true; showEvent(s.ev,false); } return; }
  state.day=sd; state.wk=sw; go(index[s.id]||root,false,true);
  if(s.ev){ evPushed=true; showEvent(s.ev,false); }
});
addEventListener('keydown',e=>{ if(e.key==='Escape') closeSheet(); });
function saveState(){ try{ history.replaceState({id:cur.id,day:state.day,wk:state.wk},''); }catch(e){} }
/* ---- condividere un evento e metterlo nel calendario del telefono ---- */
async function shareEv(id, btn){
  const e = evFull(id); if(!e) return; const url = evUrl(id), o = evOcc(e)[0];
  if(navigator.share){ try{ await navigator.share({title:e.t, text:`${e.t} · ${dayLabel(o)} · ${e.com}`, url}); }catch(err){} return; }
  const sp = btn.querySelector('span'), old = sp.textContent;
  try{ await navigator.clipboard.writeText(url); sp.textContent = 'Indirizzo copiato'; }catch(err){ sp.textContent = url; }
  setTimeout(()=>{ sp.textContent = old; }, 2500);
}
const icsEsc = v => String(v||'').replace(/\\/g,'\\\\').replace(/[,;]/g,m=>'\\'+m).replace(/\r?\n/g,'\\n');
const icsFold = l => { const enc=new TextEncoder(); let out='', line='', n=0; for(const ch of l){ const k=enc.encode(ch).length; if(n+k>73){ out+=line+'\r\n '; line=''; n=1; } line+=ch; n+=k; } return out+line; };
function addToCal(e, o){
  if(!e||!o) return;
  const raw = e.raw?.[o] || o, allDay = o.length===10;
  const ymd = id => id.slice(0,10).replace(/-/g,'');
  const next = id => { const d=new Date(id.slice(0,10)+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+1); return d.toISOString().slice(0,10).replace(/-/g,''); };
  const where = [e.venue, e.com].filter(Boolean).join(' · ');
  const info = [e.d, e.url?'Sito di chi lo organizza: '+e.url:'', 'La settimana dei bambini: '+evUrl(e.id)].filter(Boolean).join('\n\n');
  if(/Android/i.test(navigator.userAgent)){
    const hm = o.slice(11,13)+o.slice(14,16)+'00';
    const t = allDay ? `${ymd(o)}/${next(o)}` : `${ymd(o)}T${hm}/${ymd(o)}T${hm}`;
    const q = new URLSearchParams({action:'TEMPLATE',text:e.t,dates:t,details:info,location:where,ctz:'Europe/Rome'});
    window.open('https://calendar.google.com/calendar/render?'+q.toString(),'_blank','noopener'); return;
  }
  const utc = d => d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const L = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//La settimana dei bambini//IT','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',
    'UID:'+e.id+'-'+ymd(o)+'@settimana-bambini','DTSTAMP:'+utc(new Date()),
    ...(allDay ? ['DTSTART;VALUE=DATE:'+ymd(o),'DTEND;VALUE=DATE:'+next(o)] : ['DTSTART:'+utc(new Date(raw))]),
    'SUMMARY:'+icsEsc(e.t),'LOCATION:'+icsEsc(where),'DESCRIPTION:'+icsEsc(info),'URL:'+evUrl(e.id),'END:VEVENT','END:VCALENDAR'];
  const blob = new Blob([L.map(icsFold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = e.id+'.ics';
  document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1500);
}

const start = index[location.hash.slice(1)]; if(start) cur=start;
// link diretto a un giorno: index.html#giorno-2026-11-28
{ const m = location.hash.match(/^#giorno-(\d{4}-\d{2}-\d{2})$/); if(m){ cur = index.settimana; if(m[1]>=WEEK[0]&&wkOf(m[1])<=WKMAX){ state.wk = wkOf(m[1]); state.day = m[1]; } } }
// link diretto a un evento: index.html#evento-<id> apre la pagina Eventi della sua settimana con la scheda sopra;
// se l'evento è più in là della settimana seguente, la scheda si apre sopra questa settimana (il link condiviso funziona sempre)
const startEv = (location.hash.match(/^#evento-(.+)$/)||[])[1];
let openEv = null;
if(startEv){ const e = evFull(decodeURIComponent(startEv)); cur = index.settimana; if(e){ const w = wkOf(e.occ[0].slice(0,10)); state.wk = w<=WKMAX ? w : 0; openEv = e.id; } }
try{ history.replaceState({id:cur.id,day:state.day,wk:state.wk},'',openEv?'#settimana':(location.hash||location.pathname)); }catch(e){}
render(false);
if(openEv) showEvent(openEv);

/* ---- scritta animata «5per1000ci»: parte enorme e velocissima, si posa in basso a destra, sotto compare la pillola nera; resta 5 secondi. Una volta al giorno, solo in prima pagina. ---- */
document.fonts.ready.then(function intro(){
  if(cur!==root) return;
  const today = romeDate(new Date());
  try{ if(localStorage.getItem('intro5x1000')===today) return; localStorage.setItem('intro5x1000',today); }catch(e){}
  const WORD = '5per1000ci', cols = ['#ff5a5f','#ffb000','#3fd17a','#2fa3ff','#c46bff','#ff7a1a','#2fd0c4'];
  const ov = document.createElement('div'); ov.className = 'intro5';
  ov.innerHTML = `<b>${[...WORD].map((c,i)=>`<span style="color:${cols[i%7]}">${c}</span>`).join('')}</b>`;
  // la pillola sta sotto la scritta: tiene solo lo spazio del testo, il testo vero è quello che arriva volando
  const pill = document.createElement('button'); pill.className = 'pill5'; pill.type = 'button'; pill.setAttribute('aria-label',WORD);
  pill.innerHTML = `<span style="visibility:hidden">${WORD}</span>`;
  document.body.append(pill, ov);
  const big = ov.firstChild, bw = big.scrollWidth, W = innerWidth, H = innerHeight;
  pill.style.fontSize = ((pill.clientWidth-28)/bw*46)+'px';
  const ch = bw/WORD.length, k = Math.max(W,H)*1.3/ch, pb = pill.getBoundingClientRect();
  const dx = pb.left+pb.width/2-W/2, dy = pb.top+pb.height/2-H/2, end = (pill.clientWidth-28)/bw;
  const done = () => { ov.remove(); pill.remove(); };
  pill.addEventListener('click', done);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, FLY = reduce ? 0 : 1300;
  big.animate([
    {transform:`translate(${ch*.5*k}px,0) scale(${k})`},
    {transform:`translate(${dx}px,${dy}px) scale(${end})`}
  ],{duration:FLY,easing:'cubic-bezier(.2,.9,.25,1)',fill:'forwards'});
  const fade = [{opacity:1},{opacity:1,offset:.95},{opacity:0}];
  pill.animate([{opacity:0},{opacity:1,offset:.04},{opacity:1,offset:.95},{opacity:0}],{duration:5500,delay:FLY,fill:'both'}).onfinish = done;
  big.animate(fade,{duration:5500,delay:FLY,fill:'forwards'});
});
