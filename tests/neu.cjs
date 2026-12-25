// Tests für Ansage in zwei Schritten, Wiederholen, Tagesaufgabe, Statistik, Punkteschreiber, Reaktionen, Bot-Stärken.
// Aufruf: node tests/neu.cjs
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..'),E=require('../js/engine.js'),TY={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
let n=0,bad=0;const ok=(t,c,i)=>{n++;if(!c){bad++;console.log('FEHLER:',t,i===undefined?'':JSON.stringify(i));}},sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end();}let b=fs.readFileSync(f);
  if(p.endsWith('app.js'))b=b.toString().replace('let dealer=0;','let dealer=0;window.__ev=x=>eval(x);');r.writeHead(200,{'Content-Type':(TY[path.extname(f)]||'application/octet-stream')+';charset=utf-8'});r.end(b);});
const FAST=`(()=>{const st=window.setTimeout.bind(window);window.setTimeout=(f,d,...a)=>st(f,d>=3000?d:(d||0)/10,...a);})();`;
const ev=(p,f,a)=>p.evaluate(x=>window.__ev(x),'('+f+')('+JSON.stringify(a===undefined?null:a)+')');
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const U=`http://127.0.0.1:${srv.address().port}/`,b=await chromium.launch();
  const ctxOf=async(vp,store)=>{const c=await b.newContext({viewport:vp,isMobile:vp.width<900,hasTouch:vp.width<900,serviceWorkers:'block'});await c.route(/^https?:\/\/(?!127)/,r=>r.abort());await c.addInitScript(FAST);await c.addInitScript(s=>{for(const k in s)if(localStorage.getItem(k)===null)localStorage.setItem(k,JSON.stringify(s[k]));},store||{});return c;};
  const pageOf=async(c,t)=>{const p=await c.newPage();p.on('pageerror',e=>ok(t+': JS '+e.message,false));return p;};
  // ---- Regeln ohne Browser
  for(let d=0;d<500;d++){const a=E.dailyGame(d),st=E.dailySim(a),r=E.result(st);ok('Tagesaufgabe '+d+' lösbar',E.isWin(st,0)&&(a.goal!=='schn'||r.schneider));}
  ok('Tagesaufgabe gleich für alle',JSON.stringify(E.dailyGame(77))===JSON.stringify(E.dailyGame(77)));
  ok('Tageszählung über Zeitumstellung',[0,1,2,3,4].every(k=>E.dayNo(new Date(2027,2,26+k,12))-E.dayNo(new Date(2027,2,26,0,5))===k));
  for(const lv of ['leicht','mittel','stark']){const rnd=E.mulberry32(3);let good=true;for(let s=0;s<12;s++){const h=E.deal(E.mulberry32(s+50),s%2),st=E.newState(h,{type:s%3?'solo':'ramsch',trump:s%3?s%4:2,player:s%3?0:-1},s%4);while(st.tricks.length<st.nt){const c=E.botPlayLv(st,lv,rnd);if(!E.legal(st,st.turn).includes(c))good=false;E.play(st,c);}}ok('Bot '+lv+' spielt nur erlaubte Karten',good);}
  const jobs=[];
  for(const [vn,vp] of [['PC',{width:1280,height:800}],['hoch',{width:390,height:844}],['klein',{width:360,height:640}],['quer',{width:844,height:390}]]){
   jobs.push(async()=>{const c=await ctxOf(vp,{'sk-name':'Jason','sk-extra':{bettel:true,fwenz:true,fgeier:true,tout:true,hochzeit:true}}),p=await pageOf(c,vn);await p.goto(U+'#training');await p.waitForSelector('[data-ann]',{state:'attached'});
    // Ansage: jede Spielart mit Farbe führt zu den richtigen Knöpfen und zum richtigen Spiel
    const bids=async()=>ev(p,()=>{clearTimeout(timer);G.leader=0;G.st=null;G.bidding=true;G.ended=false;G.hz=null;G.au=auNew(0,[0]);G.au.x=G.x;G.au.maxRank=2.5;bidSel='';toutSel=false;for(let s=1;!callable(G.hands[0]).length||hochzeitOK(G.hands[0]);s++)G.hands=deal(mulberry32(s));auAnn(G.au,0,true);[1,2,3].forEach(s=>auAnn(G.au,s,false));render();return callable(G.hands[0]).length;});
    for(const t of ['sau','solo','fwenz','fgeier']){const cl=await bids();await p.click(`#g-side [data-bsel="${t}"]`);const v=await p.evaluate(()=>[...document.querySelectorAll('#g-side [data-bid]')].map(x=>{const q=x.getBoundingClientRect();return[x.dataset.bid,q.left>=0&&q.right<=innerWidth&&q.height>=44,x.innerText];}));
      ok(`${vn}: ${t} Farben`,v.length===(t==='sau'?cl:4)&&v.every(x=>x[0].startsWith(t+'-')&&x[1]),v);
      if(t!=='sau')ok(`${vn}: ${t} Trumpfzahl`,await ev(p,t=>[0,1,2,3].every(s=>{const n=G.hands[0].filter(c=>isTrump(c,{type:t,trump:s})).length,e=document.querySelector(`#g-side [data-bid="${t}-${s}"] small`);return parseInt(e.textContent)===n||(!n&&/keine/.test(e.textContent));}),t));
      await p.click('#g-side [data-bsel=""]');ok(`${vn}: zurück`,await p.evaluate(()=>!!document.querySelector('#g-side [data-bsel="solo"]')));await p.click(`#g-side [data-bsel="${t}"]`);await p.click(`#g-side [data-bid="${v[v.length-1][0]}"]`);
      ok(`${vn}: ${t} wird gespielt`,await ev(p,b=>gameName(G.st.game)===gameName(parseBid(b)),v[v.length-1][0]));}
    // Spiel zu Ende, Statistik zählt einmal, Wiederholung zählt nicht
    const run=()=>ev(p,()=>new Promise(res=>{const f=()=>{if(G.ended)return res();if(!G.busy&&G.st&&G.st.turn===0&&!G.show){const L=legal(G.st,0);userPlay(L[L.length-1]);}setTimeout(f,60);};f();}));
    const cnt=()=>ev(p,()=>Object.values(STATS.n).reduce((a,x)=>a+x[0],0));
    await run();ok(vn+': Statistik zählt 1',await cnt()===1,await cnt());
    const a=await ev(p,()=>({ord:plOrder(G.st).map(x=>x.c),g:gameName(G.st.game),pts:teamPts(G.st,0),dec:G.dec.map(d=>d.n),bad:G.dec.filter(d=>d.r!=='ok').map(d=>d.n)}));
    ok(vn+': alle vier Blätter',await p.evaluate(()=>document.querySelectorAll('#g-side .allh .card').length)===32);
    await p.evaluate(()=>document.querySelector('#g-side .endbar [data-re="0"]').click());await sleep(100);await run();
    const z=await ev(p,()=>({ord:plOrder(G.st).map(x=>x.c),g:gameName(G.st.game),pts:teamPts(G.st,0),cmp:!!document.querySelector('.recmp')}));
    ok(vn+': Nochmal ist dasselbe Spiel',z.g===a.g&&z.cmp&&String(z.ord)===String(a.ord)&&z.pts===a.pts,[a,z]);ok(vn+': Wiederholung zählt nicht',await cnt()===1);
    if(a.bad.length){const k=a.bad[a.bad.length-1];await p.evaluate(k=>document.querySelector(`#g-side .dec [data-re="${k}"]`).click(),k);await sleep(80);
      ok(vn+': Ab hier nochmal',await ev(p,k=>G.st.turn===0&&G.st.played.length===k&&!G.ended&&G.dec.every(d=>d.n<k),k));ok(vn+': gleiche Lage',String(await ev(p,()=>plOrder(G.st).map(x=>x.c)))===String(a.ord.slice(0,k)));await run();}
    // Zug zurück mitten im Spiel
    await ev(p,()=>{document.querySelector('#bNew').click();});await sleep(50);await ev(p,()=>new Promise(res=>{const f=()=>{if(G.st&&G.st.tricks.length>=2&&!G.busy&&G.st.turn===0&&!G.show)return res();if(G.au&&!G.st&&G.au.turn===0)G.au.ph==='ann'?userAnn(false):userDecl(null);else if(G.hz&&!G.st&&G.hz.order[G.hz.i]===0&&G.hz.partner<0)hzAnswer(0,false);else if(G.st&&!G.busy&&G.st.turn===0&&!G.show)userPlay(legal(G.st,0)[0]);setTimeout(f,60);};f();}));
    const u=await ev(p,()=>({n:G.st.played.length,h:G.st.hands[0].length}));await p.evaluate(()=>document.querySelector('#bUndo').click());await sleep(80);const w=await ev(p,()=>({n:G.st.played.length,h:G.st.hands[0].length,t:G.st.turn,re:G.re,sum:G.st.pts.reduce((a,b)=>a+b)}));
    ok(vn+': Zug zurück',w.n<u.n&&w.h===u.h+1&&w.t===0&&w.re,[u,w]);
    ok(vn+': Trümpfe-Übersicht',await ev(p,()=>{const k=knowInGame(G.st).filter(c=>isTrump(c,G.st.game)),q=document.querySelectorAll('#g-side .gone .card'),x=document.querySelectorAll('#g-side .gone .card.weg');return q.length===k.length&&x.length===k.filter(c=>G.st.played.includes(c)).length;}));
    // Tagesaufgabe
    await p.goto(U+'#aufgabe');await sleep(80);ok(vn+': Aufgabe passt',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelectorAll('.dghand .card').length===8));
    await p.click('#dgBox [data-day]');await sleep(80);await ev(p,()=>{clearTimeout(timer);while(G.st.tricks.length<8)play(G.st,botPlay(G.st));finish();});
    ok(vn+': Aufgabe geschafft, 3 Sterne',await ev(p,()=>{const d=dailyGet(dayNo(today()));return G.goalOK&&d&&d.s===3&&!d.l&&dailyStreak()===1;}));
    await p.evaluate(()=>document.querySelector('#bRetry').click());await sleep(60);ok(vn+': zweiter Versuch',await ev(p,()=>G.mode==='tag'&&G.try===2&&!G.ended));
    await ev(p,()=>new Promise(res=>{const f=()=>{if(G.st.tricks.length>=2&&!G.busy&&G.st.turn===0&&!G.show)return res();if(!G.busy&&G.st.turn===0&&!G.show)userPlay(legal(G.st,0)[0]);setTimeout(f,40);};f();}));
    {const n0=await ev(p,()=>G.st.played.length);await p.goto(U+'?neu=1#aufgabe');await sleep(80);ok(vn+': nach Neuladen weiterspielen',/Weiterspielen/.test(await p.innerText('#dgBox')));ok(vn+': Teilen-Knopf',await p.isVisible('[data-dshare]'));await p.click('#dgBox [data-day]');await sleep(60);const q=await ev(p,()=>[G.st.played.length,G.try]);ok(vn+': gleicher Stand, gleicher Versuch',q[0]>=n0&&q[1]===2,[n0,q]);}
    ok(vn+': Serie und Nachholen',await ev(p,()=>{const n=dayNo(today());DAILY={};DAILY[n-1]={s:2};DAILY[n-2]={s:1};DAILY[n-3]={s:3,l:1};const a=dailyStreak();DAILY[n]={s:3};const b=dailyStreak();const s=dailyStrip();const keep=DAILY;DAILY={};LS.set('sk-daily-cur',null);syncApply({d:s});const same=dailyStreak()===3&&DAILY[n-3].l===1;return a===2&&b===3&&same;}));
    await p.goto(U+'#statistik');await sleep(60);ok(vn+': Statistik-Seite',await p.evaluate(()=>/Gegen|als Spieler|Ramsch/.test(document.getElementById('stBox').innerText)&&document.documentElement.scrollWidth<=innerWidth));
    ok(vn+': kein Advent im Menü',await p.evaluate(()=>!document.querySelector('.nav a[href="#advent"]')&&!document.querySelector('.tile[href="#advent"]')));await p.goto(U+'#advent');ok(vn+': Kalender noch da',await p.evaluate(()=>document.querySelectorAll('#cal .door').length===24));
    ok(vn+': Kopfzeile einzeilig oder rollbar',await p.evaluate(()=>{const t=[...document.querySelectorAll('.nav a')].map(a=>Math.round(a.getBoundingClientRect().top));return new Set(t).size===1&&document.documentElement.scrollWidth<=innerWidth;}));
    await c.close();});
   jobs.push(async()=>{const c=await ctxOf(vp,{'sk-name':'Jason'}),p=await pageOf(c,'Punkte '+vn),fit=async t=>ok(`Punkte ${vn} ${t}`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#pzBox .btn')].every(b=>!b.getClientRects().length||b.offsetHeight>=44)));
    await p.goto(U+'#punkte');await p.click('[data-pn="5"]');for(const [i,x] of ['Lini','Basti','Jan','Maximiliane-Sophie'].entries())await p.fill(`[data-pname="${i+1}"]`,x);await p.fill('[data-pt=lauf]','5');await fit('Start');await p.click('#pzStart');await fit('Formular');
    ok('Punkte: Geber setzt aus',await p.evaluate(()=>document.querySelectorAll('[data-pp]').length===4&&!document.querySelector('[data-pp="0"]')));ok('Punkte: unvollständig gesperrt',await p.isDisabled('#pzAdd'));
    await p.click('[data-pp="1"]');await p.click('[data-pm="2"]');await p.click('[data-pr="1"]');await p.click('[data-px=sw]');await p.click('[data-pl="1"]');await p.click('[data-px=k]');await p.click('#pzAdd');// (10+10+10+3*5)*2=90
    const st=()=>p.evaluate(()=>PZ.totals(JSON.parse(localStorage.getItem('sk-pz')).cur));ok('Punkte: Sauspiel',String(await st())==='0,90,90,-90,-90',await st());
    await p.click('[data-pf=wenz]');await p.click('[data-pp="0"]');await p.click('[data-pr="0"]');await p.click('[data-px=tout]');await p.click('#pzAdd');// Geber Lini; (50)*2=100, 3x
    ok('Punkte: Wenz Tout verloren',String(await st())==='-300,90,190,10,10',await st());
    await p.click('[data-pf=ramsch]');await p.click('[data-pp="3"]');await p.click('#pzAdd');ok('Punkte: Ramsch',String(await st())==='-290,100,190,-20,20',await st());
    await p.click('#pzUndo');ok('Punkte: gelöscht',String(await st())==='-300,90,190,10,10');await p.click('#pzRedo');ok('Punkte: zurückgeholt',String(await st())==='-290,100,190,-20,20');
    await p.click('#pzSkip');ok('Punkte: Geber weiter',await p.evaluate(()=>JSON.parse(localStorage.getItem('sk-pz')).cur.dealer===4));await p.reload();ok('Punkte: nach Neuladen da',String(await st())==='-290,100,190,-20,20');
    ok('Punkte: Zahlungen gehen auf',await p.evaluate(()=>{for(let k=0;k<300;k++){const t=Array.from({length:5},()=>Math.round((Math.random()-.5)*400));t[4]-=t.reduce((a,b)=>a+b);const z=PZ.settle(t),r=t.slice();for(const x of z){r[x.von]+=x.x;r[x.an]-=x.x;}if(r.some(v=>v)||z.length>4)return false;}return true;}));
    ok('Punkte: Summe immer 0',await p.evaluate(()=>{const T={sau:10,solo:50,sch:10,lauf:7,ram:10};for(const type of ['sau','wenz','geier','solo','ramsch','hochzeit','fwenz','fgeier','bettel'])for(const win of [true,false])for(let k=0;k<3;k++){const d=PZ.calc({type,p:1,m:3,win,sch:true,sw:k>1,lauf:4,k,tout:k===1,durch:win},T,[0,1,2,3],4);if(!d||d.reduce((a,b)=>a+b)!==0)return false;}return true;}));
    await fit('Stand');await p.click('#pzEnd');await p.click('#pzEnd');ok('Punkte: Runde gespeichert',await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('sk-pz'));return!d.cur&&d.old.length===1&&/Frühere Runden/.test(document.getElementById('pzBox').innerText);}));await c.close();});}
  jobs.push(async()=>{const c=await ctxOf({width:390,height:844},{'sk-name':'Jason','sk-hl':true}),h=await pageOf(c,'Host'),g=await pageOf(c,'Gast');await h.goto(U+'?nettest#online');await g.goto(U+'?nettest#online');await h.click('#oHost');await h.waitForSelector('#oStart');
    await h.click('.cfgbox summary');await h.selectOption('#cfBot','stark');await sleep(80);ok('Online: Bots stark',/Bots stark/.test(await h.innerText('#o-room')));const code=(await h.innerText('#o-room')).match(/[A-Z]+-\d{4}/)[0];await g.fill('#oCode',code);await g.click('#oJoin');await g.waitForSelector('#o-room .seatl');await h.click('#oStart');
    let said=false,cnt=0,end=false;for(const t0=Date.now();Date.now()-t0<60000&&!end;){for(const p of [h,g]){if(await p.evaluate(()=>{const r=document.getElementById('o-room'),q=s=>r.querySelector(s),e=q('[data-ann=pass]')||q('[data-bid=pass]')||q('#o-hand .card.ok');if(e)e.click();return!!q('.endbar');}))end=true;}
      if(!said&&await g.evaluate(()=>{const t=document.querySelector('.tre');return!!t&&t.getClientRects().length>0;})){said=true;await g.click('.tre');await g.click('[data-re=gut]');await sleep(200);cnt=await h.evaluate(()=>[...document.querySelectorAll('.say.re')].filter(x=>/Gut gespielt/.test(x.textContent)&&!x.closest('.s0')).length);ok('Online: Reaktion kommt an',cnt===1,cnt);ok('Online: eigene Blase',await g.evaluate(()=>!!document.querySelector('.seat.s0 .say.re')));}
      await sleep(25);}
    ok('Online: Reaktion geschickt und Spiel beendet',said&&end,[said,end]);await sleep(4300);ok('Online: Blase verschwindet',await h.evaluate(()=>!document.querySelector('.say.re')));
    for(const p of [h,g])ok('Online: Statistik einmal',await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('sk-stats'));return Object.values(s.n).reduce((a,x)=>a+x[0],0)>=1;}));await c.close();});
  const q=jobs.slice();await Promise.all(Array.from({length:3},async()=>{while(q.length){const j=q.shift();try{await j();}catch(e){ok('Ablauf: '+e.message.slice(0,400),false);}}}));
  await b.close();srv.close();console.log(`${n-bad} von ${n} ok`);process.exit(bad?1:0);})();
