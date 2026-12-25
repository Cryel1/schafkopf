// Handy-Layout-Test (große Karten): Hochformat zwei Reihen, Querformat Vollbild-Tisch.
// Aufruf: node tests/handy.cjs <ordner-mit-index.html> [bilder-ordner]
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const ROOT=path.resolve(process.argv[2]||'.'),SHOT=process.argv[3];
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png'};
const server=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
let bad=0,n=0;const ok=(t,c,i)=>{n++;if(!c){bad++;console.log('FEHLER:',t,i===undefined?'':JSON.stringify(i));}};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const FAST=`(()=>{const st=window.setTimeout.bind(window);window.setTimeout=(f,d,...a)=>st(f,Math.min(d||0,2000)/8,...a);})();`;
const LAND={width:832,height:350},SMALL={width:667,height:320},PORT={width:384,height:730},MINI={width:360,height:560};
// Prüft: jede Karte ist an ihrer linken oberen Ecke antippbar und groß genug, kein Knopf verdeckt einen anderen, nichts läuft seitlich raus.
const look=(p,overlap)=>p.evaluate(overlap=>{const land=innerWidth>innerHeight,vis=e=>e.getClientRects().length>0,hand=[...document.querySelectorAll('.game .hand')].find(vis),out={land,cards:0,err:[]};if(!hand)return out;
  const open=!!document.querySelector('.dwopen'),cs=[...hand.children];out.cards=cs.length;out.w=cs[0]?cs[0].offsetWidth:0;
  const game=hand.closest('.game'),btns=[...game.querySelectorAll('button:not(.card)')].filter(b=>vis(b)&&!b.closest('.drawer'));
  if(!open&&land){for(const c of cs){const r=c.getBoundingClientRect(),e=document.elementFromPoint(r.left+16+(innerHeight<=520?1.5*c.offsetWidth*Math.sin(Math.max(0,+c.style.getPropertyValue('--t')||0)*1.7*Math.PI/180):0),r.top+(+c.style.getPropertyValue('--t')<0?48:30));if(!e||!c.contains(e))out.err.push('verdeckt '+c.getAttribute('aria-label')+' '+(e&&(e.id||e.className.baseVal||e.className)));}
    for(const b of btns){if(b.matches('.shbtn'))b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();if(b.matches('.rebtn')||b.closest('.bidbar')&&b.closest('.bidbar').scrollHeight>b.closest('.bidbar').clientHeight+1)continue;const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!e||!b.contains(e))out.err.push('Knopf verdeckt '+b.textContent);if(r.height<43)out.err.push('Knopf zu klein '+b.textContent);}}
  if(!land&&cs.length&&innerWidth<=620){const r=cs.map(c=>c.getBoundingClientRect());for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++)if(!overlap&&!cs[i].matches('.hl')&&!cs[j].matches('.hl')&&r[i].right>r[j].left+1&&r[j].right>r[i].left+1&&r[i].bottom>r[j].top+1&&r[j].bottom>r[i].top+1)out.err.push('überlappt');
    const bar=[...document.querySelectorAll('.bidbar,.side.pl .tact')].find(vis);if(bar&&Math.max(...r.map(x=>x.bottom))>bar.getBoundingClientRect().top+1)out.err.push('Karten unter der Leiste');}
  if(document.documentElement.scrollWidth>innerWidth+1)out.err.push('seitlich verrutscht');return out;},!!overlap);
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const BASE=`http://127.0.0.1:${server.address().port}/`,b=await chromium.launch();
  const mk=async(vp,store)=>{const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await ctx.addInitScript(FAST);
    await ctx.addInitScript(s=>{for(const k in s)if(localStorage.getItem(k)===null)localStorage.setItem(k,JSON.stringify(s[k]));},store||{});return ctx;};
  const pg=async(ctx,t)=>{const p=await ctx.newPage();p.on('pageerror',e=>ok(t+': JS '+e.message,false));return p;};
  const tapCard=async(p,sel)=>{const q=await p.evaluate(s=>{const c=document.querySelector(s);if(innerHeight>innerWidth)c.scrollIntoView({block:'center'});const r=c.getBoundingClientRect();return[r.left+16+(innerHeight<=520?1.5*c.offsetWidth*Math.sin(Math.max(0,+c.style.getPropertyValue('--t')||0)*1.7*Math.PI/180):0),r.top+(+c.style.getPropertyValue('--t')<0?48:30)];},sel);await p.touchscreen.tap(q[0],q[1]);};
  const shot=async(p,name)=>{if(SHOT)await p.screenshot({path:path.join(SHOT,name+'.png')});};
  // Spielt mit echten Tipps zu Ende
  const play=async(p,t,root,hand,bid,drop,big)=>{const seen=new Set();let kon=false;
    for(let i=0;i<400;i++){const s=await p.evaluate(([r,h])=>{const R=document.querySelector(r),v=e=>e&&e.getClientRects().length>0;return{ann:v(R.querySelector('[data-ann]')),bids:[...R.querySelectorAll('[data-bsel]:not([data-bsel=""]):not([disabled])')].map(x=>x.dataset.bsel+'*').concat([...R.querySelectorAll('[data-bid]')].map(x=>x.dataset.bid)),b2:!!R.querySelector('.b2'),hz:v(R.querySelector('[data-hz]')),give:!!R.querySelector('.bidbar .coach b')&&/zurückgibst/.test(R.innerText),k:!!R.querySelector('.kbtn'),ok:[...document.querySelectorAll(h+' .card.ok')].map(x=>x.dataset.c),n:document.querySelectorAll(h+' .card').length,end:!!R.querySelector('.endbar')};},[root,hand]);
      const key=[s.ann?'ansage':s.bids.length?(s.b2?'farbwahl':'spielwahl'):s.hz?'hochzeit':s.give?'geben':s.k?'kontra':'spiel',s.n].join('-');
      if(!seen.has(key)&&(s.ann||s.bids.length||s.hz||s.give||s.ok.length||s.end)){seen.add(key);const l=await look(p,big);ok(`${t} ${key}`,!l.err.length,l.err);if(l.land&&l.cards&&!s.end)ok(`${t} ${key}: Karten groß`,l.w>=105,l.w);if(!l.land&&s.ok.length)ok(`${t} ${key}: Karten groß`,l.w>=76,l.w);await shot(p,`${t}-${key}`.replace(/\W+/g,'-'));}
      if(s.end){if(root!=='#g-side'||await p.evaluate(()=>innerWidth>innerHeight))ok(`${t}: Ergebnis sichtbar`,await p.evaluate(r=>{const e=document.querySelector(r+' .endbar .btn, '+r+' .endbar .k');if(!e)return false;const q=e.getBoundingClientRect();return q.height>0&&q.top>=0&&q.bottom<=innerHeight;},root));await shot(p,t.replace(/\W+/g,'-')+'-ende');return true;}
      if(s.ann)await p.tap(`${root} [data-ann="${bid}"]`);else if(s.bids.length){const v=s.bids.find(x=>x.startsWith(bid==='pass'?'pass':'sau'))||s.bids[0];await p.tap(root+' '+(v.endsWith('*')?`[data-bsel="${v.slice(0,-1)}"]`:`[data-bid="${v}"]`));}
      else if(s.hz)await p.tap(`${root} [data-hz="1"]`);else if(s.give)await tapCard(p,`${hand} .card:last-child`);
      else if(s.k&&!kon){kon=true;await p.tap(root+' .kbtn',{timeout:3000}).catch(async e=>{await shot(p,t.replace(/\W+/g,'-')+'-kontrafehler');ok(t+': Kontra antippbar',await p.evaluate(r=>!document.querySelector(r+' .kbtn'),root),e.message.slice(-300));});}
      else if(s.ok.length){await tapCard(p,`${hand} .card[data-c="${s.ok[0]}"]`);await sleep(60);}
      else if(drop)await drop();await sleep(40);}
    ok(t+': Spiel endet',false);return false;};
  const jobs=[];
  for(const [vn,vp] of [['quer',LAND],['quer klein',SMALL],['hoch',PORT],['hoch klein',MINI]])for(const mode of ['lang','kurz','extra'])jobs.push(async()=>{const t=`${vn} ${mode}`;
    const ctx=await mk(vp,{'sk-name':'T','sk-hl':true,'sk-short':mode==='kurz','sk-extra':mode==='extra'?{bettel:true,fwenz:true,fgeier:true,tout:true,hochzeit:true,lauf:true}:{},'sk-know':mode==='extra'?{g:true,s:true,m:true}:{}}),p=await pg(ctx,t);
    await p.goto(BASE+'#training');await p.waitForSelector('#g-hand .card');await sleep(150);
    for(let g=0;g<3;g++){await play(p,`${t} ${g}`,'#g-side','#g-hand',g%2?'pass':'play');if(g<2){await p.tap('#bNew');await sleep(150);}}
    await ctx.close();});
  for(const [vn,vp] of [['quer',LAND],['quer klein',SMALL],['hoch',PORT],['hoch klein',MINI],['pc',{width:1280,height:720}]])jobs.push(async()=>{const t='Größe '+vn,ctx=await mk(vp,{'sk-name':'T','sk-hl':true}),p=await pg(ctx,t),w={};
    for(const cs of ['klein','normal','gross','riesig']){await p.goto(BASE+'#einstellungen');await p.waitForSelector('[data-cs]');await p.tap(`[data-cs="${cs}"]`);ok(`${t} ${cs}: gewählt und Vorschau`,await p.evaluate(c=>JSON.parse(localStorage.getItem('sk-csize'))===c&&document.querySelectorAll('#csPrev .card').length>=4&&document.documentElement.scrollWidth<=innerWidth+1,cs));
      await p.goto(BASE+'#training');await p.waitForSelector('#g-hand .card');await sleep(150);const l=await look(p,true);w[cs]=l.w;ok(`${t} ${cs}`,!l.err.length,l.err);
      if(cs==='riesig'){await p.reload();await p.waitForSelector('#g-hand .card');await sleep(150);ok(t+': bleibt nach Neuladen',(await look(p,true)).w===w.riesig);await play(p,t+' riesig','#g-side','#g-hand','pass',null,true);}
      else await p.evaluate(()=>{const b=document.querySelector('#bNew');if(b)b.click();});}
    ok(t+': Stufen wachsen',w.klein<w.normal&&(vn==='hoch klein'?w.normal<=w.gross:w.normal<w.gross)&&w.gross<=w.riesig,w);await ctx.close();});
  jobs.push(async()=>{const ctx=await mk(LAND,{'sk-name':'T','sk-hl':true}),p=await pg(ctx,'Klappe');await p.goto(BASE+'#challenge');await sleep(200);await p.evaluate(()=>document.querySelector('.lvl').click());await sleep(400);
    ok('Klappe zu',await p.evaluate(()=>!document.querySelector('.dwopen')));await p.tap('.dwb');ok('Klappe auf',await p.evaluate(()=>!!document.querySelector('.drawer').getClientRects().length));
    await p.tap('.dwm');await sleep(100);ok('Menü öffnet sich',await p.evaluate(()=>document.querySelectorAll('#menu a').length===12&&!document.querySelector('.drawer').getClientRects().length));await p.tap('#menu [data-mx]');await p.tap('.dwb');await p.touchscreen.tap(60,150);await sleep(50);ok('Tipp auf den Tisch schließt',await p.evaluate(()=>!document.querySelector('.drawer').getClientRects().length));
    await p.setViewportSize(PORT);await sleep(200);let l=await look(p);ok('gedreht hoch',!l.err.length&&l.w>=80,l);await shot(p,'gedreht-hoch');await p.setViewportSize(LAND);await sleep(200);l=await look(p);ok('gedreht quer',!l.err.length&&l.w>=105,l);
    await play(p,'Challenge quer','#g-side','#g-hand','play');await ctx.close();});
  for(const [vn,vp] of [['quer',LAND],['hoch',PORT]])jobs.push(async()=>{const ctx=await mk(vp,{'sk-name':'Gastgeber','sk-hl':true}),t='online '+vn,h=await pg(ctx,t),g=await pg(ctx,t);await h.goto(BASE+'?nettest#online');await g.goto(BASE+'?nettest#online');
    await h.tap('#oHost');await h.waitForSelector('#oStart');const code=await h.evaluate(()=>document.getElementById('o-room').innerText.match(/[A-Z]+-\d{4}/)[0]);await g.fill('#oCode',code);await g.tap('#oJoin');await sleep(500);await h.tap('#oStart');
    const r=await Promise.all([play(h,t+' Gastgeber','#o-room','#o-hand','play'),play(g,t+' Gast','#o-room','#o-hand','pass')]);ok(t+': beide fertig',r.every(Boolean));await ctx.close();});
  // Neuer Tisch: alles auf einem Bildschirm, Hinweis neben dem Stich, Karte ziehen, Geber, Spieltempo
  for(const [vn,vp] of [['quer',LAND],['hoch',PORT],['hoch klein',MINI]])jobs.push(async()=>{const t='Tisch '+vn,ctx=await mk(vp,{'sk-name':'T','sk-speed':'flott'}),p=await pg(ctx,t);await p.goto(BASE+'#training');await p.waitForSelector('#g-hand .card');
    const turn=()=>p.evaluate(()=>!!document.querySelector('#g-tbl .slot.ph')&&!document.querySelector('#g-side .bidbar'));
    const next=async()=>{for(let i=0;i<200;i++){if(await turn())return true;await p.evaluate(()=>{const e=document.querySelector('#g-side [data-ann="pass"],#g-side [data-bid="pass"]');if(e)e.click();else if(document.querySelector('#g-side .endbar'))document.getElementById('bNew').click();});await sleep(40);}return false;};
    let hint=false;for(let k=0;k<30;k++){if(!await next()){ok(t+': kommt dran',false);break;}await sleep(120);
      if(!k){const s=await p.evaluate(()=>{const v=e=>{const q=e&&e.getBoundingClientRect();return !!q&&q.height>=43&&q.top>=0&&q.bottom<=innerHeight+1;};return{tip:v(document.getElementById('bTip')),last:v(document.getElementById('bLast')),mehr:v(document.querySelector('.dwb')),menu:v(document.querySelector('.tmenu')),geber:document.querySelectorAll('#g-tbl .ge').length};});ok(t+': Knöpfe ohne Scrollen, Geber sichtbar',s.tip&&s.last&&s.mehr&&s.menu&&s.geber===1,s);}
      if(!hint&&await p.evaluate(()=>document.querySelectorAll('#g-tbl .slot[data-k]').length)){const n=await p.evaluate(()=>document.querySelectorAll('#g-hand .card').length);
        for(let i=0;i<n&&!hint;i++){await p.evaluate(i=>document.querySelectorAll('#g-hand .card')[i].click(),i);await sleep(30);if(!await p.evaluate(()=>!!document.querySelector('#flashHint.on')))break;await sleep(300);hint=true;
          const o=await p.evaluate(()=>{const h=document.getElementById('flashHint').getBoundingClientRect();return[...document.querySelectorAll('#g-tbl .slot[data-k]')].map(e=>{const q=e.getBoundingClientRect();return Math.max(0,h.bottom-q.top)/q.height;});});ok(t+': Hinweis verdeckt den Stich nicht',o.every(x=>x<.2),o);}
        if(!await next())break;}
      // ziehen: jede Karte der Reihe nach, bis eine erlaubte liegt
      const cs=await p.evaluate(()=>[...document.querySelectorAll('#g-hand .card')].map(e=>e.dataset.c));let ok1=false;
      for(const c of cs){const q=await p.evaluate(c=>{const e=document.querySelector(`#g-hand .card[data-c="${c}"]`);if(!e)return null;const r=e.getBoundingClientRect();return[r.left+14,r.top+34];},c);if(!q)break;const cd=await p.context().newCDPSession(p),T=(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
        await T('touchStart',q[0],q[1]);await T('touchMove',q[0],q[1]-20);await T('touchMove',q[0]+5,q[1]-26);await T('touchEnd');await sleep(30);if(k<1)ok(t+': kurz gezogen spielt nicht',await p.evaluate(n=>document.querySelectorAll('#g-hand .card').length===n,cs.length));
        await T('touchStart',q[0],q[1]);await T('touchMove',q[0],q[1]-40);await T('touchMove',q[0]+10,q[1]-130);await T('touchEnd');await sleep(80);if(await p.evaluate(n=>document.querySelectorAll('#g-hand .card').length<n,cs.length)){ok1=true;break;}}
      ok(t+': Ziehen spielt genau eine Karte',ok1&&await p.evaluate(n=>document.querySelectorAll('#g-hand .card').length===n-1,cs.length));if(hint&&k>1)break;}
    ok(t+': Hinweis geprüft',hint);{const q=await pg(ctx,t);await q.goto(BASE+'#einstellungen');await sleep(200);await q.tap('[data-sp="ruhig"]');await q.tap('[data-bt="stark"]');await sleep(100);ok(t+': Tempo und Bot-Stärke gespeichert',await q.evaluate(()=>localStorage.getItem('sk-speed')==='"ruhig"'&&localStorage.getItem('sk-bot')==='"stark"'));}await ctx.close();});
  let i=0;await Promise.all([0,1,2,3].map(async()=>{while(i<jobs.length){const j=jobs[i++];try{await j();}catch(e){ok('Abbruch: '+e.message.slice(0,300),false);}}}));
  await b.close();server.close();console.log(`${n-bad}/${n} Handy-Prüfungen ok`);process.exit(bad?1:0);})();
