// End-to-End-Test für den Schafkopf-Trainer.
// Aufruf: node tests/e2e.cjs <ordner-mit-index.html> [ausgabe.json]
// Startet einen kleinen Webserver, spielt Training, Adventskalender, Challenge
// und einen Online-Tisch (Testmodus ?nettest) in Desktop- und Handy-Größe durch.
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium,devices}=require('playwright');
const ROOT=path.resolve(process.argv[2]||'.'),OUT=process.argv[3];
// Optional nur ein Teil, damit vier Teile gleichzeitig laufen können: pc | handy | lernen | rest
const PART=process.argv[4]||'',on=x=>!PART||PART===x;
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const server=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
  const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);r.end();return;}
  r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
const FAST=`(()=>{const st=window.setTimeout.bind(window);window.setTimeout=(f,d,...a)=>st(f,Math.min(d||0,2000)/8,...a);})();`;
const res={errors:[],checks:[],games:{}};
const ok=(name,cond,info)=>{res.checks.push({name,ok:!!cond,info});if(!cond)console.log('FEHLER:',name,info||'');};
const bidSel=v=>v.endsWith('*')?`[data-bsel="${v.slice(0,-1)}"]`:`[data-bid="${v}"]`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function newPage(browser,mobile,store){
  const ctx=await browser.newContext(mobile?{...devices['iPhone 12']}:{viewport:{width:1280,height:850}});
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
  await ctx.addInitScript(FAST);
  await ctx.addInitScript(s=>{if(!sessionStorage.getItem('init')){sessionStorage.setItem('init','1');for(const k in s)localStorage.setItem(k,JSON.stringify(s[k]));}},store||{});
  const page=await ctx.newPage();const tag=mobile?'mobil':'desktop';
  page.on('pageerror',e=>{res.errors.push(tag+': '+e.message);console.log('JS-FEHLER',tag,e.message);});
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_FAILED|net::/.test(m.text())){res.errors.push(tag+': '+m.text());console.log('KONSOLE',tag,m.text());}});
  return {ctx,page,tag};}
async function noOverflow(page,tag,where){const o=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);ok(`${tag}: kein seitliches Verrutschen (${where})`,o<=1,o);}
// Spielt ein Spiel im Ansicht #spiel bis zum Ende. bidPolicy(buttons)->value
async function playGame(page,bidPolicy,maxSteps=600){
  for(let i=0;i<maxSteps;i++){
    const s=await page.evaluate(()=>{const side=document.getElementById('g-side');
      const bids=[...side.querySelectorAll('[data-bsel]:not([data-bsel=""]):not([disabled])')].map(b=>b.dataset.bsel+'*').concat([...side.querySelectorAll('[data-bid]')].map(b=>b.dataset.bid));
      const ann=[...side.querySelectorAll('[data-ann]')].map(b=>b.dataset.ann);
      const ok=[...document.querySelectorAll('#g-hand .card.ok')].map(b=>b.dataset.c);
      const ended=/Auswertung: \d+ von \d+/.test(side.innerText);
      return {bids,ann,ok,ended,side:side.innerText};});
    if(s.ended)return s.side;
    const clk=sel=>page.evaluate(sel=>{const e=document.querySelector(sel);if(e)e.click();},sel);
    if(s.ann.length){await clk(`#g-side [data-ann="${bidPolicy(s.ann,'ann')}"]`);await sleep(30);continue;}
    if(s.bids.length){await clk('#g-side '+bidSel(bidPolicy(s.bids,'bid')));await sleep(30);continue;}
    if(s.ok.length){await clk(`#g-hand .card[data-c="${s.ok[0]}"]`);await sleep(20);continue;}
    await sleep(40);}
  throw new Error('Spiel endet nicht');}
async function views(page,tag){
  for(const v of ['start','training','challenge','advent','aufgabe','punkte','statistik','online','rangliste','regeln','buch']){
    await page.goto(`${BASE}#${v}`);await sleep(150);
    ok(`${tag}: Ansicht ${v} sichtbar`,await page.evaluate(v=>document.getElementById('v-'+(v==='training'?'spiel':v))?.classList.contains('on')||document.getElementById('v-'+v)?.classList.contains('on'),v));
    await noOverflow(page,tag,v);}}

// Nachgebaute Firebase (Anmeldung + Realtime-Database-REST) für den Spielercode-Test
const FBDB={};let fbUid=0;
async function mockFirebase(ctx){
  await ctx.route(/identitytoolkit\.googleapis\.com|securetoken\.googleapis\.com/,r=>{fbUid++;r.fulfill({contentType:'application/json',body:JSON.stringify({localId:'u'+fbUid,user_id:'u'+fbUid,idToken:'tok'+fbUid,id_token:'tok'+fbUid,refreshToken:'r',refresh_token:'r',expiresIn:'3600',expires_in:'3600'})});});
  await ctx.route(/firebasedatabase\.app/,r=>{const u=new URL(r.request().url()),k=u.pathname.replace(/\.json$/,''),m=r.request().method();
    if(m==='GET')return r.fulfill({contentType:'application/json',body:JSON.stringify(k.split('/').filter(Boolean).reduce((o,x)=>o&&o[x],FBDB)??null)});
    if(m==='PUT'&&FB_STRICT&&/scores/.test(k)){const b=JSON.parse(r.request().postData());if(b.g||b.k)return r.fulfill({status:401,contentType:'application/json',body:'{"error":"Permission denied"}'});}
    if(m==='DELETE'){const segs=k.split('/').filter(Boolean),l=segs.pop(),o=segs.reduce((o,x)=>o&&o[x],FBDB);if(o)delete o[l];return r.fulfill({contentType:'application/json',body:'null'});}
    if(m==='PUT'){const segs=k.split('/').filter(Boolean);let o=FBDB;for(const x of segs.slice(0,-1))o=o[x]=o[x]||{};o[segs[segs.length-1]]=JSON.parse(r.request().postData());return r.fulfill({contentType:'application/json',body:r.request().postData()});}
    r.fulfill({contentType:'application/json',body:'null'});});}
let FB_STRICT=false;
async function groupTest(browser){
  const mk=async(store,mobile,url)=>{const ctx=await browser.newContext(mobile?{...devices['iPhone 12']}:{viewport:{width:1280,height:850}});await mockFirebase(ctx);
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!.*(firebasedatabase|googleapis\.com\/v1))/,r=>r.abort());await ctx.addInitScript(FAST);
    await ctx.addInitScript(s=>{if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');for(const k in s)localStorage.setItem(k,JSON.stringify(s[k]));}},store);
    const p=await ctx.newPage();p.on('pageerror',e=>{res.errors.push('gruppe: '+e.message);console.log('JS-FEHLER gruppe',e.message);});await p.goto(url||BASE+'#rangliste');await p.waitForTimeout(400);return {ctx,p};};
  const res1={"1":{done:true,pts:80,stars:2,ok:4,tot:5,ts:1}};
  const C=await mk({'sk-live':true,'sk-name':'Carl','sk-prog':res1});
  const A=await mk({'sk-live':true,'sk-name':'Anna','sk-prog':res1});
  await A.p.fill('#grpNm','Klasse 7b');await A.p.click('#grpNewB');await A.p.waitForTimeout(500);
  const code=await A.p.evaluate(()=>JSON.parse(localStorage.getItem('sk-grp'))[0]);
  const link=await A.p.evaluate(()=>{let t='';navigator.clipboard.writeText=x=>{t=x;return Promise.resolve();};document.querySelector('[data-gl]').click();return new Promise(r=>setTimeout(()=>r(t),50));});
  ok('gruppe: Link enthält Namen',/n=Klasse%207b/.test(link)&&/Klasse 7b/.test(link),link);
  ok('gruppe: Code erstellt',/^[A-Z2-9]{6}$/.test(code||''),code);
  const B=await mk({'sk-live':true,'sk-name':'Ben','sk-prog':res1},true,BASE+'?gruppe='+code.toLowerCase()+'&n=Klasse%207b#rangliste');
  ok('gruppe: Link tritt bei',await B.p.evaluate(c=>JSON.parse(localStorage.getItem('sk-grp')||'[]').includes(c),code));
  ok('gruppe: Adresszeile aufgeräumt',await B.p.evaluate(()=>!location.search));
  ok('gruppe: Name kommt mit dem Link',/Klasse 7b/.test(await B.p.evaluate(()=>document.getElementById('grpSel').textContent)));
  await B.p.click('[data-ge]');await B.p.fill('#grpRen','Die 7b');await B.p.click('[data-gs]');await B.p.waitForTimeout(100);
  ok('gruppe: Umbenennen',/Die 7b/.test(await B.p.evaluate(()=>document.getElementById('grpSel').textContent)));
  await B.p.waitForTimeout(600);await A.p.reload();await A.p.waitForTimeout(800);
  const t=await A.p.evaluate(()=>document.getElementById('rtb').textContent);
  ok('gruppe: Anna sieht Ben, nicht Carl',/Ben/.test(t)&&!/Carl/.test(t),t);
  await A.p.click('#grpSel [data-gv=""]');await A.p.waitForTimeout(100);
  ok('gruppe: Alle zeigt Carl',/Carl/.test(await A.p.evaluate(()=>document.getElementById('rtb').textContent)));
  await noOverflow(B.p,'mobil','Gruppe');
  await B.p.evaluate(()=>document.getElementById('grpPanel').scrollIntoView());await B.p.screenshot({path:'/tmp/shot-mobil-gruppe.png'});
  // Server lehnt neue Felder ab -> Eintrag kommt trotzdem an
  FB_STRICT=true;const D=await mk({'sk-live':true,'sk-name':'Dora','sk-prog':res1,'sk-grp':[code]});await D.p.waitForTimeout(800);
  const dd=Object.values(FBDB.scores||{}).find(x=>x.n==='Dora');
  ok('gruppe: Rückfall ohne neue Felder',dd&&!dd.g&&dd.r,JSON.stringify(dd));
  ok('gruppe: Hinweis bei Rückfall',/nicht verfügbar/.test(await D.p.evaluate(()=>document.getElementById('grpBox').textContent)));
  FB_STRICT=false;
  for(const x of [A,B,C,D])await x.ctx.close();}
async function syncTest(browser){
  const mk=async(store,mobile)=>{const ctx=await browser.newContext(mobile?{...devices['iPhone 12']}:{viewport:{width:1280,height:850}});await mockFirebase(ctx);
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!.*(firebasedatabase|googleapis\.com\/v1))/,r=>r.abort());await ctx.addInitScript(FAST);
    await ctx.addInitScript(s=>{if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');for(const k in s)localStorage.setItem(k,JSON.stringify(s[k]));}},store);
    const p=await ctx.newPage();p.on('pageerror',e=>{res.errors.push('sync: '+e.message);console.log('JS-FEHLER sync',e.message);});return {ctx,p};};
  const A=await mk({'sk-name':'Anna','sk-prog':{"1":{done:true,pts:50,stars:1,ok:2,tot:5,ts:1000},"2":{cur:{x:1}}}},false);
  await A.p.goto(BASE+'#start');await A.p.click('#syNew');await A.p.waitForSelector('#syCode');
  const code=await A.p.textContent('#syCode');ok('sync: Code erstellt',/^[A-Z2-9]{5}-[A-Z2-9]{5}$/.test(code),code);
  const B=await mk({'sk-ch':{"1":{done:true,pts:90,stars:2,ok:4,tot:5,ts:500}}},true);
  await B.p.goto(BASE+'#start');await B.p.fill('#syIn',code.toLowerCase());await B.p.click('#syGo');await B.p.waitForSelector('#syCode',{timeout:5000});
  const bs=await B.p.evaluate(()=>[JSON.parse(localStorage.getItem('sk-prog')||'{}'),localStorage.getItem('sk-name'),document.getElementById('syMsg').textContent]);
  ok('sync: Gerät B hat Advent-Stand von A',bs[0][1]&&bs[0][1].done&&bs[0][1].pts===50,JSON.stringify(bs));
  ok('sync: Gerät B übernimmt Namen',bs[1]==='"Anna"',bs[1]);
  await noOverflow(B.p,'mobil','Spielercode');
  await B.p.screenshot({path:'/tmp/shot-sync-mobil.png',fullPage:false});
  await A.p.reload();await A.p.waitForTimeout(800);
  const as=await A.p.evaluate(()=>[JSON.parse(localStorage.getItem('sk-ch')||'{}'),JSON.parse(localStorage.getItem('sk-prog')||'{}')]);
  ok('sync: Gerät A bekommt Challenge-Stand von B',as[0][1]&&as[0][1].pts===90,JSON.stringify(as[0]));
  ok('sync: laufendes Spiel auf A bleibt erhalten',as[1][2]&&as[1][2].cur,JSON.stringify(as[1]).slice(0,100));
  // Löschen: zwei Tipps, danach legt auch das andere Gerät den Stand nicht wieder an
  await A.p.click('#syDel');ok('sync: Löschen fragt nach',/Wirklich/.test(await A.p.textContent('#syDel'))&&Object.keys(FBDB.sync||{}).length===1);
  await A.p.click('#syDel');await A.p.waitForSelector('#syNew');ok('sync: Stand online gelöscht',Object.keys(FBDB.sync||{}).length===0,JSON.stringify(FBDB.sync));
  await B.p.reload();await B.p.waitForSelector('#syNew',{timeout:5000}).catch(()=>{});await B.p.waitForTimeout(500);
  ok('sync: Gerät B legt ihn nicht wieder an',Object.keys(FBDB.sync||{}).length===0&&!!(await B.p.$('#syNew')),JSON.stringify(FBDB.sync));
  ok('sync: Stand auf B bleibt',await B.p.evaluate(()=>!!JSON.parse(localStorage.getItem('sk-ch')||'{}')[1]));
  await A.ctx.close();await B.ctx.close();}

async function pwaTest(browser){const tag='App';
  const {ctx,page}=await newPage(browser,true,{'sk-name':'Tester'});
  await page.goto(BASE);
  const m=await page.evaluate(async()=>{const r=await fetch(document.querySelector('link[rel=manifest]').href);const j=await r.json();
    const ic=await Promise.all(j.icons.map(i=>fetch(i.src).then(x=>x.ok)));return{name:j.name,disp:j.display,ic:ic.every(Boolean),n:j.icons.length};});
  ok(`${tag}: Manifest mit Icons`,m.name&&m.disp==='standalone'&&m.ic&&m.n>=2,JSON.stringify(m));
  ok(`${tag}: Service Worker aktiv`,await page.evaluate(async()=>{const r=await Promise.race([navigator.serviceWorker.ready,new Promise(x=>setTimeout(()=>x(null),8000))]);return!!(r&&r.active);}));
  await page.reload();await sleep(300);
  await ctx.setOffline(true);
  await page.reload();await sleep(400);
  ok(`${tag}: läuft offline (Start)`,await page.evaluate(()=>document.getElementById('v-start').classList.contains('on')&&document.querySelectorAll('#gal .card').length===16));
  await page.goto(BASE+'#lernen');await sleep(300);
  ok(`${tag}: läuft offline (Lernpfad)`,await page.evaluate(()=>document.querySelectorAll('[data-lp]').length===32));
  await page.evaluate(()=>document.querySelector('[data-lp="1"]').click());await sleep(200);
  ok(`${tag}: Quiz offline`,await page.evaluate(()=>!!document.querySelector('#lpQuiz #lpLes')));
  await ctx.setOffline(false);await ctx.close();}
async function xLernTest(browser,mobile){const tag=(mobile?'mobil':'desktop')+' Zusatz-Spiele';
  const {ctx,page}=await newPage(browser,mobile,{'sk-name':'Tester'});
  await page.goto(BASE+'?lptest#lernen');await sleep(250);await page.click('[data-tab="x"]');await sleep(100);
  const ids=await page.$$eval('[data-lpx]',a=>a.map(x=>x.dataset.lpx));ok(`${tag}: 7 Kacheln`,ids.length===7);await noOverflow(page,tag,'Raster');
  for(const id of ids){await page.click(`[data-lpx="${id}"]`);await sleep(50);while(await page.$('#lpLes'))await page.click('#lpLes');
    let k=0;while(await page.$('[data-a]')&&k++<20){const a=await page.evaluate(()=>{const Q=window.__LQ();return Q.qs[Q.i].ok[0];});await page.click(`[data-a="${a}"]`);await page.click('#lpGo');}
    ok(`${tag}: ${id} geschafft`,await page.evaluate(()=>/Geschafft/.test(document.getElementById('lpQuiz').innerText)));await page.click('#lpMapB');await sleep(50);}
  ok(`${tag}: Lernweg unberührt`,await page.evaluate(()=>document.getElementById('lpLv').textContent==='0/32'&&/7\/7/.test(document.getElementById('lpTabs').innerText)));
  await page.click('[data-lpx="x5"]');while(await page.$('#lpLes'))await page.click('#lpLes');
  {let k=0;while(await page.$('[data-a]')&&k++<20){const a=await page.evaluate(()=>{const Q=window.__LQ();return Q.qs[Q.i].ok[0];});await page.click(`[data-a="${a}"]`);await page.click('#lpGo');}}
  await page.click('#lpXTry');await sleep(300);ok(`${tag}: Bettel im Training eingeschaltet`,await page.evaluate(()=>{const e=document.querySelector('[data-x="bettel"]');return location.hash==='#training'&&e&&e.checked;}));
  await ctx.close();}
async function lernTest(browser,mobile){const tag=(mobile?'mobil':'desktop')+' Lernpfad';
  const {ctx,page}=await newPage(browser,mobile,{'sk-name':'Tester'});
  await page.goto(BASE+'?lptest#lernen');await sleep(250);
  ok(`${tag}: Level-Karte, nur Level 1 offen`,await page.evaluate(()=>{const b=[...document.querySelectorAll('[data-lp]')];const one=b.find(x=>x.dataset.lp==='1');return b.length===32&&!one.disabled&&b.filter(x=>!x.disabled).length===1&&one.classList.contains('next');}));
  await noOverflow(page,tag,'Karte');
  await page.evaluate(()=>document.querySelectorAll('#lpKnow [data-know]').forEach(x=>x.click()));
  const upto=mobile?3:32,snacks=[];let lost=0;
  for(let n=1;n<=upto;n++){
    await page.evaluate(n=>{location.hash='#lernen';},n);await sleep(120);
    await page.evaluate(n=>document.querySelector(`[data-lp="${n}"]`).click(),n);await sleep(150);
    for(let k=0;k<6;k++){const more=await page.evaluate(()=>{const b=document.getElementById('lpLes');if(b){b.click();return true;}return false;});if(!more)break;await sleep(60);
      if(n===3&&k===0){await noOverflow(page,tag,'Erklärung');await page.screenshot({path:`/tmp/shot-${mobile?'m':'d'}-lesson.png`,fullPage:true});}}
    const isQuiz=await page.evaluate(()=>!!window.__LQ()&&!!window.__LQ().qs);
    if(isQuiz){
      for(let i=0;i<60;i++){const done=await page.evaluate(()=>{const Q=window.__LQ();if(Q.end)return true;
          if(Q.ans===null){const q=Q.qs[Q.i];if(q.multi){for(const w of q.ok)document.querySelector(`#lpQuiz [data-a="${w}"]`).click();window.__multi=(window.__multi||0)+1;document.getElementById('lpCheck').click();if(window.__LQ().ans!==1)window.__multiBad=1;}else{const w=q.ok[0];document.querySelector(`#lpQuiz [data-a="${w}"]`).click();}}else document.getElementById('lpGo').click();return false;});
        if(done)break;await sleep(20);
        if(n===9&&i===0){await noOverflow(page,tag,'Quiz');await page.screenshot({path:`/tmp/shot-${mobile?'m':'d'}-quiz.png`,fullPage:true});}}
      const r=await page.evaluate(()=>({t:(document.querySelector('#lpQuiz .lpres h3')||{textContent:'kein Ende: '+document.getElementById('lpQuiz').innerText.slice(0,200)}).textContent,s:(document.querySelector('#lpQuiz .know b')||{}).textContent||''}));
      ok(`${tag}: Level ${n} geschafft`,r.t==='Geschafft!',r.t);if(r.s)snacks.push(r.s);
      await page.evaluate(()=>document.getElementById('lpMapB').click());
    }else{
      let won=false;
      for(let tries=0;tries<3&&!won;tries++){
        if(tries)await page.evaluate(()=>document.getElementById('bRetry').click());
        for(let j=0;j<400;j++){
          const s=await page.evaluate(()=>{const side=document.getElementById('g-side');return{end:!!side.querySelector('#bRetry'),tip:!!(document.getElementById('bTip')&&!document.getElementById('bTip').disabled),hl:(document.querySelector('#g-hand .card.hl')||{dataset:{}}).dataset.c};});
          if(s.end)break;
          if(s.hl!==undefined){await page.evaluate(c=>document.querySelector(`#g-hand .card[data-c="${c}"]`).click(),s.hl);}
          else if(s.tip)await page.evaluate(()=>document.getElementById('bTip').click());
          await sleep(40);}
        const e=await page.evaluate(()=>({t:document.getElementById('g-side').innerText,s:(document.querySelector('#g-side .know b')||{}).textContent||''}));
        won=/Level geschafft/.test(e.t);if(won&&e.s)snacks.push(e.s);if(!won)lost++;
        if(n===15&&tries===0)await page.screenshot({path:`/tmp/shot-${mobile?'m':'d'}-lerngame.png`,fullPage:true});}
      ok(`${tag}: Spiel-Level ${n} gewonnen`,won);
    }}
  if(!mobile)ok(`${tag}: Mehrfachauswahl Säue rufen`,await page.evaluate(()=>window.__multi>0&&!window.__multiBad),await page.evaluate(()=>window.__multi));
  ok(`${tag}: Snacks ohne Wiederholung (${snacks.length})`,snacks.length>=Math.min(upto,8)&&new Set(snacks).size===snacks.length,snacks.join(' | '));
  await page.evaluate(()=>{location.hash='#lernen';});await sleep(200);
  if(!mobile){ok(`${tag}: Urkunde`,await page.evaluate(()=>/Stammtischreif/.test(document.getElementById('lpUrk').innerText)));
    await page.screenshot({path:`/tmp/shot-d-lernmap.png`,fullPage:true});}
  else ok(`${tag}: Level 4 offen`,await page.evaluate(()=>!document.querySelector('[data-lp="4"]').disabled));
  await noOverflow(page,tag,'Karte Ende');
  await ctx.close();}
async function knowTest(browser,mobile){const tag=(mobile?'mobil':'desktop')+' Wissen';
  const {ctx,page}=await newPage(browser,mobile,{'sk-name':'Tester'});
  await page.goto(BASE);await sleep(200);
  ok(`${tag}: drei Schalter, alle aus`,await page.evaluate(()=>{const b=[...document.querySelectorAll('[data-know]')];return b.length===3&&b.every(x=>!x.checked);}));
  await page.evaluate(()=>document.querySelectorAll('[data-know]').forEach(x=>x.click()));
  ok(`${tag}: Schalter gespeichert`,await page.evaluate(()=>{const k=JSON.parse(localStorage.getItem('sk-know'));return k.g&&k.s&&k.m;}));
  await noOverflow(page,tag,'Start');
  let seen=new Set(),closed=false;
  for(let i=0;i<3;i++){
    await page.goto(`${BASE}#training`);await sleep(150);await page.evaluate(()=>{const b=document.getElementById('bNew');if(b)b.click();});await sleep(100);
    for(let j=0;j<600;j++){
      const s=await page.evaluate(()=>{const side=document.getElementById('g-side'),k=side.querySelector('.know b');
        return {k:k?k.textContent:'',ann:[...side.querySelectorAll('[data-ann]')].map(b=>b.dataset.ann),bids:[...side.querySelectorAll('[data-bsel]:not([data-bsel=""]):not([disabled])')].map(b=>b.dataset.bsel+'*').concat([...side.querySelectorAll('[data-bid]')].map(b=>b.dataset.bid)),
          ok:[...document.querySelectorAll('#g-hand .card.ok')].map(b=>b.dataset.c),ended:/Auswertung: \d+ von \d+/.test(side.innerText)};});
      if(s.k)seen.add(s.k);
      if(s.k&&!closed&&j>20){await page.evaluate(()=>document.getElementById('bKnowX').click());closed=await page.evaluate(()=>!document.querySelector('.know'));}
      if(s.ended){if(i===0)await page.screenshot({path:`/tmp/shot-${tag.replace(' ','-')}.png`,fullPage:true});break;}
      const clk=sel=>page.evaluate(sel=>{const e=document.querySelector(sel);if(e)e.click();},sel);
      if(s.ann.length){await clk('#g-side [data-ann="play"]');}else if(s.bids.length){await clk('#g-side '+bidSel(s.bids.find(b=>b.startsWith('sau'))||s.bids.find(b=>b!=='pass')));}
      else if(s.ok.length)await clk(`#g-hand .card[data-c="${s.ok[0]}"]`);
      await sleep(25);}
    await noOverflow(page,tag,'Spielende');}
  ok(`${tag}: Wissenskarten erscheinen (${seen.size})`,seen.size>=3,[...seen].join(' | '));
  ok(`${tag}: Wissenskarte lässt sich schließen`,closed);
  await ctx.close();}
async function customDeckTest(browser,mobile){const tag=(mobile?'mobil':'desktop')+' eigenes Blatt';
  const {ctx,page}=await newPage(browser,mobile,{'sk-name':'Tester'});
  await page.goto(BASE+'#start');await sleep(200);
  ok(`${tag}: Standard-Blatt gesetzt`,await page.evaluate(()=>document.querySelector('#deckSel .pri')?.dataset.deck)==='bayern');
  await page.click('#deckSel [data-deck="custom"]');
  const png=await page.screenshot({clip:{x:0,y:0,width:200,height:300}});
  await page.setInputFiles('#cuMulti',[1,2,3].map(i=>({name:`bild${i}.png`,mimeType:'image/png',buffer:png})));
  await page.waitForFunction(()=>/3 Bilder übernommen/.test(document.getElementById('cuMsg')?.textContent||''),null,{timeout:8000});
  ok(`${tag}: 3 Bilder im Blatt`,await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('sk-deck-custom')).imgs).join(','))==='2,3,4');
  await noOverflow(page,tag,'Editor');
  await page.screenshot({path:`/tmp/shot-custom-${mobile?'mobil':'desktop'}.png`,fullPage:true});
  const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#cuSave')]);const f=await dl.path();
  await page.click('#cuClear');await page.click('#cuClear');
  ok(`${tag}: löschen`,await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('sk-deck-custom')).imgs).length)===0);
  await page.setInputFiles('#cuLoad',f);await page.waitForFunction(()=>/geladen/.test(document.getElementById('cuMsg')?.textContent||''),null,{timeout:5000});
  ok(`${tag}: Datei wieder geladen`,await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('sk-deck-custom')).imgs).length)===3);
  await page.goto(BASE+'#training');await sleep(300);
  ok(`${tag}: Karten im Spiel zeigen das Blatt`,await page.evaluate(()=>document.querySelectorAll('#g-hand .card').length===8));
  await ctx.close();}
let BASE;
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));BASE=`http://127.0.0.1:${server.address().port}/`;
  const browser=await chromium.launch();
  for(const mobile of [false,true].filter(m=>on(m?'handy':'pc'))){
    const {ctx,page,tag}=await newPage(browser,mobile,{'sk-name':'Tester','sk-hl':true});
    await page.goto(BASE);await sleep(300);
    await views(page,tag);
    // Adventskalender 1-3 und Challenge 1-3: feste Blätter, feste Strategie -> vergleichbares Ergebnis
    for(const [kind,list] of [['advent',[1,2,3]],['challenge',[1]]]){
      for(const n of list){
        await page.goto(`${BASE}#${kind}`);await sleep(120);
        await page.evaluate(()=>{document.getElementById('g-side').innerHTML='';});
        await page.click(kind==='advent'?`.door[data-d="${n}"]`:`.lvl[data-n="${n}"]`);
        const end=await playGame(page,(b)=>b.includes('pass')?'pass':b[0]);
        res.games[`${tag}-${kind}-${n}`]=end.replace(/\s+/g,' ').trim();
        await noOverflow(page,tag,`${kind} ${n} Ende`);}
    }
    const prog=await page.evaluate(()=>[JSON.parse(localStorage.getItem('sk-prog')||'{}'),JSON.parse(localStorage.getItem('sk-ch')||'{}')]);
    ok(`${tag}: Advent-Fortschritt gespeichert`,prog[0][1]&&prog[0][1].done&&prog[0][3].done,JSON.stringify(prog[0]).slice(0,200));
    ok(`${tag}: Challenge-Fortschritt gespeichert`,prog[1][1]&&prog[1][1].done,JSON.stringify(prog[1]).slice(0,200));
    // Challenge mit kurzem Blatt: eigener Spielstand, 6 Karten, eigene Rangliste
    await page.goto(`${BASE}#challenge`);await sleep(120);await page.click('#chMode [data-m="k"]');await sleep(80);
    ok(`${tag}: Challenge kurz: Level 1 offen, Level 2 zu`,await page.evaluate(()=>!document.querySelector('.lvl[data-k="chk"][data-n="1"]').disabled&&document.querySelector('.lvl[data-k="chk"][data-n="2"]').disabled));
    await page.evaluate(()=>{document.getElementById('g-side').innerHTML='';});
    await page.click('.lvl[data-k="chk"][data-n="1"]');await sleep(200);
    ok(`${tag}: Challenge kurz: 6 Karten auf der Hand`,(await page.$$('#g-hand .card')).length===6,String((await page.$$('#g-hand .card')).length));
    {const end=await playGame(page,(b)=>b.includes('pass')?'pass':b[0]);res.games[`${tag}-chk-1`]=end.replace(/\s+/g,' ').trim();await noOverflow(page,tag,'Challenge kurz Ende');}
    {const k=await page.evaluate(()=>[JSON.parse(localStorage.getItem('sk-chk')||'{}'),JSON.parse(localStorage.getItem('sk-ch')||'{}')]);
     ok(`${tag}: Challenge kurz getrennt gespeichert`,k[0][1]&&k[0][1].done&&!k[1][2],JSON.stringify(k[0]).slice(0,200));}
    await page.goto(`${BASE}#rangliste`);await sleep(150);await page.click('#rankTabs [data-tab="k"]');await sleep(80);
    ok(`${tag}: Rangliste kurz zeigt eigenen Eintrag`,await page.evaluate(()=>/Tester/.test(document.getElementById('rtb').textContent)&&/1 Level/.test(document.getElementById('rtb').textContent)));
    await noOverflow(page,tag,'Rangliste kurz');
    if(mobile)await page.screenshot({path:`/tmp/shot-${tag}-rang-kurz.png`,fullPage:false});
    await page.goto(`${BASE}#challenge`);await sleep(120);
    if(mobile)await page.screenshot({path:`/tmp/shot-${tag}-challenge-kurz.png`,fullPage:false});
    await page.click('#chMode [data-m="l"]');await sleep(60);
    // Training: verschiedene Ansagen
    const pol=['pass','sau','wenz','solo','pass','geier','solo','wenz'];
    for(let i=0;i<pol.length;i++){
      await page.goto(`${BASE}#training`);await sleep(150);
      {await page.evaluate(()=>{const b=document.getElementById('bNew');if(b)b.click();});await sleep(100);}
      await page.waitForSelector('#g-side [data-bid],#g-side [data-bsel],#g-side [data-ann]',{timeout:8000});
      const end=await playGame(page,(b,k)=>{if(k==='ann')return b.includes(pol[i]==='pass'?'pass':'play')?(pol[i]==='pass'?'pass':'play'):b[0];const m=b.find(x=>x.startsWith(pol[i]));return m||(b.includes('pass')?'pass':b[0]);});
      ok(`${tag}: Training ${pol[i]} durchgespielt`,end.length>0);
      if(i===0)ok(`${tag}: Wissenskarten standardmäßig aus`,await page.evaluate(()=>!document.querySelector('.know')&&![...document.querySelectorAll('[data-know]')].some(x=>x.checked)));
      await noOverflow(page,tag,'Training Ende');
      if(i===0)await page.screenshot({path:`/tmp/shot-${tag}-training.png`,fullPage:true});
    }
    // Spruch-Fenster am Spielende: 3 Sprüche, einer antippen -> Sprechblase; Freunde-Sprüche nur mit Schalter
    {await page.evaluate(()=>{document.getElementById('bSpruch').click();});await sleep(80);
     const w=await page.evaluate(()=>{const el=document.getElementById('sprWahl');return {open:!el.hidden,n:el.querySelectorAll('.sw-opt').length,txt:el.innerText};});
     ok(`${tag}: Spruch-Fenster zeigt 3 Sprüche`,w.open&&w.n===3,JSON.stringify(w));
     ok(`${tag}: ohne Schalter keine Freunde-Sprüche`,!/Jason|Linus|Nützel|Weggeradtket/.test(w.txt),w.txt);
     await noOverflow(page,tag,'Spruch-Fenster');if(!mobile)await page.screenshot({path:`/tmp/shot-${tag}-spruchwahl.png`});else await page.screenshot({path:`/tmp/shot-${tag}-spruchwahl.png`});
     await page.evaluate(()=>{window.__aud=[];HTMLMediaElement.prototype.play=function(){window.__aud.push(this.src);return Promise.resolve();};if(window.speechSynthesis)speechSynthesis.speak=()=>window.__aud.push('TTS');});
     await page.evaluate(()=>document.querySelector('#sprWahl .sw-opt').click());await sleep(500);
     const au=await page.evaluate(()=>window.__aud);ok(`${tag}: Spruch wird mit Rudolf-Audio gespielt`,au.length===1&&/audio\/\w+\.mp3$/.test(au[0]),JSON.stringify(au));
     const b=await page.evaluate(()=>({wahl:document.getElementById('sprWahl').hidden,bub:document.querySelector('#spruch .sp-bub b')&&document.querySelector('#spruch .sp-bub b').textContent,btn:!!document.getElementById('bSpruch')}));
     ok(`${tag}: Spruch gewählt -> Sprechblase, Knopf weg`,b.wahl&&b.bub&&!b.btn,JSON.stringify(b));
     await page.evaluate(()=>{document.getElementById('spruch').classList.remove('on');});}
    // Freunde-Schalter: Spiele, bis der letzte Stich dir gehört, dann muss ein Freunde-Spruch dabei sein
    {await page.evaluate(()=>{const c=document.getElementById('friendsOpt');c.checked=true;c.dispatchEvent(new Event('change'));});
     let seen=null;for(let i=0;i<30&&!seen;i++){await page.goto(`${BASE}#training`);await sleep(100);await page.evaluate(()=>document.getElementById('bNew').click());await sleep(80);
       await page.waitForSelector('#g-side [data-bid],#g-side [data-bsel],#g-side [data-ann]',{timeout:8000});await playGame(page,(b)=>b.includes('pass')?'pass':b[0]);
       await page.evaluate(()=>document.getElementById('bSpruch').click());await sleep(60);
       const t=await page.evaluate(()=>document.getElementById('sprWahl').innerText);if(/Jason|Linus|Nützel|Weggeradtket/.test(t))seen=t;await page.evaluate(()=>document.querySelector('#sprWahl .sw-no').click());}
     ok(`${tag}: mit Schalter Freunde-Spruch in der Auswahl`,seen&&/Jason|Linus|Nützel|Weggeradtket/.test(seen),seen);
     await page.evaluate(()=>{const c=document.getElementById('friendsOpt');c.checked=false;c.dispatchEvent(new Event('change'));});}
    // Einstellungs-Seite: alle Schalter da, Spruch-Fenster abschaltbar
    {await page.goto(`${BASE}#einstellungen`);await sleep(150);
     const st=await page.evaluate(()=>({on:document.getElementById('v-einstellungen').classList.contains('on'),ids:['hlOpt','sprOpt','voiceOpt','friendsOpt'].every(i=>document.getElementById(i)),know:document.querySelectorAll('#knowOpts [data-know]').length,x:document.querySelectorAll('#setXtra [data-x]').length,spr:document.getElementById('sprOpt').checked,fr:document.getElementById('friendsOpt').checked}));
     ok(`${tag}: Einstellungen mit allen Schaltern`,st.on&&st.ids&&st.know===3&&st.x>=5&&st.spr&&!st.fr,JSON.stringify(st));
     await noOverflow(page,tag,'Einstellungen');await page.screenshot({path:`/tmp/shot-${tag}-einstellungen.png`,fullPage:true});
     await page.click('#sprOpt');
     ok(`${tag}: Spruch aus -> Vorlesen/Freunde ausgegraut`,await page.evaluate(()=>document.getElementById('voiceOpt').disabled&&document.getElementById('friendsOpt').disabled));
     await page.goto(`${BASE}#training`);await sleep(100);await page.evaluate(()=>document.getElementById('bNew').click());await sleep(80);
     await page.waitForSelector('#g-side [data-bid],#g-side [data-bsel],#g-side [data-ann]',{timeout:8000});await playGame(page,(b)=>b.includes('pass')?'pass':b[0]);
     ok(`${tag}: Spruch aus -> kein Spruch-Knopf`,await page.evaluate(()=>!document.getElementById('bSpruch')));
     await page.goto(`${BASE}#einstellungen`);await sleep(100);await page.click('#sprOpt');
     ok(`${tag}: Spruch wieder an gespeichert`,await page.evaluate(()=>JSON.parse(localStorage.getItem('sk-spr'))===true));}
    // Kontra: so lange neue Spiele, bis du als Gegner dran bist
    {let done=false;for(let i=0;i<14&&!done;i++){await page.goto(`${BASE}#training`);await sleep(100);await page.evaluate(()=>document.getElementById('bNew').click());await sleep(80);
      for(let j=0;j<200;j++){const s=await page.evaluate(()=>({ann:!!document.querySelector('#g-side [data-ann="play"]'),pass:!!document.querySelector('#g-side [data-bid="pass"],#g-side [data-ann="pass"]'),k:!!document.getElementById('bKontra'),hand:document.querySelectorAll('#g-hand .card.ok').length,end:/Auswertung/.test(document.getElementById('g-side').innerText)}));
        if(s.k){await page.evaluate(()=>document.getElementById('bKontra').click());await sleep(50);done=await page.evaluate(()=>/Du: Kontra!/.test(document.getElementById('g-side').textContent)&&/Kontra/.test(document.getElementById('g-tbl').innerText));break;}
        if(s.end||s.hand)break;
        if(s.pass)await page.evaluate(()=>{const e=document.querySelector('#g-side [data-ann="pass"],#g-side [data-bid="pass"]');if(e)e.click();});await sleep(40);}}
      ok(`${tag}: Kontra geben`,done);
      if(done){const end=await playGame(page,b=>b[0]);ok(`${tag}: Abrechnung mit Kontra`,/Kontra \(×2\)|Retour \(×4\)/.test(end)&&/Für dich/.test(end),end.slice(0,300));}}
    await page.goto(`${BASE}#start`);await sleep(200);await page.screenshot({path:`/tmp/shot-${tag}-start.png`,fullPage:true});
    await ctx.close();
  }
  if(on('rest')){await syncTest(browser);await groupTest(browser);await pwaTest(browser);}
  if(on('lernen')){await lernTest(browser,false);await lernTest(browser,true);}
  if(on('rest')){
  await xLernTest(browser,false);await xLernTest(browser,true);
  await knowTest(browser,false);await knowTest(browser,true);
  await customDeckTest(browser,false);await customDeckTest(browser,true);
  // Online-Tisch im Testmodus: Gastgeber + Gast (gleicher Browser, BroadcastChannel)
  {
    const ctx=await browser.newContext({viewport:{width:1280,height:850}});await ctx.addInitScript(FAST);
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
    await ctx.addInitScript(()=>{localStorage.setItem('sk-name',JSON.stringify(sessionStorage.getItem('nm')||'Gastgeber'));localStorage.setItem('sk-hl','true');});
    const h=await ctx.newPage(),g=await ctx.newPage();
    for(const p of [h,g])p.on('pageerror',e=>{res.errors.push('online: '+e.message);console.log('JS-FEHLER online',e.message);});
    await h.goto(BASE+'?nettest#online');await g.goto(BASE+'?nettest#online');
    await h.click('#oHost');await h.waitForSelector('#oStart',{timeout:8000});
    const code=await h.evaluate(()=>document.getElementById('o-room').innerText.match(/[A-Z]+-\d{4}/)[0]);
    await g.fill('#oCode',code);await g.click('#oJoin');await sleep(600);
    ok('online: Gast sitzt am Tisch',await g.evaluate(()=>!document.getElementById('o-room').hidden&&document.getElementById('o-room').innerText.length>20));
    await h.click('#oStart');
    let done=false;
    for(let i=0;i<900&&!done;i++){
      for(const p of [h,g]){
        const s=await p.evaluate(()=>{const r=document.getElementById('o-room');return{bids:[...r.querySelectorAll('[data-bsel]:not([data-bsel=""]):not([disabled])')].map(b=>b.dataset.bsel+'*').concat([...r.querySelectorAll('[data-bid]')].map(b=>b.dataset.bid)),ann:[...r.querySelectorAll('[data-ann]')].map(b=>b.dataset.ann),ok:[...r.querySelectorAll('#o-hand .card.ok')].map(b=>b.dataset.c),end:!!r.querySelector('#oStart')&&/Gewonnen|Verloren|weiter|Ramsch/i.test(r.innerText)&&!r.querySelectorAll('#o-hand .card').length,txt:r.innerText};});
        if(s.end){done=true;res.games.online=s.txt.replace(/\s+/g,' ').slice(0,300);break;}
        if(s.ann.length){await p.click(`#o-room [data-ann="${s.ann.includes('play')&&p===h?'play':'pass'}"]`);continue;}
        if(s.bids.length){await p.click('#o-room '+bidSel(p===h?(s.bids.find(b=>b.startsWith('sau'))||(s.bids.includes('pass')?'pass':s.bids[0])):(s.bids.includes('pass')?'pass':s.bids[0])));continue;}
        if(s.ok.length)await p.click(`#o-hand .card[data-c="${s.ok[0]}"]`);
      }
      await sleep(30);}
    ok('online: Runde zu Ende gespielt',done);
    for(const [p,nm] of [[g,'Gast'],[h,'Host']]){await p.evaluate(()=>document.getElementById('oSpruch').click());await sleep(60);
      const n=await p.evaluate(()=>document.querySelectorAll('#sprWahl .sw-opt').length);ok(`online: ${nm} sieht 3 Sprüche`,n===3,n);
      await p.evaluate(()=>document.querySelector('#sprWahl .sw-opt').click());await sleep(400);}
    const ob=await h.evaluate(()=>({bub:document.querySelector('#spruch .sp-bub')&&document.querySelector('#spruch .sp-bub').innerText,btn:!!document.getElementById('oSpruch')}));
    ok('online: Spruch kommt beim Host an, Knopf danach weg',ob.bub&&!ob.btn,JSON.stringify(ob));
    const og=await g.evaluate(()=>({btn:!!document.getElementById('oSpruch')}));ok('online: Gast-Knopf nach Spruch weg',!og.btn,JSON.stringify(og));
    await h.screenshot({path:'/tmp/shot-online.png'});
    await ctx.close();
  }
  { // Neue Sternkurve: alte Challenge-Sterne nur nach oben neu gerechnet, Punkte bleiben
    const {ctx,page}=await newPage(browser,false,{'sk-ch':{1:{done:true,pts:120,stars:1,ok:4,tot:5,ts:1},2:{done:true,pts:50,stars:3,ok:1,tot:5,ts:2},3:{done:true,pts:20,stars:0,ok:0,tot:4,ts:3}}});
    await page.goto(BASE+'#challenge');await sleep(200);
    const c=await page.evaluate(()=>JSON.parse(localStorage.getItem('sk-ch')));
    ok('Migration: 4/5 richtig -> 3 Sterne',c[1].stars===3&&c[1].pts===120,JSON.stringify(c[1]));
    ok('Migration: nie weniger Sterne',c[2].stars===3,JSON.stringify(c[2]));
    ok('Migration: 0 bleibt 0 bei schwachem Spiel',c[3].stars===0,JSON.stringify(c[3]));
    await ctx.close();}
  { // Spruch des Tages: Zeile, Aufklappen, Schalter, Sammlung im Buch
    for(const mobile of [false,true]){const tag=(mobile?'mobil':'desktop')+' Spruch des Tages';
    const {ctx,page}=await newPage(browser,mobile,{});await page.goto(BASE);await sleep(200);
    const st=()=>page.evaluate(()=>({vis:!document.getElementById('tagBox').hidden,txt:document.querySelector('.tag-s')?.textContent,open:document.getElementById('tagMore')?.offsetHeight>0,h:document.getElementById('tagBtn')?.offsetHeight}));
    let a=await st();ok(`${tag}: Zeile sichtbar und zugeklappt`,a.vis&&!a.open&&a.txt.length>4&&a.h>=44,JSON.stringify(a));
    ok(`${tag}: Platz (Handy oben, PC unter den Kacheln)`,await page.evaluate(m=>{const y=e=>document.querySelector(e).getBoundingClientRect().top;return m?y('#tagBox')<y('#v-start .lpban')&&y('#tagBox')<innerHeight:y('#tagBox')>y('#v-start .tiles');},mobile));
    await page.click('#tagBtn');const o=await st();ok(`${tag}: klappt auf`,o.open&&o.txt===a.txt,JSON.stringify(o));await noOverflow(page,tag,'aufgeklappt');
    await page.click('#tagNext');const n=await st();ok(`${tag}: Noch einer`,n.open&&n.txt!==a.txt,n.txt);
    ok(`${tag}: jeden Tag ein anderer, alle kommen dran`,await page.evaluate(()=>new Set(TAG.map((_,k)=>tagIndex(new Date(2027,2,1+k)))).size===TAG.length&&tagIndex(new Date(2027,2,28,1))!==tagIndex(new Date(2027,2,29,1))));
    ok(`${tag}: jede Quelle bekannt`,await page.evaluate(()=>TAG.every(x=>x.s&&x.m&&x.w&&TAG_G[x.g]&&x.q.length&&x.q.every(k=>KQ[k.split(':')[0]]))));
    // Überblick im Buch: alle Sprüche genau einmal
    await page.click('#tagAll');await sleep(200);
    ok(`${tag}: Link führt zur Sammlung`,await page.evaluate(()=>location.hash==='#buch'&&/Sprüche zum Nachlesen/.test(document.getElementById('bkPages').textContent)));
    await page.click('.bk-spr summary');await sleep(50);ok(`${tag}: Spruch im Buch klappt auf`,await page.evaluate(()=>document.querySelector('.bk-spr details').open));
    await noOverflow(page,tag,'Buch');
    const all=new Set();for(let i=0;i<14;i++){(await page.$$eval('.bk-spr summary',l=>l.map(x=>x.textContent))).forEach(x=>all.add(x));if(await page.evaluate(()=>document.getElementById('bkNext').disabled))break;await page.click('#bkNext');await sleep(250);}
    ok(`${tag}: alle Sprüche im Buch`,all.size===await page.evaluate(()=>TAG.length),all.size);
    await page.goto(BASE+'#einstellungen');await sleep(100);await page.click('#tagOpt');await page.goto(BASE+'#start');await page.reload();await sleep(200);
    ok(`${tag}: ausgeschaltet bleibt aus`,!(await st()).vis);
    await ctx.close();}}
  { // Lernpfad mit kurzem Blatt: Schalter, Texte ohne Achter/Siebener, Spiel mit 6 Karten
    for(const mobile of [false,true]){const tag=(mobile?'mobil':'desktop')+' Lernpfad kurz';
    const {ctx,page}=await newPage(browser,mobile,{'sk-name':'Tester'});
    await page.goto(BASE+'#lernen');await sleep(200);await page.click('#lpTabs [data-deck="k"]');await sleep(80);
    ok(`${tag}: Schalter gespeichert`,await page.evaluate(()=>localStorage.getItem('sk-lp-short')==='true'));
    await page.click('.lpn[data-lp="1"]');await sleep(120);
    ok(`${tag}: Folie 1 nennt 24 Karten`,/24 Karten/.test(await page.evaluate(()=>document.getElementById('lpQuiz').textContent)));
    await page.click('#lpLes');await sleep(60);
    const txt=await page.evaluate(()=>document.getElementById('lpQuiz').textContent);
    ok(`${tag}: Erklärung kurzes Blatt`,/sechs Karten/.test(txt)&&!/Neuner, Achter/.test(txt),txt.slice(0,200));
    ok(`${tag}: Karten ohne Achter/Siebener`,await page.evaluate(()=>[...document.querySelectorAll('#lpQuiz .card')].every(x=>(+x.dataset.c&7)<6)));
    if(mobile)await page.screenshot({path:'/tmp/shot-mobil-lern-kurz.png'});
    // Spiel-Level direkt starten (Fortschritt freischalten)
    await page.evaluate(()=>{const L={};for(let i=1;i<=24;i++)L[i]={done:true,stars:3,ts:1};localStorage.setItem('sk-lern2',JSON.stringify(L));});
    await page.goto(BASE+'#lernen');await page.reload();await sleep(200);
    ok('Lernpfad: Schilder nicht aufgebläht',await page.evaluate(()=>[...document.querySelectorAll('.lpn .tt')].every(e=>e.offsetHeight<80)));const gl=await page.evaluate(()=>{const b=[...document.querySelectorAll('.lpn.spiel')];return b.length?+b[b.length-1].dataset.lp:0;});
    await page.click(`.lpn[data-lp="${gl}"]`);await sleep(150);
    for(let i=0;i<10&&await page.$('#lpLes');i++){await page.click('#lpLes');await sleep(60);}
    await page.waitForSelector('#g-hand .card',{timeout:5000});
    ok(`${tag}: Lernspiel mit 6 Karten`,(await page.$$('#g-hand .card')).length===6,String((await page.$$('#g-hand .card')).length));
    await noOverflow(page,tag,'Lernspiel kurz');
    await ctx.close();}}
  }
  await browser.close();server.close();
  ok('keine JS-Fehler',!res.errors.length,res.errors.slice(0,5).join(' | '));
  const bad=res.checks.filter(c=>!c.ok);
  console.log(`${res.checks.length-bad.length}/${res.checks.length} Prüfungen ok`);
  if(OUT)fs.writeFileSync(OUT,JSON.stringify(res,null,1));
  process.exit(bad.length?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
