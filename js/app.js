{
const SALT='jason-advent-2026', YEAR=2026, BOTN=['Du','Sepp','Resi','Hias'];
const $=id=>document.getElementById(id);
const IS_PREVIEW=/claude|anthropic/i.test(location.hostname)||location.protocol==='blob:'||location.protocol==='about:';
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
let prog=LS.get('sk-prog',{}),chp=LS.get('sk-ch',{}),chk=LS.get('sk-chk',{}),chMode=LS.get('sk-chmode','l')==='k'?'k':'l',friends=LS.get('sk-friends',{}),myName=LS.get('sk-name','');
let rankPoll=null,G=null,timer=null,rankTab='c',HL=LS.get('sk-hl',false),TRN=LS.get('sk-trn',false);
$('defs').insertAdjacentHTML('beforeend',figDefs()+byDefs());

/* ---------- Kartenblätter (Bayerisch = Standard, Comic, eigenes) ---------- */
const DECKS={bayern:{name:'Bayerisch',info:'Das klassische bayerische Blatt – selbst gezeichnet, doppelköpfig, mit Eckzeichen.',card:bayernCard},
  comic:{name:'Comic',info:'Eichel, Gras, Herz und Schellen – jede Farbe hat ihr eigenes Gesicht.',card:anyCard},
  custom:{name:'Eigenes',info:'Dein eigenes Blatt: Tipp unten auf eine Karte und wähl ein Bild dafür. Karten ohne Bild zeigen das bayerische Blatt.',card:c=>customCard(c)}};
let DECK=LS.get('sk-deck','bayern');if(!DECKS[DECK])DECK='bayern';
function deckCard(c,deck){return (DECKS[deck||DECK]||DECKS.bayern).card(c);}
// Für das Buch & Co.: aktuelles Blatt und passendes Farbzeichen (Comic: #p0–3, sonst bayerisch #bp0–3)
window.SK_DECK={card:c=>deckCard(c),name:()=>DECK,sym:i=>DECK==='comic'?{id:'p'+i,col:SUITCOL[i]}:{id:'bp'+i,col:''}};
function cardHTML(c,cls,tag,deck){tag=tag||'button';return `<${tag} class="card s${c>>3} ${cls||''}" data-c="${c}" aria-label="${cardName(c)}">${deckCard(c,deck)}</${tag}>`;}
/* ---------- Routing ---------- */
const VIEWS=['start','lernen','training','challenge','advent','aufgabe','punkte','statistik','online','rangliste','regeln','buch','schueler','einstellungen','datenschutz','spiel'];
function route(){let v=(location.hash||'#start').slice(1);if(!VIEWS.includes(v))v='start';
  if(v==='training'){if(!G||G.mode!=='training')newTraining();v='spiel';}
  if(v==='spiel'&&!G)v='start';
  document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));
  const nv=v==='spiel'?(G.mode==='training'?'training':G.kind==='chk'?'challenge':G.kind):v;
  document.querySelectorAll('.nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===nv));$('bMore').classList.toggle('on',['rangliste','statistik','punkte','regeln','buch','schueler'].includes(nv));$('bSet').classList.toggle('on',v==='einstellungen');
  {const nav=document.querySelector('.nav'),a=nav&&nav.querySelector('a.on');if(a&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft+=a.getBoundingClientRect().left-nav.getBoundingClientRect().left-(nav.clientWidth-a.offsetWidth)/2;}
  if(v==='start'){renderStart();tagOpen=false;tagShift=0;renderTag();}if(v==='lernen'){if(LQ&&!LQ.keep)LQ=null;if(LQ)LQ.keep=false;renderLern();}if(v==='advent')renderCal();if(v==='aufgabe')renderDaily();if(v==='statistik')renderStats();if(v==='punkte'&&window.PZ)PZ.render();if(v==='challenge')renderCh();if(v==='rangliste'){renderRank();if(typeof liveFetch==='function'){liveFetch();clearInterval(rankPoll);const lade=()=>{if(grpView)liveQ(()=>grpFetch(grpView));else liveFetch();};if(grpView)lade();rankPoll=setInterval(()=>{if($('v-rangliste').classList.contains('on'))lade();else clearInterval(rankPoll);},30000);}}if(v==='spiel')render();if(v==='einstellungen')renderSettings();if(v==='schueler')window.SCHULE.render();window.scrollTo(0,0);TF=null;BB.on=false;bidbarFit();}
addEventListener('hashchange',route);
/* Menü-Blatt: alle Seiten auf einen Blick. Öffnet sich über „Mehr“ oben und über ☰ am Spieltisch. */
const MENU=[['Spielen',[['training','🃏','Training'],['aufgabe','📅','Tagesaufgabe'],['challenge','⭐','Challenge'],['online','👥','Online-Tisch']]],
  ['Lernen',[['lernen','🎓','Lernpfad'],['regeln','📋','Regeln'],['buch','📖','Buch'],['schueler','🎒','Für Schüler']]],
  ['Rundherum',[['rangliste','🏆','Rangliste'],['statistik','📊','Statistik'],['punkte','✎','Punkteschreiber'],['einstellungen','⚙','Einstellungen'],['datenschutz','🔒','Datenschutz']]]];
let menuFrom=null;
function menuOpen(b){const m=$('menu');menuFrom=b||null;const v=(document.querySelector('.view.on')||{id:''}).id.slice(2),cur=v==='spiel'&&G?(G.mode==='training'?'training':G.kind==='chk'?'challenge':G.kind):v;
  m.innerHTML=`<div class="mnbox" role="dialog" aria-modal="true" aria-label="Menü"><div class="mnhd"><a class="btn" href="#start">⌂ Startseite</a><button class="btn" data-mx>✕ Schließen</button></div>${MENU.map(([t,l])=>`<div class="k">${t}</div><div class="mngrid">${l.map(([h,i,n])=>`<a href="#${h}" class="${h===cur?'on':''}"><i aria-hidden="true">${i}</i>${n}</a>`).join('')}</div>`).join('')}</div>`;
  m.hidden=false;document.body.classList.add('mnon');m.querySelector('[data-mx]').focus({preventScroll:true});}
function menuClose(){const m=$('menu');if(m.hidden)return;m.hidden=true;document.body.classList.remove('mnon');if(menuFrom&&menuFrom.isConnected)menuFrom.focus({preventScroll:true});}
$('menu').addEventListener('click',e=>{const a=e.target.closest('a');if(a||e.target.id==='menu'||e.target.closest('[data-mx]')){menuClose();if(a){if(a.hash==='#schueler'){window.SCHULE.home();if(location.hash===a.hash)window.SCHULE.render();}DW.open=false;window.scrollTo(0,0);}}});
addEventListener('keydown',e=>{if(e.key==='Escape')menuClose();});addEventListener('hashchange',menuClose);
$('bMore').addEventListener('click',e=>menuOpen(e.currentTarget));
/* Tipp auf „Lernpfad“ oben, während ein Level offen ist: zurück zur Karte */
document.querySelector('.nav a[data-v="lernen"]').addEventListener('click',()=>{if(location.hash==='#lernen'&&LQ){LQ=null;renderLern();window.scrollTo(0,0);}});

/* ---------- Start ---------- */
function renderDeckViews(){
$('deckSel').innerHTML=Object.keys(DECKS).map(k=>`<button class="btn ${k===DECK?'pri':''}" data-deck="${k}" aria-pressed="${k===DECK}">${esc(DECKS[k].name)}</button>`).join('');$('deckInfo').textContent=DECKS[DECK].info+(DECK==='custom'?'':' Tippen zum Vergrößern.');$('gal').hidden=DECK==='custom';renderCustomEdit();
$('fan').innerHTML=[18,10,3,28,20].map((c,i)=>cardHTML(c,'','div').replace('class="card','style="transform:translateX(-50%) rotate('+((i-2)*14)+'deg)" class="card')).join('');
$('gal').innerHTML=[3,4,2,0].flatMap(r=>[0,1,2,3].map(s=>cardHTML(s*8+r))).join('');
$('tSau').innerHTML=[3,11,19,27,4,12,20,28,16,17,18,21,22,23].map(c=>cardHTML(c,'','div')).join('');
$('tWenz').innerHTML=[4,12,20,28].map(c=>cardHTML(c,'','div')).join('');
$('tGeier').innerHTML=[3,11,19,27].map(c=>cardHTML(c,'','div')).join('');}
$('gal').addEventListener('click',e=>{const b=e.target.closest('.card');if(!b)return;$('zoom').innerHTML=cardHTML(+b.dataset.c);$('zoom').classList.add('on');});
$('zoom').addEventListener('click',()=>$('zoom').classList.remove('on'));
addEventListener('keydown',e=>{if(e.key==='Escape')$('zoom').classList.remove('on');});
$('hlOpt').checked=HL;$('hlOpt').addEventListener('change',e=>{HL=e.target.checked;LS.set('sk-hl',HL);});$('trnOpt').addEventListener('change',e=>{TRN=e.target.checked;LS.set('sk-trn',TRN);});
/* ---------- Wissen nebenbei (Standard: aus) ---------- */
let KNOWP=Object.assign({g:false,s:false,m:false},LS.get('sk-know',{}));const knowSeen=new Set(LS.get('sk-know-seen',[]));
$('knowOpts').innerHTML=Object.keys(KNOW_TOPICS).map(t=>`<label class="kopt"><input type="checkbox" data-know="${t}" ${KNOWP[t]?'checked':''}> ${KNOW_TOPICS[t]}</label>`).join('');/* gleiche Schalter auch im Lernpfad */
$('knowOpts').addEventListener('change',e=>{const t=e.target.dataset.know;if(!t)return;KNOWP[t]=e.target.checked;LS.set('sk-know',KNOWP);});
const KNOW_MAX=3;
function knowFire(trig,free){if(!G||G.mode==='online'||!(KNOWP.g||KNOWP.s||KNOWP.m))return;G.knowUsed=G.knowUsed||[];if(!free&&G.knowUsed.length>=KNOW_MAX)return;
  const c=KNOW.filter(k=>KNOWP[k.t]&&trig.includes(k.on)&&!G.knowUsed.includes(k.id));if(!c.length)return;
  const pool=c.filter(k=>!knowSeen.has(k.id)||k.id==='m6');if(!pool.length)return;const k=pool[Math.floor(Math.random()*pool.length)];
  const x=k.id==='m6'?knowTrumpText():k.x;if(!x)return;
  G.knowUsed.push(k.id);G.know={id:k.id,t:k.t,h:k.h,x,q:k.q};knowSeen.add(k.id);LS.set('sk-know-seen',[...knowSeen]);}
function knowInGame(st){return st.played.concat(...st.hands);}
function knowTrumpText(){const st=G.st,g=st.game;const all=knowInGame(st),tot=all.filter(c=>isTrump(c,g)).length,
  gone=st.played.filter(c=>isTrump(c,g)).length,mine=st.hands[0].filter(c=>isTrump(c,g)).length,out=tot-gone-mine;
  return `In diesem Spiel gibt es ${tot} Trümpfe. ${gone} sind schon gefallen, ${mine} hast du selbst auf der Hand – also sind noch ${tot} − ${gone} − ${mine} = <b>${out}</b> bei den anderen. Wer mitzählt, weiß, wann seine Trümpfe die letzten sind.`;}
function knowStart(){const st=G.st;knowFire(st.nt<8?['start','hand']:['start']);}
function knowTrick(){const st=G.st,g=st.game,t=st.tricks[st.tricks.length-1],tr=[];if(!t)return;if(G.know&&G.know.id==='m6')G.know=null;
  for(const x of t.cards){const r=x.c&7;if(r===3&&g.type!=='wenz')tr.push('ober'+(x.c>>3));if(r===0)tr.push('sau');if(r===1)tr.push('zehn');
    if(g.type!=='ramsch'&&(g.type!=='sau'||st.revealed)&&x.s!==t.winner&&(r===0||r===1)&&!isTrump(x.c,g)&&onPT(st,x.s)===onPT(st,t.winner))tr.push('schmier');}
  if(st.ranAway&&!G.knowDavon){G.knowDavon=true;tr.push('davon');}
  if(st.tricks.length===2&&g.type!=='ramsch'&&!noTips())tr.push('trumpf');
  if(st.tricks.length<st.nt)knowFire(tr);}
function knowEnd(){const st=G.st,g=st.game,tr=['end'];if(g.type!=='ramsch'){const r=result(st);if(r.schneider)tr.push('schneider');
  const trumps=knowInGame(st).filter(c=>isTrump(c,g)).sort((a,b)=>strength(b,g)-strength(a,g)),own=c=>onPT(st,st.tricks.find(t=>t.cards.some(x=>x.c===c)).cards.find(x=>x.c===c).s);
  let n=0;if(trumps.length){const o=own(trumps[0]);while(n<trumps.length&&own(trumps[n])===o)n++;}if(n>=(g.type==='wenz'||g.type==='geier'?2:3))tr.push('laufende');}
  G.know=null;knowFire(tr,true);}
function knowHTML(kk){const k=kk||(G&&G.know);if(!k)return'';const q=KQ[k.q]||KQ.calc;
  return `<div class="know k-${k.t}"><button class="kx" id="${kk?'lpKnowX':'bKnowX'}" aria-label="Wissenskarte schließen">×</button><div class="kt">${KNOW_TOPICS[k.t]}</div><b>${esc(k.h)}</b><div>${k.x}</div><div class="kq">${q.u?`Quelle: <a href="${q.u}" target="_blank" rel="noopener">${esc(q.n)}</a>`:'Selbst nachgerechnet'}</div></div>`;}
// Name: gemerkt wird beim Tippen, in die Rangliste geht er erst beim Bestätigen (Enter oder Feld verlassen), dann kommt kurz der Hinweis
let nmT=null;const nmInfo=t=>document.querySelectorAll('.nminfo').forEach(x=>{x.textContent=t;});
function nameInput(e){myName=e.target.value.trim().slice(0,24);LS.set('sk-name',myName);for(const i of ['nm','oName'])if(e.target.id!==i)$(i).value=myName;}
function nameDone(){if(myName)livePush();else{if(LIVEON)liveSet(false);if(GRP.length){grpDel=[...new Set([...grpDel,...GRP])];LS.set('sk-grpdel',grpDel);for(const c of GRP)delete GS[c];liveQ(grpErase);}}clearTimeout(nmT);
  nmInfo(!myName?'Name entfernt.':LIVEON?'Gespeichert. Andere sehen den Namen in der Rangliste und am Online-Tisch, ein Spitzname reicht.':GRP.length?'Gespeichert. Den Namen sehen deine Gruppen und die Leute am Online-Tisch, ein Spitzname reicht.':'Gespeichert. Andere sehen den Namen nur am Online-Tisch oder wenn du ein Blatt verschickst, ein Spitzname reicht.');
  nmT=setTimeout(()=>nmInfo('Ein Spitzname reicht.'),8000);}
for(const i of ['nm','oName']){$(i).value=myName;$(i).addEventListener('input',nameInput);$(i).addEventListener('change',nameDone);}
/* ----- Eigenes Blatt bearbeiten ----- */
const CU={pick:-1,clr:false,msg:''};
function renderCustomEdit(){const el=$('deckEdit');el.hidden=DECK!=='custom';if(el.hidden)return;
  const n=customCount();
  el.innerHTML=`<label class="cf" style="max-width:360px"><span>Name des Blatts</span><input id="cuName" maxlength="40" value="${esc(CUSTOM.name)}"></label>
   <p class="k" style="margin:8px 0">${n} von 32 Karten haben ein eigenes Bild. Tipp auf eine Karte, um ihr Bild zu wählen oder zu tauschen.</p>
   <p class="k cupriv" style="margin:8px 0"><b>Deine Bilder bleiben auf diesem Gerät</b>, auch am Online-Tisch sehen die anderen sie nicht. Nur in der gespeicherten Datei sind sie mit drin. Nimm nur Fotos von Leuten, die einverstanden sind. <a href="#datenschutz">Mehr dazu</a></p>
   <div class="cugrid">${[0,1,2,3].map(s=>[3,4,2,0,1,5,6,7].map(r=>cardHTML(s*8+r,CUSTOM.imgs[s*8+r]?'':'cuempty','button','custom')).join('')).join('')}</div>
   <div class="row" style="margin-top:10px"><button class="btn" id="cuMultiB">Mehrere Bilder auf einmal</button><button class="btn" id="cuSave" ${n?'':'disabled'}>Als Datei speichern</button><button class="btn" id="cuLoadB">Blatt-Datei laden</button><button class="btn" id="cuClear" ${n?'':'disabled'}>${CU.clr?'Wirklich alle löschen?':'Alle Bilder löschen'}</button></div>
   <p class="k" style="margin:8px 0 0">„Mehrere Bilder“ füllt die leeren Karten in der Reihenfolge oben: je Farbe Ober, Unter, König, Sau, Zehner, Neuner, Achter, Siebener. Mit „Als Datei speichern“ kannst du das Blatt an andere weitergeben.</p>
   <div class="msg mut" id="cuMsg" role="status">${esc(CU.msg)}</div>`;}
async function customAdd(files,slots){let done=0,fail=0;for(let i=0;i<files.length&&i<slots.length;i++){try{CUSTOM.imgs[slots[i]]=await customResize(files[i]);done++;}catch(e){fail++;}}
CU.msg=customSave()?`${done} Bild${done===1?'':'er'} übernommen.${fail?` ${fail} Datei(en) waren keine Bilder.`:''}`:'Der Speicher im Browser ist voll – nimm kleinere Bilder oder lösch ein paar.';
  renderDeckViews();if(G)render();}
$('deckEdit').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.c!==undefined){CU.pick=+b.dataset.c;$('cuFile').click();return;}
  if(b.id==='cuMultiB')$('cuMulti').click();if(b.id==='cuLoadB')$('cuLoad').click();
  if(b.id==='cuSave'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([customExport()],{type:'application/json'}));a.download=(CUSTOM.name||'Blatt').replace(/[^\wäöüÄÖÜß -]/g,'')+'.schafkopf.json';document.body.appendChild(a);a.click();a.remove();CU.msg='Datei gespeichert.';renderCustomEdit();}
  if(b.id==='cuClear'){if(!CU.clr){CU.clr=true;renderCustomEdit();return;}CU.clr=false;CUSTOM.imgs={};customSave();CU.msg='Alle Bilder gelöscht.';renderDeckViews();}});
$('deckEdit').addEventListener('input',e=>{if(e.target.id==='cuName'){CUSTOM.name=e.target.value.slice(0,40);customSave();}});
$('cuFile').addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';if(f.length&&CU.pick>=0)customAdd(f,[CU.pick]);});
$('cuMulti').addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';const order=[0,1,2,3].flatMap(s=>[3,4,2,0,1,5,6,7].map(r=>s*8+r)).filter(c=>!CUSTOM.imgs[c]);
  if(!order.length){CU.msg='Alle Karten haben schon ein Bild. Tipp auf eine Karte, um ein Bild zu tauschen.';renderCustomEdit();return;}customAdd(f,order);});
$('cuLoad').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const d=customImport(await f.text());CUSTOM=d;CU.msg=customSave()?`Blatt „${d.name}“ geladen (${customCount()} Bilder).`:'Der Speicher im Browser ist voll.';}catch(x){CU.msg='Das ist keine Blatt-Datei vom Schafkopf-Trainer.';}
  renderDeckViews();if(G)render();});
renderDeckViews();
$('deckSel').addEventListener('click',e=>{const b=e.target.closest('[data-deck]');if(!b)return;DECK=b.dataset.deck;LS.set('sk-deck',DECK);renderDeckViews();if(G)render();if(ON.v)renderOnline();});
function renderStart(){{const T=lpTotals();$('lpTileInfo').textContent=T.d?`${T.d} von ${LP.length} Level · ${T.s} ★`:'';}const c=totals(resOf(chp)),ck=totals(resOf(chk));$('chTileInfo').textContent=c.d||ck.d?[c.d?`Lang: ${c.d}/50 · ${c.s} ★`:'',ck.d?`Kurz: ${ck.d}/50 · ${ck.s} ★`:''].filter(Boolean).join(' · '):'Noch nicht begonnen';
  // Tagesaufgabe ganz oben: Ziel lesen, antippen, losspielen
  const n=dayNo(today()),D=dailyGet(n),sr=dailyStreak(),z=dailyGoal(dailyGame(n)),V=(DAILY[n]&&DAILY[n].v)||0;
  $('dgBan').innerHTML=`<a class="dgl" href="#aufgabe"><span class="dgcal raute" aria-hidden="true"><span>${today().getDate()}</span></span><span class="dgx"><small>Tagesaufgabe${n>0?' · '+DAILY_NAMES[dayWd(n)]:''}${sr>1?` · ${sr} Tage in Folge`:''}</small><b>${D?`Heute geschafft <span class="stars">${starsTxt(D.s)}</span>`:z.z}</b></span></a>${D?'<a class="btn" href="#aufgabe">Ansehen</a>':`<button class="btn pri" data-sday="${n}">${dailyCur(n)?'Weiterspielen':V?'Nochmal probieren':'Jetzt spielen'}</button>`}`;}
$('dgBan').addEventListener('click',e=>{const b=e.target.closest('[data-sday]');if(b)startDaily(+b.dataset.sday);});

/* ---------- Lernpfad ---------- */
let LERN=LS.get('sk-lern2',{});let LQ=null;if(location.search.includes('lptest')){window.__LQ=()=>LQ;window.__G=()=>G;}
// Falsch beantwortete Fragen: gemerkt, bis man sie richtig hat (LS sk-lp-err, höchstens 30, nur auf diesem Gerät)
let LPERR=LS.get('sk-lp-err',[]);if(!Array.isArray(LPERR))LPERR=[];
const lpErrs=()=>LPERR.filter(x=>x&&x.q&&!!x.s===LP_SHORT);
function lpNote(Q,right){const q=Q.qs[Q.i],k=lpKey(q)+q.q;LPERR=LPERR.filter(x=>x.k!==k);if(!right)LPERR=[...LPERR,{k,q,s:LP_SHORT?1:0,n:Q.n==='err'?(Q.src[Q.i]||0):Q.n}].slice(-30);LS.set('sk-lp-err',LPERR);}
const LP_ERRL={t:'Fehler wiederholen',c:0,k:'q',n:0};
function lpErrStart(){const l=lpErrs().slice(0,8);if(!l.length)return;LQ={n:'err',les:-1,qs:l.map(x=>x.q),src:l.map(x=>x.n),i:0,wrong:0,ans:null,end:false};renderLern();window.scrollTo(0,0);}
const lpOpen=n=>typeof n==='string'||n===1||!!(LERN[n-1]&&LERN[n-1].done);
function lpTotals(){let s=0,d=0;for(const k in LERN)if(+k>0&&LERN[k].done){d++;s+=LERN[k].stars||0;}return{s,d};}
function lpXTotals(){let s=0,d=0;for(const x of LPX){const r=LERN[x.id];if(r&&r.done){d++;s+=r.stars||0;}}return{s,d};}
let lpTab='weg';
function lpSave(n,stars){const o=LERN[n];if(stars>0&&(!o||!o.done||stars>(o.stars||0)))LERN[n]={done:true,stars,ts:o&&o.done?o.ts:Date.now()};LS.set('sk-lern2',LERN);syncPush();}
const lpDone=n=>!!(LERN[n]&&LERN[n].done);
function lpNext(){let n=1;while(n<=LP.length&&LERN[n]&&LERN[n].done)n++;return n;}
function knowOptsHTML(){return Object.keys(KNOW_TOPICS).map(t=>`<label class="kopt"><input type="checkbox" data-know="${t}" ${KNOWP[t]?'checked':''}> ${KNOW_TOPICS[t]}</label>`).join('');}
$('lpKnow').addEventListener('change',e=>{const t=e.target.dataset.know;if(!t)return;KNOWP[t]=e.target.checked;LS.set('sk-know',KNOWP);$('knowOpts').innerHTML=knowOptsHTML();if(LQ)renderQuiz();});
// Snack: erst passend zum Kapitel, dann irgendein noch nicht gesehener. Nichts doppelt.
const lpSeen=new Set(LS.get('sk-know-seen-lp',[]));// eigener Speicher: Training „verbraucht“ keine Lernpfad-Snacks
function lpSnack(ch){if(!(KNOWP.g||KNOWP.s||KNOWP.m))return null;const ok=k=>KNOWP[k.t]&&!lpSeen.has(k.id)&&k.id!=='m6';
  const pref=KNOW.filter(k=>LP_CH[ch]&&LP_CH[ch].snack.includes(k.id)&&ok(k)),pool=pref.length?pref:KNOW.filter(ok);if(!pool.length)return null;
  const k=pool[0];lpSeen.add(k.id);LS.set('sk-know-seen-lp',[...lpSeen]);return{id:k.id,t:k.t,h:k.h,x:k.x,q:k.q};}
function lpMapHTML(){const next=lpNext();let h='';const STEP=150,FOOT=200,HEAD=60;
  // Von unten nach oben: Station 1 ganz unten, das Festzelt oben. Der Weg läuft unten in der Mitte rein und oben in der Mitte raus.
  for(let ci=LP_CH.length-1;ci>=0;ci--){const c=LP_CH[ci],ns=LP.map((L,i)=>i+1).filter(n=>LP[n-1].c===ci),reached=lpOpen(ns[0]),H=HEAD+FOOT+ns.length*STEP,D=LP_DECO[c.sc];
    const pts=ns.map((n,i)=>({n,x:50+Math.round(Math.sin(n*1.15)*26),y:H-FOOT-i*STEP-STEP/2}));
    const P=[{x:50,y:H},{x:50,y:H-FOOT+40},...pts,{x:50,y:0}];let d=`M${P[0].x} ${P[0].y}`;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],m=(a.y-b.y)/2;d+=` C${a.x} ${a.y-m} ${b.x} ${b.y+m} ${b.x} ${b.y}`;}
    h+=`<section class="lpst sc-${c.sc} ${reached?'':'locked'}" style="height:${H}px">`;
    h+=D.girl.map(g=>`<div class="lpgw" style="top:${Math.round(g[1]*H)}px">${LP_GIRL[g[0]]}</div>`).join('');
    h+=D.deco.map(e=>`<div class="lpdeco ${e[1]>50?'rt':''}" style="${e[1]>50?'right:'+(100-e[1]-8)+'%':'left:'+e[1]+'%'};top:${Math.round(e[2]*(H-FOOT))}px">${lpArt(e[0],e[3])}</div>`).join('');
    h+=`<svg class="lproad" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" class="r1"/><path d="${d}" class="r2"/><path d="${d}" class="r3"/></svg>`;
    pts.forEach(({n,x,y})=>{const L=LP[n-1],p=LERN[n],open=lpOpen(n),boss=L.k==='boss';
      h+=`<button class="lpn ${boss?'boss':''} ${L.game?'spiel':''} ${p&&p.done?'done':''} ${n===next?'next':''}" style="left:${x}%;top:${y}px" data-lp="${n}" ${open?'':'disabled'} aria-label="Level ${n}: ${esc(L.t)}${n===next?' – du bist hier':''}">${n===next?'<span class="here">Du bist hier</span>':''}<span class="dot"><span>${open?(boss?'★':n):'🔒'}</span></span><span class="st">${p&&p.done?starsTxt(p.stars):''}</span><span class="tt">${boss?'':n+' · '}${esc(L.t)}${L.game?'&nbsp;🂡':''}</span></button>`;});
    h+=`<div class="lpsign"><i></i><i></i><div class="bd"><div class="k">Station ${ci+1}</div><h3>${esc(c.ort)}</h3><p>${esc(c.t)} – ${esc(c.d)}</p></div></div></section>`;}
  return `<div class="lpgoal"><b>Ziel: Stammtischreif!</b><span>Nach Level ${LP_FINAL} bist du spielfähig, die Taktik ist die Kür.</span></div>`+h;}
function lpXHTML(){return `<div class="lpxhead"><h3>Zusatz-Spiele</h3><p>Weitere Spiele und Regeln zum Lernen – frei wählbar, in jeder Reihenfolge. Dein Lernweg bleibt, wie er ist. Im Training und am Online-Tisch sind die Zusatz-Spiele nur an, wenn du sie einschaltest.</p></div><div class="lpxgrid">${LPX.map(L=>{const p=LERN[L.id];return `<button class="lpxt ${p&&p.done?'done':''}" data-lpx="${L.id}"><span class="ic" aria-hidden="true">${L.ic}</span><b>${esc(L.t)}</b><span class="d">${esc(L.d)}</span><span class="st">${p&&p.done?starsTxt(p.stars):'<i>neu</i>'}</span></button>`;}).join('')}</div>`;}
function renderLern(){const T=lpTotals();$('lpStars').textContent=T.s;$('lpLv').textContent=`${T.d}/${LP.length}`;$('lpMax').textContent=`von ${LP.length*3} Sternen`;$('lpKnow').innerHTML=knowOptsHTML();
  $('lpPanel').classList.toggle('quiz',!!LQ);const XT=lpTab==='x';$('lpTabs').hidden=!!LQ;$('lpMap').hidden=!!LQ||lpTab!=='weg';$('lpX').hidden=!!LQ||!XT;const UT=lpTab==='u';$('lpU').hidden=!!LQ||!UT;$('lpQuiz').hidden=!LQ;$('lpUrk').hidden=!!LQ||lpTab!=='weg';$('lpErr').hidden=!!LQ||lpTab!=='weg';for(const e of ['.advhead','.lpknow'])$('lpPanel').querySelector(e).hidden=lpTab!=='weg';
  {const X=lpXTotals();$('lpTabs').innerHTML=`<button class="btn ${lpTab==='weg'?'pri':''}" data-tab="weg" aria-pressed="${lpTab==='weg'}">Lernweg</button><button class="btn ${XT?'pri':''}" data-tab="x" aria-pressed="${XT}">Zusatz-Spiele${X.d?` · ${X.d}/${LPX.length}`:''}</button><button class="btn ${lpTab==='u'?'pri':''}" data-tab="u" aria-pressed="${lpTab==='u'}">Übungen</button><span class="lpdeck" role="group" aria-label="Blatt"><span class="mut">Blatt:</span><button class="btn ${LP_SHORT?'':'pri'}" data-deck="l" aria-pressed="${!LP_SHORT}">Langes Blatt</button><button class="btn ${LP_SHORT?'pri':''}" data-deck="k" aria-pressed="${LP_SHORT}">Kurzes Blatt</button></span>`;}
  if(LQ){renderQuiz();return;}
  $('lpUrk').innerHTML=lpDone(LP_FINAL)?`<div class="urk"><div class="k">Urkunde</div><h3>${lpDone(LP.length)?'Stammtischreif!':'Spielfähig!'}</h3><div class="nm">${esc(myName||'Du')}</div><p>${lpDone(LP.length)?`hat den ganzen Schafkopf-Lernpfad mit allen ${LP.length} Leveln geschafft, auch die Taktik – ${T.s} von ${LP.length*3} Sternen.<br>Am Stammtisch ist ein Platz frei!`:`hat die ersten ${LP_FINAL} Level geschafft und kann Schafkopf spielen.<br>Oben wartet noch die Taktik-Station auf der Alm.`}</p><p class="mut">${new Date(LERN[lpDone(LP.length)?LP.length:LP_FINAL].ts).toLocaleDateString('de-DE')}</p><button class="btn" id="lpPrint">Urkunde drucken</button></div>`:'';
  if(XT){$('lpX').innerHTML=lpXHTML();return;}if(lpTab==='u'){UB.render($('lpU'),LP_SHORT);return;}
  {const n=lpErrs().length;$('lpErr').innerHTML=n?`<button class="btn lperr" id="lpErrB"><b>Fehler wiederholen</b><span>${n===1?'Eine Frage hattest':n+' Fragen hattest'} du falsch. Nochmal probieren?</span></button>`:'';}
  $('lpMap').innerHTML=lpMapHTML();
  const nb=$('lpMap').querySelector('.lpn.next')||$('lpMap').querySelector('.lpn');if(nb&&location.hash==='#lernen')setTimeout(()=>nb.scrollIntoView({block:'center'}),40);}
function lpStart(n){if(!lpOpen(n))return;clearTimeout(timer);const L=lpLv(n);
  LQ={n,les:L.les&&L.les.length?0:-1,qs:L.game?null:lpQuestions(n,SALT+':'+(LERN[n]?Date.now():0)),i:0,wrong:0,ans:null,end:false};
  if(LQ.les<0&&L.game){LQ=null;lpStartGame(n);return;}
  if(location.hash!=='#lernen'){LQ.keep=true;location.hash='#lernen';}else renderLern();window.scrollTo(0,0);}
function lpStartGame(n){const a=lpGame(n,SALT),L=LP[n-1];LQ=null;
  G={mode:'lern',kind:'lernen',key:n,title:L.t,grey:!!L.grey,guide:!!L.guide,kontra:L.grey?null:{k:0,by:[]},seed:hashStr(SALT+':lern:'+n),st:newState(a.hands,a.game,a.leader),dec:[],ended:false,
    fb:a.game.player===0?`Du spielst ${gameName(a.game)}. ${L.grey?'Ausgegraute Karten darfst du gerade nicht spielen. ':''}Der <b>Tipp</b>-Knopf hilft – nimm so viele Tipps, wie du magst.`:`${BOTN[a.game.player]} spielt ${gameName(a.game)} – und du hast die gerufene Sau! Ihr zwei spielt zusammen, aber das weiß noch keiner.${L.grey?' Ausgegraute Karten darfst du gerade nicht spielen.':''}`,fbc:'info'};
  if(location.hash==='#spiel')route();else location.hash='#spiel';step();}
function lpCardsHTML(cs){const sp=KNOWP.s;return cs.length?`<div class="lpshow">${cs.map(c=>`<div class="lptr">${cardHTML(c,'','div')}${sp&&LP_SPN[c]?`<small class="spn">${LP_SPN[c]}</small>`:''}</div>`).join('')}</div>`:'';}
function lpShowHTML(Q){let h='';
  if(Q.trick)h+=`<div class="lplab">Auf dem Tisch:</div><div class="lpshow lptable">${Q.trick.map((x,i)=>`<div class="lptr">${cardHTML(x.c,'','div')}<small>${esc(LP_NAMES[x.s])}${i?'':' · spielt aus'}</small></div>`).join('')}</div>`;
  if(Q.hand)h+=`${Q.trick||Q.opts[0].c===undefined?'<div class="lplab">Deine Karten:</div>':''}<div class="lpshow lphand">${Q.hand.map(c=>cardHTML(c,'','div')).join('')}</div>`;
  else if(!Q.trick)h+=lpCardsHTML(Q.cards||[]);
  if(Q.trick&&!Q.hand&&Q.opts[0].c!==undefined)h+='<div class="lplab">Deine Karten:</div>';
  return h;}
function renderQuiz(){const Q=LQ,L=Q.n==='err'?LP_ERRL:lpLv(Q.n),XL=typeof Q.n==='string';let h=`<div class="lpq"><div class="k">${Q.n==='err'?'Lernpfad':XL?'Zusatz-Spiele':esc(LP_CH[L.c].ort)+' · Level '+Q.n} · ${esc(L.t)}</div>`;
  if(Q.les>=0){const S=L.les[Q.les],last=Q.les+1>=L.les.length;
    h+=`<div class="lpslide"><h3>${esc(lpT(S.h))}</h3><p>${lpT(S.x)}</p>${lpCardsHTML(lpCs(S.cards))}${S.sp&&KNOWP.s?`<div class="know k-s"><div class="kt">Sprache</div>${esc(S.sp)}</div>`:''}</div>
      <div class="row"><button class="btn pri" id="lpLes">${last?(L.game?'Los, spielen!':'Los geht’s mit den Fragen'):'Weiter'}</button>${Q.les>0?'<button class="btn" id="lpLesBack">Zurück</button>':''}<button class="btn" id="lpMapB">Zur Karte</button></div>
      <div class="k" style="margin-top:8px">Erklärung ${Q.les+1} von ${L.les.length}</div></div>`;
    $('lpQuiz').innerHTML=h;return;}
  if(Q.end&&Q.n==='err'){const tot=Q.qs.length,rest=lpErrs().length;$('lpQuiz').innerHTML=h+`<div class="lpres"><h3>${Q.wrong?'Schon besser':'Alles richtig!'}</h3><p>${tot-Q.wrong} von ${tot} richtig. ${rest?`${rest===1?'Eine Frage bleibt':rest+' Fragen bleiben'} noch auf dem Zettel.`:'Dein Fehlerzettel ist leer.'}</p></div><div class="row" style="justify-content:center">${rest?'<button class="btn pri" id="lpErrB">Weiter wiederholen</button>':''}<button class="btn ${rest?'':'pri'}" id="lpMapB">Zur Karte</button></div></div>`;return;}
  if(Q.end){const st=lpStars(Q.n,Q.wrong),tot=Q.qs.length;
    h+=`<div class="lpres"><h3>${st?'Geschafft!':'Knapp daneben'}</h3><div class="stars" aria-label="${st} von 3 Sternen">${starsTxt(st)}</div><p>${tot-Q.wrong} von ${tot} richtig.${st?'':' Für das nächste Level brauchst du mindestens '+Math.ceil(tot*2/3)+' richtige. Probier’s gleich nochmal – die Fragen sind jedes Mal ein bisschen anders.'}</p></div>${Q.snack?knowHTML(Q.snack):''}
      <div class="row" style="justify-content:center">${st&&!XL&&Q.n<LP.length?'<button class="btn pri" id="lpNext">Nächstes Level</button>':''}${st&&XL&&L.xk?`<button class="btn pri" id="lpXTry">${L.xk==='lauf'?'Im Training mitzählen':'Im Training ausprobieren'}</button>`:''}<button class="btn ${st&&!(XL&&L.xk)?'':st?'':'pri'}" id="lpAgain">Nochmal</button><button class="btn" id="lpMapB">${XL&&Q.n!=='err'?'Zur Übersicht':'Zur Karte'}</button></div></div>`;
    $('lpQuiz').innerHTML=h;return;}
  const q=Q.qs[Q.i],cardsOpt=q.opts[0].c!==undefined;
  h+=`<div class="lpbar" role="progressbar" aria-valuemin="0" aria-valuemax="${Q.qs.length}" aria-valuenow="${Q.i}"><i style="width:${Q.i/Q.qs.length*100}%"></i></div><div class="k">Frage ${Q.i+1} von ${Q.qs.length}</div><p class="qq">${esc(lpT(q.q))}</p>${lpShowHTML(q)}
    <div class="lpopts ${cardsOpt?'cards':''}">${q.opts.map((o,i)=>{const sel=q.multi&&Q.sel&&Q.sel.includes(i);const cl=Q.ans===null?(sel?'sel':''):q.ok.includes(i)?'right':(q.multi?sel:i===Q.ans)?'wrong':'';
      return `<button class="${cardsOpt?'':'btn'} ${cl}" data-a="${i}" ${q.multi?`aria-pressed="${!!sel}"`:''} ${Q.ans!==null?'disabled':''}>${q.multi&&Q.ans===null?(sel?'☑ ':'☐ '):''}${cardsOpt?cardHTML(o.c,'','div')+(o.lab?`<small>${esc(o.lab)}</small>`:''):esc(lpT(o.t))}</button>`;}).join('')}</div>`;
  if(q.multi&&Q.ans===null)h+=`<div class="row" style="margin-top:10px"><button class="btn pri" id="lpCheck" ${Q.sel&&Q.sel.length?'':'disabled'}>Prüfen</button></div>`;
  if(Q.ans!==null){const r=q.multi?Q.ans===1:q.ok.includes(Q.ans);h+=`<div class="lpfb"><div class="coach ${r?'good':'bad'} lpwhy">${r?'<b class="c-ok">✓ Richtig!</b>':'<b class="c-bad">✗ Leider nicht.</b>'} ${esc(lpT(q.why))}</div><div class="row" style="margin-top:10px"><button class="btn pri" id="lpGo">${Q.i+1<Q.qs.length?'Weiter':'Auswertung'}</button></div></div>`;}
  h+=`<div class="row lpexit"><button class="btn" id="lpMapB">${XL&&Q.n!=='err'?'Zur Übersicht':'Zur Karte'}</button></div>`;
  $('lpQuiz').innerHTML=h+'</div>';
  if(Q.ans!==null){const g=$('lpGo');if(g)g.focus({preventScroll:true});}}
$('lpTabs').addEventListener('click',e=>{const d=e.target.closest('[data-deck]');if(d){LP_SHORT=d.dataset.deck==='k';LS.set('sk-lp-short',LP_SHORT);renderLern();return;}const b=e.target.closest('[data-tab]');if(!b)return;lpTab=b.dataset.tab;renderLern();});
LP_SHORT=!!LS.get('sk-lp-short',false);
$('lpX').addEventListener('click',e=>{const b=e.target.closest('[data-lpx]');if(b)lpStart(b.dataset.lpx);});
$('lpErr').addEventListener('click',e=>{if(e.target.closest('#lpErrB'))lpErrStart();});
$('lpMap').addEventListener('click',e=>{const b=e.target.closest('[data-lp]');if(b&&!b.disabled)lpStart(+b.dataset.lp);});
$('lpUrk').addEventListener('click',e=>{if(e.target.id==='lpPrint'){document.body.classList.add('print-urk');window.print();setTimeout(()=>document.body.classList.remove('print-urk'),500);}});
$('lpQuiz').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!LQ)return;const Q=LQ,L=Q.n==='err'?LP_ERRL:lpLv(Q.n);
  if(b.id==='lpXTry'){XTRA[L.xk]=true;if(L.xk==='fwenz')XTRA.fgeier=true;LS.set('sk-extra',XTRA);LQ=null;G=null;location.hash='#training';return;}
  if(b.id==='lpLes'){if(Q.les+1<L.les.length)Q.les++;else if(L.game){lpStartGame(Q.n);return;}else Q.les=-1;renderQuiz();window.scrollTo(0,0);return;}
  if(b.id==='lpLesBack'){Q.les=Math.max(0,Q.les-1);renderQuiz();return;}
  if(b.dataset.a!==undefined&&Q.ans===null&&Q.qs[Q.i].multi){const q=Q.qs[Q.i],a=+b.dataset.a,none=q.opts.length-1;Q.sel=Q.sel||[];
    if(Q.sel.includes(a))Q.sel=Q.sel.filter(x=>x!==a);else Q.sel=a===none?[a]:Q.sel.filter(x=>x!==none).concat(a);renderQuiz();return;}
  if(b.id==='lpCheck'&&Q.ans===null){const q=Q.qs[Q.i],S=(Q.sel||[]).slice().sort(),O=q.ok.slice().sort();Q.ans=S.length===O.length&&S.every((x,i)=>x===O[i])?1:0;lpNote(Q,!!Q.ans);if(!Q.ans)Q.wrong++;renderQuiz();return;}
  if(b.dataset.a!==undefined&&Q.ans===null){Q.ans=+b.dataset.a;{const r=Q.qs[Q.i].ok.includes(Q.ans);if(!r)Q.wrong++;lpNote(Q,r);}renderQuiz();return;}
  if(b.id==='lpGo'){Q.i++;Q.ans=null;Q.sel=null;if(Q.i>=Q.qs.length){Q.end=true;const st=Q.n==='err'?0:lpStars(Q.n,Q.wrong);if(st){lpSave(Q.n,st);Q.snack=lpSnack(L.c);}}renderQuiz();window.scrollTo(0,0);return;}
  if(b.id==='lpKnowX'){Q.snack=null;renderQuiz();return;}
  if(b.id==='lpErrB'){lpErrStart();return;}
  if(b.id==='lpAgain'){lpStart(Q.n);return;}
  if(b.id==='lpNext'){LQ=null;lpStart(Q.n+1);if(!LQ&&location.hash==='#lernen')renderLern();return;}
  if(b.id==='lpMapB'){LQ=null;renderLern();}});
function lpFinish(){const b=baseStats(),pct=b.tot?b.ok/b.tot:1,stars=b.win?(pct>=0.8?3:pct>=0.5?2:1):0;G.score={stars,win:b.win};
  if(stars)lpSave(G.key,stars);G.know=stars?lpSnack(LP[G.key-1].c):null;}

/* ---------- Tagesaufgabe: jeden Tag ein Blatt mit Ziel, für alle gleich ---------- */
let DAILY=LS.get('sk-daily',{});// {Tag: {s: Sterne, l: 1 wenn nachgeholt}}, _v: Versuche je Tag
const dayDate=n=>new Date(2026,11,25+n),dayTxt=n=>dayDate(n).toLocaleDateString('de-DE',{day:'numeric',month:'long'});
const dailyGet=n=>DAILY[n]&&DAILY[n].s?DAILY[n]:null;
function dailyStreak(){let n=dayNo(today());const on=k=>{const d=dailyGet(k);return d&&!d.l;};if(!on(n))n--;let c=0;while(on(n)){c++;n--;}return c;}
function dailyGoal(a){const g=a.game,n=esc(gameName(g)),P=BOTN[g.player],S=a.goal==='schn',m=a.kind==='sau-partner',me=g.player===0;
  const t=me?`Du spielst <b>${n}</b>.`:m?`${P} spielt <b>${n}</b>, und die Sau hast du. Ihr gehört zusammen.`:`${P} spielt <b>${n}</b>. Du hältst dagegen.`;
  return{t,z:S?'Gewinne mit Schneider: Die anderen dürfen höchstens 30 Augen bekommen.':g.type==='sau'&&(me||m)?'Gewinne das Spiel: Ihr braucht 61 Augen.':me?'Gewinne das Spiel: Du brauchst 61 Augen.':'Bring das Spiel zu Fall: Ihr Gegenspieler braucht 60 Augen.'};}
function renderDaily(){const n=dayNo(today()),a=dailyGame(n),z=dailyGoal(a),D=dailyGet(n),sr=dailyStreak(),V=(DAILY[n]&&DAILY[n].v)||0,cu=!!dailyCur(n);
  $('dgBox').innerHTML=`<div class="advhead"><div><div class="k">${dayDate(n).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}${n>0?` · <b>${DAILY_NAMES[dayWd(n)]}</b>`:''}</div><h3 class="dgt">${z.z}</h3><p class="mut" style="margin:0">${z.t} ${a.leader===0?'Du kommst':BOTN[a.leader]+' kommt'} raus.</p></div><div class="sum"><div><b>${sr}</b><span>${sr===1?'Tag':'Tage'} in Folge</span></div><div><b>${Object.keys(DAILY).filter(k=>dailyGet(k)).length}</b><span>geschafft</span></div></div></div>
    <div class="dghand" aria-label="Dein Blatt">${sortHand(a.hands[0],a.game).map(c=>cardHTML(c,'','div')).join('')}</div>
    <div class="row dgact"><button class="btn pri" data-day="${n}">${cu?'Weiterspielen':D?'Nochmal spielen':V?'Nochmal probieren':'Aufgabe spielen'}</button>${D?`<span class="dgok">Geschafft <span class="stars">${starsTxt(D.s)}</span></span><button class="btn" data-dshare="${n}">Ergebnis teilen</button>`:''}</div><div class="msg mut" id="dgMsg" role="status"></div>
    <p class="k">Du darfst es so oft versuchen, wie du magst. Drei Sterne gibt es beim ersten Versuch ohne Tipp. Ein weiterer Versuch oder ein Tipp kostet je einen Stern. Morgen kommt eine neue Aufgabe: ${DAILY_NAMES[dayWd(n+1)]}.</p>`;
  $('dgWeek').innerHTML=[1,2,3,4,5,6,0].map(w=>`<li class="${n>0&&dayWd(n)===w?'heut':''}"><b>${['So','Mo','Di','Mi','Do','Fr','Sa'][w]}</b><span>${DAILY_NAMES[w]}</span></li>`).join('');
  $('dgOld').innerHTML=[6,5,4,3,2,1,0].map(i=>n-i).filter(k=>k>=0).map(k=>{const d=dailyGet(k);return `<button class="dgd ${d?'done':''} ${k===n?'heut':''}" data-day="${k}"><b>${k===n?'Heute':dayDate(k).toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'numeric'})}</b><span>${d?starsTxt(d.s):'offen'}</span></button>`;}).join('');}
async function dailyShare(n,el){const D=dailyGet(n),sr=n===dayNo(today())?dailyStreak():0,t=`Schafkopf-Tagesaufgabe vom ${dayTxt(n)}: ${starsTxt(D.s)}${D.t?`, geschafft beim ${D.t}. Versuch`:''}${sr>1?`, ${sr} Tage in Folge`:''}. Schaffst du sie auch?`,url=location.origin+location.pathname+'#aufgabe';
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:t,url});return;}catch(e){if(e&&e.name==='AbortError')return;}}copy(t+' '+url,el,'Kopiert. Jetzt in die Gruppe einfügen.');}
$('v-aufgabe').addEventListener('click',e=>{const sh=e.target.closest('[data-dshare]');if(sh){dailyShare(+sh.dataset.dshare,$('dgMsg'));return;}const b=e.target.closest('[data-day]');if(b)startDaily(+b.dataset.day);});
// Angefangene Aufgabe: nach dem Neuladen geht es an derselben Stelle weiter, ohne dass ein Versuch verloren geht.
const dailyCur=n=>{const c=LS.get('sk-daily-cur',null);return c&&c.key===n&&c.st&&!c.ended?c:null;};
function startDaily(n){clearTimeout(timer);const cu=dailyCur(n);if(cu){G=cu;G.busy=false;G.show=null;if(location.hash==='#spiel')route();else location.hash='#spiel';step();return;}
  const a=dailyGame(n),z=dailyGoal(a),o=DAILY[n]||{};DAILY[n]=Object.assign({},o,{v:(o.v||0)+1});LS.set('sk-daily',DAILY);
  G={mode:'tag',kind:'aufgabe',key:n,title:'',goal:a.goal,try:DAILY[n].v,kontra:{k:0,by:[]},seed:hashStr('sk-tag:'+n),st:newState(a.hands,a.game,a.leader),dec:[],ended:false,fb:`${z.t}<br><b>Ziel:</b> ${z.z}`,fbc:'info'};
  saveCur();if(location.hash==='#spiel')route();else location.hash='#spiel';step();}
function dailyFinish(){LS.set('sk-daily-cur',null);const st=G.st,r=result(st),w=isWin(st,0);G.goalOK=w&&(G.goal!=='schn'||r.schneider);if(!G.goalOK)return;
  G.stars=Math.max(1,3-(G.tipped?1:0)-(G.try>1?1:0));const o=DAILY[G.key]||{};DAILY[G.key]=Object.assign({},o,{s:Math.max(o.s||0,G.stars),t:o.t||G.try});if(!o.s&&G.key!==dayNo(today()))DAILY[G.key].l=1;LS.set('sk-daily',DAILY);syncPush();}
function dailyEndHTML(){const sr=dailyStreak();return G.goalOK?`<div class="stars" aria-label="${G.stars} von 3 Sternen">${starsTxt(G.stars)}</div><div class="k">Aufgabe geschafft!${sr>1&&G.key===dayNo(today())?` Das ist Tag ${sr} in Folge.`:''}</div>`:`<div class="k"><b>Ziel nicht erreicht.</b> ${G.goal==='schn'&&isWin(G.st,0)?'Gewonnen, aber ohne Schneider. ':''}Probier es gleich nochmal, die Karten bleiben gleich.</div>`;}

/* ---------- Statistik: nur auf diesem Gerät ---------- */
let STATS=LS.get('sk-stats',null);const statNew=()=>({v:1,t0:Date.now(),n:{},dec:[0,0,0],ser:[0,0],last:''});if(!STATS||STATS.v!==1)STATS=statNew();
const statType=t=>({hochzeit:'sau',fwenz:'wenz',fgeier:'geier',bettel:'solo'}[t]||t);
function statAdd(type,role,win,dec){const k=statType(type)+'.'+role,x=STATS.n[k]||[0,0];x[0]++;if(win)x[1]++;STATS.n[k]=x;for(const d of dec||[])STATS.dec[{ok:0,near:1,bad:2}[d.r]]++;
  STATS.ser[0]=win?STATS.ser[0]+1:0;STATS.ser[1]=Math.max(STATS.ser[1],STATS.ser[0]);STATS.last=(STATS.last+(win?'1':'0')).slice(-20);LS.set('sk-stats',STATS);}
function statGame(){const st=G.st,g=st.game;statAdd(g.type,g.type==='ramsch'?'r':g.player===0?'p':onPT(st,0)?'m':'d',isWin(st,0),G.dec);}
function statOnline(v){if(!v||v.phase!=='end'||!v.res||!v.game)return;const key=v.code+':'+v.round;if(STATS.on===key)return;STATS.on=key;const r=v.game.type==='ramsch';statAdd(v.game.type,r?'r':v.game.player===0?'p':v.roles[0]==='Mitspieler'?'m':'d',r?v.res.delta>0:v.res.win);}
const STROWS=[['sau.p','Sauspiel als Spieler'],['sau.m','Sauspiel als Mitspieler'],['sau.d','Gegen ein Sauspiel'],['wenz.p','Wenz als Spieler'],['wenz.d','Gegen einen Wenz'],['geier.p','Geier als Spieler'],['geier.d','Gegen einen Geier'],['solo.p','Solo als Spieler'],['solo.d','Gegen ein Solo'],['ramsch.r','Ramsch']];
let statClr=false;
function renderStats(){const S=STATS,ks=Object.keys(S.n),n=ks.reduce((a,k)=>a+S.n[k][0],0),w=ks.reduce((a,k)=>a+S.n[k][1],0),pc=(a,b)=>b?Math.round(a/b*100):0,D=S.dec,dn=D[0]+D[1]+D[2];
  if(!n){$('stBox').innerHTML='<h3>Noch keine Spiele</h3><p>Ab jetzt zählt jedes zu Ende gespielte Spiel aus Training, Tagesaufgabe, Challenge und Online-Tisch. Wiederholungen zählen nicht mit.</p><div class="row"><a class="btn pri" href="#training">Erstes Spiel starten</a></div>';return;}
  const rows=STROWS.filter(r=>S.n[r[0]]).map(([k,t])=>({t,n:S.n[k][0],w:S.n[k][1],p:pc(S.n[k][1],S.n[k][0])})),big=rows.filter(r=>r.n>=5).sort((a,b)=>b.p-a.p);
  $('stBox').innerHTML=`<div class="sum stsum"><div><b>${n}</b><span>Spiele</span></div><div><b>${pc(w,n)} %</b><span>gewonnen</span></div><div><b>${S.ser[0]}</b><span>Siege in Folge</span></div><div><b>${S.ser[1]}</b><span>längste Serie</span></div></div>
    ${big.length>1&&big[0].p>big[big.length-1].p?`<div class="coach info" style="min-height:0">Am besten läuft bei dir „${big[0].t}“ mit ${big[0].p} %. Am meisten Luft nach oben ist bei „${big[big.length-1].t}“ mit ${big[big.length-1].p} %.</div>`:''}
    <h3>Nach Spielart</h3><table class="stt"><thead><tr><th>Spiel</th><th>Gespielt</th><th>Gewonnen</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.t}<div class="stb"><i style="width:${r.p}%"></i></div></td><td>${r.n}</td><td><b>${r.p} %</b></td></tr>`).join('')}</tbody></table>
    ${dn?`<h3>Deine Entscheidungen</h3><p style="margin:0">Bei ${dn} echten Entscheidungen: <b class="c-ok">${pc(D[0],dn)} % richtig</b>, <b class="c-near">${pc(D[1],dn)} % knapp daneben</b>, <b class="c-bad">${pc(D[2],dn)} % falsch</b>.</p><div class="stb st3"><i style="width:${D[0]/dn*100}%"></i><i style="width:${D[1]/dn*100}%"></i><i style="width:${D[2]/dn*100}%"></i></div>`:''}
    <h3>Letzte Spiele</h3><div class="stl" role="img" aria-label="${S.last.split('').filter(x=>x==='1').length} von ${S.last.length} gewonnen">${S.last.split('').map(x=>`<i class="${x==='1'?'w':''}">${x==='1'?'✓':'✗'}</i>`).join('')}</div>
    <p class="k">Gezählt seit ${new Date(S.t0).toLocaleDateString('de-DE')}, nur auf diesem Gerät. Wiederholungen und Lernpfad zählen nicht mit.</p><div class="row"><button class="btn" id="stClr">${statClr?'Wirklich alles löschen?':'Statistik zurücksetzen'}</button></div>`;}
$('stBox').addEventListener('click',e=>{if(e.target.id!=='stClr')return;if(!statClr){statClr=true;renderStats();return;}statClr=false;STATS=statNew();LS.set('sk-stats',STATS);renderStats();});

/* ---------- Gemeinsames für feste Spiele ---------- */
function today(){const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate());}
function isOpen(d){return today()>=new Date(YEAR,11,d);}
function isToday(d){const t=today();return t.getFullYear()===YEAR&&t.getMonth()===11&&t.getDate()===d;}
function starsTxt(n){return '★'.repeat(n)+'☆'.repeat(3-n);}
function totals(r){let p=0,s=0,d=0;for(const k in r){p+=r[k][0];s+=r[k][1];d++;}return{p,s,d};}
function resOf(store){const r={};for(const k in store)if(store[k].done)r[k]=[store[k].pts,store[k].stars];return r;}
const storeOf=k=>k==='advent'?prog:k==='chk'?chk:chp;
function saveStore(k){LS.set(k==='advent'?'sk-prog':k==='chk'?'sk-chk':'sk-ch',storeOf(k));}
const fixedGame=(kind,key)=>kind==='advent'?adventGame(key,SALT):challengeGame(key,SALT,kind==='chk');
/* Neue Sternkurve (20.12.): alte Challenge-Sterne einmalig neu rechnen – nur nach oben, Punkte bleiben. */
function chMigrate(S){let ch=false;for(const k in S){const p=S[k];if(!p||!p.done||!(p.tot>=0))continue;const ns=chStars(p.ok||0,p.nr||0,p.tot||0,(p.stars||0)>=1);if(ns>(p.stars||0)){p.stars=ns;ch=true;}}return ch;}
if(chMigrate(chp))LS.set('sk-ch',chp);if(chMigrate(chk))LS.set('sk-chk',chk);

function renderCal(){
  const t=totals(resOf(prog));$('sPts').textContent=t.p;$('sStar').textContent=t.s;$('sDays').textContent=t.d+'/24';
  const ORDER=[7,19,2,13,22,5,16,10,24,1,18,9,4,21,12,15,3,23,8,17,11,20,6,14];
  $('cal').innerHTML=ORDER.map(d=>{const p=prog[d];
    if(p&&p.done)return `<button class="door done" data-d="${d}"><span class="no">${d}</span><span class="st">${starsTxt(p.stars)}</span><small>${p.pts} Punkte</small></button>`;
    if(!isOpen(d))return `<button class="door raute locked" disabled aria-label="Türchen ${d}, öffnet am ${d}. Dezember"><span class="no">${d}</span></button>`;
    return `<button class="door raute ${isToday(d)?'today':''}" data-d="${d}"><span class="no">${d}</span><small>${p&&p.cur?'weiterspielen':isToday(d)?'heute':'nachholen'}</small></button>`;}).join('');}
$('cal').addEventListener('click',e=>{const b=e.target.closest('.door');if(b&&!b.disabled)startFixed('advent',+b.dataset.d);});

function renderCh(){
  const kurz=chMode==='k',kind=kurz?'chk':'challenge',chp=storeOf(kind);
  document.querySelectorAll('#chMode button').forEach(b=>b.classList.toggle('on',b.dataset.m===chMode));
  $('chModeInfo').textContent=kurz?'Kurzes Blatt: 24 Karten, 6 pro Spieler (ohne Siebener und Achter). Eigene 50 Level, eigene Sterne und eigene Rangliste.':'Langes Blatt: alle 32 Karten, 8 pro Spieler.';
  const t=totals(resOf(chp));$('cPts').textContent=t.p;$('cStar').textContent=t.s;$('cLv').textContent=t.d+'/50';
  const groups=[];CHALLENGE_PLAN.forEach((x,i)=>{const title=CH_TITLES[x[0]];const g=groups[groups.length-1];if(g&&g.t===title)g.l.push(i+1);else groups.push({t:title,l:[i+1]});});
  let next=1;while(chp[next]&&chp[next].done&&next<=50)next++;
  $('chg').innerHTML=groups.map(g=>`<div class="chgrp"><h3>${g.t}${g.l[g.l.length-1]===50?' · Schlusstest':''}</h3><div class="lvls">${g.l.map(n=>{const p=chp[n],open=n<=next;
    return `<button class="lvl ${p&&p.done?'done':''} ${n===next?'next':''}" data-k="${kind}" data-n="${n}" ${open?'':'disabled'} aria-label="Level ${n}"><b>${n}</b><span>${p&&p.done?starsTxt(p.stars):p&&p.cur?'läuft':open?'los':'🔒'}</span></button>`;}).join('')}</div></div>`).join('');}
$('chg').addEventListener('click',e=>{const b=e.target.closest('.lvl');if(b&&!b.disabled)startFixed(b.dataset.k,+b.dataset.n);});
$('chMode').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;chMode=b.dataset.m;LS.set('sk-chmode',chMode);renderCh();});

function startFixed(kind,key){
  clearTimeout(timer);const a=fixedGame(kind,key),S=storeOf(kind),p=S[key],scored=!(p&&p.done);
  if(scored&&p&&p.cur){G=p.cur;G.busy=false;G.show=null;}
  else{G={mode:'fixed',kind,key,title:a.title||'',scored,st:newState(a.hands,a.game,a.leader),dec:[],fb:null,ended:false};knowStart();}
  if(scored){S[key]=S[key]||{};saveCur();}
  if(location.hash==='#spiel')route();else location.hash='#spiel';step();
}
function saveCur(){if(G&&G.mode==='tag'&&!G.ended){const c=Object.assign({},G);delete c.show;delete c.busy;delete c.tip;LS.set('sk-daily-cur',c);return;}if(G&&G.mode==='fixed'&&G.scored&&!G.ended){const c=Object.assign({},G);delete c.show;delete c.busy;delete c.tip;storeOf(G.kind)[G.key].cur=c;saveStore(G.kind);}}

/* ---------- Training ---------- */
let dealer=0;
function newTraining(){clearTimeout(timer);dealer=(dealer+1)%4;const seed=(Date.now()^Math.floor(Math.random()*1e9))>>>0;
  G={mode:'training',seed,hands:deal(mulberry32(seed),LS.get('sk-short',false)),leader:(dealer+1)%4,st:null,dec:[],fb:null,bidding:true,ended:false};G.x=xOn(XTRA)?Object.assign({},XTRA):null;G.au=auNew(G.leader,[0]);if(G.x){G.au.x=G.x;G.au.maxRank=G.x.tout?2.5:2;}toutSel=false;auBotsTraining();}
let XTRA=Object.assign({bettel:false,fwenz:false,fgeier:false,tout:false,hochzeit:false,lauf:false},LS.get('sk-extra',{})),toutSel=false;
function xtraHTML(id,X){const on=Object.keys(X_NAMES).filter(k=>X[k]).length;return `<details class="xtra"${on?' open':''}><summary>Zusatz-Spiele (${on?on+' an':'aus'})</summary><div class="xgrid" id="${id}">${Object.keys(X_NAMES).map(k=>`<label class="kopt"><input type="checkbox" data-x="${k}" ${X[k]?'checked':''}> ${X_NAMES[k]}</label>`).join('')}</div><div class="k xmsg" role="status">Häkchen setzen, dann stehen die Spiele bei der Ansage mit zur Auswahl. Erklärt sind sie im Lernpfad unter „Zusatz-Spiele“.</div></details>`;}
// Blatt aus dem Ansage-Trainer spielen: die übrigen Karten werden zufällig verteilt. Ohne Spiel g geht es mit der Ansage los.
window.SK_PLAY=(h,g)=>{newTraining();clearTimeout(timer);const n=h.length,r=shuffle([...Array(32).keys()].filter(c=>!h.includes(c)&&(n>6||(c&7)<6)),mulberry32(G.seed));G.hands=[h.slice(),r.slice(0,n),r.slice(n,2*n),r.slice(2*n,3*n)];
  if(g){G.st=newState(G.hands,Object.assign({},g),G.leader);G.bidding=false;G.kontra={k:0,by:[]};G.knowUsed=[];G.fb=`Dein Blatt aus dem Ansage-Trainer: Du spielst ${gameName(g)}. Viel Erfolg!`;G.fbc='info';}
  bidSel='';location.hash='#training';if(g){render();step();}else{render();auBotsTraining();}};
function auBotsTraining(){clearTimeout(timer);const A=G.au;if(!A||A.ph==='done'||A.turn===0)return;
  timer=setTimeout(()=>{const s=A.turn,rnd=location.search.includes('testramsch');
    if(A.ph==='ann')auAnn(A,s,!rnd&&!!botBid(G.hands[s],A.x));else auDecl(A,s,rnd?null:auBot(A,s,G.hands[s]));
    auAfter();},tBot());}
function auAfter(){if(G.au.ph==='done')userBid();else{render();auBotsTraining();}}
function userAnn(play){const A=G.au;if(!A||A.ph!=='ann'||A.turn!==0)return;auAnn(A,0,play);auAfter();}
function userDecl(b){const A=G.au;if(!A||(A.ph!=='decl'&&A.ph!=='nz')||A.turn!==0||!auAllowed(A,b))return;auDecl(A,0,b);auAfter();}
function userBid(){const A=G.au,win=A.best;
  if(win&&win.b.type==='hochzeit'&&!G.hz){G.hz={s:win.s,order:[1,2,3].map(i=>(win.s+i)%4),i:0,ans:[],partner:-1};hzStep();return;}
  const g=win&&!(G.hz&&G.hz.partner<0)?{type:win.b.type,trump:win.b.trump,called:win.b.called,player:win.s}:{type:'ramsch',trump:2,player:-1};if(win&&win.b.tout)g.tout=true;if(g.type==='hochzeit')g.partner=G.hz.partner;
  G.st=newState(G.hands,g,G.leader);G.bidding=false;G.kontra={k:0,by:[]};G.know=null;G.knowUsed=[];knowStart();
  G.fb=g.type==='ramsch'&&win?'<b>Keiner mag die Hochzeit – es wird geramscht!</b> Jeder spielt für sich, wer am Ende die meisten Augen hat, verliert.':!win?'<b>Alle sagen „weiter“ – es wird geramscht!</b> Jeder spielt für sich, wer am Ende die meisten Augen hat, verliert.':win.s===0?'Du spielst – viel Erfolg!':`<b>${BOTN[win.s]}</b> spielt ${gameName(g)}.`;G.fbc='info';
  render();step();
}
// ----- Hochzeit: annehmen und Karte tauschen -----
function hzStep(){const Z=G.hz;clearTimeout(timer);
  if(Z.partner<0&&Z.i<Z.order.length){const s=Z.order[Z.i];if(s===0){render();return;}
    timer=setTimeout(()=>{hzAnswer(s,hochzeitTake(G.hands[s]));},700);render();return;}
  if(Z.partner<0){userBid();return;}
  if(Z.partner===0&&Z.give==null){render();return;}
  hzDo();}
function hzAnswer(s,yes){const Z=G.hz;Z.ans.push({s,yes});Z.i++;if(yes){Z.partner=s;const t=G.hands[Z.s].find(c=>isTrump(c,{type:'sau',trump:2}));Z.t=t;
    if(s!==0)Z.give=hochzeitGive(G.hands[s],{type:'sau',trump:2});}hzStep();}
function hzDo(){const Z=G.hz;if(!G.hands0)G.hands0=G.hands.map(x=>x.slice());const h=G.hands;h[Z.s]=h[Z.s].filter(c=>c!==Z.t).concat(Z.give);h[Z.partner]=h[Z.partner].filter(c=>c!==Z.give).concat(Z.t);G.au.best.b=Object.assign({},G.au.best.b);userBid();
  G.fb=Z.s===0?`Du spielst eine Hochzeit mit <b>${BOTN[Z.partner]}</b>: Du gibst ${esc(cardName(Z.t))} ab und bekommst ${esc(cardName(Z.give))}.`:Z.partner===0?`<b>${BOTN[Z.s]}</b> spielt eine Hochzeit mit dir: Du hast ${esc(cardName(Z.t))} bekommen. Ihr spielt zusammen.`:`<b>${BOTN[Z.s]}</b> spielt eine Hochzeit mit <b>${BOTN[Z.partner]}</b>.`;G.fbc='info';render();}
function hzHTML(){const Z=G.hz;let h=`<h3>Hochzeit</h3><div class="coach info"><b>${BOTN[Z.s]}</b> hat nur einen Trumpf und bietet ihn an. Wer ihn nimmt, spielt mit.${Z.ans.map(a=>`<br>${BOTN[a.s]}: <b>${a.yes?'I mog!':'na'}</b>`).join('')}</div><div class="bidbar">`;
  if(Z.partner<0&&Z.order[Z.i]===0)h+=`<div class="row"><button class="btn pri" data-hz="1">I mog – ich nehm den Trumpf</button><button class="btn" data-hz="0">Na</button></div><div class="k">Nimmst du an, bekommst du seinen Trumpf und gibst ihm eine Karte zurück. Dann spielt ihr zusammen.</div>`;
  else if(Z.partner===0&&Z.give==null)h+=`<div class="coach">Du bekommst ${esc(cardName(Z.t))}. <b>Tipp jetzt die Karte an, die du zurückgibst.</b> Meistens eine kleine Farbkarte.</div>`;
  else h+=`<div class="k">${esc(BOTN[Z.order[Z.i]]||'')} überlegt …</div>`;
  return h+'</div>';}
function auListHTML(A,names){return A.anns.map(a=>`${esc(names[a.s])}: <b>${esc(auText(A,a.s))}</b>`).join('<br>');}
function auButtonsHTML(A,hand,names){const X=A.x;
  if(A.ph==='ann')bidSel='';
  if(A.ph==='ann')return `<div class="bid">${TRN?`<div class="k trl">${trLine(hand)}</div>`:''}<div class="row"><button class="btn pri" data-ann="play">I dad spuin</button><button class="btn" data-ann="pass">Weiter</button></div><div class="k">Was du spielst, sagst du erst, wenn alle dran waren.</div></div>`;
  const o=auOpts(A);let hint='';
  if(A.ph==='nz')hint=`<b>${esc(names[A.best.s])}</b> spielt ${esc(gameName(A.best.b))}. Du sitzt weiter vorn: Spielst du auch ein Solo, einen Wenz oder Geier, geht deins vor.`;
  else if(A.best)hint=`<b>${esc(names[A.best.s])}</b> spielt ${esc(gameName(A.best.b))}. Du kommst nur mit einem höheren Spiel drüber.`;
  else hint='Du hast gesagt „I dad spuin“ – jetzt sag, was du spielst.';
  return `<div class="coach info">${hint}</div>`+bidButtons(hand,o.min,Object.assign({x:X},o));}
// Ansage in zwei Schritten: erst die Spielart (mit Zahl der Trümpfe), dann die Farbe. bidSel = gewählte Spielart mit Farbe.
let bidSel='';
const trCnt=(hand,type,trump)=>hand.filter(c=>isTrump(c,{type,trump})).length,trTxt=n=>n===1?'1 Trumpf':(n||'keine')+' Trümpfe';
const trBest=(hand,type)=>Math.max(...[0,1,2,3].map(s=>trCnt(hand,type,s)));
function trLine(hand){const b=trBest(hand,'solo'),s=[0,1,2,3].filter(x=>trCnt(hand,'solo',x)===b).map(x=>SN[x]);return `Deine Trümpfe: Sauspiel <b>${trCnt(hand,'sau',2)}</b> · Wenz <b>${trCnt(hand,'wenz',-1)}</b> · Geier <b>${trCnt(hand,'geier',-1)}</b> · Solo <b>${b}</b> (${s.length>2?'mehrere Farben':s.join(' oder ')})`;}
const suitIco=s=>{const y=window.SK_DECK.sym(s);return `<svg class="sico" viewBox="0 0 24 24" aria-hidden="true"${y.col?` style="color:${y.col}"`:''}><use href="#${y.id}"/></svg>`;};
function bidButtons(hand,minRank,o){o=o||{};const cl=callable(hand),okR=r=>o.eq?r>=minRank:r>minRank,X=o.x||{},T=X.tout&&toutSel,tt=T?'-t':'',solo=T?okR(2.5):okR(2);
  const col={sau:okR(1)&&cl.length&&!T,solo,fwenz:solo&&X.fwenz,fgeier:solo&&X.fgeier};if(bidSel&&!col[bidSel])bidSel='';
  let h=`<div class="bid${bidSel?' b2':''}">`;
  if(bidSel){const S=bidSel==='sau';h+=`<div class="k bq">${S?'Welche Sau rufst du?':bidSel==='solo'?'Welche Farbe ist Trumpf?':`Welche Farbe ist beim ${X_NAMES[bidSel]} dazu Trumpf?`}</div><div class="row bsel">${(S?cl.slice().sort():[0,1,2,3]).map(s=>{const k=hand.filter(c=>!isTrump(c,{type:'sau',trump:2})&&(c>>3)===s).length;
      return `<button class="btn" data-bid="${bidSel}-${s}${S?'':tt}">${suitIco(s)}<b>${SN[s]}${S?'-Sau':''}</b><small>${S?`${k} Karte${k===1?'':'n'}`:TRN?trTxt(trCnt(hand,bidSel,s)):''}</small></button>`;}).join('')}</div><button class="btn bback" data-bsel="">‹ Andere Spielart</button>`;
    return h+'</div>';}
  const tr=(n,v)=>TRN?(v||'')+trTxt(n):'',b=(a,n,t,dis)=>`<button class="btn" ${a} ${dis?'disabled':''}><b>${n}${/bsel/.test(a)&&!dis?' ›':''}</b>${t?`<small>${t}</small>`:''}</button>`,B=[];
  if(okR(1)&&!T)B.push(b('data-bsel="sau"','Sauspiel',cl.length?tr(trCnt(hand,'sau',2)):'keine Sau zu rufen',!cl.length));
  if(solo)B.push(b(`data-bid="wenz${tt}"`,'Wenz',tr(trCnt(hand,'wenz',-1))),b(`data-bid="geier${tt}"`,'Geier',tr(trCnt(hand,'geier',-1))),b('data-bsel="solo"','Solo',tr(trBest(hand,'solo'),'bis ')));
  if(col.fwenz)B.push(b('data-bsel="fwenz"','Farbwenz',tr(trBest(hand,'fwenz'),'bis ')));
  if(col.fgeier)B.push(b('data-bsel="fgeier"','Farbgeier',tr(trBest(hand,'fgeier'),'bis ')));
  if(X.bettel&&okR(1.5)&&!T)B.push(b('data-bid="bettel"','Bettel','ohne Stich'));
  if(X.hochzeit&&okR(1)&&!T&&hochzeitOK(hand))B.push(b('data-bid="hochzeit"','Hochzeit','1 Trumpf'));
  if(B.length)h+=`<div class="row bsel">${B.join('')}</div>`;
  if(!okR(2)&&!okR(2.5))h+='<div class="k">Es wurde schon ein Solo angesagt – drüber geht nichts mehr.</div>';
  if(X.tout&&okR(2.5))h+=`<button class="btn ${T?'pri':''}" data-tout="1" aria-pressed="${!!T}">${T?'☑':'☐'} Tout ansagen (alle Stiche, zählt doppelt)</button>`;
  if(!o.must)h+=`<button class="btn" data-bid="pass">${o.eq?'Na, spui du':minRank>0?'Dann ned':'Weiter'}</button>`;
  return h+'</div>';}
function parseBid(v){if(v==='pass')return null;if(v.endsWith('-t')){const b=parseBid(v.slice(0,-2));return b?Object.assign(b,{tout:true,rank:2.5}):null;}if(v==='bettel')return{type:'bettel',trump:-1,rank:1.5};if(v==='hochzeit')return{type:'hochzeit',trump:2,rank:1};if(v.startsWith('fwenz-')||v.startsWith('fgeier-'))return{type:v.split('-')[0],trump:+v.split('-')[1],rank:2};if(v==='wenz')return{type:'wenz',trump:-1,rank:2};if(v==='geier')return{type:'geier',trump:-1,rank:2};
  const[t,s]=v.split('-');return t==='sau'?{type:'sau',trump:2,called:+s,rank:1}:{type:'solo',trump:+s,rank:2};}

/* ---------- Spielablauf (allein) ---------- */
function step(){clearTimeout(timer);if(!G||!G.st||G.bidding)return;const st=G.st;
  if(st.tricks.length===st.nt){finish();return;}
  if(st.turn!==0){G.busy=true;if(G.kontra&&kontraBot(st,st.turn,G.kontra.k)){G.kontra.k++;G.kontra.by.push(st.turn);}render();timer=setTimeout(()=>doPlay(G.mode==='training'?botPlayLv(st,botLv,mulberry32((G.seed+st.played.length*7919)>>>0)):botPlay(st)),tBot());}else{G.busy=false;render();}}
function doPlay(c){const st=G.st,before=st.tricks.length;play(st,c);
  if(st.tricks.length>before){G.show={cards:st.tricks[before].cards,w:st.tricks[before].winner};G.busy=true;knowTrick();render();timer=setTimeout(()=>{G.show=null;saveCur();step();},tShow());}
  else{saveCur();step();}}
/* Kurzer Hinweis über dem Tisch, wenn die Seitenspalte am Handy nicht im Bild ist */
function flashHint(t){let el=$('flashHint');if(!el){el=document.createElement('div');el.id='flashHint';el.className='fhint';el.setAttribute('role','alert');document.body.appendChild(el);}
  const T=[...document.querySelectorAll('.game .tbl')].find(x=>x.getClientRects().length);el.style.top=Math.max(6,T?T.getBoundingClientRect().top+4:6)+'px';el.textContent=t;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(flashHint.t);flashHint.t=setTimeout(()=>el.classList.remove('on'),2600);}
function hideHint(){const el=$('flashHint');if(el)el.classList.remove('on');}
const noTips=()=>G.mode==='fixed'&&G.scored;
function userPlay(c){const st=G.st;if(G.busy||st.turn!==0||G.ended)return;const L=legal(st,0);
  if(!L.includes(c)){G.fb=whyIllegal(st,c);G.fbc='bad';G.fbX=true;render();flashHint(G.fb);const el=document.querySelector(`#g-hand [data-c="${c}"]`);if(el)el.classList.add('shake');return;}
  if(G.fbX){G.fb=null;G.fbc='';G.fbX=false;}hideHint();G.busy=true;G.tip=null;render();
  setTimeout(()=>{let rec=null;
    if(L.length>1){const seed=G.mode==='fixed'?hashStr(SALT+':'+G.kind+':'+G.key+':'+st.played.length):(G.seed+st.played.length)>>>0;
      const ev=evaluate(st,100,seed),r=rate(ev,c);
      if(r){const bc=botChoice(st),me=ev.find(e=>e.c===c);rec={n:st.played.length,t:st.tricks.length+1,c,best:ev[0].c,r,d:+(ev[0].v-me.v).toFixed(1),wc:me.win,wb:ev[0].win,ev:ev.map(e=>({c:e.c,win:e.win,pts:e.pts})),why:bc.c===ev[0].c?bc.why:''};G.dec.push(rec);}}
    if(noTips()){G.fb='Ohne Tipps – die Auswertung kommt am Ende.';G.fbc='';}else if(rec){G.fb=fbText(rec);G.fbc={ok:'good',near:'ok',bad:'bad'}[rec.r];}
    doPlay(c);},20);}
// Dieselben Karten, aber die Ansage beginnt von vorn
function rebid(){if(!G||G.mode!=='training'||!G.st)return;clearTimeout(timer);const o=G,hands=o.hands0||o.hands;
  G={mode:'training',seed:o.seed,hands,leader:o.leader,st:null,dec:[],fb:null,bidding:true,ended:false,x:o.x,re:true,first:o.first||(o.ended?{tp:teamPts(o.st,0),win:isWin(o.st,0),g:gameName(o.st.game)}:null)};
  G.au=auNew(G.leader,[0]);if(G.x){G.au.x=G.x;G.au.maxRank=G.x.tout?2.5:2;}toutSel=false;bidSel='';DW.open=DW.end=false;TF=null;auBotsTraining();render();window.scrollTo(0,0);TF=null;tableFocus();}
/* ---------- Nochmal spielen (Training): gleiche Karten, gleiches Spiel, ab einer beliebigen Karte ---------- */
const plOrder=st=>[...st.tricks.flatMap(t=>t.cards),...st.trick];
function replayFrom(n,fb){if(!G||G.mode!=='training'||!G.st)return;clearTimeout(timer);const o=G,pl=plOrder(o.st).slice(0,n),st=newState(o.hands,o.st.game,o.leader);for(const x of pl)play(st,x.c);
  const first=o.first||(o.ended?{tp:teamPts(o.st,0),win:isWin(o.st,0),g:gameName(o.st.game)}:null);
  G=Object.assign({},o,{st,dec:o.dec.filter(d=>d.n<n),first,re:true,ended:false,busy:false,show:null,tip:null,know:null,spr:null,sprDone:false,fbX:false,fb,fbc:'info',kontra:n?o.kontra:{k:0,by:[]}});DW.open=DW.end=false;TF=null;step();window.scrollTo(0,0);TF=null;tableFocus();}
function lastOwn(st){const p=plOrder(st);for(let i=p.length-1;i>=0;i--)if(p[i].s===0)return i;return -1;}
function undoMove(){if(G.busy||G.ended)return;const n=lastOwn(G.st);if(n>=0)replayFrom(n,'Zug zurückgenommen. Probier eine andere Karte.');}
function whyIllegal(st,c){const g=st.game;if(!st.trick.length)return 'Mit der Rufsau auf der Hand darfst du die Ruffarbe nur mit der Sau anspielen (außer du hast vier Karten davon).';
  const lc=cat(st.trick[0].c,g);if(cat(c,g)!==lc&&st.hands[0].some(x=>cat(x,g)===lc))return lc===4?'Trumpf ist gefragt – du musst Trumpf zugeben.':`${SN[lc]} wurde ausgespielt – du musst Farbe bedienen.`;
  return 'Die Rufsau musst du spielen, wenn ihre Farbe kommt – und abwerfen darfst du sie nicht.';}
function fbText(r){const det=`<details style="margin-top:6px"><summary style="cursor:pointer;font-weight:600">Auswertung aller Karten</summary>${evList(r.ev,r.c)}</details>`;
  const ram=G.st&&G.st.game.type==='ramsch',me=r.ev.find(e=>e.c===r.c),bs=r.ev[0];
  const q=e=>`${Math.round(e.win*100)} % Gewinnchance, Ø ${Math.round(e.pts)} Augen${ram?' (weniger ist besser)':''}`;
  if(r.r==='ok')return `<b class="c-ok">✓ Gut gespielt.</b> ${esc(cardName(r.c))} war die beste Wahl: ${q(me)}.${r.why?' '+r.why:''}${det}`;
  return `${r.r==='near'?'<b class="c-near">Knapp daneben.</b>':'<b class="c-bad">✗ Das kostet.</b>'} Mit ${esc(cardName(r.c))}: ${q(me)}. Besser wäre <b>${esc(cardName(r.best))}</b> gewesen: ${q(bs)}.${r.why?' '+r.why:''}${det}`;}
function evList(ev,mine){return `<ul class="evl"><li style="font-weight:600;color:var(--mut)"><span>Karte</span><span>Gewinnchance · Ø Augen</span></li>${ev.map((e,i)=>`<li class="${i?'':'b'}" ${e.c===mine?'style="background:#fff6dd"':''}><span>${esc(cardName(e.c))}${e.c===mine?' (deine)':''}</span><span>${Math.round(e.win*100)} % · ${Math.round(e.pts)}</span></li>`).join('')}</ul>`;}
function showTip(){const st=G.st;if(G.busy||st.turn!==0)return;const ev=evaluate(st,100,(G.seed||hashStr(G.kind+G.key))+st.played.length+7>>>0),bc=botChoice(st);
  G.tipped=true;G.tip={best:ev[0].c,ev,why:bc.c===ev[0].c?bc.why:'Diese Karte bringt nach der Durchrechnung im Schnitt am meisten.'};knowFire(['tip']);render();}
function showLast(){const st=G.st;if(!st.tricks.length||G.busy)return;const t=st.tricks[st.tricks.length-1];G.show={cards:t.cards,w:t.winner,peek:true};render();
  clearTimeout(timer);timer=setTimeout(()=>{G.show=null;render();},2200);}

function baseStats(){const st=G.st,ok=G.dec.filter(d=>d.r==='ok').length,near=G.dec.filter(d=>d.r==='near').length,tot=G.dec.length,tp=teamPts(st,0),me=onPT(st,0),win=me?tp>=61:tp>=60;
  const mt=teamTricks(st,0);return{ok,near,tot,tp,win,frei:tp>=31,oppS:win&&(120-tp)<=30,oppSchwarz:win&&mt===8};}
function adventScore(){const b=baseStats();
  const parts=[['Richtige Entscheidungen',b.ok+' × 10',b.ok*10],['Knappe Fehler',b.near+' × 4',b.near*4],[b.win?'Sieg':(b.frei?'Verloren, aber schneiderfrei':'Verloren'),'',b.win?30:b.frei?10:0],['Gegner Schneider','',b.oppS?10:0],['Augen deiner Partei ÷ 4',b.tp+' Augen',Math.round(b.tp/4)]];
  const pct=b.tot?b.ok/b.tot:0;return{pts:parts.reduce((a,p)=>a+p[2],0),stars:b.tot?(pct>=0.999?3:pct>=0.7?2:pct>=0.4?1:0):(b.win?1:0),parts,...b};}
function challengeScore(){const b=baseStats();
  const parts=[['Augen deiner Partei','',b.tp],['Sieg','',b.win?60:0],['Gegner Schneider','',b.oppS?20:0],['Gegner schwarz','',b.oppSchwarz?20:0],['Verloren, aber schneiderfrei','',!b.win&&b.frei?15:0],['Entscheidungen',b.ok+' von '+b.tot,Math.round(30*(b.tot?b.ok/b.tot:0))]];
  const st=chStars(b.ok,b.near,b.tot,b.win||b.frei);return{pts:parts.reduce((a,p)=>a+p[2],0),stars:st,parts,...b};}
function finish(){G.ended=true;G.busy=false;if(G.mode==='lern')lpFinish();else knowEnd();if(G.mode==='tag')dailyFinish();
  if((G.mode==='training'&&!G.re)||(G.mode==='fixed'&&G.scored)||(G.mode==='tag'&&G.try===1))statGame();
  if(G.mode==='fixed'){G.score=G.kind==='advent'?adventScore():challengeScore();
    if(G.scored){const S=storeOf(G.kind);S[G.key]={done:true,pts:G.score.pts,stars:G.score.stars,ok:G.score.ok,nr:G.score.near,tot:G.score.tot,ts:Date.now()};saveStore(G.kind);if(typeof livePush==='function')livePush();syncPush();}}
  render();}

/* ---------- Tisch-Darstellung (allein und online) ---------- */
// Spieltempo aus den Einstellungen (LS sk-speed)
const SPEED={ruhig:1.6,normal:1,flott:.55},SPN={ruhig:'Gemütlich',normal:'Normal',flott:'Flott'};let speed=LS.get('sk-speed','normal');if(!SPEED[speed])speed='normal';
let botLv=LS.get('sk-bot','mittel');if(!BOT_LEVELS[botLv])botLv='mittel';
const BOT_INFO={leicht:'Machen öfter Fehler – gut zum Einsteigen.',mittel:'Spielen ordentlich nach den üblichen Regeln.',stark:'Rechnen jede Karte durch. Sie kennen dabei nur ihr eigenes Blatt.'};
const tBot=()=>620*SPEED[speed],tShow=()=>1650*SPEED[speed];
// Einfache, selbst gezeichnete Gesichter der drei Bots. Andere Mitspieler bekommen ihren Anfangsbuchstaben.
const FACE=(()=>{const e='<circle cx="19" cy="25" r="1.7" fill="#2a2118"/><circle cx="29" cy="25" r="1.7" fill="#2a2118"/>',w=(bg,x)=>`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="${bg}"/>${x}</svg>`,
  sh=c=>`<path d="M6 48c1-9 8-12 18-12s17 3 18 12z" fill="${c}"/>`,hd='<rect x="20" y="33" width="8" height="7" fill="#e0a883"/><ellipse cx="24" cy="25" rx="10.5" ry="12" fill="#f3c6a0"/>',no='<path d="M24 26.5v3.2h-1.8" fill="none" stroke="#c98a63" stroke-width="1.3" stroke-linecap="round"/>';
  return{Sepp:w('#dfe9d6',sh('#8a5a34')+hd+'<path d="M13.5 27c0 9 4 14 10.500 14s10.500-5 10.500-14c-2 4-5 4.500-10.500 4.500s-8.500-.5-10.500-4.500z" fill="#6b4423"/><path d="M20.500 34q3.500 2 7 0" stroke="#f3c6a0" stroke-width="1.600" fill="none" stroke-linecap="round"/>'+e+no+'<path d="M8 18.500q16-6 32 0l-1.500 2q-14.500-4.500-29 0z" fill="#23573a"/><path d="M14.500 16.500q2-9.500 9.500-9.500t9.500 9.500q-9.500-2.500-19 0z" fill="#2e6e4a"/><path d="M14.500 16.500q9.500-3 19 0v-2.300q-9.500-3-18.500 0z" fill="#e9a91c"/><path d="M32 14q2-8 7-10-1 7-5 11z" fill="#fbf7ef" stroke="#b9ad98" stroke-width=".7"/>'),
    Resi:w('#f6dfd6',sh('#2c6db5')+'<path d="M15 48l4-11h10l4 11z" fill="#fff"/><path d="M12 26q-2-16 12-16t12 16q1 6-1 9l-3-9H16l-3 9q-2-3-1-9z" fill="#d9a441"/>'+hd+'<path d="M13.500 24q1-10 10.500-11 9.500 1 10.500 11-5-2-10.500-7-5.500 5-10.500 7z" fill="#e3b04b"/><path d="M12.500 30q-3 6-1 12M35.500 30q3 6 1 12" stroke="#d9a441" stroke-width="4.500" fill="none" stroke-linecap="round"/><circle cx="11.700" cy="41" r="2.300" fill="#c0392b"/><circle cx="36.300" cy="41" r="2.300" fill="#c0392b"/>'+e+no+'<path d="M20.500 32q3.500 3 7 0" stroke="#b8323b" stroke-width="1.700" fill="none" stroke-linecap="round"/><circle cx="17" cy="29.500" r="1.800" fill="#eda48c"/><circle cx="31" cy="29.500" r="1.800" fill="#eda48c"/>'),
    Hias:w('#dbe6f3',sh('#7a2e2a')+hd+'<path d="M13 23q-1-12 11-12.500 12 .5 11 12.500l-2-5q-9 1.500-18 0z" fill="#b9b4ac"/><path d="M15.500 20.800q3-2 6 0M26.500 20.800q3-2 6 0" stroke="#8f8a82" stroke-width="1.700" fill="none" stroke-linecap="round"/>'+e+no+'<circle cx="19" cy="25" r="4" fill="none" stroke="#2a2118"/><circle cx="29" cy="25" r="4" fill="none" stroke="#2a2118"/><path d="M23 25h2" stroke="#2a2118"/><path d="M24 30.500q-3-1.500-6 .3-2 1.600-4.500.7 2 4 7 3 2.500-.6 3.500-2 1 1.400 3.500 2 5 1 7-3-2.500.9-4.500-.7-3-1.800-6-.3z" fill="#9c968d"/>')};})();
/* d: names, roles (Spieler/Mitspieler), say (Ansage-Sprechblasen), tricks, turn, trick, win, title, sub, pts, dealer, play, peek */
function tableHTML(d){
  let h=`<div class="thead"><button class="tmenu" data-dw="menu" aria-label="Menü öffnen">☰</button><div class="tt"><b>${esc(d.title)}</b>${d.sub?`<small>${esc(d.sub)}</small>`:''}</div>${d.react?'<button class="tre" data-re="open" aria-label="Reaktion schicken">💬</button>':''}${d.pts!=null?`<div class="tp" title="Augen deiner Partei, soweit bekannt"><b>${d.pts}</b><small>Augen</small></div>`:''}</div>`;
  for(let s=0;s<4;s++){const bot=/ \(Bot\)$/.test(d.names[s]),nm=d.names[s].replace(/ \(Bot\)$/,''),me=(typeof myName==='string'&&myName||'Du')[0].toUpperCase(),ro=d.roles[s],rx=d.re&&d.re[s],say=rx||(d.say&&d.say[s]),n=d.tricks[s];
    h+=`<div class="seat s${s}${d.turn===s?' turn':''}${ro==='Spieler'?' sp':''}"><div class="av">${s&&FACE[nm]&&(bot||d.bots)?FACE[nm]:`<span>${esc(s?(nm[0]||'?').toUpperCase():me)}</span>`}${d.dealer===s?'<i class="ge" title="Geber">G</i>':''}${ro?`<em class="r">${esc(ro)}</em>`:''}</div><div class="nm">${esc(nm)}</div>${say?`<div class="say${rx?' re':''}">${esc(say)}</div>`:''}${n?`<div class="wt" aria-label="${n} Stich${n===1?'':'e'}"><i></i>${n>1?'<i></i>':''}${n>2?'<i></i>':''}<b>${n}</b></div>`:''}</div>`;}
  h+=`<div class="mid">${d.play&&d.turn===0?'<div class="slot q0 ph">Du bist<br>dran</div>':''}${d.trick.map(x=>`<div class="slot q${x.s} ${d.win===x.s?'win':''}" data-s="${x.s}" data-k="${x.c}">${cardHTML(x.c,'','div')}</div>`).join('')}</div>`;
  return h;}
// Kontra/Retour als Sprechblase, solange der erste Stich läuft
function kSay(K,on){if(!on||!K||!K.k)return null;const o=['','','',''];K.by.forEach((s,i)=>o[s]=KONTRA_TXT[i+1]+'!');return o;}
const geberOf=st=>((st.tricks.length?st.tricks[0].cards[0].s:st.trick.length?st.trick[0].s:st.turn)+3)%4;
// Karten fliegen vom Spieler in die Mitte, der fertige Stich zum Gewinner. Der Tisch wird bei jedem Zug neu gezeichnet, darum merkt sich FX, wann eine Karte kam.
const FX={k:{},w:'',wt:0,from:null};
const midOf=e=>{const q=e.getBoundingClientRect();return[q.left+q.width/2,q.top+q.height/2,q.width];};
function tblFx(T,d){if(!T||d.peek||!T.getClientRects().length)return;const now=performance.now(),cur={},sl=[...T.querySelectorAll('.slot[data-k]')],neu=sl.filter(e=>!(e.dataset.k in FX.k)),dur=300*Math.min(1.3,SPEED[speed]);
  const seat=s=>midOf(T.querySelector(`.seat.s${s} .av`)),wk=d.win>=0?sl.map(e=>e.dataset.k).join():'';if(wk&&wk!==FX.w)FX.wt=now;FX.w=wk;
  for(const e of sl){const c=e.dataset.k,s=+e.dataset.s,el=e.firstElementChild,m=midOf(e),an=[];cur[c]=c in FX.k?FX.k[c]:neu.length===1?now:-1e9;const age=now-cur[c];
    if(age<dur){let f=null;if(s===0){f=FX.from&&FX.from.c===c?FX.from.p:null;if(!f){const h=T.parentElement.querySelector('.hand');f=h?midOf(h):m;}}else f=seat(s);
      el.style.setProperty('--fx',Math.round(f[0]-m[0])+'px');el.style.setProperty('--fy',Math.round(f[1]-m[1])+'px');el.style.setProperty('--fs',s===0?1.1:.45);an.push(`fly ${dur|0}ms cubic-bezier(.2,.75,.3,1) ${-age|0}ms both`);}
    if(wk){const g=seat(d.win);el.style.setProperty('--gx',Math.round(g[0]-m[0])+'px');el.style.setProperty('--gy',Math.round(g[1]-m[1])+'px');an.push(`take ${dur|0}ms ease-in ${(d.show||tShow())-dur-60-(now-FX.wt)|0}ms forwards`);}
    if(an.length)el.style.animation=an.join(',');}
  FX.k=cur;}
function handHTML(cards,g,L,hl,grey){return sortHand(cards,g).map(c=>cardHTML(c,(L&&L.length?(!(HL||grey)||L.includes(c)?'ok':'no'):'')+(hl===c?' hl':''))).join('');}
function render(){
  if(!G||!$('v-spiel').classList.contains('on'))return;const st=G.st;
  const roles=[0,1,2,3].map(s=>{if(!st)return G.au?auText(G.au,s):'';const g=st.game;if(s===g.player)return'Spieler';if(((g.type==='sau'&&st.revealed)||g.type==='hochzeit')&&s===st.holder)return'Mitspieler';return'';});
  const g0=st&&st.game,ram0=g0&&g0.type==='ramsch',kn=st&&(g0.type!=='sau'||st.revealed||st.holder===0);
  const d={names:BOTN,bots:true,roles:st?roles:['','','',''],say:st?kSay(G.kontra,!st.tricks.length):roles,play:!!st&&!G.ended,peek:!!(G.show&&G.show.peek),dealer:st?geberOf(st):(G.leader+3)%4,
    title:st?gameName(g0):'Ansage',sub:st?(ram0?'Wer die meisten Augen hat, verliert':g0.player===0?'Du spielst':BOTN[g0.player]+' spielt'+(g0.type==='sau'&&st.holder===0&&!st.revealed?', du heimlich mit':''))+(G.kontra&&G.kontra.k?' · '+KONTRA_TXT[G.kontra.k]:''):'Spielst du?',pts:st&&!G.ended?(kn?teamPts(st,0):st.pts[0]):null,tricks:[0,1,2,3].map(s=>st?st.tricks.filter(t=>t.winner===s).length:0),counts:[0,1,2,3].map(s=>st?st.hands[s].length:8),
    turn:st&&!G.ended&&!G.show?st.turn:(!st&&G.au?G.au.turn:-1),trick:G.show?G.show.cards:(st?st.trick:[]),win:G.show?G.show.w:-1};
  $('g-tbl').innerHTML=tableHTML(d);
  const L=st&&!G.busy&&!G.ended&&st.turn===0?legal(st,0):[];
  {const gd=$('g-guide'),on=!!(G.guide&&st&&!G.ended);gd.hidden=!on;if(on)gd.innerHTML=guideTxt(st);document.body.classList.toggle('gdon',on);}
  $('g-hand').innerHTML=handHTML(st?st.hands[0]:(G.hz&&G.hz.partner===0&&G.hz.give==null?G.hands[0].concat(G.hz.t):G.hands[0]),st?st.game:{type:'sau',trump:2},L,G.tip&&G.tip.best,G.mode==='lern'&&G.grey);
  $('g-side').innerHTML=sideHTML();bidbarFit();tblFx($('g-tbl'),d);}
// Ansage-Leiste: am Handy (Hochformat) unten fest, Tisch wird so flach, dass Tisch + Karten + Leiste ohne Scrollen passen.
var BB={on:false,h:0};
function bidbarFit(){handFit();sideFit();const eb=[...document.querySelectorAll('.endbar')].find(b=>b.getClientRects().length),ebF=!!eb&&getComputedStyle(eb).position==='fixed';
  document.body.classList.toggle('ebon',ebF);
  const bar=[...document.querySelectorAll('.bidbar')].find(b=>b.getClientRects().length),fixed=!!bar&&getComputedStyle(bar).position==='fixed',land=matchMedia(LANDQ).matches,two=matchMedia(TWOQ).matches,R=document.documentElement;
  document.body.classList.toggle('bbon',fixed);
  if(!fixed){R.style.removeProperty('--tblh');document.body.style.paddingBottom=ebF?eb.offsetHeight+'px':'';BB={on:false,h:0};if(two)playFit(ebF);if(land||two)tableFocus();tblFit();return;}
  BB.h=Math.max(BB.h,bar.offsetHeight);if(bar.querySelector('.b2'))bar.style.minHeight=BB.h+'px';// zweiter Schritt der Ansage: gleiche Höhe, damit nichts springt
  const g=bar.closest('.game'),hand=g&&g.querySelector('.hand');if(!g||!hand)return;
  const minT=BB.h>innerHeight*.4?110:150;handFit(innerHeight-BB.h-minT-12);// Tisch mind. 110–150 px: bei hoher Ansage-Leiste werden die Karten etwas kleiner
  document.body.style.paddingBottom=BB.h+'px';
  R.style.setProperty('--tblh',Math.max(minT,Math.min(two?1200:400,innerHeight-BB.h-hand.offsetHeight-(two?4:12)))+'px');tblFit();
  if(!BB.on){BB.on=true;TF=null;tableFocus();}}
// Hochformat im Spiel: Tisch, Handkarten und Knopfleiste füllen genau einen Bildschirm. Der Platz für zwei Kartenreihen bleibt bis zum Schluss reserviert, damit der Tisch nicht springt.
const TACT=66;
const gdH=()=>{const e=$('g-guide');return e&&!e.hidden&&e.getClientRects().length?e.offsetHeight+6:0;};
function playFit(end){const g=[...document.querySelectorAll('.game')].find(x=>x.getClientRects().length),hand=g&&g.querySelector('.hand');if(!hand)return;
  if(end){document.documentElement.style.setProperty('--tblh','150px');return;}
  const n=hand.children.length,maxH=innerHeight-TACT-222-gdH();handFit(maxH);const d=handDim(8,hand.clientWidth||g.clientWidth,maxH),h2=Math.round(d.w*1.5)+d.sy;hand.style.setProperty('--hth',h2+'px');
  if(n&&n<=4)[...hand.children].forEach(c=>c.style.setProperty('--y',Math.round(d.sy/2)+'px'));
  document.documentElement.style.setProperty('--tblh',Math.max(200,innerHeight-TACT-h2-16-gdH())+'px');}
// Größe und Lage der Stichkarten passend zum Tisch
function tblFit(){const T=[...document.querySelectorAll('.game .tbl')].find(x=>x.getClientRects().length);if(!T)return;const H=T.clientHeight,W=T.clientWidth,land=matchMedia(LANDQ).matches,two=matchMedia(TWOQ).matches,cp=(document.body.classList.contains('bbon')||document.body.classList.contains('ebon'))&&H<250;let w,cy,top2=false;
  if(land){const hh=parseFloat(T.closest('.game').style.getPropertyValue('--hh'))||120,free=H-hh;w=Math.min((free-50)/1.62,(W-262)/3.4,118);cy=46+w*.81;}
  else{// Der Spieler gegenüber sitzt oben in der Mitte. Kostet das zu viel Kartengröße, rückt er nach links oben.
    const t0=two?50:56,calc=top=>{const A=H-top-10;return[Math.min((W-(two?136:300))/2.72,(A-4)/2.74,two?124:122),top+A/2];};let r=calc(t0+(two?46:52)),o=calc(t0);top2=!cp&&(r[0]>=o[0]*.86||r[0]>=(two?78:96));if(!top2)r=o;[w,cy]=r;}
  T.style.setProperty('--cw',Math.max(40,Math.round(w))+'px');T.style.setProperty('--cy',Math.round(cy)+'px');T.classList.toggle('cp',cp);T.classList.toggle('rt',top2);T.classList.toggle('sm',!cp&&two&&H<330);}
// Handkarten am Handy. Hochformat: zwei Reihen ohne Überlappung (maxH = Platz für die Hand). Querformat: großer Fächer, unten angeschnitten.
const LANDQ='(orientation:landscape) and (max-height:520px)',TWOQ='(orientation:portrait) and (max-width:620px)';
// Kartengröße aus den Einstellungen (LS sk-csize): Größer als „Normal“ heißt, dass sich die Karten etwas überlappen.
const CSIZE={klein:.8,normal:1,gross:1.2,riesig:1.4},CSN={klein:'Klein',normal:'Normal',gross:'Groß',riesig:'Sehr groß'};let csize=LS.get('sk-csize','normal');if(!CSIZE[csize])csize='normal';
// Maße der Hand: w Kartenbreite, sx/sy Abstand zur nächsten Karte/Reihe, cols Karten pro Reihe
function handDim(n,W,maxH){const k=CSIZE[csize];
  if(matchMedia(TWOQ).matches){const cols=n>8?5:n>4?Math.ceil(n/2):Math.max(n,1),rows=n>4?2:1,c4=Math.max(4,cols),q=Math.floor((W-5*(c4-1))/c4);
    let w=Math.round(q*k);const sy0=Math.round(q*1.5+5);
    if(maxH){const H=maxH-14;w=Math.max(48,Math.min(w,Math.floor((rows>1?Math.max((H-5)/2,H-sy0):H)/1.5)));}
    return{mode:'two',w,cols,rows,sx:Math.min(w+5,Math.floor((W-w)/Math.max(1,c4-1))),sy:Math.min(Math.round(w*1.5+5),sy0)};}
  if(matchMedia(LANDQ).matches){const H=innerHeight,span=W-250;let w=Math.min(140,H*.37,span/3.6);w=Math.round(Math.min(w*k,Math.max(w,span-266)));
    return{mode:'fan',w,hh:Math.round(Math.min(w*.98,Math.max(H*.4,Math.min(140,H*.37)*.98))),sx:Math.min((span-w)/Math.max(1,n-1),w*.62)};}
  const base=Math.max(50,Math.min(88,innerWidth*.105)),w=Math.round(base*k);return{mode:'row',w,sx:Math.min(w-Math.max(4,Math.min(14,innerWidth*.012)),(W-w)/Math.max(1,n-1))};}
function handFit(maxH){const hand=[...document.querySelectorAll('.game .hand')].find(h=>h.getClientRects().length);if(!hand)return;
  const c=[...hand.children],n=c.length,S=hand.style,g=hand.closest('.game'),W=hand.clientWidth||g.clientWidth,d=handDim(n,matchMedia(LANDQ).matches?g.clientWidth:W,maxH);
  S.setProperty('--hw',d.w+'px');
  if(d.mode==='two'){S.setProperty('--hth',(n?Math.round(d.w*1.5)+(d.rows-1)*d.sy:0)+'px');
    c.forEach((e,i)=>{const r=Math.floor(i/d.cols),m=r?n-d.cols:Math.min(n,d.cols),x0=(W-d.w-(m-1)*d.sx)/2;e.style.setProperty('--x',Math.round(x0+(i-r*d.cols)*d.sx)+'px');e.style.setProperty('--y',r*d.sy+'px');});}
  else if(d.mode==='fan'){const H=innerHeight,free=H-d.hh-46;S.setProperty('--hs',d.sx.toFixed(1)+'px');
    g.style.setProperty('--gh',H+'px');g.style.setProperty('--hh',d.hh+'px');g.style.setProperty('--sw',Math.round(Math.min(96,free*.44))+'px');g.style.setProperty('--sy',Math.round(46+free*.42)+'px');
    c.forEach((e,i)=>e.style.setProperty('--t',i-(n-1)/2));}
  else{S.setProperty('--ho',(d.sx-d.w).toFixed(1)+'px');// Tisch so hoch, dass die Hand darunter noch ins Bild passt
    const T=Math.round(Math.min(Math.max(380,Math.min(520,innerWidth*.5)),Math.max(380,innerHeight-130-d.w*1.5)));g.style.setProperty('--dt',T+'px');g.style.setProperty('--ds',Math.round(Math.min(100,(T/2-50)/1.62))+'px');}}
// Querformat: Tisch füllt den Bildschirm. Knöpfe liegen auf dem Tisch, alles andere (Erklärung, Auswertung, Einstellungen) in einer Klappe rechts.
const DW={open:false,end:false};
function sideFit(){const side=[...document.querySelectorAll('.game .side')].find(x=>x.getClientRects().length);if(!side)return;const land=matchMedia(LANDQ).matches,pl=!land&&matchMedia(TWOQ).matches&&!side.querySelector('.bidbar,.endbar');side.classList.toggle('pl',pl);if(!land&&!pl){side.classList.remove('dwopen');if(side.querySelector('.bidbar'))DW.open=DW.end=false;return;}
  let d=side.querySelector('.drawer');
  if(!d){d=document.createElement('div');d.className='drawer';const end=!!side.querySelector('.endbar'),row=side.querySelector('#bLast,#oLast');if(row&&!end){row.parentElement.classList.add('tact');const nb=side.querySelector('.tact #bNew,.tact #bBack');if(nb){const w=document.createElement('div');w.className='row';w.append(nb);side.append(w);}}
    [...side.childNodes].forEach(x=>{if(x.nodeType!==1||!x.matches('.bidbar,.kbtn,.tact'))d.append(x);});
    const X=document.createElement('button');X.className='btn dwx';X.dataset.dw='0';X.textContent='✕ Schließen';const M=document.createElement('button');M.className='btn dwm';M.dataset.dw='menu';M.textContent='☰ Menü';const hd=document.createElement('div');hd.className='dwhd';hd.append(M,X);d.prepend(hd);side.append(d);const tb=side.querySelector('.bidbar .bbtip');if(tb)side.append(tb);
    const b=document.createElement('button');b.dataset.dw='1';const co=d.querySelector('.coach'),v=co&&co.querySelector('.c-ok,.c-near,.c-bad'),k=side.id==='g-side'&&!end&&!side.querySelector('.bidbar');
    b.className='btn dwb'+(k&&v?(v.matches('.c-ok')?' good':v.matches('.c-near')?' ok':' bad'):'');
    b.innerHTML=end?'Ergebnis':d.querySelector('.know')?'Wissenskarte':k&&v?`${v.matches('.c-ok')?'✓ Gut':v.matches('.c-near')?'Knapp':'✗ Kostet'}<small>Warum?</small>`:k&&G&&G.tip?'Tipp<small>Warum?</small>':'Mehr';(side.querySelector('.tact')||side).append(b);const kb=side.querySelector('.kbtn'),ta=side.querySelector('.tact');if(kb&&ta)ta.insertBefore(kb,b);
    if(end&&!DW.end)DW.open=true;if(!end&&DW.end)DW.open=false;DW.end=end;}
  side.classList.toggle('dwopen',DW.open);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dw]');if(b){DW.open=b.dataset.dw==='1';if(b.dataset.dw==='menu')menuOpen(b);}else if(DW.open&&e.target.closest('.game .tbl'))DW.open=false;else return;sideFit();});
addEventListener('hashchange',()=>{DW.open=DW.end=false;TF=null;});
// Querformat am Handy: einmal pro Spielansicht direkt an den Tisch scrollen (Kopfleiste bleibt oben erreichbar).
var TF=null;function tableFocus(){const g=[...document.querySelectorAll('.game')].find(x=>x.getClientRects().length),v=g&&g.closest('.view').id;if(!g||TF)return;TF=v;requestAnimationFrame(()=>{const x=[...document.querySelectorAll('.game')].find(x=>x.getClientRects().length);const k=document.querySelector('.top'),o=getComputedStyle(k).position==='sticky'?k.offsetHeight+8:0;if(x)window.scrollTo({top:x.getBoundingClientRect().top+scrollY-o});});}
addEventListener('resize',()=>{BB.h=0;TF=null;BB.on=false;bidbarFit();});
const tarif=()=>{const c=LS.get('sk-tblcfg',null),t=c&&c.t||{};return{sau:+t.sau||10,solo:+t.solo||50,sch:+t.sch||10};};
function kontraLine(K,names){return K&&K.k?`<div class="kline">${K.by.map((s,i)=>`${esc(names[s])}: <b>${KONTRA_TXT[i+1]}!</b>`).join(' · ')} – zählt ${K.k===1?'doppelt':'vierfach'}</div>`:'';}
function kontraBtn(K,can,id){if(!K||!can)return'';return `<button class="btn kbtn" id="${id}">${K.k?'Retour!':'Kontra!'}</button><div class="k">${K.k?'Die Gegner haben Kontra gegeben. Mit „Retour“ verdoppelst du nochmal.':'Glaubst du, die Spieler-Partei verliert? Mit „Kontra“ zählt das Spiel doppelt.'} Geht nur, bis du deine erste Karte spielst.</div>`;}
function abrechnung(st,K,me,X){const g=st.game,r=result(st),T=tarif(),base=gameBase(g,T),parts=[[gameName(g),base]];if(r.schneider)parts.push(['Schneider',T.sch]);if(r.schwarz)parts.push(['Schwarz',T.sch]);const lf=X&&X.lauf?laufende(st):0;if(lf)parts.push([lf+' Laufende',lf*T.sch]);
  let amt=parts.reduce((a,p)=>a+p[1],0);const tf=g.tout?2:1,f=K?2**K.k:1;const tot=amt*tf*f,pt=onPT(st,me),mine=!soloType(g)?(pt===r.win?tot:-tot):(me===g.player?(r.win?3*tot:-3*tot):(r.win?-tot:tot));
  return `<table class="brk">${parts.map(p=>`<tr><td>${p[0]}</td><td>${p[1]}</td></tr>`).join('')}${tf>1?`<tr><td>Tout (×2)</td><td>${amt*2}</td></tr>`:''}${f>1?`<tr><td>${KONTRA_TXT[K.k]} (×${f})</td><td>${tot}</td></tr>`:''}<tr><td><b>Für dich${soloType(g)&&me===g.player?` (3 × ${tot})`:''}</b></td><td><b class="${mine>=0?'c-ok':'c-bad'}">${mine>0?'+':''}${mine}</b></td></tr></table><div class="k">Tarif wie am Online-Tisch eingestellt (Sauspiel ${T.sau}, Solo ${T.solo}, Schneider/Schwarz +${T.sch}).</div>`;}
/* Geführtes Spiel (Lernpfad): vor jeder eigenen Karte steht am Tisch, worauf es ankommt */
// Vorschlag, den die Bewertung danach auch als richtig zählt (gleiche Durchrechnung wie in userPlay)
function guideCard(st,L){const n=st.played.length;if(G.gc&&G.gc.st===st&&G.gc.n===n)return G.gc;let b=botChoice(st);
  if(L.length>1){const ev=evaluate(st,100,(G.seed+n)>>>0),r=rate(ev,b.c);if(r&&r!=='ok')b={c:ev[0].c,why:'Durchgerechnet bringt diese Karte hier am meisten.'};}
  return G.gc={st,n,c:b.c,why:b.why};}
function guideTxt(st){const g=st.game,sh=G.show;if(G.ended)return'';
  if(sh&&!sh.peek){const t={cards:sh.cards,winner:sh.w};return `${sh.w===0?'Du bekommst den Stich.':esc(BOTN[sh.w])+' bekommt den Stich.'} ${esc(lpStichWhy(t,g))}`;}
  if(st.turn!==0||G.busy)return st.trick.length?`${esc(BOTN[st.trick[0].s])} ${st.trick[0].s?'spielt':'spielst'} ${cat(st.trick[0].c,g)===4?'Trumpf':SN[cat(st.trick[0].c,g)]} aus. Schau, was die anderen dazugeben.`.replace('Du spielst','Du spielst'):'Gleich geht’s weiter.';
  const L=legal(st,0),b=guideCard(st,L);let a;
  if(!st.trick.length)a='Du spielst aus.';else{const lc=cat(st.trick[0].c,g),n=lc===4?'Trumpf':SN[lc],has=st.hands[0].some(c=>cat(c,g)===lc);a=`${n} ist gefragt, ${has?(lc===4?'du musst Trumpf zugeben.':'du musst bedienen.'):'du hast keinen'+(lc===4?' ':' ')+n+' und bist frei.'}`;if(!has&&lc!==4)a=`${n} ist gefragt. Das hast du nicht, also bist du frei.`;if(!has&&lc===4)a='Trumpf ist gefragt. Du hast keinen, also bist du frei.';}
  return L.length===1?`${a} Nur <b>${esc(cardName(L[0]))}</b> geht.`:`${a} ${b.why} <b>Vorschlag: ${esc(cardName(b.c))}</b>`;}
function headLabel(){if(G.mode==='tag')return `Tagesaufgabe · ${dayTxt(G.key)}`;if(G.mode==='training'&&G.re)return 'Freies Training · Wiederholung';if(G.mode==='training')return 'Freies Training';if(G.mode==='lern')return `Lernpfad · Level ${G.key} · ${G.title}`;if(G.kind==='advent')return `Türchen ${G.key}${G.scored?'':' · Übung ohne Wertung'}`;return `Level ${G.key}${G.kind==='chk'?' kurz':''} · ${G.title}${G.scored?'':' · Übung ohne Wertung'}`;}
function sideHTML(){const st=G.st;
  if(G.hz&&!st)return `<div class="k">Freies Training</div>`+hzHTML();
  if(G.mode==='training'&&G.bidding){const tip=botBid(G.hands[0]);
    const sh=LS.get('sk-short',false);
    const tipTxt=G.bidTip?`<div class="coach good"><b>Tipp:</b> ${tip?'Mit diesem Blatt würde ich '+gameName(tip)+' spielen.':'Das Blatt ist eher schwach – „weiter“ ist vernünftig.'}</div>`:'';
    return `<div class="k">Freies Training</div><h3>Ansage</h3><div class="coach info">${G.fb?G.fb+'<br>':''}${G.leader===0?'Du kommst':BOTN[G.leader]+' kommt'} raus. Sagen alle „weiter“, wird geramscht.${G.au.anns.length?'<br>'+auListHTML(G.au,BOTN):''}</div><div class="bidbar">${tipTxt}${G.au.turn===0?auButtonsHTML(G.au,G.hands[0],BOTN):`<div class="k bbwait">${esc(BOTN[G.au.turn])} überlegt …</div>`}${G.bidTip?'':'<button class="btn bbtip" id="bBidTip">Tipp zum Ansagen</button>'}</div><div class="k" style="margin-top:6px">Blatt (gibt neu):</div><div class="row" role="group" aria-label="Blatt"><button class="btn ${sh?'':'pri'}" data-deck="0" style="flex:1">Langes Blatt</button><button class="btn ${sh?'pri':''}" data-deck="1" style="flex:1">Kurzes Blatt</button></div><div class="k" style="margin-top:6px">Stärke der Bots:</div><div class="row" role="group" aria-label="Stärke der Bots">${Object.keys(BOT_LEVELS).map(k=>`<button class="btn ${k===botLv?'pri':''}" data-bt="${k}" aria-pressed="${k===botLv}" style="flex:1">${BOT_LEVELS[k]}</button>`).join('')}</div>${xtraHTML('xTr',XTRA)}`;}
  const head=`<div class="k">${esc(headLabel())}${G.mode==='training'&&st&&st.nt<8?' · kurzes Blatt':''}</div>`;if(G.ended)return head+knowHTML()+endHTML();
  const g=st.game,knows=g.type!=='sau'||st.revealed||st.holder===0,myT=knows?teamPts(st,0):st.pts[0],ram=g.type==='ramsch';
  let info='';if(g.type==='sau'&&st.holder===0&&g.player!==0)info=`<div class="k">Du hast die ${SN[g.called]}-Sau – du spielst heimlich mit ${BOTN[g.player]}.</div>`;
  const coach=G.tip?`<b>Tipp:</b> ${esc(cardName(G.tip.best))}. ${G.tip.why}${evList(G.tip.ev,-1)}`:(G.fb||(st.turn===0?'Du bist dran.':'Die anderen sind dran …'));
  const can=!G.busy&&st.turn===0;
  return `${head}<h3>${esc(gameName(g))}</h3>${info}${kontraLine(G.kontra,BOTN)}${kontraBtn(G.kontra,!!G.kontra&&!G.busy&&kontraCan(st,0,G.kontra.k),'bKontra')}<div class="k">${ram?'Deine Augen (wenig ist gut!)':knows?'Augen deiner Partei':'Deine Augen (Partner noch unbekannt)'}: <b style="color:var(--ink)">${myT}</b></div>
  <div class="coach ${G.tip?'info':G.fbc||''}">${coach}</div>
  ${knowHTML()}${G.mode==='training'&&!G.ended&&lastOwn(st)>=0?`<button class="btn" id="bUndo" ${can?'':'disabled'}>Zug zurücknehmen</button>`:''}${goneHTML(st)}
  <div class="row">${noTips()?'':`<button class="btn" id="bTip" ${can?'':'disabled'}>Tipp</button>`}<button class="btn" id="bLast" ${st.tricks.length&&!G.busy?'':'disabled'}>Letzter Stich</button>${G.mode==='training'?'<button class="btn" id="bNew">Neu geben</button>':`<button class="btn" id="bBack">${G.kind==='advent'?'Zum Kalender':G.mode==='lern'?'Zur Karte':G.mode==='tag'?'Zur Aufgabe':'Zur Übersicht'}</button>`}</div>`;}
/* Welche Trümpfe sind schon weg? Zugeklappt, solange man es nicht aufmacht. */
let goneOpen=false;
function goneHTML(st){if(noTips())return'';const g=st.game,T=knowInGame(st).filter(c=>isTrump(c,g)).sort((a,b)=>strength(b,g)-strength(a,g));if(!T.length)return'';const gone=T.filter(c=>st.played.includes(c)).length,mine=T.filter(c=>st.hands[0].includes(c)).length,out=T.length-gone-mine;
  return `<details class="gone"${goneOpen?' open':''}><summary>Welche Trümpfe sind schon weg?</summary><div class="k">${gone} gefallen, ${mine} auf deiner Hand, <b>${out}</b> noch bei den anderen.</div><div class="mini">${T.map(c=>cardHTML(c,st.played.includes(c)?'weg':st.hands[0].includes(c)?'mein':'','div')).join('')}</div><div class="k">Blass: schon gefallen. Gelber Rand: deine.</div></details>`;}
/* Blatt verschicken: Der Link enthält nur Kartennummern, Spiel und das eigene Ergebnis. Wer ihn öffnet, spielt genau dieselben Karten. */
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef';
function blattLink(){const st=G.st,g=st.game,hs=G.hands.map(h=>h.map(c=>B64[c]).join('')).join(''),t=g.type==='ramsch'?st.pts[0]:teamPts(st,0);
  return location.origin+location.pathname+'?blatt='+[hs,G.leader,g.type,g.trump,g.called===undefined?'':g.called,g.player,g.tout?1:0,t,isWin(st,0)?1:0,encodeURIComponent(myName||'').replace(/[.!~*'()]/g,'')].join('.')+'#start';}
const blattOK=()=>G.mode==='training'&&G.st&&G.ended&&!G.hz&&G.st.game.type!=='hochzeit';
function blattRead(q){const m=/[?&]blatt=([^&]+)/.exec(q);if(!m)return null;const a=m[1].split('.');if(a.length<9)return null;const cs=[...a[0]].map(x=>B64.indexOf(x));if(![24,32].includes(cs.length)||cs.includes(-1)||new Set(cs).size!==cs.length||(cs.length===24&&cs.some(c=>(c&7)>5)))return null;
  const n=cs.length/4,hands=[0,1,2,3].map(i=>cs.slice(i*n,i*n+n)),g={type:a[2],trump:+a[3],player:+a[5]};if(a[4]!=='')g.called=+a[4];if(a[6]==='1')g.tout=true;
  if(!['sau','solo','wenz','geier','ramsch','bettel','fwenz','fgeier'].includes(g.type)||![-1,0,1,2,3].includes(g.trump)||![-1,0,1,2,3].includes(g.player)||(g.player<0)!==(g.type==='ramsch')||![0,1,2,3].includes(+a[1]))return null;
  if(['solo','fwenz','fgeier'].includes(g.type)&&g.trump<0)return null;
  if(g.type==='sau'&&(![0,1,3].includes(g.called)||hands[g.player].includes(g.called*8)))return null;
  let nm='';try{nm=decodeURIComponent(a[9]||'').replace(/[<>&"']/g,'').slice(0,24);}catch(e){}
  return{hands,g,leader:+a[1],tp:Math.max(0,Math.min(120,+a[7]||0)),win:a[8]==='1',nm};}
function blattStart(B){clearTimeout(timer);G={mode:'training',seed:hashStr(B.hands.join()),hands:B.hands,leader:B.leader,st:newState(B.hands,B.g,B.leader),dec:[],bidding:false,ended:false,kontra:{k:0,by:[]},x:null,from:B,fb:`${B.nm?`<b>${esc(B.nm)}</b> schickt dir ein Blatt.`:'Jemand schickt dir ein Blatt.'} ${B.g.player===0?`Du spielst ${gameName(B.g)}.`:B.g.type==='ramsch'?'Es wird geramscht.':`${BOTN[B.g.player]} spielt ${gameName(B.g)}.`} Schaffst du mehr?`,fbc:'info'};
  if(location.hash==='#spiel')route();else location.hash='#spiel';step();}
async function blattShare(el){const t=G.st.game.type==='ramsch'?G.st.pts[0]:teamPts(G.st,0),txt=`Schafkopf: ${gameName(G.st.game)}, ich hatte ${t} Augen und habe ${isWin(G.st,0)?'gewonnen':'verloren'}. Gleiche Karten für dich:`,url=blattLink();
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:txt,url});return;}catch(e){if(e&&e.name==='AbortError')return;}}copy(txt+' '+url,el,'Link kopiert. Schick ihn einem Freund.');}
/* Am Ende: alle vier Blätter offen */
function handsHTML(st){const g=st.game,hs=[[],[],[],[]];for(const x of plOrder(st))hs[x.s].push(x.c);
  return `<details class="allh"><summary>Alle vier Blätter ansehen</summary>${hs.map((h,s)=>`<div class="k"><b>${BOTN[s]}</b>${s===g.player?' · Spieler':s===st.holder&&g.type!=='ramsch'?' · Mitspieler':''}</div><div class="mini">${sortHand(h,g).map(c=>cardHTML(c,'','div')).join('')}</div>`).join('')}</details>`;}
function endHTML(){const st=G.st,r=result(st);let h;
  if(r.ramsch){const win=isWin(st,0);h=`<h3>${r.durch===0?'Durchmarsch!':win?'Davongekommen!':'Verloren – du hast die meisten Augen.'}</h3><table class="brk">${[0,1,2,3].map(s=>`<tr><td>${BOTN[s]}${r.loser===s?' <b class="c-bad">verliert</b>':''}${r.durch===s?' <b class="c-ok">Durchmarsch</b>':''}</td><td>${r.pts[s]} Augen · ${r.tricks[s]} Stiche</td></tr>`).join('')}</table>`;}
  else{const tp=teamPts(st,0),me=onPT(st,0),win=me?r.win:!r.win;
  h=`<h3>${win?'Gewonnen!':'Verloren.'}</h3><div class="score">${tp} : ${120-tp}</div><div class="k">${gameName(st.game)} · ${r.schwarz?'Schwarz!':r.schneider?'mit Schneider':'ohne Schneider'}${G.kontra&&G.kontra.k?' · '+KONTRA_TXT[G.kontra.k]:''}</div>${G.mode!=='fixed'&&G.mode!=='tag'?abrechnung(st,G.kontra,0,G.x):''}`;}
  if(G.mode==='fixed'){const s=G.score;h+=`<div class="stars" aria-label="${s.stars} von 3 Sternen">${starsTxt(s.stars)}</div><table class="brk">${s.parts.map(p=>`<tr><td>${p[0]} <span class="mut">${p[1]}</span></td><td>+${p[2]}</td></tr>`).join('')}<tr><td><b>Gesamt</b></td><td><b>${s.pts}</b></td></tr></table>${G.scored?'':'<div class="k">Übung – zählt nicht für die Rangliste.</div>'}`;}
  const dec=G.dec;let eb=sprPref&&!G.sprDone?`<button class="btn spbtn" id="bSpruch">Spruch raushauen!</button>`:'';
  h+=`<div class="k">Auswertung: ${dec.filter(d=>d.r==='ok').length} von ${dec.length} Entscheidungen richtig</div><ul class="dec">${dec.map(d=>`<li><b>Stich ${d.t}:</b> ${esc(cardName(d.c))} ${d.r==='ok'?'<span class="c-ok">✓</span>':`– besser ${esc(cardName(d.best))} <span class="${d.r==='near'?'c-near':'c-bad'}">(${d.r==='near'?'knapp':'✗'})</span>`}${d.wc!==undefined?` <span class="mut">${Math.round(d.wc*100)} %${d.r!=='ok'?' statt '+Math.round(d.wb*100)+' %':''}</span>`:''}${d.r!=='ok'&&d.why?`<br><span class="mut">${d.why}</span>`:''}${d.r!=='ok'&&G.mode==='training'?`<br><button class="btn rebtn" data-re="${d.n}">↺ Ab hier nochmal</button>`:''}</li>`).join('')||'<li>Keine echten Entscheidungen in diesem Spiel.</li>'}</ul>${handsHTML(st)}${blattOK()?'<button class="btn shbtn" id="bShare">Dieses Blatt einem Freund schicken</button><div class="msg mut" id="mShare" role="status"></div>':''}`;
  if(G.from){const B=G.from,tp=st.game.type==='ramsch'?st.pts[0]:teamPts(st,0);h=h.replace('</h3>',`</h3><div class="coach info"><b>${esc(B.nm||'Dein Freund')}:</b> ${B.tp} Augen, ${B.win?'gewonnen':'verloren'}. <b>Du:</b> ${tp} Augen, ${isWin(st,0)?'gewonnen':'verloren'}.</div>`);}
  if(G.first){const t0=G.first,tp=st.game.type==='ramsch'?st.pts[0]:teamPts(st,0);h=h.replace('</h3>',`</h3><div class="coach info recmp"><b>Wiederholung.</b> Beim ersten Mal: ${esc(t0.g)}, ${t0.tp} Augen, ${t0.win?'gewonnen':'verloren'}. Jetzt: ${esc(gameName(st.game))}, ${tp} Augen, ${isWin(st,0)?'gewonnen':'verloren'}.</div>`);}
  if(G.mode==='tag')h=h.replace('</h3>','</h3>'+dailyEndHTML());
  if(G.mode==='lern')h+=`<div class="stars" aria-label="${G.score.stars} von 3 Sternen">${starsTxt(G.score.stars)}</div><div class="k">${G.score.stars?'Level geschafft!':'Um das Level zu schaffen, musst du gewinnen. Probier’s nochmal – nimm ruhig Tipps.'}</div>`;
  if(G.mode==='lern')eb+=`<div class="row">${G.score.stars&&G.key<LP.length?'<button class="btn pri" id="bNext">Nächstes Level</button>':''}<button class="btn ${G.score.stars?'':'pri'}" id="bRetry">Nochmal</button><button class="btn" id="bBack">Zur Karte</button></div>`;
  else if(G.mode==='training')eb+=`<div class="row"><button class="btn pri" id="bNew">Nächstes Spiel</button><button class="btn" data-re="0" title="Gleiche Karten, gleiches Spiel">↺ Nochmal</button><button class="btn" data-re="ann" title="Gleiche Karten, neue Ansage">↺ Neu ansagen</button></div>`;
  else if(G.mode==='tag')eb+=`<div class="row"><button class="btn ${G.goalOK?'':'pri'}" id="bRetry">Nochmal</button><button class="btn ${G.goalOK?'pri':''}" id="bBack">Zur Aufgabe</button></div>`;
  else if(G.kind==='advent')eb+=`<div class="row"><button class="btn pri" id="bBack">Zum Kalender</button><button class="btn" id="bRetry">Nochmal üben</button><button class="btn" id="bRank">Rangliste</button></div>`;
  else eb+=`<div class="row">${G.key<50?'<button class="btn pri" id="bNext">Nächstes Level</button>':''}<button class="btn" id="bBack">Zur Übersicht</button><button class="btn" id="bRetry">Nochmal üben</button></div>`;
  return h+`<div class="endbar"><div class="ebsum">${endSum()}</div>${eb}</div>`;}
function endSum(){const st=G.st,r=result(st);if(r.ramsch){const w=isWin(st,0);return `<b class="${w?'c-ok':'c-bad'}">${r.durch===0?'Durchmarsch!':w?'Davongekommen!':'Verloren'}</b> · ${r.pts[0]} Augen`;}
  const tp=teamPts(st,0),me=onPT(st,0),win=me?r.win:!r.win;return `<b class="${win?'c-ok':'c-bad'}">${win?'Gewonnen!':'Verloren.'}</b> ${tp} : ${120-tp}${G.mode==='fixed'?' · '+starsTxt(G.score.stars):G.mode==='tag'?(G.goalOK?' · '+starsTxt(G.stars):' · Ziel verfehlt'):''}`;}
/* Karte ziehen: nach oben auf den Tisch schieben und loslassen spielt sie, sonst springt sie zurück. Antippen geht weiterhin. */
const DR={c:null,until:0};
document.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('.game .hand .card.ok');if(!c||e.button>0||!e.isPrimary||DR.c)return;DR.c=c.dataset.c;DR.el=c;DR.id=e.pointerId;DR.x=e.clientX;DR.y=e.clientY;DR.on=false;DR.dy=0;});
document.addEventListener('pointermove',e=>{if(DR.c===null||e.pointerId!==DR.id)return;const dx=e.clientX-DR.x,dy=e.clientY-DR.y;if(!DR.on&&Math.hypot(dx,dy)<10)return;DR.on=true;DR.dy=dy;if(!DR.el.isConnected)DR.el=document.querySelector(`.game .hand .card[data-c="${DR.c}"]`)||DR.el;
  DR.el.classList.add('drag');DR.el.style.translate=dx+'px '+dy+'px';});
function dragEnd(e){if(DR.c===null||e.pointerId!==DR.id)return;const c=DR.c,on=DR.on,el=DR.el,go=e.type==='pointerup'&&DR.dy<-Math.max(45,el.offsetHeight*.35);DR.c=null;if(!on)return;DR.until=performance.now()+350;
  if(go){const x=document.querySelector(`.game .hand .card[data-c="${c}"]`);if(x)x.click();}
  if(el.isConnected){el.classList.remove('drag');el.style.translate='';}}
document.addEventListener('pointerup',dragEnd);document.addEventListener('pointercancel',dragEnd);
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.game .hand .card');if(!c)return;if(e.isTrusted&&performance.now()<DR.until){e.stopPropagation();e.preventDefault();return;}FX.from={c:c.dataset.c,p:midOf(c)};},true);
$('g-hand').addEventListener('click',e=>{const b=e.target.closest('.card');if(!b||!G)return;if(G.hz&&!G.st&&G.hz.partner===0&&G.hz.give==null){const c=+b.dataset.c;if(c===G.hz.t)return;G.hz.give=c;hzStep();return;}if(G.st)userPlay(+b.dataset.c);});
$('g-side').addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('gone'))goneOpen=e.target.open;},true);
// Zusatz-Spiele gelten sofort, solange noch keiner sein Spiel genannt hat: gleiche Karten, die Ansage beginnt von vorn
function xtraNow(){if(!G||G.mode!=='training'||!G.bidding||G.hz||!G.au||G.au.ph!=='ann')return false;clearTimeout(timer);G.x=xOn(XTRA)?Object.assign({},XTRA):null;G.au=auNew(G.leader,[0]);if(G.x){G.au.x=G.x;G.au.maxRank=G.x.tout?2.5:2;}toutSel=false;bidSel='';auBotsTraining();return true;}
$('g-side').addEventListener('change',e=>{const k=e.target.dataset.x;if(!k)return;XTRA[k]=e.target.checked;LS.set('sk-extra',XTRA);const on=e.target.checked,now=xtraNow();render();xtraMsg(now,k,on);});
function xtraMsg(now,k,on){const m=document.querySelector('#g-side .xmsg');if(m)m.textContent=now?(on?({hochzeit:'Hochzeit ist an. Der Knopf kommt nur, wenn du genau einen Trumpf hast.',lauf:'Laufende zählen jetzt bei der Abrechnung mit.'}[k]||`${X_NAMES[k]} ist an. Tipp auf „I dad spuin“, dann steht es zur Auswahl.`):`${X_NAMES[k]} ist aus.`):`${X_NAMES[k]} ist ab dem nächsten Geben ${on?'an':'aus'}.`;}
$('g-side').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ann){userAnn(b.dataset.ann==='play');return;}
  if(b.dataset.hz!==undefined&&G.hz){hzAnswer(0,b.dataset.hz==='1');return;}
  if(b.dataset.bsel!==undefined){bidSel=b.dataset.bsel;render();return;}
  if(b.dataset.tout!==undefined){toutSel=!toutSel;render();return;}
  if(b.id==='bKnowX'){G.know=null;render();return;}
  if(b.dataset.re==='ann'){rebid();return;}if(b.dataset.re!==undefined){const n=+b.dataset.re;replayFrom(n,n?'Gleiche Karten, gleiche Lage. Diesmal eine andere Karte?':'Gleiche Karten, gleiches Spiel. Was machst du diesmal anders?');return;}
  if(b.id==='bUndo'){undoMove();return;}if(b.id==='bShare'){blattShare($('mShare'));return;}
  if(b.dataset.bt){botLv=b.dataset.bt;LS.set('sk-bot',botLv);render();return;}
  if(b.id==='bKontra'&&G.kontra&&kontraCan(G.st,0,G.kontra.k)){G.kontra.k++;G.kontra.by.push(0);render();return;}
  if(b.dataset.bid){userDecl(parseBid(b.dataset.bid));return;}
  if(b.dataset.deck!==undefined){LS.set('sk-short',b.dataset.deck==='1');const fb=G.fb;newTraining();G.fb=fb;render();return;}if(b.id==='bSpruch'){trainSpruch();return;}if(b.id==='bBidTip'){G.bidTip=true;render();}if(b.id==='bTip')showTip();if(b.id==='bLast')showLast();if(b.id==='bNew'){newTraining();render();}
  if(b.id==='bBack'){clearTimeout(timer);location.hash='#'+(G.kind==='chk'?'challenge':G.kind);}if(b.id==='bRank')location.hash='#rangliste';
  if(G.mode==='tag'){if(b.id==='bRetry')startDaily(G.key);return;}
  if(G.mode==='lern'){if(b.id==='bNext')lpStart(G.key+1);if(b.id==='bRetry')lpStartGame(G.key);return;}
  if(b.id==='bNext')startFixed(G.kind,G.key+1);
  if(b.id==='bRetry'){clearTimeout(timer);const a=fixedGame(G.kind,G.key);
    G={mode:'fixed',kind:G.kind,key:G.key,title:G.title,scored:false,st:newState(a.hands,a.game,a.leader),dec:[],fb:'Übungsrunde: Hier bekommst du nach jedem Zug Feedback.',fbc:'info',ended:false};render();step();}});

/* ---------- Rangliste & Codes ---------- */
const b64e=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
function myEntry(){return{n:myName||'Ich',r:resOf(prog),c:resOf(chp),k:resOf(chk),t:Date.now()};}
/* ---------- Gruppen: eigene Ranglisten, unabhängig von der allgemeinen (Firebase /groups/<code>) ----------
   Lesen darf nur, wer selbst mit einem Eintrag dabei ist; beitreten kann nur, wer den Code oder Link hat (Regeln: firebase/gruppen-regeln.json).
   i = {n: Name, o: Kennung des Gründers}, m/<uid> = Name und Ergebnisse. Codes haben 10 Zeichen, die ersten Gruppen hatten 6. */
const GRP_ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',GRP_MAX=3;
const grpClean=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').split('').filter(c=>GRP_ABC.includes(c)).join('').slice(0,10);
const grpOk=c=>c.length===10||c.length===6;
const grpFmt=c=>c.length===6?c.slice(0,3)+'-'+c.slice(3):c.slice(0,5)+'-'+c.slice(5);
const grpNameClean=s=>String(s||'').replace(/[<>"'`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,30);
let GRP=(LS.get('sk-grp',[])||[]).map(grpClean).filter(grpOk).slice(0,GRP_MAX),grpView=LS.get('sk-grpview','');if(!GRP.includes(grpView))grpView='';
let GRPN=LS.get('sk-grpn',{})||{};// Namen, wie zuletzt vom Server geladen
let GRPT=LS.get('sk-grpt',{})||{};// wann beigetreten (+) oder verlassen (−), damit Verlassen auch mit Spielercode auf allen Geräten gilt
let grpDel=LS.get('sk-grpdel',[])||[];// eigene Einträge, die noch gelöscht werden müssen (war offline)
const GS={};// geladener Stand je Gruppe: {st:'ok'|'err'|'weg', rows, own, at}
let grpEdit='',grpMsg='',grpBusy=false,grpInv=null;
const grpName=c=>GRPN[c]||'Gruppe '+grpFmt(c);
function grpKeep(){LS.set('sk-grp',GRP);LS.set('sk-grpn',GRPN);LS.set('sk-grpt',GRPT);LS.set('sk-grpdel',grpDel);LS.set('sk-grpview',grpView);if(typeof syncPush==='function')syncPush();}
function grpNew(){const a=new Uint8Array(10);crypto.getRandomValues(a);return [...a].map(x=>GRP_ABC[x&31]).join('');}
const grpLink=c=>location.origin+location.pathname+'?gruppe='+c+(GRPN[c]?'&n='+encodeURIComponent(GRPN[c]):'')+'#rangliste';
// Einladungslink: erst fragen, beigetreten wird mit dem Knopf
{const q=new URLSearchParams(location.search);if(q.get('gruppe')){const c=grpClean(q.get('gruppe'));if(GRP.includes(c))grpView=c;else if(grpOk(c))grpInv={c,n:grpNameClean(q.get('n'))};else grpMsg='Der Einladungslink ist nicht vollständig. Lass ihn dir nochmal schicken.';
  try{history.replaceState(null,'',location.pathname+'#rangliste');}catch(e){}}}
async function grpApi(c,path,method,body){if(!await fbAuth())throw 0;
  const r=await fetch(`${FB.db}/groups/${c}${path.replace('$me',LIVE.uid)}.json?auth=${encodeURIComponent(LIVE.tok)}`,{method:method||'GET',body:body===undefined?undefined:JSON.stringify(body)});
  if(!r.ok){if(r.status===401||r.status===403)return false;throw 0;}return method&&method!=='GET'?true:(await r.json())||{};}
// true = gespeichert, false = vom Server abgelehnt (Gruppe gibt es nicht), Fehler = keine Verbindung
async function grpPut(c){const e=myEntry(),b={n:e.n,t:Date.now()};for(const f of ['r','c','k'])if(Object.keys(e[f]).length)b[f]=e[f];
  if(await grpApi(c,'/m/$me','PUT',b))return true;
  if(c.length!==6||!await fbAuth()||!await grpApi(c,'/i','PUT',{n:grpName(c),o:LIVE.uid}))return false;// Gruppe aus der Zeit vor /groups: einmal anlegen
  return grpApi(c,'/m/$me','PUT',b);}
async function grpFetch(c){if(!c)return;let j;try{j=await grpApi(c,'');}catch(e){GS[c]={...GS[c],st:'err'};return grpShow();}
  if(!GRP.includes(c))return;if(!j){GS[c]={st:'weg',rows:[]};return grpShow();}
  const i=j.i||{};if(typeof i.n==='string'&&grpNameClean(i.n)&&GRPN[c]!==grpNameClean(i.n)){GRPN[c]=grpNameClean(i.n);LS.set('sk-grpn',GRPN);}
  GS[c]={st:'ok',own:i.o===LIVE.uid,at:Date.now(),rows:Object.entries(j.m||{}).map(([uid,v])=>({uid,...liveRow(v)}))};grpShow();}
function grpShow(){if($('v-rangliste').classList.contains('on')&&!grpTyping())renderRank();}
const grpTyping=()=>{const a=document.activeElement;return !!(a&&a.closest&&a.closest('#grpBox,#grpInv')&&a.tagName==='INPUT');};// beim Tippen nicht dazwischen neu zeichnen
async function grpErase(){for(const c of [...grpDel]){if(GRP.includes(c)&&myName)continue;
  try{const s=await grpApi(c,'').catch(()=>null);if(!await grpApi(c,'/m/$me','DELETE'))throw 0;
    if(s&&s.i&&s.i.o===LIVE.uid&&!GRP.includes(c)&&Object.keys(s.m||{}).every(u=>u===LIVE.uid))await grpApi(c,'/i','DELETE');// letzter räumt auf
    grpDel=grpDel.filter(x=>x!==c);LS.set('sk-grpdel',grpDel);}catch(e){}}}
async function grpSend(){await grpErase();if(!myName)return;for(const c of [...GRP]){if(!GRP.includes(c))continue;try{if(await grpPut(c)){if(grpDel.includes(c)){grpDel=grpDel.filter(x=>x!==c);LS.set('sk-grpdel',grpDel);}}}catch(e){}}
  if(grpView&&$('v-rangliste').classList.contains('on'))await grpFetch(grpView);}
const liveQ=f=>liveJob=liveJob.then(f,f);// alles, was schreibt, läuft nacheinander
function grpIn(c,n){GRP.push(c);if(n)GRPN[c]=n;GRPT[c]=Date.now();grpDel=grpDel.filter(x=>x!==c);grpView=c;grpKeep();}
async function grpFound(n){const c=grpNew();if(!await fbAuth())throw 0;if(!await grpApi(c,'/i','PUT',{n,o:LIVE.uid})||!await grpPut(c))return 'Gruppen sind gerade nicht verfügbar. Versuch es später nochmal.';
  grpIn(c,n);await grpFetch(c);return `„${n}“ ist gegründet. Schick jetzt den Einladungslink an deine Leute.`;}
async function grpJoin(c,n){if(GRP.includes(c)){grpView=c;await grpFetch(c);return `Du bist schon in „${grpName(c)}“.`;}
  if(c.length===6&&n)GRPN[c]=n;if(!await grpPut(c))return 'Diese Gruppe gibt es nicht (mehr). Stimmt der Code?';
  grpIn(c,n);await grpFetch(c);const me=myName.toLowerCase(),dup=((GS[c]||{}).rows||[]).some(x=>x.uid!==LIVE.uid&&x.n.toLowerCase()===me);
  return `Du bist in „${grpName(c)}“.`+(dup?` Dort heißt schon jemand ${myName}. Bist das nicht du auf einem anderen Gerät, nimm auf der Startseite einen anderen Spitznamen.`:'');}
function grpOut(c){GRP=GRP.filter(x=>x!==c);delete GS[c];GRPT[c]=-Date.now();if(!grpDel.includes(c))grpDel.push(c);if(grpView===c)grpView='';if(grpEdit===c)grpEdit='';}
async function grpLeave(c){const n=grpName(c);grpOut(c);grpKeep();await grpErase();return grpDel.includes(c)?`Du hast „${n}“ verlassen. Dein Eintrag wird gelöscht, sobald du wieder online bist.`:`Du hast „${n}“ verlassen, dein Eintrag dort ist gelöscht.`;}
// f läuft hinter anderen Schreibvorgängen; solange sind die Knöpfe gesperrt
async function grpDo(f,wait){if(grpBusy)return;grpBusy=true;grpMsg=wait;renderRank();await liveQ(async()=>{try{grpMsg=await f();}catch(e){grpMsg='Gerade keine Verbindung zum Server. Versuch es gleich nochmal.';}});grpBusy=false;renderRank();}
// Name direkt hier eintragen, wenn noch keiner da ist
function grpMe(id){const i=$(id);if(i){const v=i.value.trim().slice(0,24);if(v){myName=v;LS.set('sk-name',v);for(const x of ['nm','oName'])$(x).value=v;}}
  if(myName)return true;grpMsg='Trag zuerst deinen Namen ein, ein Spitzname reicht.';return false;}
const grpMeHTML=id=>myName?'':`<input id="${id}" class="grpme" placeholder="Dein Spitzname" maxlength="24" aria-label="Dein Spitzname" autocomplete="nickname">`;
function renderGrp(){const off=grpBusy?' disabled':'',v=id=>{const x=$(id);return x?esc(x.value):'';},nm=v('grpNm'),cd=v('grpIn');
  $('grpSel').innerHTML=`<button class="chip ${grpView?'':'on'}" data-gv="" aria-pressed="${!grpView}">Allgemein</button>${GRP.map(c=>`<button class="chip ${grpView===c?'on':''}" data-gv="${c}" aria-pressed="${grpView===c}">${esc(grpName(c))}</button>`).join('')}${GRP.length<GRP_MAX?'<button class="chip" data-gv="+">+ Gruppe</button>':''}`;
  $('liveRow').hidden=!!grpView;
  $('grpInv').hidden=!grpInv;$('grpInv').innerHTML=grpInv?`<h3>Einladung: ${esc(grpInv.n||'Gruppe '+grpFmt(grpInv.c))}</h3><p>Wenn du beitrittst, sehen die Leute in dieser Gruppe deinen Namen und deine Ergebnisse. In der allgemeinen Rangliste bist du damit nicht. Unter 16? Frag erst deine Eltern.</p>
    ${GRP.length>=GRP_MAX?`<p><b>Du bist schon in ${GRP_MAX} Gruppen.</b> Verlass erst eine, dann kannst du beitreten.</p>`:''}<div class="row">${grpMeHTML('grpMe2')}<button class="btn pri" data-gi="1"${GRP.length>=GRP_MAX?' disabled':off}>Beitreten</button><button class="btn" data-gi="0"${off}>Nein, danke</button></div><div class="msg" role="status">${esc(grpMsg)}</div>`:'';
  $('grpBox').innerHTML=`<p class="mut" style="margin-top:0">Eigene Ranglisten nur für Leute, die ihr einladet. Andere können sie nicht sehen. Du kannst in bis zu ${GRP_MAX} Gruppen sein.</p>
    ${GRP.map(c=>{const g=GS[c]||{};return `<div class="grpitem"><div class="grphd"><b class="grpnm">${esc(grpName(c))}</b><span class="mut">Code ${grpFmt(c)}</span></div>
      ${grpEdit===c?`<div class="row"><input id="grpRen" value="${esc(GRPN[c]||'')}" maxlength="30" aria-label="Name der Gruppe" style="flex:1 1 160px"><button class="btn pri" data-gs="${c}"${off}>Speichern</button></div>`
      :`<div class="row"><button class="btn pri" data-gl="${c}">Einladungslink kopieren</button>${g.own?`<button class="btn" data-ge="${c}"${off}>Umbenennen</button>`:''}<button class="btn" data-gx="${c}"${off}>Verlassen</button></div>`}</div>`;}).join('')}
    ${GRP.length<GRP_MAX?`${!grpInv&&!myName?`<div class="row" style="margin-top:12px">${grpMeHTML('grpMe')}</div>`:''}
    <div class="row" style="margin-top:12px"><input id="grpNm" value="${nm}" placeholder="Name, z. B. Klasse 7b" maxlength="30" aria-label="Name der neuen Gruppe" autocomplete="off" style="flex:1 1 160px"><button class="btn ${GRP.length?'':'pri'}" id="grpNewB"${off}>Gruppe gründen</button></div>
    <div class="row" style="margin-top:10px"><input id="grpIn" value="${cd}" placeholder="Code, z. B. ABCDE-23456" aria-label="Gruppen-Code" autocomplete="off" style="flex:1 1 160px"><button class="btn" id="grpJoin"${off}>Beitreten</button></div>`:''}
    <div class="msg" id="grpMsg" role="status">${esc(grpInv?'':grpMsg)}</div>${GRP.length&&!myName?'<p class="k" style="margin:8px 0 0">Ohne Namen stehst du in keiner Gruppe. Trag ihn auf der <a href="#start">Startseite</a> ein.</p>':''}`;}
$('grpSel').addEventListener('click',e=>{const b=e.target.closest('[data-gv]');if(!b)return;if(b.dataset.gv==='+'){$('grpPanel').scrollIntoView({behavior:'smooth'});const i=$(myName?'grpNm':'grpMe')||$('grpNm');if(i)i.focus({preventScroll:true});return;}
  grpView=b.dataset.gv;grpMsg='';LS.set('sk-grpview',grpView);renderRank();if(grpView)liveQ(()=>grpFetch(grpView));});
$('grpInv').addEventListener('click',e=>{const b=e.target.closest('[data-gi]');if(!b||!grpInv)return;if(b.dataset.gi==='0'){grpInv=null;grpMsg='';renderRank();return;}
  if(!grpMe('grpMe2')){renderRank();$('grpMe2').focus();return;}const {c,n}=grpInv;grpDo(async()=>{const m=await grpJoin(c,n);if(GRP.includes(c))grpInv=null;return m;},'Du trittst bei …');});
$('grpBox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||grpBusy)return;grpMsg='';const d=b.dataset;
  if(b.id==='grpNewB'){const n=grpNameClean($('grpNm').value);if(!grpMe('grpMe')){renderRank();return;}if(!n){grpMsg='Gib deiner Gruppe zuerst einen Namen.';renderRank();$('grpNm').focus();return;}
    $('grpNm').value='';grpDo(()=>grpFound(n),'Gruppe wird gegründet …');return;}
  if(b.id==='grpJoin'){const c=grpClean($('grpIn').value);if(!grpMe('grpMe')){renderRank();return;}if(!grpOk(c)){grpMsg='Der Gruppen-Code hat 10 Zeichen, z. B. ABCDE-23456.';renderRank();return;}
    grpDo(async()=>{const m=await grpJoin(c);if(GRP.includes(c)&&$('grpIn'))$('grpIn').value='';return m;},'Du trittst bei …');return;}
  if(d.gx){grpDo(()=>grpLeave(d.gx),'Dein Eintrag wird gelöscht …');return;}
  if(d.ge){grpEdit=d.ge;renderRank();const i=$('grpRen');if(i)i.focus();return;}
  if(d.gs){const c=d.gs,n=grpNameClean($('grpRen').value);if(!n){grpMsg='Der Name darf nicht leer sein.';renderRank();return;}
    grpDo(async()=>{if(!await grpApi(c,'/i','PUT',{n,o:LIVE.uid}))return 'Umbenennen kann nur, wer die Gruppe gegründet hat.';GRPN[c]=n;grpEdit='';grpKeep();return `Heißt jetzt für alle „${n}“.`;},'Wird gespeichert …');return;}
  if(d.gl)copy(`Spiel mit in unserer Schafkopf-Gruppe „${grpName(d.gl)}“: ${grpLink(d.gl)}`,$('grpMsg'),'Link kopiert. Jetzt an deine Leute schicken.');});
for(const id of ['grpBox','grpInv'])$(id).addEventListener('keydown',e=>{if(e.key!=='Enter')return;const m={grpRen:'[data-gs]',grpNm:'#grpNewB',grpIn:'#grpJoin',grpMe2:'[data-gi="1"]'}[e.target.id];if(m){const b=$(id).querySelector(m);if(b)b.click();}});
function makeCode(list){return 'SK2.'+b64e(JSON.stringify({p:list.map(e=>[e.n,e.r,e.t,e.c||{},e.k||{}])}));}
function cleanRes(r,max){const o={};for(const k in r||{}){const d=+k;if(d>=1&&d<=max&&Array.isArray(r[k]))o[d]=[Math.max(0,Math.min(400,+r[k][0]||0)),Math.max(0,Math.min(3,+r[k][1]||0))];}return o;}
function parseCode(s){const m=(s||'').trim().match(/SK[12]\.[A-Za-z0-9_-]+/);if(!m)throw 0;const o=JSON.parse(b64d(m[0].slice(4)));
  return o.p.map(([n,r,t,c,k])=>({n:String(n).slice(0,24),r:cleanRes(r,24),c:cleanRes(c,50),k:cleanRes(k,50),t:+t||0}));}
function allEntries(){const me=myEntry(),key=me.n.toLowerCase(),list=[{...me,mine:true}],seen=new Set([key]);
  const src=typeof LIVE==='undefined'?null:grpView?(GS[grpView]||{}).rows:LIVE.rows,live=src?src.filter(x=>x.uid!==LIVE.uid).sort((a,b)=>b.t-a.t):[];
  for(const x of live){const k=x.n.toLowerCase();if(seen.has(k))continue;seen.add(k);list.push({...x,live:true});}
  if(!grpView)for(const k in friends)if(!seen.has(k)){seen.add(k);list.push({...friends[k],c:friends[k].c||{},k:friends[k].k||{}});}return list;}
function rows(){const f=rankTab==='a'?'r':rankTab==='k'?'k':'c';return allEntries().map(e=>({...e,res:e[f]||{},...totals(e[f]||{})})).filter(e=>rankTab!=='k'||e.d||e.mine).sort((a,b)=>b.p-a.p||b.s-a.s);}
function renderRank(){if(typeof liveStatusHTML==='function')$('liveStat').innerHTML=liveStatusHTML();renderGrp();
  document.querySelectorAll('#rankTabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===rankTab));
  const n=rankTab==='a'?24:50,unit=rankTab==='a'?'Türchen':'Level';
  $('rtb').innerHTML=rows().map((e,i)=>`<tr class="${e.mine?'mine':''}"><td class="pl">${i+1}.</td><td><b>${esc(e.n)}</b>${e.mine?' <span class="mut">(du)</span>':''}<div class="mut" style="font-size:13px">${e.d} ${unit}</div></td><td class="hide"><div class="strip" style="--n:${n}">${Array.from({length:n},(_,k)=>{const v=e.res[k+1];return `<i class="${v?['a','a','b','c'][v[1]]:''}"></i>`;}).join('')}</div></td><td class="n">${e.s} ★</td><td class="n"><b>${e.p}</b></td></tr>`).join('');
  $('rtNote').textContent=grpView&&(GS[grpView]||{}).st==='ok'&&GS[grpView].rows.every(x=>x.uid===LIVE.uid)?'Noch bist du allein hier. Schick den Einladungslink an deine Leute.':'';
  $('myCode').textContent=makeCode([myEntry()]);
  $('frl').innerHTML=Object.keys(friends).map(k=>`<li><span>${esc(friends[k].n)}</span><button data-del="${esc(k)}">entfernen</button></li>`).join('');}
$('rankTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){rankTab=b.dataset.tab;renderRank();}});
async function copy(txt,el,ok){try{await navigator.clipboard.writeText(txt);el.textContent=ok;}catch(e){el.textContent='Kopieren ging nicht – markier den Text und kopier ihn von Hand.';}}
$('bCopy').addEventListener('click',()=>{if(!myName){$('mCopy').textContent='Trag zuerst auf der Startseite deinen Namen ein.';return;}
  const a=totals(resOf(prog)),c=totals(resOf(chp)),ck=totals(resOf(chk));copy(`Mein Schafkopf-Stand: ${a.d?`Adventskalender ${a.p} Punkte (${a.s} ★), `:''}Challenge lang ${c.p} Punkte (${c.s} ★)${ck.d?`, Challenge kurz ${ck.p} Punkte (${ck.s} ★)`:''}.\nMein Code: ${makeCode([myEntry()])}`,$('mCopy'),'Kopiert – jetzt in die Gruppe einfügen.');});
$('bAll').addEventListener('click',()=>copy(makeCode(allEntries()),$('mCopy'),'Sammel-Code mit allen kopiert.'));
$('bAdd').addEventListener('click',()=>{try{const es=parseCode($('inCode').value),mk=(myName||'Ich').toLowerCase();let n=0;
    for(const e of es){const k=e.n.toLowerCase();if(k===mk)continue;if(!friends[k]||friends[k].t<=e.t){friends[k]=e;n++;}}
    LS.set('sk-friends',friends);$('inCode').value='';$('mAdd').textContent=n?`${n} ${n>1?'Einträge':'Eintrag'} übernommen.`:'Nichts Neues in diesem Code.';renderRank();}
  catch(e){$('mAdd').textContent='Das sieht nicht nach einem gültigen Code aus. Er beginnt mit SK2. (oder SK1.)';}});
$('frl').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;delete friends[b.dataset.del];LS.set('sk-friends',friends);renderRank();});
$('bWa').addEventListener('click',()=>{const list=rows(),ttl=(rankTab==='a'?'🎄 Schafkopf-Adventskalender':rankTab==='k'?'🃏 Schafkopf-Challenge (kurzes Blatt)':'🃏 Schafkopf-Challenge (langes Blatt)')+(grpView?` · ${grpName(grpView)}`:'');
  copy(`${ttl} – aktueller Stand\n`+list.map((e,i)=>`${i+1}. ${e.n} – ${e.p} Punkte (${e.s} ★)`).join('\n')+`\n\nSammel-Code zum Einfügen:\n${makeCode(allEntries())}`,$('mWa'),'Kopiert – ab damit in die WhatsApp-Gruppe.');});

/* ---------- Musik: eigene Polka, per Web Audio gespielt ---------- */
const MUSIC=(()=>{let ctx=null,master=null,timerId=null,next=0,step=0,on=false;
  const E8=.21; // Achtel in Sekunden
  const MEL=[[69,1],[72,1],[69,1],[72,1],[77,1],[76,1],[74,1],[72,1],[70,1],[67,1],[64,1],[67,1],[72,2],[70,1],[67,1],
    [67,1],[70,1],[67,1],[70,1],[76,1],[74,1],[72,1],[70,1],[69,1],[72,1],[77,1],[69,1],[65,2],[0,2],
    [72,1],[72,1],[69,1],[72,1],[77,2],[76,1],[77,1],[74,1],[70,1],[74,1],[77,1],[74,3],[70,1],
    [72,1],[69,1],[65,1],[69,1],[67,1],[70,1],[76,1],[79,1],[77,1],[72,1],[69,1],[72,1],[77,2],[0,2]];
  const CH=['F','F','C','C','C','C','F','F','F','F','B','B','F','C','F','F'];
  const BASS={F:[41,48],C:[48,43],B:[46,41]},STAB={F:[57,60,65],C:[55,58,64],B:[58,62,65]};
  const seq=[];let t8=0;for(const[n,d]of MEL){seq.push({t:t8,n,d});t8+=d;}const LEN=t8;
  const hz=m=>440*Math.pow(2,(m-69)/12);
  function voice(m,t,dur,type,g,cut,det){const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),a=ctx.createGain();o.type=type;o.frequency.value=hz(m);if(det)o.detune.value=det;
    f.type='lowpass';f.frequency.value=cut;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.012);a.gain.exponentialRampToValueAtTime(g*.55,t+dur*.6);a.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(f);f.connect(a);a.connect(master);o.start(t);o.stop(t+dur+.02);}
  function schedule(){while(next<ctx.currentTime+.4){const pos=step%LEN,bar=Math.floor(pos/4),beat=pos%4,ch=CH[bar];
      for(const x of seq)if(x.t===pos&&x.n){voice(x.n,next,x.d*E8*.95,'sawtooth',.32,1900,-7);voice(x.n,next,x.d*E8*.95,'sawtooth',.28,1900,7);}
      if(beat===0||beat===2)voice(BASS[ch][beat?1:0],next,E8*.9,'triangle',.9,800);
      else for(const n of STAB[ch])voice(n,next,E8*.55,'square',.12,1300);
      next+=E8;step++;}}
  function start(){try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.045;master.connect(ctx.destination);}
      ctx.resume();if(timerId)return;next=ctx.currentTime+.1;timerId=setInterval(schedule,100);on=true;}catch(e){}}
  function stop(){clearInterval(timerId);timerId=null;on=false;}
  function jingle(){try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.045;master.connect(ctx.destination);}ctx.resume();
      const t=ctx.currentTime+.02;[65,69,72,77].forEach((n,i)=>{voice(n,t+i*.09,.25,'sawtooth',1.6,2400,0);});}catch(e){}}
  return{start,stop,jingle,get on(){return on;}};})();
let musicPref=false,voicePref=LS.get('sk-voice',true);
function musicBtn(){const b=$('bMusic');b.classList.toggle('on',musicPref);b.setAttribute('aria-pressed',musicPref);b.lastChild.textContent=musicPref?' Musik an':' Musik aus';}
$('bMusic').addEventListener('click',()=>{musicPref=!musicPref;if(musicPref)MUSIC.start();else MUSIC.stop();musicBtn();});
musicBtn();
$('voiceOpt').checked=voicePref;$('voiceOpt').addEventListener('change',e=>{voicePref=e.target.checked;LS.set('sk-voice',voicePref);});

/* ---------- Sprüche am Spielende ---------- */
let friendsPref=LS.get('sk-spr-friends',false)===true,sprPref=LS.get('sk-spr',true)!==false;
$('sprOpt').checked=sprPref;$('sprOpt').addEventListener('change',e=>{sprPref=e.target.checked;LS.set('sk-spr',sprPref);setDeps();});
$('friendsOpt').checked=friendsPref;$('friendsOpt').addEventListener('change',e=>{friendsPref=e.target.checked;LS.set('sk-spr-friends',friendsPref);if(G&&G.spr)G.spr=null;});
/* Spruch des Tages: eine Zeile auf der Startseite, antippen klappt Bedeutung und Herkunft auf. */
let tagPref=LS.get('sk-tag',true)!==false,tagOpen=false,tagShift=0;
function renderTag(){const b=$('tagBox');b.hidden=!tagPref;if(!tagPref)return;
  const x=TAG[(tagIndex(new Date())+tagShift*TAG_STEP)%TAG.length];
  b.innerHTML=`<button class="tag-l" id="tagBtn" aria-expanded="${tagOpen}" aria-controls="tagMore"><span class="tag-k">${tagShift?'Noch ein Spruch':'Spruch des Tages'}</span><span class="tag-s">„${esc(x.s)}“</span><span class="tag-v" aria-hidden="true"></span></button>
  <div class="tag-m" id="tagMore" ${tagOpen?'':'hidden'}>${x.h?`<p class="tag-h">Hochdeutsch: ${esc(x.h)}</p>`:''}<p><b>${esc(x.m)}</b> ${esc(x.w)}</p><p class="tag-q">Quelle: ${tagSrc(x.q)}</p><div class="tag-b"><button class="btn" id="tagNext">Noch einer</button><a href="#buch" id="tagAll">Alle Sprüche im Buch</a></div></div>`;}
/* Schmale Bildschirme: direkt unter die Begrüßung, sonst wäre die Zeile erst nach allen Kacheln zu sehen. */
{const narrow=matchMedia('(max-width:1000px)'),place=()=>{const v=$('v-start');if(narrow.matches)$('dgBan').after($('tagBox'));else v.querySelector('.tiles').after($('tagBox'));$('tagBox').classList.toggle('top',narrow.matches);};
 place();narrow.addEventListener('change',place);}
$('tagBox').addEventListener('click',e=>{
  if(e.target.closest('#tagBtn')){tagOpen=!tagOpen;renderTag();$('tagBtn').focus({preventScroll:true});}
  else if(e.target.closest('#tagNext')){tagShift=(tagShift+1)%TAG.length;renderTag();$('tagNext').focus({preventScroll:true});}
  else if(e.target.closest('#tagAll'))BUCH.sprueche();});
$('tagOpt').checked=tagPref;$('tagOpt').addEventListener('change',e=>{tagPref=e.target.checked;LS.set('sk-tag',tagPref);});
/* Einstellungs-Seite: alle Schalter an einem Ort (gleicher Speicher wie die Schnell-Schalter in Lernpfad und Training). */
function setDeps(){['voiceOpt','friendsOpt'].forEach(id=>{$(id).disabled=!sprPref;$(id).closest('.setrow').classList.toggle('off',!sprPref);});}
function renderSize(){$('csOpts').innerHTML=Object.keys(CSIZE).map(k=>`<button class="btn ${k===csize?'pri':''}" data-cs="${k}" aria-pressed="${k===csize}">${CSN[k]}</button>`).join('');
  const el=$('csPrev'),W=el.clientWidth;if(!W)return;const land=matchMedia(LANDQ).matches,two=matchMedia(TWOQ).matches,d=handDim(8,land?innerWidth:two?Math.min(W+32,innerWidth-24):Math.min(900,innerWidth*.62)),n=two?4:8,sx=Math.min(d.sx,(W-d.w)/(n-1));
  el.style.height=Math.round(land?d.hh:d.w*1.5)+'px';el.innerHTML=[3,11,19,4,16,0,9,29].slice(0,n).map((c,i)=>cardHTML(c,'','div').replace('<div ',`<div style="position:absolute;top:0;width:${d.w}px;left:${Math.round((W-d.w-(n-1)*sx)/2+i*sx)}px" `)).join('');}
$('csOpts').addEventListener('click',e=>{const b=e.target.closest('[data-cs]');if(!b)return;csize=b.dataset.cs;LS.set('sk-csize',csize);renderSize();const f=$('csOpts').querySelector('.pri');if(f)f.focus({preventScroll:true});});
function renderSpeed(){$('spOpts').innerHTML=Object.keys(SPEED).map(k=>`<button class="btn ${k===speed?'pri':''}" data-sp="${k}" aria-pressed="${k===speed}">${SPN[k]}</button>`).join('');}
$('spOpts').addEventListener('click',e=>{const b=e.target.closest('[data-sp]');if(!b)return;speed=b.dataset.sp;LS.set('sk-speed',speed);renderSpeed();const f=$('spOpts').querySelector('.pri');if(f)f.focus({preventScroll:true});});
addEventListener('resize',()=>{if($('v-einstellungen').classList.contains('on'))renderSize();});
function renderBots(){$('btOpts').innerHTML=Object.keys(BOT_LEVELS).map(k=>`<button class="btn ${k===botLv?'pri':''}" data-bt="${k}" aria-pressed="${k===botLv}">${BOT_LEVELS[k]}</button>`).join('');$('btInfo').textContent=BOT_INFO[botLv];}
$('btOpts').addEventListener('click',e=>{const b=e.target.closest('[data-bt]');if(!b)return;botLv=b.dataset.bt;LS.set('sk-bot',botLv);renderBots();const f=$('btOpts').querySelector('.pri');if(f)f.focus({preventScroll:true});});
function renderSettings(){renderBots();$('hlOpt').checked=HL;$('trnOpt').checked=TRN;$('sprOpt').checked=sprPref;$('voiceOpt').checked=voicePref;$('friendsOpt').checked=friendsPref;$('tagOpt').checked=tagPref;setDeps();renderSize();renderSpeed();
  $('knowOpts').innerHTML=knowOptsHTML();$('setXtra').innerHTML=Object.keys(X_NAMES).map(k=>`<label class="kopt"><input type="checkbox" data-x="${k}" ${XTRA[k]?'checked':''}> ${X_NAMES[k]}</label>`).join('');}
$('setXtra').addEventListener('change',e=>{const k=e.target.dataset.x;if(!k)return;XTRA[k]=e.target.checked;LS.set('sk-extra',XTRA);xtraNow();});
/* Brücke für den Bereich „Für Schüler“ (js/schule.js): Einstellungen lesen und setzen, Lernstand abfragen */
window.SK_SET={get:()=>({hl:HL,trn:TRN,bot:botLv,speed,know:Object.assign({},KNOWP),deck:DECK,friends:friendsPref}),
  set(o){if('hl' in o){HL=!!o.hl;LS.set('sk-hl',HL);}if('trn' in o){TRN=!!o.trn;LS.set('sk-trn',TRN);}if(BOT_LEVELS[o.bot]){botLv=o.bot;LS.set('sk-bot',botLv);}if(SPEED[o.speed]){speed=o.speed;LS.set('sk-speed',speed);}
    if(o.know){KNOWP=Object.assign({g:false,s:false,m:false},o.know);LS.set('sk-know',KNOWP);}if('friends' in o){friendsPref=!!o.friends;LS.set('sk-spr-friends',friendsPref);}if(DECKS[o.deck]&&o.deck!==DECK){DECK=o.deck;LS.set('sk-deck',DECK);renderDeckViews();}renderSettings();},
  stand:()=>({lern:lpDone(LP_FINAL),done:lpTotals().d,final:LP_FINAL,wins:Object.values(STATS.n).reduce((a,x)=>a+x[1],0)})};
/* Beste Gerätestimme: natürliche/neuronale deutsche Stimmen zuerst, österreichisch (näher am Bairischen) leicht bevorzugt. */
let bestVoice=null;
function pickVoice(){if(!window.speechSynthesis)return;const vs=speechSynthesis.getVoices().filter(v=>/^de\b|^de[-_]/i.test(v.lang));if(!vs.length)return;
  const sc=v=>(/natural|neural/i.test(v.name)?8:0)+(/online/i.test(v.name)?4:0)+(/premium|enhanced|verbessert/i.test(v.name)?5:0)+(/google/i.test(v.name)?3:0)+(/AT$/i.test(v.lang)?2:0)+(v.localService?0:1);
  bestVoice=vs.slice().sort((a,b)=>sc(b)-sc(a))[0];}
if(window.speechSynthesis){pickVoice();try{speechSynthesis.addEventListener('voiceschanged',pickVoice);}catch(e){}}
const SPR_SAY={'f3':'Weg geradtket!'};
let sprAudio=null;
function speakSpruch(x){if(!voicePref)return;
  const tts=()=>{if(!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance((SPR_SAY[x.k]||x.t).replace(/–/g,','));
    u.lang=bestVoice?bestVoice.lang:'de-DE';if(bestVoice)u.voice=bestVoice;u.rate=.95;u.pitch=1;setTimeout(()=>speechSynthesis.speak(u),350);}catch(e){}};
  if(typeof SPR_AUDIO!=='undefined'&&SPR_AUDIO[x.k]){try{if(sprAudio)sprAudio.pause();sprAudio=new Audio('audio/'+x.k+'.mp3');sprAudio.play().catch(tts);}catch(e){tts();}}else tts();}
/* Audios einmal vorladen, damit sie offline aus dem Speicher des Service Workers kommen. */
(function warmAudio(){const ks=Object.keys(SPR_AUDIO);if(!ks.length||!('serviceWorker' in navigator))return;const v='sk-audio-warm',tag=ks.length+':'+(SPR_AUDIO._v||1);if(LS.get(v,'')===tag)return;
  setTimeout(async()=>{try{for(const k of ks)if(k[0]!=='_')await fetch('audio/'+k+'.mp3');LS.set(v,tag);}catch(e){}},8000);})();
let spruchTimer=null;
function showSpruch(k,who){const x=SPR_ALL[k];if(!x)return;const el=$('spruch');closeSprWahl();
  const col=x.s>=0?SUITCOL[x.s]:'var(--gold2)';
  el.innerHTML=`<div class="sp-in">${x.s>=0?`<div class="sp-card">${cardHTML(x.s*8+2,'','div','comic')}</div>`:''}<div class="sp-bub" style="border-color:${col}">${who?`<small>${esc(who)}:</small>`:''}<b>${esc(x.t)}</b></div></div>`;
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');MUSIC.jingle();speakSpruch(x);
  clearTimeout(spruchTimer);spruchTimer=setTimeout(()=>el.classList.remove('on'),4200);}
$('spruch').addEventListener('click',()=>$('spruch').classList.remove('on'));
/* Auswahlfenster: drei Sprüche, einer wird angetippt. onPick(k) */
let sprCb=null;
function openSprWahl(list,onPick){sprCb=onPick;const el=$('sprWahl');
  el.innerHTML=`<div class="sw-box" role="dialog" aria-modal="true" aria-labelledby="swT"><h3 id="swT">Welchen Spruch haust raus?</h3>${list.map(x=>`<button class="btn sw-opt" data-k="${x.k}"${x.s>=0?` style="border-left:8px solid ${SUITCOL[x.s]}"`:''}>${esc(x.t)}</button>`).join('')}<button class="btn sw-no" data-k="">Lieber ned</button></div>`;
  el.hidden=false;const f=el.querySelector('.sw-opt');if(f)f.focus();}
function closeSprWahl(){const el=$('sprWahl');if(el)el.hidden=true;sprCb=null;}
$('sprWahl').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(e.target.id==='sprWahl'||(b&&!b.dataset.k)){closeSprWahl();return;}if(!b)return;const cb=sprCb;closeSprWahl();if(cb)cb(b.dataset.k);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('sprWahl').hidden)closeSprWahl();});
function lastWinCard(st){const t=st.tricks[st.tricks.length-1];return t.cards.find(x=>x.s===t.winner).c;}
/* Lage am Spielende aus Sicht von Platz `seat` (für die Spruch-Auswahl). */
function sprSit(st,seat){const r=result(st),last=st.tricks[st.tricks.length-1].winner===seat;
  if(r.ramsch)return{ram:true,ramLose:r.loser===seat,durch:r.durch===seat,last};
  const win=onPT(st,seat)?r.win:!r.win;return{win,schneider:!!r.schneider,schwarz:!!r.schwarz,last};}
function trainSpruch(){const st=G.st;if(!st||G.sprDone)return;
  if(!G.spr){const o=sprSit(st,0);G.spr=sprPick(o,Math.random,friendsPref&&o.last?lastWinCard(st)>>3:-1);}
  openSprWahl(G.spr,k=>{G.sprDone=true;showSpruch(k,'');render();});}

/* ---------- Live-Rangliste (Firebase Realtime Database, anonyme Anmeldung) ---------- */
const FB={key:'AIzaSyD9eQ0sXLdTuVtW-dqfFNfk8dcDPiU8pt8',db:'https://schafkopf-rangliste-default-rtdb.europe-west1.firebasedatabase.app'};
const LIVE={uid:null,tok:null,rows:null,status:'',at:0,poll:null};
let fbP=null;const fbAuth=()=>fbP||(fbP=fbSign().finally(()=>{fbP=null;}));// nie zwei Anmeldungen gleichzeitig
async function fbSign(){let a=LS.get('sk-fb',null);
  if(a&&a.tok&&a.exp>Date.now()+60000){LIVE.uid=a.uid;LIVE.tok=a.tok;return true;}
  try{
    if(a&&a.ref){const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+FB.key,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.ref)});
      if(r.ok){const j=await r.json();a={uid:j.user_id,tok:j.id_token,ref:j.refresh_token,exp:Date.now()+(+j.expires_in)*1000};LS.set('sk-fb',a);LIVE.uid=a.uid;LIVE.tok=a.tok;return true;}}
    const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+FB.key,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({returnSecureToken:true})});
    if(!r.ok)return false;const j=await r.json();a={uid:j.localId,tok:j.idToken,ref:j.refreshToken,exp:Date.now()+(+j.expiresIn)*1000};LS.set('sk-fb',a);LIVE.uid=a.uid;LIVE.tok=a.tok;return true;
  }catch(e){return false;}}
// Mitmachen nur auf Wunsch (sk-live). Wer vor dem Schalter schon mit Namen in der Rangliste stand, bleibt drin.
let LIVEON=LS.get('sk-live',null);if(LIVEON===null){LIVEON=!!(myName&&LS.get('sk-fb',null));LS.set('sk-live',LIVEON);}// gleich merken: Gruppen, Spielercode und Online-Tisch legen sk-fb später auch an
let liveDel=LS.get('sk-live-del',false);// Löschen steht noch aus (war offline) -> beim nächsten Start nochmal
let liveJob=Promise.resolve();
function liveShow(msg){document.querySelectorAll('.liveOpt').forEach(x=>{x.checked=LIVEON;});if(msg!==undefined)document.querySelectorAll('.liveMsg').forEach(x=>{x.textContent=msg;});}
async function liveRemove(){await liveJob;if(LIVEON)return true;
  try{if(LS.get('sk-fb',null)){if(!await fbAuth())throw 0;const r=await fetch(`${FB.db}/scores/${LIVE.uid}.json?auth=${encodeURIComponent(LIVE.tok)}`,{method:'DELETE'});if(!r.ok)throw 0;}
    liveDel=false;LS.set('sk-live-del',false);return true;}catch(e){return false;}}
async function liveSet(on){if(on&&!myName){liveShow('Trag zuerst deinen Namen ein, ein Spitzname reicht.');return;}
  LIVEON=on;LS.set('sk-live',on);clearTimeout(livePushT);liveDel=!on;LS.set('sk-live-del',liveDel);
  nmInfo('Ein Spitzname reicht.');if(on){liveShow('Du bist dabei.');livePush();renderRank();return;}
  liveShow('Eintrag wird gelöscht …');const ok=await liveRemove();if(LIVEON)return;
  liveShow(ok?'Du bist nicht mehr dabei, dein Eintrag ist gelöscht.':'Löschen hat gerade nicht geklappt. Die App versucht es beim nächsten Start nochmal.');renderRank();if(ok&&$('v-rangliste').classList.contains('on'))liveFetch();}
document.querySelectorAll('.liveOpt').forEach(x=>x.addEventListener('change',e=>liveSet(e.target.checked)));
let livePushT=null;
function livePush(){if(!myName||!(LIVEON||GRP.length))return;clearTimeout(livePushT);livePushT=setTimeout(()=>{liveQ(async()=>{await livePut();await grpSend();});},900);}
async function livePut(){if(!myName||!LIVEON)return;
  if(!await fbAuth()){LIVE.status='err';return;}const e=myEntry();
  // Feld k (Challenge kurz) kam später dazu: lehnt der Server es ab, wird ohne es gespeichert, damit die Rangliste weiterläuft.
  const put=body=>fetch(`${FB.db}/scores/${LIVE.uid}.json?auth=${encodeURIComponent(LIVE.tok)}`,{method:'PUT',body:JSON.stringify(body)});
  try{const base={n:e.n,r:e.r,c:e.c,t:Date.now()},ext=Object.keys(e.k).length>0;
    let r=await put(ext&&!LIVE.extFail?{...base,k:e.k}:base);
    if(!r.ok&&ext&&!LIVE.extFail){r=await put(base);if(r.ok)LIVE.extFail=true;}
    if(r.ok)liveFetch();}catch(x){}}
const liveRow=v=>({n:String((v&&v.n)||'?').slice(0,24),r:cleanRes(v&&v.r,24),c:cleanRes(v&&v.c,50),k:cleanRes(v&&v.k,50),t:+(v&&v.t)||0});
async function liveFetch(){
  try{const r=await fetch(`${FB.db}/scores.json`);if(!r.ok)throw 0;const j=(await r.json())||{};
    LIVE.rows=Object.entries(j).map(([uid,v])=>({uid,...liveRow(v)}));LIVE.status='ok';LIVE.at=Date.now();}
  catch(e){LIVE.status='err';}
  grpShow();}
const uhr=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};
function liveStatusHTML(){if(grpView){const g=GS[grpView]||{};if(!myName)return 'Trag deinen Namen ein, dann siehst du die Gruppe.';
    return g.st==='ok'?`<span class="livedot"></span>Nur für eure Gruppe · ${g.rows.length} dabei · Stand ${uhr(g.at)} Uhr`:g.st==='weg'?'Diese Gruppe ist gerade nicht verfügbar.':g.st==='err'?'Gruppe gerade nicht erreichbar, prüf deine Internetverbindung.':'Gruppe wird geladen …';}
  if(LIVE.status==='ok')return `<span class="livedot"></span>Live${LIVEON?' – du bist dabei':' – du bist nicht dabei, deine Zeile siehst nur du'} · Stand ${uhr(LIVE.at)} Uhr`;
  if(LIVE.status==='err')return 'Live-Rangliste gerade nicht erreichbar'+(IS_PREVIEW?' (in der Claude-Vorschau ist sie gesperrt)':' – prüf deine Internetverbindung')+'. Die Codes unten funktionieren immer.';
  return 'Live-Rangliste wird geladen …';}
liveShow();if(!LIVEON&&liveDel)liveRemove();if(myName&&(LIVEON||GRP.length))livePush();else if(grpDel.length)liveQ(grpErase);

/* ---------- Spielercode: Fortschritt auf mehreren Geräten (Firebase /sync/<code>) ----------
   Gespeichert werden nur Name und Ergebnisse (Adventskalender, Challenge, Lernpfad, Tagesaufgabe) – keine persönlichen Daten.
   Wer den Code kennt, kann den Stand laden und mitschreiben; die Liste aller Codes ist nicht lesbar. */
const SYNC={code:LS.get('sk-sync',''),status:'',busy:false};
const SYNC_ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function syncNewCode(){const a=new Uint8Array(10);crypto.getRandomValues(a);return [...a].map(x=>SYNC_ABC[x&31]).join('');}
const syncFmt=c=>c?c.slice(0,5)+'-'+c.slice(5):'';
const syncClean=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
// Ein Ergebnis bleibt, wie es zuerst erspielt wurde (nur der erste Versuch zählt).
function syncMergeStore(local,remote){const out=Object.assign({},local);
  for(const k in remote||{}){const r=remote[k],l=local[k];if(!r||!r.done)continue;
    if(!l||!l.done||(+r.ts||0)<(+l.ts||0))out[k]={done:true,pts:+r.pts||0,stars:Math.max(0,Math.min(3,+r.stars||0)),ok:+r.ok||0,nr:+r.nr||0,tot:+r.tot||0,ts:+r.ts||0};}
  return out;}
function dailyStrip(){const o={};for(const k of Object.keys(DAILY).filter(k=>dailyGet(k)).sort((a,b)=>b-a).slice(0,60))o[k]=DAILY[k].l?-DAILY[k].s:DAILY[k].s;return o;}
function syncPayload(){const strip=S=>{const o={};for(const k in S)if(S[k]&&S[k].done){const{cur,...rest}=S[k];o[k]=rest;}return o;};
  return{p:JSON.stringify({v:1,n:myName,a:strip(prog),c:strip(chp),k:strip(chk),g:GRP,gn:GRPN,gt:GRPT,l2:LERN,d:dailyStrip()}),t:Date.now()};}
async function syncGet(code){const r=await fetch(`${FB.db}/sync/${code}.json?auth=${encodeURIComponent(LIVE.tok)}`);if(!r.ok)throw new Error('net');
  const j=await r.json();if(!j||typeof j.p!=='string')return null;const d=JSON.parse(j.p);return d&&typeof d==='object'?d:null;}
async function syncPut(code){const r=await fetch(`${FB.db}/sync/${code}.json?auth=${encodeURIComponent(LIVE.tok)}`,{method:'PUT',body:JSON.stringify(syncPayload())});if(!r.ok)throw new Error('net');}
function syncApply(d){prog=syncMergeStore(prog,d.a);chp=syncMergeStore(chp,d.c);chk=syncMergeStore(chk,d.k);chMigrate(chp);chMigrate(chk);saveStore('advent');saveStore('challenge');saveStore('chk');
  // Gruppen: je Code zählt, was zuletzt passiert ist, beitreten oder verlassen
  {const gt=d.gt&&typeof d.gt==='object'?d.gt:{},rg=Array.isArray(d.g)?d.g.map(grpClean).filter(grpOk):[];
    for(const c of new Set([...rg,...Object.keys(gt).map(grpClean).filter(grpOk)])){const t=+gt[c]||0,l=+GRPT[c]||0;if(Math.abs(t)<Math.abs(l)||(t===l&&l))continue;
      if(t<0){if(GRP.includes(c))grpOut(c);}else if(rg.includes(c)&&!GRP.includes(c)&&GRP.length<GRP_MAX){GRP.push(c);const n=grpNameClean((d.gn||{})[c]);if(n)GRPN[c]=n;grpDel=grpDel.filter(x=>x!==c);}
      if(t)GRPT[c]=t;}
    LS.set('sk-grp',GRP);LS.set('sk-grpn',GRPN);LS.set('sk-grpt',GRPT);LS.set('sk-grpdel',grpDel);if(grpDel.length)liveQ(grpErase);}
  for(const k in d.l2||{}){const r=d.l2[k],n=/^x\d$/.test(k)&&lpX(k)?k:+k;if(!r||!r.done||!(typeof n==='string'||(n>=1&&n<=LP.length)))continue;const l=LERN[n],st=Math.max(1,Math.min(3,+r.stars||1));if(!l||!l.done||st>(l.stars||0))LERN[n]={done:true,stars:st,ts:l&&l.done?l.ts:(+r.ts||0)};}LS.set('sk-lern2',LERN);
  for(const k in d.d||{}){const n=+k,v=+d.d[k];if(!Number.isInteger(n)||!v)continue;const l=DAILY[n]||{},s=Math.min(3,Math.abs(v));DAILY[n]=Object.assign({},l,{s:Math.max(l.s||0,s)});if(v>0)delete DAILY[n].l;else if(!l.s)DAILY[n].l=1;}LS.set('sk-daily',DAILY);
  if(!myName&&d.n){myName=String(d.n).slice(0,24);LS.set('sk-name',myName);$('nm').value=myName;}}
async function syncPull(){if(!SYNC.code)return;let gone=false;try{if(!await fbAuth())throw 0;const d=await syncGet(SYNC.code);
    // Code gibt es nicht mehr: auf einem anderen Gerät gelöscht -> hier nicht wieder anlegen
    if(d){syncApply(d);await syncPut(SYNC.code);}else{SYNC.code='';LS.set('sk-sync','');gone=true;}SYNC.status='ok';}catch(e){SYNC.status='err';}
  renderSync(gone?'Dein Spielercode wurde gelöscht. Dein Stand auf diesem Gerät bleibt erhalten.':'');grpShow();if(typeof renderStart==='function')renderStart();if(typeof livePush==='function')livePush();}
let syncT=null;function syncPush(){if(!SYNC.code)return;clearTimeout(syncT);syncT=setTimeout(syncPull,1200);}
async function syncCreate(){if(SYNC.busy)return;SYNC.busy=true;renderSync('Code wird erstellt …');
  try{if(!await fbAuth())throw 0;let code;for(let i=0;i<3;i++){code=syncNewCode();if(!await syncGet(code).catch(()=>null))break;}
    await syncPut(code);SYNC.code=code;LS.set('sk-sync',code);SYNC.status='ok';renderSync();}
  catch(e){renderSync('Gerade keine Verbindung zum Server. Versuch es gleich nochmal.');}SYNC.busy=false;}
async function syncJoin(){const code=syncClean($('syIn').value);if(code.length!==10){renderSync('Der Code hat 10 Zeichen, z. B. ABCDE-23456.');return;}
  if(SYNC.busy)return;SYNC.busy=true;renderSync('Stand wird geladen …');
  try{if(!await fbAuth())throw 0;const d=await syncGet(code);
    if(!d){renderSync('Diesen Code gibt es nicht. Stimmt er?');SYNC.busy=false;return;}
    syncApply(d);SYNC.code=code;LS.set('sk-sync',code);await syncPut(code);SYNC.status='ok';
    renderSync(`Geschafft! Dein Stand ist da (${Object.keys(d.a||{}).length} Türchen, ${Object.keys(d.c||{}).length} Level). Ab jetzt bleiben beide Geräte gleich.`);
    if(typeof renderStart==='function')renderStart();if(typeof livePush==='function')livePush();}
  catch(e){renderSync('Gerade keine Verbindung zum Server. Versuch es gleich nochmal.');}SYNC.busy=false;}
let syncAsk=false;// Löschen braucht zwei Tipps
async function syncDelete(){if(SYNC.busy||!SYNC.code)return;if(!syncAsk){syncAsk=true;renderSync('Der Code funktioniert danach auf keinem Gerät mehr. Dein Stand auf den Geräten bleibt.');return;}
  syncAsk=false;SYNC.busy=true;clearTimeout(syncT);renderSync('Wird gelöscht …');
  try{if(!await fbAuth())throw 0;const r=await fetch(`${FB.db}/sync/${SYNC.code}.json?auth=${encodeURIComponent(LIVE.tok)}`,{method:'DELETE'});if(!r.ok)throw 0;SYNC.code='';LS.set('sk-sync','');SYNC.status='';renderSync('Online gelöscht. Dein Stand auf diesem Gerät bleibt erhalten.');}
  catch(e){renderSync('Löschen hat gerade nicht geklappt. Versuch es gleich nochmal.');}SYNC.busy=false;}
function syncLeave(){syncAsk=false;SYNC.code='';LS.set('sk-sync','');renderSync('Dieses Gerät ist abgemeldet. Dein Stand hier bleibt erhalten.');}
function renderSync(msg){const el=$('syncBox');if(!el)return;
  el.innerHTML=SYNC.code?`<p style="margin:0 0 6px">Dein Spielercode:</p><div class="row" style="align-items:center"><b class="bigcode" id="syCode" style="font-size:24px;padding:8px 14px">${esc(syncFmt(SYNC.code))}</b><button class="btn" id="syCopy">Kopieren</button></div>
    <p class="mut" style="margin:8px 0 0;font-size:14px">Gib ihn auf deinem anderen Gerät hier ein, dann haben beide Geräte denselben Stand. Behalt ihn für dich – wer ihn hat, spielt mit deinem Stand.${SYNC.status==='err'?' <b>Gerade offline – wird nachgeholt.</b>':''}</p>
    <div class="row" style="margin-top:8px"><button class="btn" id="syLeave">Code auf diesem Gerät abmelden</button><button class="btn" id="syDel">${syncAsk?'Wirklich online löschen?':'Code und Stand online löschen'}</button></div>`
   :`<p class="mut" style="margin:0 0 8px">Spielst du am Handy und am Computer? Mit einem Spielercode nimmst du deinen Stand aus Challenge, Lernpfad und Tagesaufgabe mit. Gespeichert werden nur Name und Ergebnisse.</p>
    <div class="row"><button class="btn pri" id="syNew">Spielercode erstellen</button></div>
    <div class="row" style="margin-top:8px"><input id="syIn" placeholder="Code vom anderen Gerät, z. B. ABCDE-23456" autocomplete="off" style="flex:1;text-transform:uppercase"><button class="btn" id="syGo">Übernehmen</button></div>`;
  el.insertAdjacentHTML('beforeend',`<div class="msg mut" id="syMsg" role="status">${msg?esc(msg):''}</div>`);}
$('syncBox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='syNew')syncCreate();if(b.id==='syGo')syncJoin();if(b.id==='syLeave')syncLeave();if(b.id==='syDel')syncDelete();
  if(b.id==='syCopy')copy(syncFmt(SYNC.code),$('syMsg'),'Kopiert.');});
$('syncBox').addEventListener('keydown',e=>{if(e.target.id==='syIn'&&e.key==='Enter')syncJoin();});
renderSync();syncPull();

/* ---------- Online-Tisch ---------- */
/* ---------- Online-Tisch über die Firebase-Datenbank (statt Direktverbindung) ---------- */
async function tableAuth(force){
  let a=null;try{a=JSON.parse(sessionStorage.getItem('sk-tbl')||'null');}catch(e){}
  if(!force&&a&&a.exp>Date.now()+60000)return a;
  try{
    if(a&&a.ref){const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+FB.key,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.ref)});
      if(r.ok){const j=await r.json();a={uid:j.user_id,tok:j.id_token,ref:j.refresh_token,exp:Date.now()+(+j.expires_in)*1000};try{sessionStorage.setItem('sk-tbl',JSON.stringify(a));}catch(e){}return a;}}
    const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+FB.key,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({returnSecureToken:true})});
    if(!r.ok)return null;const j=await r.json();a={uid:j.localId,tok:j.idToken,ref:j.refreshToken,exp:Date.now()+(+j.expiresIn)*1000};try{sessionStorage.setItem('sk-tbl',JSON.stringify(a));}catch(e){}return a;
  }catch(e){return null;}}
class DBConn{constructor(p,remote,hostSide){this.p=p;this.peer=remote;this.hostSide=hostSide;this.h={};this.lastSeen=Date.now();}
  on(e,f){this.h[e]=f;}_e(e,...a){this.h[e]&&this.h[e](...a);}
  send(d){const a=this.p.auth;if(!a)return;
    const url=this.hostSide?`${FB.db}/tables/${this.p.code}/views/${this.peer}/${d.t}.json?auth=${encodeURIComponent(a.tok)}`:`${FB.db}/tables/${this.p.code}/inbox/${a.uid}.json?auth=${encodeURIComponent(a.tok)}`;
    fetch(url,{method:this.hostSide?'PUT':'POST',body:JSON.stringify(d)}).then(r=>{if(r.status===401)this.p.reauth();}).catch(()=>{});}
  close(){}}
class DBPeer{
  constructor(id){this.h={};this.conns={};this.done=new Set();this.id=id||null;this.es=[];this.timers=[];this.start();}
  on(e,f){this.h[e]=f;}_e(e,...a){this.h[e]&&this.h[e](...a);}
  async reauth(){const a=await tableAuth(true);if(a)this.auth=a;}
  async start(){
    this.auth=await tableAuth();if(!this.auth){this._e('error',{type:'network'});return;}
    if(this.id){this.code=this.id;
      try{const ex=await (await fetch(`${FB.db}/tables/${this.code}/host.json`)).json();
        if(ex&&ex!==this.auth.uid){this._e('error',{type:'unavailable-id'});return;}
        const r=await fetch(`${FB.db}/tables/${this.code}.json?auth=${encodeURIComponent(this.auth.tok)}`,{method:'PUT',body:JSON.stringify({host:this.auth.uid,ts:Date.now()})});
        if(!r.ok){this._e('error',{type:'network'});return;}}
      catch(e){this._e('error',{type:'network'});return;}
      this.listen(`tables/${this.code}/inbox`,(path,data)=>this.onInbox(path,data));
      this.timers.push(setInterval(()=>this.checkAlive(),10000));}
    this._e('open',this.id||this.auth.uid);}
  listen(path,cb){const box={root:null};
    const setAt=(segs,val)=>{if(!segs.length){box.root=val;return;}if(!box.root||typeof box.root!=='object')box.root={};let o=box.root;
      for(let i=0;i<segs.length-1;i++){if(!o[segs[i]]||typeof o[segs[i]]!=='object')o[segs[i]]={};o=o[segs[i]];}
      if(val===null)delete o[segs[segs.length-1]];else o[segs[segs.length-1]]=val;};
    const open=()=>{if(this.dead)return;
      const es=new EventSource(`${FB.db}/${path}.json?auth=${encodeURIComponent(this.auth.tok)}`);this.es.push(es);
      const h=e=>{try{const m=JSON.parse(e.data);if(!m)return;const segs=(m.path||'/').split('/').filter(Boolean);
        if(e.type==='patch'){for(const k in m.data||{})setAt(segs.concat(k.split('/').filter(Boolean)),m.data[k]);}else setAt(segs,m.data);
        cb('/',box.root);}catch(x){console.error('Tisch-Update',x);}};
      es.addEventListener('put',h);es.addEventListener('patch',h);
      es.addEventListener('auth_revoked',async()=>{es.close();await this.reauth();open();});
      es.addEventListener('cancel',async()=>{es.close();await this.reauth();setTimeout(open,1500);});};
    open();}
  onInbox(path,data){const items=[];
    for(const u in data||{})for(const p in (data[u]||{}))if(data[u][p]&&typeof data[u][p]==='object'&&data[u][p].t)items.push([u,p,data[u][p]]);
    items.sort((a,b)=>a[1]<b[1]?-1:1);
    for(const[uid,pid,m]of items){if(this.done.has(pid))continue;this.done.add(pid);
      let conn=this.conns[uid],fresh=false;
      if(!conn){conn=new DBConn(this,uid,true);this.conns[uid]=conn;fresh=true;this._e('connection',conn);conn._e('open');}
      conn.lastSeen=Date.now();
      if(m.t==='ping'){if(fresh)conn._e('data',{t:'hello',name:m.name});}else conn._e('data',m);
      fetch(`${FB.db}/tables/${this.code}/inbox/${uid}/${pid}.json?auth=${encodeURIComponent(this.auth.tok)}`,{method:'DELETE'}).catch(()=>{});}}
  checkAlive(){const now=Date.now();for(const uid in this.conns){const c=this.conns[uid];if(now-c.lastSeen>50000){delete this.conns[uid];c._e('close');}}}
  connect(id){const conn=new DBConn(this,id,false);this.code=id;
    (async()=>{
      try{const ex=await (await fetch(`${FB.db}/tables/${id}/host.json`)).json();if(!ex){this._e('error',{type:'peer-unavailable'});return;}}
      catch(e){this._e('error',{type:'network'});return;}
      const seen={};
      this.listen(`tables/${id}/views/${this.auth.uid}`,(path,data)=>{
        const msgs=[];for(const k of['full','welcome','view'])if(data&&data[k]&&data[k].t)msgs.push(data[k]);
        for(const m of msgs){const key=JSON.stringify(m);if(seen[m.t]===key)continue;seen[m.t]=key;conn._e('data',JSON.parse(key));}});
      conn._e('open');
      this.timers.push(setInterval(()=>conn.send({t:'ping',name:myName}),15000));
      this.hostWatch=setInterval(async()=>{try{const ex=await (await fetch(`${FB.db}/tables/${id}/host.json`)).json();if(!ex){clearInterval(this.hostWatch);conn._e('close');}}catch(e){}},30000);
    })();
    return conn;}
  destroy(){this.dead=true;this.es.forEach(e=>{try{e.close();}catch(x){}});this.timers.forEach(clearInterval);clearInterval(this.hostWatch);
    if(this.id&&this.auth)fetch(`${FB.db}/tables/${this.code}.json?auth=${encodeURIComponent(this.auth.tok)}`,{method:'DELETE'}).catch(()=>{});}
}

const PREFIX='schafkopf-jason-tisch-';
const ON={role:null,peer:null,conn:null,conns:{},code:'',v:null,H:null,timer:null};
// Testmodus (?nettest): Verbindung über BroadcastChannel statt Internet
class FakeConn{constructor(p,peer){this.p=p;this.peer=peer;this.h={};this.open=false;}on(e,f){this.h[e]=f;}_e(e,...a){if(e==='open')this.open=true;this.h[e]&&this.h[e](...a);}
  send(d){this.p.bc.postMessage({k:'data',from:this.p.id,to:this.peer,d:JSON.parse(JSON.stringify(d))});}close(){this.p.bc.postMessage({k:'close',from:this.p.id,to:this.peer});}}
class FakePeer{constructor(id){this.id=id||'c'+Math.random().toString(36).slice(2,9);this.h={};this.conns={};this.bc=new BroadcastChannel('skt-net');
  this.bc.onmessage=e=>this._m(e.data);setTimeout(()=>this._e('open',this.id),40);}
  on(e,f){this.h[e]=f;}_e(e,...a){this.h[e]&&this.h[e](...a);}
  connect(to){const c=new FakeConn(this,to);this.conns[to]=c;this.bc.postMessage({k:'conn',from:this.id,to});return c;}
  _m(m){if(m.to!==this.id)return;
    if(m.k==='conn'){const c=new FakeConn(this,m.from);this.conns[m.from]=c;this._e('connection',c);setTimeout(()=>{c._e('open');this.bc.postMessage({k:'ack',from:this.id,to:m.from});},30);}
    else if(m.k==='ack'){const c=this.conns[m.from];c&&c._e('open');}
    else if(m.k==='data'){const c=this.conns[m.from];c&&c._e('data',m.d);}
    else if(m.k==='close'){const c=this.conns[m.from];c&&c._e('close');}}
  destroy(){this.bc.close();}}
function loadPeer(){if(location.search.includes('nettest'))return Promise.resolve(FakePeer);return Promise.resolve(DBPeer);}
function oMsg(t){$('oMsg').innerHTML=t;}
const NETFAIL='Der Online-Tisch kann gerade keine Verbindung zum Server aufbauen. Prüf deine Internetverbindung und versuch es nochmal.'+(IS_PREVIEW?' (In der Claude-Vorschau ist er gesperrt – er läuft auf eurer eigenen Seite.)':'');
function randCode(){const w=['SAU','OBER','WENZ','GEIER','HERZ','GRAS','EICHEL','UNTER'];return w[Math.floor(Math.random()*w.length)]+'-'+(1000+Math.floor(Math.random()*9000));}
function needName(){if(!myName){oMsg('Trag bitte zuerst oben deinen Namen ein.');const n=$('oName');if(n)n.focus();return true;}return false;}
/* Name direkt am Online-Tisch (gleicher Speicher wie auf der Startseite) */
const tableLink=c=>location.origin+location.pathname+'?tisch='+encodeURIComponent(c)+'#online';
async function shareTable(c,el){const url=tableLink(c);if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'Schafkopf – Online-Tisch',text:'Setz dich an meinen Schafkopf-Tisch ('+c+'):',url});el.textContent='Geteilt.';return;}catch(e){if(e&&e.name==='AbortError')return;}}
  copy(url,el,'Link kopiert – schick ihn in eure Gruppe. Wer ihn antippt, sitzt gleich am Tisch.');}

/* ----- Host ----- */
async function hostCreate(){if(needName())return;oMsg('Tisch wird eröffnet …');
  let P;try{P=await loadPeer();}catch(e){oMsg(NETFAIL);return;}
  const code=randCode();let peer;try{peer=new P(PREFIX+code.toLowerCase());}catch(e){oMsg(NETFAIL);return;}
  const to=setTimeout(()=>{oMsg(NETFAIL);try{peer.destroy();}catch(e){}},12000);
  peer.on('open',()=>{clearTimeout(to);ON.role='host';ON.peer=peer;ON.code=code;
    ON.H={seats:[{name:myName,kind:'host'},{name:'Sepp',kind:'bot'},{name:'Resi',kind:'bot'},{name:'Hias',kind:'bot'}],phase:'lobby',score:[0,0,0,0],dealer:3,round:0,log:[],cfg:LS.get('sk-tblcfg',{short:false,ramsch:true,t:{sau:10,solo:50,sch:10,ram:10}})};hostBroadcast();});
  peer.on('connection',conn=>{conn.on('data',d=>hostMsg(conn,d));conn.on('close',()=>hostDrop(conn.peer));});
  peer.on('error',e=>{clearTimeout(to);if(!ON.role)oMsg(NETFAIL);});}
function hostMsg(conn,d){const H=ON.H;if(!H||!d)return;
  if(d.t==='hello'){const name=String(d.name||'Gast').slice(0,24);let s=H.seats.findIndex(x=>x.dropped&&x.name.toLowerCase()===name.toLowerCase());
    if(s<0)s=H.seats.findIndex((x,i)=>i>0&&x.kind==='bot'&&!x.dropped);
    if(s<0){conn.send({t:'full'});return;}
    H.seats[s]={name,kind:'human',peer:conn.peer};ON.conns[conn.peer]=conn;conn.send({t:'welcome',seat:s});
    H.log.unshift({txt:`${name} sitzt jetzt am Tisch.`});hostBroadcast();return;}
  const s=H.seats.findIndex(x=>x.peer===conn.peer);if(s<0)return;hostAct(s,d);}
function hostDrop(pid){const H=ON.H;if(!H)return;const s=H.seats.findIndex(x=>x.peer===pid);if(s<0)return;
  H.seats[s]={name:H.seats[s].name,kind:'bot',dropped:true};delete ON.conns[pid];H.log.unshift({txt:`${H.seats[s].name} ist weg – ein Bot spielt weiter, bis er zurückkommt.`});hostTick();}
const isBotSeat=s=>ON.H.seats[s].kind==='bot';
function hostAct(s,d){const H=ON.H;
  if(d.t==='ann'&&H.phase==='bid'&&H.au.turn===s){if(auAnn(H.au,s,!!d.play))auctionAfter();}
  else if(d.t==='bid'&&H.phase==='bid'&&H.au.turn===s){if(auDecl(H.au,s,sanBid(d.b,H.hands[s],H.au.x)))auctionAfter();}
  else if(d.t==='hz'&&H.phase==='hz'&&H.hz.partner<0&&H.hz.order[H.hz.i]===s)hzAns(s,!!d.yes);
  else if(d.t==='hzgive'&&H.phase==='hz'&&H.hz.partner===s&&H.hz.give==null&&H.hands[s].includes(d.c|0)){H.hz.give=d.c|0;hzFinish();}
  else if(d.t==='play')hostPlay(s,d.c|0);
  else if(d.t==='kontra'&&H.phase==='play'&&H.kontra&&kontraCan(H.st,s,H.kontra.k)){H.kontra.k++;H.kontra.by.push(s);H.log.unshift({txt:`${H.seats[s].name}: ${KONTRA_TXT[H.kontra.k]}!`});hostBroadcast();}
  else if(d.t==='re'&&REAKT[d.k]&&H.phase!=='lobby'){const now=Date.now();H.re=(H.re||[]).filter(x=>now-x.ts<RE_MS);if(!H.re.some(x=>x.s===s&&now-x.ts<2000)){H.re.push({id:now+'-'+s,s,k:d.k,ts:now});hostBroadcast();}}
  else if(d.t==='start'&&s===0&&(H.phase==='lobby'||H.phase==='end'))startRound();
  else if(d.t==='cfg'&&s===0&&(H.phase==='lobby'||H.phase==='end')){const c=d.cfg||{},n=(x,def)=>{x=Math.round(+x);return isFinite(x)&&x>=0&&x<=10000?x:def;};
    const xx={};for(const k in X_NAMES)xx[k]=!!(c.x&&c.x[k]);H.cfg={x:xx,bot:BOT_LEVELS[c.bot]?c.bot:'mittel',short:!!c.short,ramsch:c.ramsch!==false,t:{sau:n(c.t&&c.t.sau,10),solo:n(c.t&&c.t.solo,50),sch:n(c.t&&c.t.sch,10),ram:n(c.t&&c.t.ram,10)}};LS.set('sk-tblcfg',H.cfg);hostBroadcast();}
  else if(d.t==='spruch'&&H.phase==='end'&&H.st&&H.st.tricks.length===H.st.nt&&!(H.sprUsed||[]).includes(s)){const x=SPR_ALL[d.k];
    if(x&&(x.g!=='friend'||(H.st.tricks[H.st.nt-1].winner===s&&(lastWinCard(H.st)>>3)===x.s))){(H.sprUsed=H.sprUsed||[]).push(s);H.spruch={id:Date.now(),k:x.k,s:x.s>=0?x.s:undefined,name:H.seats[s].name};hostBroadcast();}}}
// Reaktionen am Online-Tisch: nur fertige Texte, nichts über die eigenen Karten
const REAKT={servus:'Servus!',gut:'Gut gespielt!',sauber:'Sauber!',oha:'Oha!',knapp:'Knapp war’s!',pech:'So ein Pech!',pause:'Kurze Pause!',weiter:'Auf geht’s!'},RE_MS=4000;
function reTake(v){ON.reShow=ON.reShow||{};ON.reSeen=ON.reSeen||new Set();const now=Date.now();for(const x of v.re||[])if(x&&REAKT[x.k]&&!ON.reSeen.has(x.id)){ON.reSeen.add(x.id);ON.reShow[x.s]={t:REAKT[x.k],u:now+RE_MS};setTimeout(()=>{const o=ON.reShow[x.s];if(o&&o.u<=Date.now()+50){delete ON.reShow[x.s];document.querySelectorAll('#o-room .seat.s'+x.s+' .say.re').forEach(e=>e.remove());}},RE_MS+60);}
  return [0,1,2,3].map(s=>ON.reShow[s]&&ON.reShow[s].u>now?ON.reShow[s].t:'');}
function sanBid(b,hand,X){if(!b)return null;X=X||{};const r={type:b.type,trump:b.trump|0,called:b.called|0};
  if(b.tout){if(!X.tout)return null;const z=sanBid(Object.assign({},b,{tout:false}),hand,X);return z&&z.rank===2?Object.assign(z,{tout:true,rank:2.5}):null;}
  if(r.type==='bettel')return X.bettel?{type:'bettel',trump:-1,rank:1.5}:null;
  if(r.type==='hochzeit')return X.hochzeit&&hochzeitOK(hand)?{type:'hochzeit',trump:2,rank:1}:null;
  if(r.type==='fwenz'||r.type==='fgeier')return X[r.type]&&r.trump>=0&&r.trump<4?{type:r.type,trump:r.trump,rank:2}:null;
  if(r.type==='sau'){if(!callable(hand).includes(r.called))return null;return{type:'sau',trump:2,called:r.called,rank:1};}
  if(r.type==='wenz'||r.type==='geier')return{type:r.type,trump:-1,rank:2};
  if(r.type==='solo'&&r.trump>=0&&r.trump<4)return{type:'solo',trump:r.trump,rank:2};return null;}
function startRound(){const H=ON.H;H.dealer=(H.dealer+1)%4;H.leader=(H.dealer+1)%4;H.round++;
  H.hands=deal(mulberry32((Date.now()^Math.floor(Math.random()*1e9))>>>0),H.cfg.short);H.au=auNew(H.leader,H.seats.map((x,i)=>x.kind!=='bot'?i:-1).filter(i=>i>=0));if(xOn(H.cfg.x)){H.au.x=Object.assign({},H.cfg.x);H.au.maxRank=H.cfg.x.tout?2.5:2;}H.hz=null;H.spruch=null;H.sprUsed=[];H.phase='bid';H.st=null;H.show=null;H.res=null;hostTick();}
function auctionAfter(){const H=ON.H,A=H.au;
  if(A.ph==='done'){
    if(!A.best&&!H.cfg.ramsch){H.phase='redeal';H.log.unshift({txt:'Alle sagen „weiter“ – neu gegeben.'});hostBroadcast();clearTimeout(ON.timer);ON.timer=setTimeout(startRound,1600);return;}
    if(A.best&&A.best.b.type==='hochzeit'&&!H.hz){const o=A.best.s;H.hz={s:o,order:[1,2,3].map(i=>(o+i)%4),i:0,ans:[],partner:-1,t:H.hands[o].find(c=>isTrump(c,{type:'sau',trump:2})),give:null};H.phase='hz';hostTick();return;}
    if(H.hz&&H.hz.partner<0){if(!H.cfg.ramsch){H.phase='redeal';H.log.unshift({txt:'Keiner mag die Hochzeit – neu gegeben.'});hostBroadcast();clearTimeout(ON.timer);ON.timer=setTimeout(startRound,1600);return;}A.best=null;}
    const g=A.best?{type:A.best.b.type,trump:A.best.b.trump,called:A.best.b.called,player:A.best.s}:{type:'ramsch',trump:2,player:-1};if(A.best&&A.best.b.tout)g.tout=true;if(g.type==='hochzeit')g.partner=H.hz.partner;
    H.st=newState(H.hands,g,H.leader);H.phase='play';H.kontra={k:0,by:[]};}
  hostTick();}
function hzAns(s,yes){const Z=ON.H.hz;Z.ans.push({s,yes});Z.i++;if(yes){Z.partner=s;if(isBotSeat(s))Z.give=hochzeitGive(ON.H.hands[s],{type:'sau',trump:2});}
  if(yes&&Z.give!=null)hzFinish();else if(!yes&&Z.i>=Z.order.length)auctionAfter();else hostTick();}
function hzFinish(){const H=ON.H,Z=H.hz,h=H.hands;h[Z.s]=h[Z.s].filter(c=>c!==Z.t).concat(Z.give);h[Z.partner]=h[Z.partner].filter(c=>c!==Z.give).concat(Z.t);
  H.log.unshift({txt:`${H.seats[Z.s].name} spielt eine Hochzeit mit ${H.seats[Z.partner].name}.`});auctionAfter();}
function hostPlay(s,c){const H=ON.H,st=H.st;if(H.phase!=='play'||!st||st.turn!==s||H.show||!legal(st,s).includes(c))return;
  const before=st.tricks.length;play(st,c);
  if(st.tricks.length>before){H.show={cards:st.tricks[before].cards,w:st.tricks[before].winner};hostBroadcast();clearTimeout(ON.timer);ON.timer=setTimeout(()=>{H.show=null;hostTick();},tShow());}
  else hostTick();}
function endRound(){const H=ON.H,st=H.st,g=st.game,r=result(st);
  if(r.ramsch){const delta=[0,0,0,0];const ra=H.cfg.t.ram;if(r.durch>=0){for(let s=0;s<4;s++)delta[s]=s===r.durch?3*ra:-ra;}else{for(let s=0;s<4;s++)delta[s]=s===r.loser?-3*ra:ra;}
    for(let s=0;s<4;s++)H.score[s]+=delta[s];H.res={ramsch:true,pts:r.pts,loser:r.loser,durch:r.durch,delta};
    H.log.unshift({txt:r.durch>=0?`Ramsch: ${H.seats[r.durch].name} macht einen Durchmarsch!`:`Ramsch: ${H.seats[r.loser].name} hat die meisten Augen (${r.pts[r.loser]}) und verliert.`});H.log=H.log.slice(0,12);H.phase='end';hostBroadcast();return;}
  const T=H.cfg.t,kf=H.kontra?2**H.kontra.k:1,lf=H.cfg.x&&H.cfg.x.lauf?laufende(st):0,amt=(gameBase(g,T)+(r.schneider?T.sch:0)+(r.schwarz?T.sch:0)+lf*T.sch)*kf*(g.tout?2:1),delta=[0,0,0,0];
  for(let s=0;s<4;s++){const pt=onPT(st,s);if(!soloType(g))delta[s]=(pt===r.win)?amt:-amt;else delta[s]=s===g.player?(r.win?3*amt:-3*amt):(r.win?-amt:amt);H.score[s]+=delta[s];}
  H.res={g:gameName(g),player:g.player,pp:r.pp,win:r.win,schneider:r.schneider,schwarz:r.schwarz,lf,k:H.kontra?H.kontra.k:0,delta,holder:st.holder};
  H.log.unshift({txt:`${H.seats[g.player].name}: ${gameName(g)} ${r.win?'gewonnen':'verloren'} (${r.pp} Augen)${r.schwarz?' – schwarz':r.schneider?' – Schneider':''}.`});
  H.log=H.log.slice(0,12);H.phase='end';hostBroadcast();}
function hostTick(){const H=ON.H;clearTimeout(ON.timer);if(!H)return;
  if(H.show){hostBroadcast();return;}
  if(H.phase==='bid'){const A=H.au,s=A.turn;if(s>=0&&isBotSeat(s))ON.timer=setTimeout(()=>{if(A.ph==='ann')auAnn(A,s,!!botBid(H.hands[s],A.x));else auDecl(A,s,auBot(A,s,H.hands[s]));auctionAfter();},tBot());}
  else if(H.phase==='hz'){const Z=H.hz;if(Z.partner<0){const s=Z.order[Z.i];if(isBotSeat(s))ON.timer=setTimeout(()=>hzAns(s,hochzeitTake(H.hands[s])),900);}}
  else if(H.phase==='play'){const st=H.st;if(st.tricks.length===st.nt){endRound();return;}if(isBotSeat(st.turn))ON.timer=setTimeout(()=>{if(H.kontra&&kontraBot(st,st.turn,H.kontra.k)){H.kontra.k++;H.kontra.by.push(st.turn);H.log.unshift({txt:`${H.seats[st.turn].name}: ${KONTRA_TXT[H.kontra.k]}!`});}hostPlay(st.turn,botPlayLv(st,H.cfg.bot||'mittel'));},tBot());}
  hostBroadcast();}
function viewFor(seat){const H=ON.H,A=i=>(i+seat)%4,R=s=>(s-seat+4)%4;
  const v={phase:H.phase,code:ON.code,isHost:seat===0,round:H.round,seatAbs:seat,
    names:[0,1,2,3].map(i=>{const x=H.seats[A(i)];return i===0?'Du':x.name+(x.kind==='bot'?' (Bot)':'');}),
    seatList:H.seats.map((x,i)=>({name:x.name,kind:x.kind,dropped:!!x.dropped,me:i===seat})),
    score:[0,1,2,3].map(i=>({name:i===0?'Du':H.seats[A(i)].name,v:H.score[A(i)]})),log:H.log.map(l=>l.txt),cfg:H.cfg,dealer:R(H.dealer),show:Math.round(tShow()),re:(H.re||[]).filter(x=>Date.now()-x.ts<RE_MS).map(x=>({id:x.id,s:R(x.s),k:x.k}))};
  if(H.phase==='bid'||H.phase==='redeal'||H.phase==='hz'){v.hand=H.hands[seat];v.x=H.au.x||null;
    if(H.phase==='hz'){const Z=H.hz;v.hz={s:R(Z.s),ans:Z.ans.map(a=>({s:R(a.s),yes:a.yes})),ask:Z.partner<0&&Z.order[Z.i]===seat,give:Z.partner===seat&&Z.give==null,wait:Z.partner<0?R(Z.order[Z.i]):-1};if(v.hz.give){v.hand=H.hands[seat].concat(Z.t);v.hzT=Z.t;}}v.counts=[0,1,2,3].map(i=>H.hands[A(i)].length);const AU=H.au;v.tricks=[0,0,0,0];v.bidTurn=AU.turn<0?-1:R(AU.turn);v.myBid=H.phase==='bid'&&AU.turn===seat;v.auPh=AU.ph;v.best=AU.best?{s:R(AU.best.s),b:AU.best.b}:null;
    v.bids=AU.anns.map(x=>({s:R(x.s),txt:auText(AU,x.s)}));v.roles=[0,1,2,3].map(i=>auText(AU,(i+seat)%4));v.leader=R(H.leader);}
  if(H.phase==='play'||H.phase==='end'){const st=H.st,g=st.game;v.hand=st.hands[seat];v.game={...g,player:g.player<0?-1:R(g.player)};v.gname=gameName(g);
    v.counts=[0,1,2,3].map(i=>st.hands[A(i)].length);v.tricks=[0,1,2,3].map(i=>st.tricks.filter(t=>t.winner===A(i)).length);
    v.turn=H.show||H.phase==='end'?-1:R(st.turn);v.trick=(H.show?H.show.cards:st.trick).map(x=>({s:R(x.s),c:x.c}));v.win=H.show?R(H.show.w):-1;
    v.legal=H.phase==='play'&&st.turn===seat&&!H.show?legal(st,seat):[];
    const K=H.kontra||{k:0,by:[]};v.kontra={k:K.k,by:K.by.map(R)};v.kontraCan=H.phase==='play'&&!H.show&&kontraCan(st,seat,K.k);
    const rev=g.type!=='sau'||st.revealed||H.phase==='end';v.roles=[0,1,2,3].map(i=>A(i)===g.player?'Spieler':((rev&&g.type==='sau')||g.type==='hochzeit')&&A(i)===st.holder?'Mitspieler':'');
    v.iAmHolder=g.type==='sau'&&st.holder===seat&&g.player!==seat;const knows=g.type!=='sau'||st.revealed||st.holder===seat;v.myPts=knows?teamPts(st,seat):st.pts[seat];v.knows=knows;
    if(H.phase==='end'&&st.tricks.length===st.nt){v.lastWinMe=st.tricks[st.nt-1].winner===seat;v.lastSuit=lastWinCard(st)>>3;}v.spruch=H.spruch||null;v.sprUsed=(H.sprUsed||[]).includes(seat);
    if(st.tricks.length){const t=st.tricks[st.tricks.length-1];v.last={cards:t.cards.map(x=>({s:R(x.s),c:x.c})),w:R(t.winner)};}
    if(H.res&&H.res.ramsch){v.res={ramsch:true,pts:[0,1,2,3].map(i=>H.res.pts[A(i)]),loser:H.res.loser<0?-1:R(H.res.loser),durch:H.res.durch<0?-1:R(H.res.durch),delta:H.res.delta[seat]};}
    else if(H.res){const tp=teamPts(st,seat),me=onPT(st,seat);v.res={g:H.res.g,player:H.seats[g.player].name,tp,win:me?H.res.win:!H.res.win,schneider:H.res.schneider,schwarz:H.res.schwarz,lf:H.res.lf||0,k:H.res.k||0,delta:H.res.delta[seat]};}}
  return v;}
function hostBroadcast(){const H=ON.H;if(!H)return;H.seats.forEach((x,s)=>{if(x.kind==='human'&&ON.conns[x.peer]){try{ON.conns[x.peer].send({t:'view',v:viewFor(s)});}catch(e){}}});
  ON.v=viewFor(0);renderOnline();}

/* ----- Mitspieler ----- */
async function joinTable(){if(needName())return;const code=$('oCode').value.trim().toUpperCase();if(!/^[A-Z]+-\d{4}$/.test(code)){oMsg('Der Code sieht so aus: SAU-4821.');return;}
  oMsg('Verbinde mit Tisch '+esc(code)+' …');let P;try{P=await loadPeer();}catch(e){oMsg(NETFAIL);return;}
  let peer;try{peer=new P();}catch(e){oMsg(NETFAIL);return;}
  const to=setTimeout(()=>{if(!ON.v)oMsg('Keine Antwort von Tisch '+esc(code)+'. Stimmt der Code, und hat der Gastgeber die Seite offen?');},12000);
  peer.on('open',()=>{const conn=peer.connect(PREFIX+code.toLowerCase(),{reliable:true});ON.peer=peer;ON.conn=conn;ON.code=code;
    conn.on('open',()=>conn.send({t:'hello',name:myName}));
    conn.on('data',d=>{if(d.t==='welcome'){ON.role='client';clearTimeout(to);}if(d.t==='full'){clearTimeout(to);oMsg('Der Tisch ist schon voll.');}if(d.t==='view'){ON.v=normView(d.v);renderOnline();}});
    conn.on('close',()=>{ON.lost=true;renderOnline();});});
  peer.on('error',e=>{clearTimeout(to);if(!ON.v)oMsg(e&&e.type==='peer-unavailable'?'Tisch '+esc(code)+' gibt es nicht (mehr). Stimmt der Code?':NETFAIL);});}
function normView(v){v=v||{};for(const k of['bids','trick','legal','log','tricks','counts','hand','seatList','score','re'])if(!Array.isArray(v[k]))v[k]=v[k]&&typeof v[k]==='object'?Object.values(v[k]):[];
  if(!Array.isArray(v.roles))v.roles=['','','',''];if(v.last&&!Array.isArray(v.last.cards))v.last.cards=Object.values(v.last.cards||{});
  if(v.res&&v.res.pts&&!Array.isArray(v.res.pts))v.res.pts=Object.values(v.res.pts);return v;}
function onlineSpruch(){const v=ON.v;if(!v||v.phase!=='end'||!v.res||v.sprUsed)return;
  if(!ON.spr){const r=v.res,o=r.ramsch?{ram:true,ramLose:r.loser===0,durch:r.durch===0,last:!!v.lastWinMe}:{win:!!r.win,schneider:!!r.schneider,schwarz:!!r.schwarz,last:!!v.lastWinMe};
    ON.spr=sprPick(o,Math.random,friendsPref&&v.lastWinMe?v.lastSuit:-1);}
  openSprWahl(ON.spr,k=>act({t:'spruch',k}));}
function act(d){if(ON.role==='host')hostAct(0,d);else if(ON.conn)ON.conn.send(d);}
function leaveTable(){clearTimeout(ON.timer);try{ON.peer&&ON.peer.destroy();}catch(e){}Object.assign(ON,{role:null,peer:null,conn:null,conns:{},v:null,H:null,lost:false});renderOnline();oMsg('Du hast den Tisch verlassen.');}

/* ----- Darstellung ----- */
function cfgText(c){const xs=c.x?Object.keys(X_NAMES).filter(k=>c.x[k]).map(k=>X_NAMES[k]):[];return `${xs.length?'Mit '+xs.join(', ')+' · ':''}${c.short?'Kurzes':'Langes'} Blatt · ${c.ramsch?'mit':'ohne'} Ramsch · Sauspiel ${c.t.sau}, Solo/Wenz/Geier ${c.t.solo}, Schneider/Schwarz +${c.t.sch}${c.ramsch?', Ramsch '+c.t.ram:''}${c.bot&&c.bot!=='mittel'?' · Bots '+BOT_LEVELS[c.bot].toLowerCase():''}`;}
function cfgHTML(v){const c=v.cfg;if(!v.isHost)return `<div class="note" style="margin:8px 0"><b>Gespielt wird:</b> ${esc(cfgText(c))}</div>`;
  const num=(id,val,lab)=>`<label class="cf"><span>${lab}</span><input type="number" id="${id}" min="0" max="10000" step="5" value="${val}" inputmode="numeric"></label>`;
  return `<div class="k" style="margin:10px 0 6px"><b>Gespielt wird:</b> ${esc(cfgText(c))}</div><details class="cfgbox"><summary>Tisch-Einstellungen ändern</summary>
   <div class="cfgg"><label class="cf"><span>Blatt</span><select id="cfShort"><option value="0" ${c.short?'':'selected'}>Lang (32 Karten, je 8)</option><option value="1" ${c.short?'selected':''}>Kurz (24 Karten, je 6)</option></select></label>
   <label class="cf"><span>Ramsch</span><select id="cfRamsch"><option value="1" ${c.ramsch?'selected':''}>Ja – wenn alle weiter sagen</option><option value="0" ${c.ramsch?'':'selected'}>Nein – dann neu geben</option></select></label>
   <label class="cf"><span>Stärke der Bots</span><select id="cfBot">${Object.keys(BOT_LEVELS).map(k=>`<option value="${k}" ${(c.bot||'mittel')===k?'selected':''}>${BOT_LEVELS[k]}</option>`).join('')}</select></label>
   ${num('cfSau',c.t.sau,'Sauspiel')}${num('cfSolo',c.t.solo,'Solo, Wenz, Geier')}${num('cfSch',c.t.sch,'Zuschlag Schneider / Schwarz')}${num('cfRam',c.t.ram,'Ramsch (Verlierer zahlt jedem)')}</div>
   <div class="k" style="margin-top:8px;font-weight:700">Zusatz-Spiele (Standard: aus)</div><div class="xgrid">${Object.keys(X_NAMES).map(k=>`<label class="kopt"><input type="checkbox" data-cfx="${k}" ${c.x&&c.x[k]?'checked':''}> ${X_NAMES[k]}</label>`).join('')}</div>
   <p class="k" style="margin:6px 0 0">Beträge zum Beispiel in Cent. Änderungen gelten ab dem nächsten Spiel.</p></details>`;}
function sendCfg(){const g=id=>$(id)&&$(id).value,x={};document.querySelectorAll('[data-cfx]').forEach(e=>x[e.dataset.cfx]=e.checked);act({t:'cfg',cfg:{x,bot:g('cfBot'),short:g('cfShort')==='1',ramsch:g('cfRamsch')!=='0',t:{sau:g('cfSau'),solo:g('cfSolo'),sch:g('cfSch'),ram:g('cfRam')}}});}
function renderOnline(){const v=ON.v,room=$('o-room');if(!v||v.phase!=='end')ON.spr=null;if(v&&v.spruch&&v.spruch.id!==ON.lastSpruch){ON.lastSpruch=v.spruch.id;showSpruch(v.spruch.k||('f'+v.spruch.s),v.spruch.name);}$('o-lobby').hidden=!!v;room.hidden=!v;if(!v)return;
  if(v.phase==='lobby'){room.innerHTML=`<div class="olob"><div class="panel"><h3 style="font-size:24px">Euer Tisch</h3><p class="mut" style="margin-top:0">Schick den Einladungslink in eure Gruppe – wer ihn antippt, sitzt gleich am Tisch. Oder gebt den Code von Hand ein:</p><div class="bigcode">${esc(v.code)}</div>
      <div class="row" style="margin-top:10px"><button class="btn pri" id="oLink">Einladungslink teilen</button><button class="btn" id="oCopy">Code kopieren</button></div><div class="msg mut" id="oCm"></div></div>
      <div class="panel"><h3 style="font-size:24px">Am Tisch</h3><ul class="seatl">${v.seatList.map(s=>`<li><span><b>${esc(s.name)}</b>${s.me?' (du)':''}</span><span class="mut">${s.kind==='bot'?'Bot':s.kind==='host'?'Gastgeber':'dabei'}</span></li>`).join('')}</ul>
      ${v.isHost?'<button class="btn pri" id="oStart">Spiel starten</button><p class="k">Freie Plätze spielen Bots. Wer später dazukommt, übernimmt einen Bot-Platz.</p>':'<p class="k">Warte, bis der Gastgeber das Spiel startet …</p>'}${cfgHTML(v)}
      <div class="row" style="margin-top:8px"><button class="btn" id="oLeave">Tisch verlassen</button></div></div></div>`;return;}
  statOnline(v);const cfgO=!!(room.querySelector('.cfgbox')||{}).open;
  const g=v.game||{type:'sau',trump:2};
  const bidding=v.phase==='bid'||v.phase==='redeal'||v.phase==='hz',vr=v.roles||['','','',''];
  const d={names:v.names,roles:bidding?['','','','']:vr,say:bidding?vr:kSay(v.kontra,!v.last),play:v.phase==='play',dealer:v.dealer,show:v.show,tricks:v.tricks||[0,0,0,0],turn:v.phase==='bid'?v.bidTurn:v.phase==='hz'?(v.hz&&v.hz.wait>=0?v.hz.wait:-1):v.turn,trick:v.trick||[],win:v.win===undefined?-1:v.win,
    title:v.gname||'Ansage',sub:v.gname?(v.game.type==='ramsch'?'Wer die meisten Augen hat, verliert':v.game.player===0?'Du spielst':v.names[v.game.player].replace(/ \(Bot\)$/,'')+' spielt'+(v.iAmHolder&&!v.roles.includes('Mitspieler')?', du heimlich mit':''))+(v.kontra&&v.kontra.k?' · '+KONTRA_TXT[v.kontra.k]:''):'',pts:v.phase==='play'?v.myPts:null};
  const peek=ON.peek&&v.last;if(peek){d.trick=v.last.cards;d.win=v.last.w;d.peek=true;}
  let side=`<div class="k">Tisch ${esc(v.code)} · Spiel ${v.round}</div>`;
  if(ON.lost)side+=`<div class="coach bad">Die Verbindung zum Tisch ist weg. <button class="btn" id="oRe">Neu verbinden</button></div>`;
  if(v.phase==='hz'){const Z=v.hz;side+=`<h3>Hochzeit</h3><div class="coach info"><b>${esc(v.names[Z.s])}</b> hat nur einen Trumpf und bietet ihn an.${Z.ans.map(a=>`<br>${esc(v.names[a.s])}: <b>${a.yes?'I mog!':'na'}</b>`).join('')}</div><div class="bidbar">`+(Z.ask?'<div class="row"><button class="btn pri" data-ohz="1">I mog – ich nehm den Trumpf</button><button class="btn" data-ohz="0">Na</button></div>':Z.give?`<div class="coach">Du bekommst ${esc(cardName(v.hzT))}. <b>Tipp die Karte an, die du zurückgibst.</b></div>`:Z.wait>=0?`<div class="k bbwait">${esc(v.names[Z.wait])} überlegt …</div>`:'<div class="k bbwait">…</div>')+'</div>';}
  else if(v.phase==='bid'||v.phase==='redeal'){side+=`<h3>Ansagen</h3><div class="coach info">${v.bids.map(b=>`${esc(v.names[b.s])}: <b>${esc(b.txt)}</b>`).join('<br>')||esc(v.names[v.leader])+' sagt zuerst an.'}${v.phase==='redeal'?'<br>Alle weiter – es wird neu gegeben.':''}</div>`;
    side+=`<div class="bidbar">${v.myBid?auButtonsHTML({ph:v.auPh,best:v.best,x:v.x},v.hand,v.names):v.phase==='bid'?`<div class="k bbwait">${esc(v.names[v.bidTurn])} überlegt …</div>`:'<div class="k bbwait">Es wird neu gegeben …</div>'}</div>`;}
  else if(v.phase==='play'){side+=`<h3>${esc(v.gname)}</h3>${v.iAmHolder?`<div class="k">Du hast die Rufsau – du spielst heimlich mit ${esc(v.names[v.game.player])}.</div>`:''}
    ${kontraLine(v.kontra,v.names)}${kontraBtn(v.kontra,v.kontraCan,'oKontra')}
    <div class="k">${v.game.type==='ramsch'?'Deine Augen (wenig ist gut!)':v.knows?'Augen deiner Partei':'Deine Augen'}: <b style="color:var(--ink)">${v.myPts}</b></div><div class="coach ${ON.err&&v.turn===0?'bad':''}">${ON.err&&v.turn===0?ON.err:v.turn===0?'Du bist dran.':v.turn>0?esc(v.names[v.turn])+' ist dran …':'…'}</div>
    <div class="row"><button class="btn" id="oLast" ${v.last?'':'disabled'}>Letzter Stich</button></div>`;}
  else if(v.phase==='end'&&v.res.ramsch){const r=v.res;side+=`<h3>Ramsch</h3><table class="sb">${[0,1,2,3].map(i=>`<tr><td>${esc(v.names[i])}${r.loser===i?' – verliert':''}${r.durch===i?' – Durchmarsch':''}</td><td>${r.pts[i]} Augen</td></tr>`).join('')}</table>
    <div class="coach ${r.delta>=0?'good':'bad'}">Für dich: <b>${r.delta>0?'+':''}${r.delta}</b></div><div class="endbar"><div class="ebsum"><b class="${r.delta>=0?'c-ok':'c-bad'}">Für dich: ${r.delta>0?'+':''}${r.delta}</b></div>${sprPref&&!v.sprUsed?`<button class="btn spbtn" id="oSpruch">Spruch raushauen!</button>`:''}${v.isHost?'<button class="btn pri" id="oStart">Nächstes Spiel</button>':'<div class="k">Der Gastgeber startet das nächste Spiel.</div>'}</div>`;}
  else if(v.phase==='end'){const r=v.res;side+=`<h3>${r.win?'Gewonnen!':'Verloren.'}</h3><div class="score">${r.tp} : ${120-r.tp}</div><div class="k">${esc(r.player)}: ${esc(r.g)} · ${r.schwarz?'schwarz':r.schneider?'mit Schneider':'ohne Schneider'}${r.lf?' · '+r.lf+' Laufende':''}${r.k?' · '+KONTRA_TXT[r.k]:''}</div>
    <div class="coach ${r.delta>=0?'good':'bad'}">Für dich: <b>${r.delta>0?'+':''}${r.delta}</b></div><div class="endbar"><div class="ebsum"><b class="${r.delta>=0?'c-ok':'c-bad'}">Für dich: ${r.delta>0?'+':''}${r.delta}</b></div>${sprPref&&!v.sprUsed?`<button class="btn spbtn" id="oSpruch">Spruch raushauen!</button>`:''}${v.isHost?'<button class="btn pri" id="oStart">Nächstes Spiel</button>':'<div class="k">Der Gastgeber startet das nächste Spiel.</div>'}</div>`;}
  if(v.phase==='end'&&v.isHost)side+=cfgHTML(v);else side+=`<div class="k">${esc(cfgText(v.cfg))}</div>`;
  side+=`<div><div class="k" style="margin-bottom:4px">Stand</div><table class="sb">${v.score.map(s=>`<tr><td>${esc(s.name)}</td><td><b>${s.v>0?'+':''}${s.v}</b></td></tr>`).join('')}</table></div>
    ${v.log.length?`<div class="k">${v.log.slice(0,4).map(esc).join('<br>')}</div>`:''}<div class="row"><button class="btn" id="oLeave">Tisch verlassen</button></div>`;
  d.re=reTake(v);d.react=true;room.innerHTML=`<div class="game"><div><div class="tbl">${tableHTML(d)}${ON.reOpen?`<div class="rebox" role="group" aria-label="Reaktion schicken">${Object.keys(REAKT).map(k=>`<button class="btn" data-re="${k}">${REAKT[k]}</button>`).join('')}</div>`:''}</div><div class="hand" id="o-hand">${v.hand?handHTML(v.hand,g,v.legal,-1):''}</div></div><aside class="side" aria-live="polite">${side}</aside></div>`;if(cfgO){const c=room.querySelector('.cfgbox');if(c)c.open=true;}bidbarFit();tblFx(room.querySelector('.tbl'),d);}
{const q=new URLSearchParams(location.search),t=(q.get('tisch')||'').toUpperCase();if(/^[A-Z]+-\d{4}$/.test(t)){q.delete('tisch');try{history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+'#online');}catch(e){}
  $('oCode').value=t;if(location.hash!=='#online')location.hash='#online';if(myName)setTimeout(joinTable,0);else oMsg('Du bist zum Tisch <b>'+esc(t)+'</b> eingeladen. Trag oben deinen Namen ein und tipp auf „Beitreten“.');}}
$('oHost').addEventListener('click',hostCreate);$('oJoin').addEventListener('click',joinTable);
$('oCode').addEventListener('keydown',e=>{if(e.key==='Enter')joinTable();});
$('o-room').addEventListener('change',e=>{if(e.target.closest('.cfgbox'))sendCfg();});
$('o-room').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.c!==undefined&&b.classList.contains('card')&&ON.v&&ON.v.hz&&ON.v.hz.give){const c=+b.dataset.c;if(c!==ON.v.hzT)act({t:'hzgive',c});return;}
  if(b.dataset.ohz!==undefined){act({t:'hz',yes:b.dataset.ohz==='1'});return;}
  if(b.dataset.bsel!==undefined){bidSel=b.dataset.bsel;renderOnline();return;}
  if(b.dataset.tout!==undefined){toutSel=!toutSel;renderOnline();return;}
  if(b.dataset.re!==undefined){const k=b.dataset.re;ON.reOpen=k==='open'?!ON.reOpen:false;renderOnline();if(REAKT[k])act({t:'re',k});return;}
  if(b.dataset.c!==undefined&&b.classList.contains('card')){const v=ON.v;if(!v||!v.legal||!v.legal.length)return;
    if(v.legal.includes(+b.dataset.c)){ON.err='';hideHint();act({t:'play',c:+b.dataset.c});}
    else{ON.err=v.trick&&v.trick.length?'Die Karte geht nicht – du musst die ausgespielte Farbe bzw. Trumpf bedienen (oder die Rufsau spielen).':'Mit der Rufsau darfst du die Ruffarbe nur mit der Sau anspielen.';renderOnline();flashHint(ON.err);
      const el=document.querySelector(`#o-hand [data-c="${b.dataset.c}"]`);if(el)el.classList.add('shake');}return;}
  if(b.dataset.ann){act({t:'ann',play:b.dataset.ann==='play'});return;}
  if(b.dataset.bid){act({t:'bid',b:parseBid(b.dataset.bid)});return;}
  if(b.id==='oKontra'){act({t:'kontra'});return;}
  if(b.id==='oStart')act({t:'start'});if(b.id==='oSpruch')onlineSpruch();if(b.id==='oLeave')leaveTable();
  if(b.id==='oCopy')copy(ON.v.code,$('oCm'),'Code kopiert.');if(b.id==='oLink')shareTable(ON.v.code,$('oCm'));
  if(b.id==='oRe'){const c=ON.code;leaveTable();$('oCode').value=c;joinTable();}
  if(b.id==='oLast'){ON.peek=true;renderOnline();setTimeout(()=>{ON.peek=false;renderOnline();},2200);}});
addEventListener('beforeunload',e=>{if(ON.role==='host'&&ON.H&&ON.H.seats.some(x=>x.kind==='human')){e.preventDefault();e.returnValue='';}});


route();
/* ---------- App: offline & installierbar ---------- */
/* Versionsanzeige in den Einstellungen (aus ?v= des Skripts) */
{const m=(document.querySelector('script[src*="app.js"]')||{}).src?.match(/v=(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)/);if(m)$('appVer').textContent=`App-Version vom ${+m[3]}.${+m[2]}.${m[1]}, ${m[4]}:${m[5]} Uhr`;}
/* Service Worker + Update: neue Version wird gesucht, sobald die App wieder in den Vordergrund kommt.
   Übernimmt eine neue Version, lädt die Seite neu – außer mitten im Spiel, dann gibt es einen Hinweis zum Antippen. */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
  const hadSW=!!navigator.serviceWorker.controller;let reloading=false;
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reg.update().catch(()=>{});});}).catch(()=>{}));
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadSW||reloading)return;
    const busy=(G&&!G.ended&&$('v-spiel').classList.contains('on'))||(ON&&ON.v)||!!LQ;
    if(!busy){reloading=true;location.reload();return;}
    let el=$('updBar');if(!el){el=document.createElement('button');el.id='updBar';el.className='updbar';el.textContent='Neue Version da – tippen zum Laden';el.addEventListener('click',()=>{reloading=true;location.reload();});document.body.appendChild(el);}});}
/* Blatt aus einem geteilten Link: einmal starten, dann verschwindet es aus der Adresse */
{const B=blattRead(location.search);if(B){history.replaceState(null,'',location.pathname+'#start');blattStart(B);}}
}
