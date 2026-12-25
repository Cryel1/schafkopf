// Tests für den Bereich „Für Schüler“: Rechnung (Simulation gegen genauen Wert, Aufgaben) und Bedienung in vier Bildschirmgrößen.
// Aufruf: node tests/schule.cjs [Ordner für Bilder]   (ca. 1 Min)
const http=require('http'),fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'..'),OUT=process.argv[2],TY={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
let n=0,bad=0;const ok=(t,c,i)=>{n++;if(!c){bad++;console.log('FEHLER:',t,i===undefined?'':JSON.stringify(i));}};
const src=f=>fs.readFileSync(path.join(ROOT,'js',f),'utf8');
const c={console,Math};vm.createContext(c);vm.runInContext(src('engine.js')+src('schule-mathe.js')+';globalThis.SM=SM;globalThis.E={mulberry32};',c);const {SM,E}=c;
// Schätzfragen: 40 000 Runden müssen zum genauen Wert passen (5 Standardabweichungen)
for(const e of SM.EST){const r=E.mulberry32(7),N=40000;let h=0;for(let i=0;i<N;i++)if(e.run(r).hit)h++;ok('Schätzfrage '+e.id,Math.abs(h/N-e.p)<5*Math.sqrt(e.p*(1-e.p)/N),[h/N,e.p]);
  const m=e.how.match(/[\d,]+(?= %)/g).map(x=>+x.replace(',','.'));ok('Rechenweg '+e.id+' nennt den Wert',m.some(x=>Math.abs(x-e.p*100)<=.051),[m,e.p]);}
// Aufgaben: immer 3 oder 4 verschiedene Antworten, die richtige dabei, nichts Kaputtes im Text
for(const l of ['a','b','c'])for(const k in SM.GEN[l]){const r=E.mulberry32(3);for(let i=0;i<400;i++){const q=SM.GEN[l][k](r),t=q.q+q.o.join('|')+q.why;ok(`Aufgabe ${l}.${k}`,q.ok>=0&&new Set(q.o).size===q.o.length&&q.o.length>=3&&!/NaN|undefined|Infinity|-\d+ %/.test(t),q);}}
// Themen: jede Schätzfrage und jede Aufgabenart kommt genau einmal vor, jede Runde hat sechs verschiedene Fragen
for(const l of ['a','b','c']){const T=SM.TOP[l],e=[].concat(...T.map(t=>t.e)).sort().join(),g=[].concat(...T.map(t=>t.g)).sort().join();ok('Themen '+l+' vollständig',e===SM.EST.filter(x=>x.l===l).map(x=>x.id).sort().join()&&g===Object.keys(SM.GEN[l]).sort().join(),[e,g]);
  for(const t of T.map(t=>t.k).concat(''))for(let i=0;i<200;i++){const q=SM.round(l,E.mulberry32(i),6,t);ok(`Runde ${l}.${t}`,q.length===6&&new Set(q.map(x=>x.q+(x.tab||x.cards||''))).size===6,q.map(x=>x.q));}}
for(const g of SM.GRP)for(const s of [false,true]){const d=SM.dist(g[0],s);ok('Rechner '+g[0],Math.abs(d.P.reduce((a,x)=>a+x,0)-1)<1e-9&&Math.abs(d.P.reduce((a,x,i)=>a+x*i,0)-d.mu)<1e-9,d);}
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':(TY[path.extname(f)]||'application/octet-stream')+';charset=utf-8'});r.end(fs.readFileSync(f));});
(async()=>{const {chromium}=require('playwright');await new Promise(r=>srv.listen(0,'127.0.0.1',r));const U=`http://127.0.0.1:${srv.address().port}/`,b=await chromium.launch();
 await Promise.all([['PC',1280,800],['hoch',390,844],['klein',320,640],['quer',844,390]].map(async([vn,w,h])=>{const small=w<900,x=await b.newContext({viewport:{width:w,height:h},isMobile:small,hasTouch:small,serviceWorkers:'block',deviceScaleFactor:OUT?2:1});await x.route(/^https?:\/\/(?!127)/,r=>r.abort());
  await x.addInitScript(()=>{window.print=()=>{window.__pr=(window.__pr||0)+1;};if(!localStorage.getItem('sk-hl')){localStorage.setItem('sk-hl','true');localStorage.setItem('sk-deck','"comic"');localStorage.setItem('sk-spr-friends','true');}});
  const p=await x.newPage();p.on('pageerror',e=>ok(vn+': JS '+e.message,false));
  const shot=async t=>{const o=await p.evaluate(()=>({w:document.documentElement.scrollWidth,i:innerWidth,sm:[...document.querySelectorAll('#scBox button,#scBox select,#scBox summary')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height<43.5).map(e=>e.innerText),cut:[...document.querySelectorAll('#scBox button')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText)}));ok(`${vn} ${t}: Breite`,o.w<=o.i,o);ok(`${vn} ${t}: Knöpfe`,!o.sm.length&&!o.cut.length,o);if(OUT)await p.screenshot({path:`${OUT}/${vn}-${t}.png`,fullPage:true});};
  const ls=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k),sc=k=>p.click(`#scBox [data-sc="${k}"]`);
  await p.goto(U+'#start');await p.click('#bMore');await p.click('#menu a[href="#schueler"]');await p.waitForSelector('[data-kn]');await shot('1-Abfrage');
  ok(vn+': Los erst nach beiden Antworten',await p.isDisabled('[data-sc="go"]'));await p.click('[data-kn="kann"]');await p.click('[data-lv="c"]');await sc('go');
  ok(vn+': Einstellungen gesetzt',await ls('sk-hl')===false&&await ls('sk-bot')==='stark'&&await ls('sk-deck')==='bayern'&&await ls('sk-spr-friends')===false&&(await ls('sk-know')).m===true);await shot('2-Uebersicht');
  await sc('setup');await p.click('[data-kn="neu"]');await sc('go');ok(vn+': Änderung greift',await ls('sk-hl')===true&&await ls('sk-bot')==='leicht');
  await sc('mathe');await shot('3-Mathe');
  const quiz=async(t,go)=>{for(let i=0;i<6;i++){const a=await p.evaluate(()=>{const q=window.SCHULE._().Q;return q.qs[q.i].ok;});await p.click(`[data-qa="${a}"]`);await shot(`5-Aufgabe-${t}${i}`);await sc('qnext');}ok(vn+': Runde geschafft',/Geschafft/.test(await p.innerText('#scBox')));await p.click(`.ubhd [data-sc="${go}"]`);};
  for(const l of ['a','b','c']){await p.click(`[data-ml="${l}"]`);await shot('3-Themen-'+l);const tps=await p.$$eval('[data-tp]',e=>e.map(x=>x.dataset.tp));ok(vn+': Themen '+l,tps.length===SM.TOP[l].length);
   for(const t of tps){await p.click(`[data-tp="${t}"]`);await shot('3-Thema-'+l+t);const ids=await p.$$eval('[data-est]',e=>e.map(x=>x.dataset.est));
    for(const id of ids){await p.click(`[data-est="${id}"]`);await p.fill('#scG','30');await sc('est-set');ok(vn+': Auflösen gesperrt',await p.isDisabled('[data-sc="est-end"]'));await p.click('[data-run="1"]');await p.click('[data-run="100"]');await p.click('[data-run="1000"]');await sc('est-end');if(['a1','b3','c1','c4'].includes(id)||!OUT)await shot('4-Schaetzen-'+id);await p.click('.ubhd [data-sc="thema"]');}
    await sc('quiz');await quiz(l+t,'thema');await p.click('.ubhd [data-sc="mathe"]');}
   await sc('mix');await quiz(l+'mix','mathe');}
  ok(vn+': Fortschritt je Thema',Object.keys((await ls('sk-sch')).tp).length===11);
  await sc('rech');await p.selectOption('#scGr','ob');await p.click('[data-rk="1"]');await shot('6-Rechner');await sc('mathe');await sc('home');
  await sc('wort');await sc('wquiz');for(let r=0;r<4;r++){for(let i=0;i<5;i++){const a=await p.evaluate(()=>{const q=window.SCHULE._().Q;return q.qs[q.i].ok;});await p.click(`[data-qa="${r===3&&i===4?(a+1)%3:a}"]`);if(!i)await shot('7-Woerter-'+r);await sc('qnext');}if(r<3)await sc('wquiz');}
  await p.click('.ubhd [data-sc="wort"]');await p.click('.scwi summary');await shot('8-Album');ok(vn+': 19 Wörter, falsches nicht dabei',Object.keys((await ls('sk-sch')).w).length===19);
  ok(vn+': Schlüssel eindeutig',await p.evaluate(()=>new Set(SCHULE.WORDS.map(w=>w.k)).size===SCHULE.WORDS.length));await sc('home');
  await sc('urk');await p.fill('#scNm','Alex <b>');await shot('9-Urkunde');
  const pdf=async t=>{await p.waitForFunction(()=>window.__pr);const o=await p.pdf({preferCSSPageSize:true,format:'A4',printBackground:true});if(OUT)fs.writeFileSync(`${OUT}/${vn}-${t}.pdf`,o);await p.evaluate(()=>{window.__pr=0;dispatchEvent(new Event('afterprint'));});return (o.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;};
  await sc('p-urk');ok(vn+': Urkunde eine Seite',await pdf('Urkunde')===1);ok(vn+': Druckbereich weg',!await p.$('#scPrint'));await sc('home');
  await sc('liga');await shot('11-Klassenliste');await sc('grp');await p.waitForTimeout(300);ok(vn+': Gruppen-Bereich sichtbar',await p.evaluate(()=>{const q=document.getElementById('grpPanel').getBoundingClientRect();return document.getElementById('v-rangliste').classList.contains('on')&&q.top<innerHeight&&q.bottom>0&&document.documentElement.scrollWidth<=innerWidth;}));if(OUT)await p.screenshot({path:`${OUT}/${vn}-12-Rangliste.png`});await p.goto(U+'#schueler');await p.waitForSelector('[data-sc="home"]');await sc('home');
  await sc('blatt');await shot('10-Blatt');await sc('p-leer');const pg=await pdf('Vorlagen');ok(vn+': Vorlagen vier Seiten',pg===4,pg);ok(vn+': fertiges Blatt gesperrt',await p.isDisabled('[data-sc="p-voll"]'));
  await sc('home');await sc('off');ok(vn+': alte Einstellungen zurück',await ls('sk-hl')===true&&await ls('sk-deck')==='comic'&&await ls('sk-spr-friends')===true&&await ls('sk-bot')==='mittel'&&(await ls('sk-know')).m===false);
  ok(vn+': Name nicht gespeichert',!await p.evaluate(()=>JSON.stringify(localStorage).includes('Alex')));
 }));await b.close();srv.close();console.log(`${n-bad} von ${n} Prüfungen gut`);process.exit(bad?1:0);})();
