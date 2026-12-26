// Allgemeine Rangliste (nur mit Beitreten) und private Gruppen, gespielt gegen den Datenbank-Emulator mit den echten Gruppen-Regeln.
// Aufruf: node tests/gruppen.cjs [PC|hoch|quer]   (SHOT=/pfad/ macht Bilder)
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{start,token}=require('./emulator.cjs');
const ROOT=path.join(__dirname,'..'),T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2'};
const web=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));});
const VP={PC:{width:1280,height:850},hoch:{width:390,height:844},quer:{width:844,height:390}},sleep=ms=>new Promise(r=>setTimeout(r,ms));
let n=0,f=0;const ok=(t,c,x)=>{n++;if(!c){f++;console.log('FEHLER',t,x===undefined?'':JSON.stringify(x));}};
const ch=p=>({"1":{done:true,pts:p,stars:2,ok:4,tot:5,ts:1},"2":{done:true,pts:60,stars:1,ok:4,tot:5,ts:1}});
(async()=>{await new Promise(r=>web.listen(0,'127.0.0.1',r));const U=`http://127.0.0.1:${web.address().port}/`,b=await chromium.launch();let uidN=0;
 for(const [vn,vp] of Object.entries(VP).filter(x=>!process.argv[2]||x[0]===process.argv[2])){const e=await start(9020+Object.keys(VP).indexOf(vn));let old=null;try{
  const mk=async(uid,store,url)=>{const c=await b.newContext({viewport:vp,serviceWorkers:'block',deviceScaleFactor:process.env.SHOT?2:1}),S={off:false,log:[]};
    await c.route(/identitytoolkit|securetoken/,r=>{S.log.push('anmelden');return S.off?r.abort():r.fulfill({json:{localId:uid,user_id:uid,idToken:token(uid),id_token:token(uid),refreshToken:'r',refresh_token:'r',expiresIn:'3600',expires_in:'3600'}});});
    await c.route(/firebasedatabase\.app/,async r=>{if(S.off)return r.abort();const q=r.request(),u=new URL(q.url());u.searchParams.set('ns','demo');S.log.push(q.method()+' '+u.pathname);
      const a=await fetch((old||e).base+u.pathname+u.search,{method:q.method(),body:q.postData()||undefined});return r.fulfill({status:a.status,contentType:'application/json',body:await a.text()});});
    await c.addInitScript(s=>{if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');for(const k in s)localStorage.setItem(k,JSON.stringify(s[k]));}navigator.clipboard.writeText=x=>{window.__c=x;return Promise.resolve();};},store);
    const p=await c.newPage();p.on('pageerror',x=>ok(vn+' JS-Fehler '+uid,false,x.message));await p.goto(url||U+'#rangliste');await sleep(300);
    return{p,S,c,uid,txt:s=>p.evaluate(s=>document.querySelector(s).textContent,s),
      wait:async(t,fn,a)=>{try{await p.waitForFunction(fn,a,{timeout:6000});ok(vn+': '+t,true);}catch(x){ok(vn+': '+t,false,await p.evaluate(()=>[document.getElementById('liveStat').textContent,document.getElementById('rtb').textContent,document.getElementById('grpBox').textContent.slice(-300)]));}},
      fit:async t=>ok(`${vn}: passt (${t})`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)),
      shot:async(t,s)=>{if(process.env.SHOT){if(s)await p.locator(s).first().scrollIntoViewIfNeeded();await sleep(150);await p.screenshot({path:process.env.SHOT+vn+'-'+t+'.png'});}}};};
  const has=(s,t)=>document.querySelector(s).textContent.includes(t);const hat=(X,t,s,w)=>X.wait(t,([s,w])=>document.querySelector(s).textContent.includes(w),[s,w]);
  const NAME='FOSBOS Stadtpark Nürnberg';
  // Allgemein: niemand ist automatisch drin
  const A=await mk('anna',{'sk-name':'Anna','sk-ch':ch(80)}),K=Object.keys(await A.p.evaluate(()=>({...localStorage})));
  await sleep(1200);ok(vn+': ohne Beitreten kein Eintrag',!(await e.dump()).scores);ok(vn+': ohne Beitreten keine Anmeldung',!A.S.log.includes('anmelden'),A.S.log);ok(vn+': Hinweis „nicht dabei“',(await A.txt('#liveStat')).includes('nicht dabei'),await A.txt('#liveStat'));
  await A.shot('1-allgemein');await A.fit('Allgemein');
  // Gründen
  await A.p.click('#grpNewB');ok(vn+': Gruppe braucht einen Namen',(await A.txt('#grpMsg')).includes('zuerst einen Namen'));
  await A.p.fill('#grpNm',NAME);await A.p.click('#grpNewB');await hat(A,'gegründet','#grpMsg','ist gegründet');
  const code=await A.p.evaluate(()=>JSON.parse(localStorage.getItem('sk-grp'))[0]);ok(vn+': Code mit 10 Zeichen',/^[A-Z2-9]{10}$/.test(code||''),code);
  let d=await e.dump();ok(vn+': Gruppe in der Datenbank',d.groups&&d.groups[code].i.n===NAME&&d.groups[code].m.anna.n==='Anna',d);ok(vn+': Gründen bringt niemand in die allgemeine Liste',!d.scores);
  ok(vn+': Hinweis allein',(await A.txt('#rtNote')).includes('allein hier'));ok(vn+': Schalter der allgemeinen Liste in der Gruppe weg',await A.p.isHidden('#liveRow'));
  await A.p.click('[data-gl]');const link=(await A.p.evaluate(()=>window.__c)).match(/https?:\S+/)[0];ok(vn+': Link mit Code und Name',link.includes('gruppe='+code)&&link.includes(encodeURIComponent(NAME)),link);await A.fit('Gruppe');await A.shot('2-gruppe-gruender','#grpPanel');
  // Einladung: fragt erst, ohne Namen geht es direkt hier
  const B=await mk('ben',{'sk-ch':ch(120)},link);ok(vn+': Einladung wird angezeigt',(await B.txt('#grpInv')).includes(NAME));ok(vn+': Link allein tritt nicht bei',!B.S.log.some(x=>x.startsWith('PUT'))&&await B.p.evaluate(()=>!JSON.parse(localStorage.getItem('sk-grp')||'[]').length&&!location.search));
  await B.p.click('[data-gi="1"]');ok(vn+': Name fehlt',(await B.txt('#grpInv')).includes('Trag zuerst'));await B.fit('Einladung');await B.shot('3-einladung');
  await B.p.fill('#grpMe2','Ben');await B.p.click('[data-gi="1"]');await hat(B,'Ben sieht Anna','#rtb','Anna');ok(vn+': Einladung weg',await B.p.isHidden('#grpInv'));ok(vn+': Bestätigung',(await B.txt('#grpMsg')).includes(NAME));
  ok(vn+': Ben kann nicht umbenennen',await B.p.locator('[data-ge]').count()===0);await B.p.evaluate(()=>scrollTo(0,0));await B.shot('4-gruppe-liste');
  // Allgemein beitreten bleibt davon getrennt
  const C=await mk('carl',{'sk-name':'Carl','sk-ch':ch(200)});await C.p.click('#liveRow .liveOpt');await C.wait('Carl ist allgemein dabei',()=>document.getElementById('liveStat').textContent.includes('du bist dabei'));await sleep(1200);
  d=await e.dump();ok(vn+': allgemein steht nur Carl',Object.keys(d.scores||{}).join()==='carl'&&!d.scores.carl.g,d.scores);
  await C.p.reload();await sleep(400);ok(vn+': Carl sieht Gruppe nirgends',!/Anna|Ben/.test(await C.txt('#rtb')));
  await C.p.fill('#grpIn','ABCDE-23456');await C.p.click('#grpJoin');await hat(C,'falscher Code','#grpMsg','gibt es nicht');await C.p.fill('#grpIn','ABC');await C.p.click('#grpJoin');ok(vn+': zu kurzer Code',(await C.txt('#grpMsg')).includes('10 Zeichen'));
  await A.p.reload();await hat(A,'Anna sieht Ben','#rtb','Ben');ok(vn+': Anna sieht Carl nicht in der Gruppe',!(await A.txt('#rtb')).includes('Carl'));
  await A.p.click('#grpSel [data-gv=""]');await hat(A,'Anna sieht Carl allgemein','#rtb','Carl');ok(vn+': Ben nicht allgemein',!(await A.txt('#rtb')).includes('Ben'));
  // Umbenennen gilt für alle, neue Ergebnisse kommen an
  await A.p.click(`#grpSel [data-gv="${code}"]`);await A.wait('Umbenennen da',()=>!!document.querySelector('[data-ge]'));await A.p.click('[data-ge]');await A.p.fill('#grpRen','12a');await A.p.click('[data-gs]');await hat(A,'umbenannt','#grpMsg','Heißt jetzt');
  await B.p.reload();await hat(B,'neuer Name bei Ben','#grpSel','12a');
  // Verlassen löscht, auch wenn man gerade offline ist
  B.S.off=true;await B.p.click('[data-gx]');await hat(B,'offline verlassen','#grpMsg','sobald du wieder online');B.S.off=false;ok(vn+': noch gespeichert',!!(await e.dump()).groups[code].m.ben);
  await B.p.reload();await sleep(1500);d=await e.dump();ok(vn+': Löschen nachgeholt',!d.groups[code].m.ben,[d,B.S.log.slice(-6)]);
  // Name löschen nimmt aus der Gruppe, Name wieder da: wieder drin
  ok(vn+': auch nach Neuladen nicht allgemein drin',Object.keys(d.scores||{}).join()==='carl',d.scores);await A.p.goto(U+'#start');await A.p.fill('#nm','');await A.p.press('#nm','Enter');await sleep(700);ok(vn+': ohne Namen kein Eintrag',!(await e.dump()).groups[code].m);
  await A.p.fill('#nm','Anni');await A.p.press('#nm','Enter');await sleep(1700);d=await e.dump();ok(vn+': mit neuem Namen wieder da',d.groups[code].m&&d.groups[code].m.anna.n==='Anni',d.groups);
  await A.p.goto(U+'#rangliste');await sleep(300);await A.p.click('[data-gx]');await hat(A,'Anna verlässt','#grpMsg','ist gelöscht');ok(vn+': leere Gruppe ist ganz weg',!(await e.dump()).groups);
  await C.p.click('#liveRow .liveOpt');await C.wait('Carl tritt aus',()=>document.querySelector('#liveRow .liveMsg').textContent.includes('gelöscht'));d=await e.dump();ok(vn+': allgemein leer',!d.scores,[d,C.S.log.slice(-6)]);
  // Alte Gruppe mit 6 Zeichen von früher (Eintrag samt Gruppencodes stand öffentlich in /scores)
  await e.req('jan','PUT','/scores/jan',{n:'Jan',t:1,c:{1:[80,2]},g:{ABC234:'Freunde'}});const fb=u=>({uid:u,tok:token(u),ref:'r',exp:Date.now()+3e6});
  const J=await mk('jan',{'sk-name':'Jan','sk-fb':fb('jan'),'sk-grp':['ABC234'],'sk-grpn':{ABC234:'Freunde'},'sk-ch':ch(80)});await sleep(1500);d=await e.dump();
  ok(vn+': alte Gruppe übernommen',d.groups&&d.groups.ABC234.i.n==='Freunde'&&d.groups.ABC234.m.jan,d);ok(vn+': Code nicht mehr öffentlich',d.scores.jan&&!d.scores.jan.g,d.scores);
  const M=await mk('mia',{'sk-name':'Mia','sk-fb':fb('mia'),'sk-grp':['ABC234'],'sk-ch':ch(90)});await sleep(1500);await M.p.click('#grpSel [data-gv="ABC234"]');await hat(M,'Mia sieht Jan','#rtb','Jan');await hat(M,'Name kommt vom Server','#grpSel','Freunde');
  // Spielercode: verlassen gilt auf beiden Geräten
  
  await e.req('mia','PUT','/sync/AAAAABBBBB',{p:JSON.stringify({v:1,n:'Mia',a:{},c:{},g:['ABC234'],gn:{ABC234:'Freunde'}}),t:1});
  const M1=await mk('mia',{'sk-name':'Mia','sk-live':false,'sk-fb':fb('mia'),'sk-sync':'AAAAABBBBB'});await sleep(2500);ok(vn+': Spielercode bringt die Gruppe mit',(await M1.txt('#grpSel')).includes('Freunde'),await M1.txt('#grpSel'));
  const M2=await mk('mia2',{'sk-name':'Mia','sk-live':false,'sk-fb':fb('mia2'),'sk-sync':'AAAAABBBBB'});await sleep(2500);ok(vn+': zweites Gerät hat eigenen Eintrag',!!(await e.dump()).groups.ABC234.m.mia2);
  await M1.p.click('[data-gx]');await hat(M1,'verlassen mit Spielercode','#grpMsg','verlassen');await sleep(1800);await M1.p.reload();await sleep(2500);ok(vn+': kommt nicht wieder',!(await M1.txt('#grpSel')).includes('Freunde'));
  await M2.p.reload();await sleep(2800);d=await e.dump();ok(vn+': auf beiden Geräten raus',!(await M2.txt('#grpSel')).includes('Freunde')&&!d.groups.ABC234.m.mia&&!d.groups.ABC234.m.mia2,d.groups);
  // Regeln noch nicht veröffentlicht: verständliche Meldung, allgemeine Liste läuft
  old=await start(9030+Object.keys(VP).indexOf(vn),false);const O=await mk('otto',{'sk-name':'Otto','sk-ch':ch(50)});await O.p.fill('#grpNm','Test');await O.p.click('#grpNewB');await hat(O,'ohne Regeln','#grpMsg','nicht verfügbar');ok(vn+': nichts halb angelegt',await O.p.evaluate(()=>!JSON.parse(localStorage.getItem('sk-grp')||'[]').length));
  await O.p.click('#liveRow .liveOpt');await sleep(1500);ok(vn+': allgemein läuft trotzdem',!!((await old.dump()).scores||{}).otto);
  for(const x of [A,B,C,J,M,M1,M2,O])await x.c.close();}finally{e.stop();if(old)old.stop();}}
 await b.close();web.close();console.log(`${n-f} von ${n} Prüfungen bestanden`);process.exit(f?1:0);})().catch(x=>{console.error(x);process.exit(1);});
