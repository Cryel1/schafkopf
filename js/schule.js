/* ===== Bereich „Für Schüler“ (#schueler) =====
   Zwei Fragen (Vorwissen, Klassenstufe) stellen die App passend ein, die alten Einstellungen werden gemerkt und lassen sich zurückholen.
   Dazu: Mathe hinter Schafkopf (Rechnung in schule-mathe.js), Wörter-Album, Vorlagen fürs eigene Blatt, Urkunde.
   Alles bleibt auf dem Gerät (LS sk-sch), nichts wird übertragen. Einstellungen laufen über window.SK_SET (app.js). */
const SCHULE=(()=>{
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const {num,pc,EST,GRP}=SM;
let S=(()=>{try{const v=JSON.parse(localStorage.getItem('sk-sch')||'null');if(v&&v.v===1)return v;}catch(e){}return{v:1,on:false,kn:null,l:null,prev:null,est:{},qz:{a:0,b:0,c:0},w:{}};})();
const save=()=>{try{localStorage.setItem('sk-sch',JSON.stringify(S));}catch(e){}};
let el=null,V='',TP='',D={},E=null,Q=null,W=null,R={g:'tr',k:false},nm='';
const card=c=>`<div class="card s${c>>3}" aria-label="${cardName(c)}">${window.SK_DECK.card(c)}</div>`;

/* ---------- Abfrage und Einstellungen ---------- */
const KN=[['neu','Noch nie gespielt','Du fängst im Lernpfad bei null an.'],['etwas','Schon etwas gespielt','Du spielst mit ein paar Hilfen gegen die Bots.'],['kann','Ich kann Schafkopf','Du spielst ohne Hilfen gegen starke Bots.']];
const LV=[['a','5 bis 7','Anteile, Prozent, Augen zählen'],['b','8 bis 10','Pfadregel, Gegenereignis, Laplace'],['c','11 bis 13','Kombinatorik, Bernoulli, Hypothesentest']];
const PRE={neu:{hl:true,trn:true,bot:'leicht',speed:'ruhig'},etwas:{hl:false,trn:true,bot:'mittel',speed:'normal'},kann:{hl:false,trn:false,bot:'stark',speed:'normal'}};
const PTX={neu:'Erlaubte Karten sind hervorgehoben, die Bots spielen leicht und gemütlich, die Trumpfzahl steht bei der Ansage.',etwas:'Die Trumpfzahl steht bei der Ansage, die Bots spielen mittelstark.',kann:'Keine Hilfen beim Spielen, die Bots spielen stark.'};
const ALLW='Dazu sind die Wissenskarten an und die Freunde-Sprüche aus.';
function apply(kn,l){if(!S.on||!S.prev)S.prev=window.SK_SET.get();S.on=true;S.kn=kn;S.l=l;save();
  const o=Object.assign({know:{g:true,s:true,m:true},friends:false},PRE[kn]);if(window.SK_SET.get().deck==='comic')o.deck='bayern';window.SK_SET.set(o);}
function leave(){if(S.prev){const o=Object.assign({},S.prev);if(window.SK_SET.get().deck==='custom')delete o.deck;window.SK_SET.set(o);}S.on=false;S.prev=null;S.kn=null;S.l=null;save();}
function setupHTML(){const kn=D.kn,l=D.l;return `<div class="panel scp"><h3>Hast du schon mal Schafkopf gespielt?</h3><div class="scq">${KN.map(([k,t,d])=>`<button class="scb ${kn===k?'on':''}" data-kn="${k}" aria-pressed="${kn===k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>
  <h3>In welcher Klasse bist du?</h3><div class="scq">${LV.map(([k,t,d])=>`<button class="scb ${l===k?'on':''}" data-lv="${k}" aria-pressed="${l===k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>
  <p class="k">Danach richtet sich, wie schwer die Mathe-Aufgaben sind. Du kannst das jederzeit ändern.</p>
  <div class="row"><button class="btn pri" data-sc="go" ${kn&&l?'':'disabled'}>Los geht’s</button>${S.on?'<button class="btn" data-sc="home">Abbrechen</button>':''}</div></div>`;}

/* ---------- Übersicht ---------- */
const estN=()=>Object.keys(S.est).length,qzN=()=>S.qz.a+S.qz.b+S.qz.c,woN=()=>WORDS.filter(w=>S.w[w.k]).length;
const NEED={est:3,qz:2,w:15,win:5};
function badges(){const L=window.SK_SET.stand();return[
  {t:'Spielen',ok:L.lern||L.wins>=NEED.win,d:`Lernpfad bis „spielfähig“ (${Math.min(L.done,L.final)} von ${L.final} Leveln) oder ${NEED.win} Spiele gewonnen (${Math.min(L.wins,NEED.win)} von ${NEED.win})`,u:L.lern?'hat im Lernpfad gelernt, wie man Schafkopf spielt':'hat mindestens fünf Spiele gewonnen'},
  {t:'Mathe',ok:estN()>=NEED.est&&qzN()>=NEED.qz,d:`${NEED.est} Schätzfragen aufgelöst (${Math.min(estN(),NEED.est)} von ${NEED.est}) und ${NEED.qz} Aufgabenrunden geschafft (${Math.min(qzN(),NEED.qz)} von ${NEED.qz})`,u:'hat die Wahrscheinlichkeiten hinter dem Spiel erforscht'},
  {t:'Wörter',ok:woN()>=NEED.w,d:`${NEED.w} Wörter und Sprüche gesammelt (${Math.min(woN(),NEED.w)} von ${NEED.w})`,u:'kennt die Sprache am Schafkopftisch'}];}
function homeHTML(){const kn=KN.find(x=>x[0]===S.kn),lv=LV.find(x=>x[0]===S.l),B=badges(),n=B.filter(b=>b.ok).length;
  const go=S.kn==='neu'?['lernen','Zum Lernpfad','Schritt für Schritt von den Karten bis zum ersten eigenen Spiel.']:['training','Zum Training',S.kn==='etwas'?'Spiel gegen drei Bots. Der Trainer erklärt jeden Zug.':'Spiel ohne Hilfen gegen drei starke Bots.'];
  return `<div class="panel scp"><div class="sctop"><div><b>${kn[1]} · Klasse ${lv[1]}</b><p class="k">${PTX[S.kn]} ${ALLW}</p></div><div class="row"><button class="btn" data-sc="setup">Ändern</button><button class="btn" data-sc="off">Schüler-Einstellungen beenden</button></div></div>
  <a class="scgo" href="#${go[0]}"><span><b>${go[1]}</b><span>${go[2]}</span></span><i aria-hidden="true">→</i></a>
  <div class="scgrid">${[['mathe','🎲','Mathe hinter Schafkopf','Schätzen, nachspielen, nachrechnen.',`${estN()} von ${EST.length} geschätzt`],['wort','💬','Wörter-Album','Wer ist „der Alte“, was heißt „schmieren“?',`${woN()} von ${WORDS.length} gesammelt`],['blatt','✏️','Euer eigenes Blatt','Karten zeichnen, einscannen, damit spielen.',''],['urk','🏅','Urkunde','Zeig, was du gelernt hast.',`${n} von 3 Teilen`]].map(([k,i,t,d,s])=>`<button class="lpxt" data-sc="${k}"><span class="ic" aria-hidden="true">${i}</span><b>${t}</b><span class="d">${d}</span><span class="st">${s}</span></button>`).join('')}</div>
  <button class="scb scrk" data-sc="liga"><b>🏆 Rangliste für Klasse oder Schule</b><span>Eine eigene Gruppe gründen, Link teilen und bei der Challenge vergleichen.</span></button></div>`;}
const head=(t,b)=>`<div class="ubhd"><h3>${t}</h3><button class="btn" data-sc="${b||'home'}">‹ Zurück</button></div>`;

/* ---------- Mathe ---------- */
const lvBar=()=>`<div class="scl" role="group" aria-label="Klassenstufe">${LV.map(([k,t])=>`<button class="btn ${S.l===k?'pri':''}" data-ml="${k}" aria-pressed="${S.l===k}">Klasse <span>${t.replace(' bis ','–')}</span></button>`).join('')}</div>`;
const topOf=()=>SM.TOP[S.l].find(t=>t.k===TP);
function matheHTML(){return head('Mathe hinter Schafkopf')+lvBar()+`<h4>Themen</h4><div class="scl1">${SM.TOP[S.l].map(t=>{const e=t.e.filter(id=>S.est[id]!==undefined).length,z=(S.tp||{})[S.l+t.k]||0,st=[t.e.length?`${e} von ${t.e.length} geschätzt`:'',z?`Aufgaben ${z}-mal geschafft`:''].filter(Boolean).join(' · ');return `<button class="scb" data-tp="${t.k}"><b>${t.t}</b><span>${t.d}</span>${st?`<small>${st}</small>`:''}</button>`;}).join('')}</div>
  <h4>Quer durch alle Themen</h4><div class="scgrid two"><button class="lpxt" data-sc="mix"><span class="ic" aria-hidden="true">🧮</span><b>Gemischte Aufgaben</b><span class="d">Sechs Fragen aus allen Themen.</span><span class="st"></span></button><button class="lpxt" data-sc="rech"><span class="ic" aria-hidden="true">📊</span><b>Karten-Rechner</b><span class="d">Wie viele Ober oder Trümpfe bekommt man?</span><span class="st"></span></button></div>`;}
function themaHTML(){const T=topOf(),L=T.e.map(id=>EST.find(e=>e.id===id));return head(T.t,'mathe')+`<p>${T.d}</p>${L.length?`<h4>Schätzen und nachspielen</h4><p class="k">Erst schätzt du. Dann gibt die App die Karten hunderte Male neu und du siehst, wie nah du dran warst.</p>
  <div class="scl1">${L.map(e=>`<button class="scb" data-est="${e.id}"><b>${e.t}</b><span>${S.est[e.id]!==undefined?`Aufgelöst: ${pc(e.p)}, deine Schätzung war ${S.est[e.id]} %`:e.q}</span></button>`).join('')}</div>`:''}
  <h4>Aufgaben</h4><p class="k">Sechs Fragen zu diesem Thema, jedes Mal mit neuen Zahlen.</p><div class="row"><button class="btn pri" data-sc="quiz">Aufgaben starten</button></div>`;}
function estOpen(id){E={e:EST.find(x=>x.id===id),g:50,set:false,n:0,h:0,pts:[],last:null,rng:mulberry32((Math.random()*2**32)>>>0),done:false};V='est';}
function estRun(n){const st=n>100?20:n>10?5:1;for(let i=0;i<n;i++){const r=E.e.run(E.rng);E.n++;if(r.hit)E.h++;E.last=r;if(E.n%st===0||E.n<30)E.pts.push([E.n,E.h/E.n]);}if(E.pts.length>400)E.pts=E.pts.filter((_,i)=>i%2===0||i===E.pts.length-1);}
function chart(){const W=600,H=230,L=66,B=30,T=14,x=n=>L+(W-L-8)*n/E.n,y=p=>T+(H-T-B)*(1-p);const P=E.pts.map(([n,p],i)=>`${i?'L':'M'}${x(n).toFixed(1)} ${y(p).toFixed(1)}`).join('');
  return `<svg class="scch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verlauf der relativen Häufigkeit: nach ${E.n} Runden ${pc(E.h/E.n)}">${[0,.25,.5,.75,1].map(v=>`<path d="M${L} ${y(v)}H${W-8}" class="g"/><text x="${L-6}" y="${y(v)+5}" text-anchor="end">${v*100} %</text>`).join('')}<path d="M${L} ${y(E.g/100)}H${W-8}" class="s"/>${E.done?`<path d="M${L} ${y(E.e.p)}H${W-8}" class="p"/>`:''}<path d="${P}" class="l"/><text x="${W-8}" y="${H-5}" text-anchor="end">${num(E.n)} ${E.n===1?'Runde':'Runden'}</text></svg>
  <p class="scleg"><span class="l">nachgespielt</span><span class="s">deine Schätzung</span>${E.done?'<span class="p">genauer Wert</span>':''}</p>`;}
function estHTML(){const e=E.e;let h=head(e.t,'thema')+`<p class="scqq">${e.q}</p>`;
  if(!E.set)return h+`<div class="scsl"><output id="scOut" for="scG">${E.g} %</output><input type="range" id="scG" min="0" max="100" step="1" value="${E.g}" aria-label="Deine Schätzung in Prozent"></div><div class="row"><button class="btn pri" data-sc="est-set">Das schätze ich</button></div>`;
  h+=`<p>Deine Schätzung: <b>${E.g} %</b>${E.n?` · Nachgespielt: <b>${num(E.h)} von ${num(E.n)}</b> ${E.n===1?'Runde':'Runden'} = <b>${pc(E.h/E.n)}</b>`:'. Jetzt nachspielen:'}</p>`;
  if(E.n)h+=chart();if(E.last&&E.last.cards.length)h+=`<div class="sclast"><span class="k">Letzte Runde: ${E.last.hit?'<b class="c-ok">passt</b>':'<b class="c-bad">passt nicht</b>'}</span><div>${E.last.cards.map(card).join('')}</div></div>`;
  h+=`<div class="k">Runden dazuspielen:</div><div class="scrun">${[1,10,100,1000].map(n=>`<button class="btn" data-run="${n}" aria-label="${num(n)} ${n===1?'Runde':'Runden'} spielen" ${E.n+n>20000?'disabled':''}>+ ${num(n)}</button>`).join('')}</div>`;
  if(!E.done)return h+`<div class="row"><button class="btn pri" data-sc="est-end" ${E.n>=100?'':'disabled'}>Auflösen</button>${E.n>=100?'':'<span class="k">Spiel mindestens 100 Runden, dann kannst du auflösen.</span>'}</div>`;
  const d=Math.abs(E.g-e.p*100),i=topOf().e,nx=EST.find(x=>x.id===i[i.indexOf(e.id)+1]);
  return h+`<div class="coach ${d<=5?'good':d<=15?'ok':'info'}" role="status"><b>Genau sind es ${pc(e.p)}.</b> ${d<=5?'Super geschätzt!':d<=15?'Gar nicht schlecht geschätzt.':'Da lag dein Gefühl daneben. Das geht fast allen so.'}<p class="schow">${e.how}</p></div>
  <p class="k">Je mehr Runden du spielst, desto näher kommt die Kurve meist an den genauen Wert. Das ist das Gesetz der großen Zahlen.</p>
  <div class="row">${nx?`<button class="btn pri" data-est="${nx.id}">Nächste Schätzfrage</button>`:'<button class="btn pri" data-sc="quiz">Zu den Aufgaben</button>'}</div>`;}
/* Aufgaben: sechs Fragen, ab vier richtigen geschafft. Dieselbe Darstellung nutzt auch das Wörter-Quiz. */
function quizNew(){Q={kind:'m',l:S.l,tp:TP,qs:SM.round(S.l,mulberry32((Math.random()*2**32)>>>0),6,TP),i:0,ok:0,a:null,end:false};V='quiz';}
const tab=t=>`<div class="sctab"><table>${t.map((r,i)=>`<tr>${r.map((c,j)=>i&&j?`<td>${c}</td>`:`<th scope="${i?'row':'col'}">${c}</th>`).join('')}</tr>`).join('')}</table></div>`;
function quizHTML(){const w=Q.kind==='w',N=Q.qs.length;const bk=w?'wort':Q.tp?'thema':'mathe';let h=head(w?'Wörter-Quiz':Q.tp?topOf().t:'Gemischte Aufgaben',bk);
  if(Q.end){const g=Q.ok>=Math.ceil(N*2/3);return h+`<div class="lpres"><h3>${w?(Q.ok?'Eingesammelt!':'Nochmal probieren?'):g?'Geschafft!':'Knapp daneben'}</h3><p>${Q.ok} von ${N} richtig.${w?` In deinem Album ${woN()===1?'ist jetzt 1 Eintrag':`sind jetzt ${woN()} Einträge`}.`:g?'':` Ab ${Math.ceil(N*2/3)} richtigen zählt die Runde. Die Zahlen sind jedes Mal neu.`}</p></div><div class="row" style="justify-content:center"><button class="btn pri" data-sc="${w?'wquiz':'quiz'}">Nächste Runde</button><button class="btn" data-sc="${bk}">${w?'Zum Album':Q.tp?'Zum Thema':'Zur Übersicht'}</button></div>`;}
  const q=Q.qs[Q.i];h+=`<div class="lpbar" role="progressbar" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${Q.i}"><i style="width:${Q.i/N*100}%"></i></div><div class="k">Frage ${Q.i+1} von ${N}</div><p class="scqq">${q.q}</p>${q.cards?`<div class="ubhand z">${q.cards.map(card).join('')}</div>`:''}${q.tab?tab(q.tab):''}
  <div class="scop ${w?'w':''}">${q.o.map((x,i)=>`<button class="btn ${Q.a===null?'':i===q.ok?'right':i===Q.a?'wrong':''}" data-qa="${i}" ${Q.a===null?'':'disabled'}>${x}</button>`).join('')}</div>`;
  if(Q.a!==null){const r=Q.a===q.ok;h+=`<div class="coach ${r?'good':'bad'}" role="status">${r?'<b class="c-ok">✓ Richtig!</b>':'<b class="c-bad">✗ Leider nicht.</b>'} ${q.why}</div><div class="row"><button class="btn pri" data-sc="qnext">${Q.i+1<N?'Weiter':'Auswertung'}</button></div>`;}
  return h;}
function rechHTML(){const d=SM.dist(R.g,R.k),g=GRP.find(x=>x[0]===R.g),mx=Math.max(...d.P);let at=1;
  return head('Karten-Rechner','mathe')+`<label class="scsel"><span>Welche Karten?</span><select id="scGr">${GRP.map(x=>`<option value="${x[0]}" ${x[0]===R.g?'selected':''}>${x[1]}</option>`).join('')}</select></label>
  <div class="scl two" role="group" aria-label="Blatt"><button class="btn ${R.k?'':'pri'}" data-rk="0" aria-pressed="${!R.k}">Langes Blatt</button><button class="btn ${R.k?'pri':''}" data-rk="1" aria-pressed="${R.k}">Kurzes Blatt</button></div>
  <p>Davon gibt es <b>${d.K}</b> unter ${d.N} Karten. Du bekommst ${d.n}, im Schnitt also <b>${num(d.mu)}</b> davon.</p>
  <div class="sctab"><table class="scdist"><tr><th scope="col">Anzahl</th><th scope="col">genau so viele</th><th scope="col">mindestens</th></tr>${d.P.map((p,k)=>{const h=`<tr><th scope="row">${k}</th><td><i style="width:${(p/mx*100).toFixed(1)}%"></i><span>${pc(p)}</span></td><td>${pc(Math.min(1,Math.max(0,at)))}</td></tr>`;at-=p;return h;}).join('')}</table></div>
  ${S.l==='c'?`<p class="k">Gerechnet mit P(X = k) = ${SM.bf(SM.bi(d.K,'k')+' · '+SM.bi(d.N-d.K,d.n+'−k'),SM.bi(d.N,d.n))}. Das ist die hypergeometrische Verteilung.</p>`:'<p class="k">Zusammen ergeben alle Zeilen in der Mitte 100 %.</p>'}`;}

/* ---------- Wörter-Album ----------
   Wer eine Bedeutung im Quiz errät, sammelt das Wort. g: k = Kartensprache, t = Sprüche am Tisch, r = Redewendungen, b = Bairisches (js/spruchtag.js). */
const KW=[['s1','Der Alte','Der Eichel-Ober, höchster Trumpf im Spiel.'],['s2','Der Blaue','Der Gras-Ober, zweithöchster Trumpf.'],['s3','Der Rote','Der Herz-Ober.'],['s4','Der Runde','Der Schellen-Ober.'],['s5','Die Sau','Die höchste Karte einer Farbe, anderswo heißt sie Ass.'],['s7','Der Eisenbahner','Ein Zehner.'],['s8','Schmieren','Dem Partner viele Augen in den Stich legen.'],['s9','Davonlaufen','Eine kleinere Karte der Ruffarbe ausspielen statt der gerufenen Sau.'],['s11','Laufende','Die höchsten Trümpfe ohne Lücke.'],['s12','Schneider','Am Ende höchstens 30 Augen haben.'],['s13','Der Spatz','Eine einzelne kleine Farbkarte.'],['s14','Tout','Die Ansage, alle Stiche zu machen.'],['s15','Die Herren','Ober und Unter zusammen.'],['s16','Der Wenz','Ein Spiel, bei dem nur die Unter Trumpf sind.'],['s17','Der Geier','Ein Spiel, bei dem nur die Ober Trumpf sind.']];
const WORDS=KW.map(([id,s,m])=>{const k=KNOW.find(x=>x.id===id);return{k:id,g:'k',s,m,w:k.x,src:`<a href="${KQ[k.q].u}" target="_blank" rel="noopener">${esc(KQ[k.q].n)}</a>`};}).concat(TAG.map(x=>({k:x.g+(hashStr(x.s)%1e6),g:x.g,s:x.s,h:x.h,m:x.m,w:x.w,src:tagSrc(x.q)})));
const WG={k:'Kartensprache',t:'Sprüche am Schafkopftisch',b:'Bairische Lebensweisheiten',r:'Redewendungen aus dem Kartenspiel'};
function wNew(){const rng=Math.random,open=shuffle(WORDS.filter(w=>!S.w[w.k]),rng),pool=[...open.filter(w=>w.g==='k').slice(0,2),...open.filter(w=>w.g!=='k').slice(0,3)];
  const pick=[...new Set([...pool,...open,...shuffle(WORDS.slice(),rng)])].slice(0,5);
  Q={kind:'w',i:0,ok:0,a:null,end:false,qs:pick.map(w=>{const o=[w.m];for(const x of shuffle(WORDS.filter(x=>x.g===w.g&&x!==w),rng))if(o.length<3&&!o.includes(x.m))o.push(x.m);shuffle(o,rng);
    return{w,q:`Was bedeutet <b>„${esc(w.s)}“</b>?`,o:o.map(esc),ok:o.indexOf(w.m),why:`${w.h?`Hochdeutsch: „${esc(w.h)}“. `:''}<b>${esc(w.m)}</b> ${esc(w.w)}`};})};V='wquiz';}
function wortHTML(){return head('Wörter-Album')+`<p>Errate im Quiz, was ein Wort bedeutet, dann landet es hier. Du hast <b>${woN()} von ${WORDS.length}</b>.</p><div class="row"><button class="btn pri" data-sc="wquiz">${woN()?'Weiter sammeln':'Sammeln anfangen'}</button></div>
  ${Object.keys(WG).map(g=>{const L=WORDS.filter(w=>w.g===g),n=L.filter(w=>S.w[w.k]).length;return `<details class="scw" ${n?'open':''}><summary><b>${WG[g]}</b><span>${n} von ${L.length}</span></summary><div>${L.filter(w=>S.w[w.k]).map(w=>`<details class="scwi"><summary>${esc(w.s)}</summary><p>${w.h?`Hochdeutsch: „${esc(w.h)}“. `:''}<b>${esc(w.m)}</b> ${esc(w.w)}</p><p class="k">Quelle: ${w.src}</p></details>`).join('')}${n<L.length?`<p class="k">${L.length-n===1?'Ein Eintrag fehlt':`${L.length-n} Einträge fehlen`} noch.</p>`:'<p class="k">Alles gesammelt!</p>'}</div></details>`;}).join('')}`;}

/* ---------- Eigenes Blatt: Vorlagen und Druck ---------- */
const cuN=()=>Object.keys(CUSTOM.imgs).length;
function blattHTML(){const n=cuN();return head('Euer eigenes Blatt')+`<p>Ein Kartenblatt hat 32 Karten. Teilt sie in der Klasse auf und zeichnet, was zu euch und eurer Gegend passt.</p>
  <ol class="scst"><li><b>Vorlagen drucken</b><span>Vier Seiten A4. Farbe und Zeichen stehen schon in den Ecken, die Mitte ist frei.</span><button class="btn pri" data-sc="p-leer">Vorlagen drucken</button></li>
  <li><b>Zeichnen</b><span>Beim Ober sitzt das Farbzeichen üblicherweise oben, beim Unter unten. Zeichnet nur eigene Bilder, keine fremden Figuren, und erkennbare Personen nur, wenn sie einverstanden sind.</span></li>
  <li><b>Fotografieren und einsetzen</b><span>Jede Karte einzeln und gerade von oben. Im Editor tippt ihr auf die Karte und wählt das Foto. ${n?`Bisher haben ${n} von 32 Karten ein eigenes Bild.`:''}</span><button class="btn" data-sc="edit">Zum Editor</button></li>
  <li><b>Weitergeben</b><span>Im Editor gibt es „Als Datei speichern“. Mit dieser Datei spielt die ganze Klasse mit eurem Blatt.</span></li>
  <li><b>Echte Karten drucken</b><span>${n?`Am besten auf dickem Papier, dann ausschneiden.${n<32?' Karten ohne eigenes Bild kommen im bayerischen Blatt.':''}`:'Geht, sobald mindestens eine Karte ein eigenes Bild hat.'}</span><button class="btn" data-sc="p-voll" ${n?'':'disabled'}>Fertiges Blatt drucken</button></li></ol>`;}
function leer(c){const s=c>>3,r=CUSTOM_RL[c&7],one=x=>`<text x="${x}" y="21" text-anchor="middle" font-family="Vollkorn,Georgia,serif" font-weight="800" font-size="${r.length>1?17:20}" fill="#1d1712">${r}</text><use href="#bp${s}" x="${x-9.5}" y="25" width="19" height="19"/>`,H=one(16)+one(104);
  return `<svg viewBox="0 0 120 180"><rect x=".5" y=".5" width="119" height="179" rx="9" fill="#fff" stroke="#888" stroke-width=".7"/><path d="M30 8H90M30 172H90M8 50V130M112 50V130" stroke="#ccc" stroke-width=".6" stroke-dasharray="3 3"/>${H}<g transform="rotate(180 60 90)">${H}</g><text x="60" y="176" text-anchor="middle" font-size="5.5" font-family="sans-serif" fill="#777">${cardName(c)}</text></svg>`;}
function print(html,cls){let p=$('scPrint');if(p)p.remove();p=document.createElement('div');p.id='scPrint';p.className=cls;p.innerHTML=html;document.body.prepend(p);document.body.classList.add('print-sc');
  const off=()=>{document.body.classList.remove('print-sc');p.remove();removeEventListener('afterprint',off);};addEventListener('afterprint',off);setTimeout(()=>window.print(),60);}
function printDeck(f){const cs=[...Array(32).keys()];let h='';for(let i=0;i<32;i+=9)h+=`<div class="scpg">${cs.slice(i,i+9).map(c=>`<div>${f(c)}</div>`).join('')}</div>`;print(h,'deck');}

/* ---------- Klassen-Rangliste: erklärt nur, die Gruppen selbst liegen auf der Ranglisten-Seite ---------- */
function ligaHTML(){return head('Rangliste für Klasse oder Schule')+`<p>Mit einer Gruppe habt ihr eure eigene Liste. Darin stehen nur die Leute, die ihr einladet.</p>
  <ol class="scst"><li><b>Spitznamen eintragen und mitmachen</b><span>Auf der Startseite den Namen eintippen und „In der Live-Rangliste mitmachen“ einschalten. Sonst sehen euch die anderen nicht. Nehmt keinen vollen Namen: Eure Ergebnisse stehen auch in der allgemeinen Rangliste, und die können alle sehen.</span></li>
  <li><b>Gruppe gründen</b><span>Einer gründet die Gruppe, zum Beispiel „12a“ oder „Schulmeisterschaft“, und verschickt den Einladungslink. Die anderen öffnen ihn und sind dabei.</span></li>
  <li><b>Challenge spielen</b><span>Es zählen Punkte und Sterne aus den 50 Leveln. Alle bekommen dieselben Karten und nur der erste Versuch zählt, das ist fair für alle.</span></li></ol>
  <p class="k">Du kannst in mehreren Gruppen sein, also zum Beispiel in einer für die Klasse und einer für die ganze Schule.</p>
  <div class="row"><button class="btn pri" data-sc="grp">Gruppe gründen oder beitreten</button><a class="btn" href="#challenge">Zur Challenge</a></div>`;}

/* ---------- Urkunde ---------- */
function urkHTML(){const B=badges(),n=B.filter(b=>b.ok).length;return head('Urkunde')+`<p>${n===3?'Du hast alle drei Teile geschafft. Stark!':n?'Du kannst deine Urkunde schon drucken. Was noch fehlt, kommt später einfach dazu.':'Schaffe mindestens einen der drei Teile, dann kannst du deine Urkunde drucken.'}</p>
  <ul class="scbd">${B.map(b=>`<li class="${b.ok?'ok':''}"><i aria-hidden="true">${b.ok?'✓':''}</i><span><b>${b.t}${b.ok?' geschafft':''}</b><small>${b.d}</small></span></li>`).join('')}</ul>
  ${n?`<label class="scsel"><span>Name auf der Urkunde (oder leer lassen und von Hand eintragen)</span><input id="scNm" maxlength="40" autocomplete="off" value="${esc(nm)}"></label><p class="k">Der Name steht nur auf dem Ausdruck. Er wird nicht gespeichert und nicht verschickt.</p><div class="row"><button class="btn pri" data-sc="p-urk">Urkunde drucken</button></div>`:''}`;}
function printUrk(){const B=badges().filter(b=>b.ok),lv=LV.find(x=>x[0]===S.l);print(`<div class="scu"><div class="ra"></div><div class="in"><p class="o">Schafkopf-Trainer</p><h1>Urkunde</h1><div class="nm">${esc(nm)}</div><ul>${B.map(b=>`<li>${b.u}</li>`).join('')}</ul><h2>${B.length===3?'Schafkopf-Kenner':B.length===2?'Schafkopf-Könner':'Schafkopf-Entdecker'}</h2><p class="s">Klassenstufe ${lv[1]}</p><div class="sg"><span>${new Date().toLocaleDateString('de-DE')}<small>Datum</small></span><span>&nbsp;<small>Unterschrift</small></span></div></div><div class="ra"></div></div>`,'urk');}

/* ---------- Rahmen ---------- */
function paint(top){if(!el)return;const f={setup:setupHTML,'':homeHTML,mathe:matheHTML,thema:themaHTML,est:estHTML,quiz:quizHTML,wquiz:quizHTML,rech:rechHTML,wort:wortHTML,blatt:blattHTML,urk:urkHTML,liga:ligaHTML}[V];
  el.innerHTML=V===''||V==='setup'?f():`<div class="panel scp scx">${f()}</div>`;if(top)window.scrollTo(0,0);}
function click(e){const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;let top=false;
  if(d.kn){D.kn=d.kn;}else if(d.lv){D.l=d.lv;}else if(d.ml){S.l=d.ml;save();}
  else if(d.tp){TP=d.tp;V='thema';top=true;}else if(d.est){estOpen(d.est);top=true;}else if(d.run){estRun(+d.run);}
  else if(d.qa!==undefined){if(Q.a!==null)return;Q.a=+d.qa;const q=Q.qs[Q.i];if(Q.a===q.ok){Q.ok++;if(q.w){S.w[q.w.k]=1;save();}}}
  else if(d.rk){R.k=d.rk==='1';}
  else if(d.sc){const k=d.sc;top=true;
    if(k==='go'){apply(D.kn,D.l);V='';}else if(k==='setup'){D={kn:S.kn,l:S.l};V='setup';}else if(k==='off'){leave();D={};location.hash='#start';return;}
    else if(k==='home')V='';else if(k==='quiz')quizNew();else if(k==='mix'){TP='';quizNew();}else if(k==='wquiz')wNew();
    else if(k==='est-set'){E.set=true;top=false;}else if(k==='est-end'){E.done=true;S.est[E.e.id]=E.g;save();top=false;}
    else if(k==='qnext'){Q.a=null;Q.i++;if(Q.i>=Q.qs.length){Q.end=true;if(Q.kind==='m'&&Q.ok>=Math.ceil(Q.qs.length*2/3)){S.qz[Q.l]++;if(Q.tp){S.tp=S.tp||{};S.tp[Q.l+Q.tp]=(S.tp[Q.l+Q.tp]||0)+1;}save();}}}
    else if(k==='edit'){window.SK_SET.set({deck:'custom'});location.hash='#start';setTimeout(()=>$('deckEdit').scrollIntoView({block:'start'}),80);return;}
    else if(k==='grp'){location.hash='#rangliste';setTimeout(()=>$('grpPanel').scrollIntoView({block:'start'}),80);return;}
    else if(k==='p-leer'){printDeck(leer);return;}else if(k==='p-voll'){printDeck(customCard);return;}else if(k==='p-urk'){printUrk();return;}
    else V=k;}
  else return;
  paint(top);
  // Tastatur: Fokus nach dem Neuzeichnen wieder auf einen sinnvollen Knopf
  const sel=d.kn?`[data-kn="${d.kn}"]`:d.lv?`[data-lv="${d.lv}"]`:d.ml?`[data-ml="${d.ml}"]`:d.run?`[data-run="${d.run}"]`:d.rk?`[data-rk="${d.rk}"]`:d.qa!==undefined?'[data-sc="qnext"]':'';
  const t=sel&&el.querySelector(sel);if(t){t.focus({preventScroll:true});if(d.qa!==undefined)t.scrollIntoView({block:'nearest'});}}
function render(){if(!el){el=$('scBox');el.addEventListener('click',click);
    el.addEventListener('input',e=>{if(e.target.id==='scG'){E.g=+e.target.value;$('scOut').textContent=E.g+' %';}if(e.target.id==='scNm')nm=e.target.value.trim();});
    el.addEventListener('change',e=>{if(e.target.id==='scGr'){R.g=e.target.value;paint();$('scGr').focus({preventScroll:true});}});}
  if(!S.on)V='setup';paint();}
return{render,home:()=>{if(S.on)V='';},WORDS,_:()=>({S,E,Q,V,TP})};
})();
window.SCHULE=SCHULE;
