/* Übungen im Lernpfad: Ansage-Trainer (zufälliges oder eigenes Blatt) und Augen zählen auf Zeit.
   Eigenständig wie punkte.js, nutzt nur engine.js und window.SK_DECK. Bestwerte bleiben auf dem Gerät (LS sk-ueb). */
const UB=(()=>{
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const card=(c,cls,at)=>`<${at?'button':'div'} class="card s${c>>3} ${cls||''}" ${at||''} aria-label="${cardName(c)}">${window.SK_DECK.card(c)}</${at?'button':'div'}>`;
const SAUG={type:'sau',trump:2,called:0,player:0},rnd=n=>Math.floor(Math.random()*n);
let el=null,short=false,V='',A=null,Z=null,tick=null,run=0;
let S=Object.assign({best:0,n:0,an:0,aok:0},get('sk-ueb',{}));
const save=()=>set('sk-ueb',S);

/* ---------- Ansage-Trainer ---------- */
const RUNS=240;
// Alle Spiele, die mit dieser Hand gehen
function games(h){const o=callable(h).map(s=>({type:'sau',trump:2,called:s,player:0}));o.push({type:'wenz',trump:-1,player:0},{type:'geier',trump:-1,player:0});for(let s=0;s<4;s++)o.push({type:'solo',trump:s,player:0});return o;}
// Eine Runde: die anderen Karten zufällig verteilen und fertig spielen lassen
function sim(h,g,rng,lead){const n=h.length,rest=shuffle([...Array(32).keys()].filter(c=>!h.includes(c)&&(n>6||(c&7)<6)),rng),st=newState([h,rest.slice(0,n),rest.slice(n,2*n),rest.slice(2*n,3*n)],g,lead);while(st.tricks.length<st.nt)play(st,botPlay(st));return st;}
// Wert je Spiel: Sauspiel 10, Solo/Wenz/Geier 50 von jedem der drei
const worth=(g,w)=>(2*w-1)*(g.type==='sau'?10:150);
function analyse(h,done){const G=games(h).map(g=>({g,w:0,p:0,n:0})),rng=mulberry32(hashStr(h.slice().sort((a,b)=>a-b).join())),me=++run;let k=0;
  const f=()=>{if(me!==run)return;const t=performance.now();while(k<RUNS&&performance.now()-t<24){for(const x of G){const st=sim(h,x.g,rng,k%4);x.w+=isWin(st,0)?1:0;x.p+=teamPts(st,0);x.n++;}k++;}
    if(k<RUNS){setTimeout(f,0);return;}for(const x of G){x.w/=x.n;x.p/=x.n;x.v=worth(x.g,x.w);}G.sort((a,b)=>b.v-a.v);done(G);};f();}
const best=R=>R[0]&&R[0].w>=.5?R[0]:null;
function judge(R,pick){const b=best(R);if(!pick)return b?(b.w>=.58?'bad':'near'):'ok';const m=R.find(x=>gameName(x.g)===gameName(pick));if(!m)return'bad';if(!b)return m.w>=.45?'near':'bad';if(m===b||b.v-m.v<=6)return'ok';return m.w>=.55?'near':'bad';}
function newHand(){let h;for(let i=0;i<40;i++){h=deal(Math.random,short)[0];const b=botBid(h);if(!!b===(rnd(10)<7))break;}A={own:false,h:sortHand(h,SAUG),pick:undefined,sau:false,R:null};paint();}
function choose(v){A.pick=v;A.sau='';A.R=null;paint();const a=A;analyse(a.h,R=>{if(A!==a)return;a.R=R;if(!a.own){a.j=judge(R,a.pick);S.an++;if(a.j==='ok')S.aok++;save();}paint();});}
function bidBtns(){const cl=callable(A.h),b=(k,t,dis)=>`<button class="btn" data-ub="${k}" ${dis?'disabled':''}>${t}</button>`,ico=s=>{const y=window.SK_DECK.sym(s);return `<svg class="sico" viewBox="0 0 24 24" aria-hidden="true"${y.col?` style="color:${y.col}"`:''}><use href="#${y.id}"/></svg>`;};
  if(A.sau){const so=A.sau==='solo';return `<div class="k">${so?'Welche Farbe ist Trumpf?':'Welche Sau rufst du?'}</div><div class="ubb">${(so?[0,1,2,3]:cl).map(s=>b(`g-${so?'solo':'sau'}-${s}`,ico(s)+SN[s]+(so?'':'-Sau'))).join('')}</div><button class="btn" data-ub="back">‹ Andere Spielart</button>`;}
  return `<div class="k">Was sagst du an?</div><div class="ubb">${b('weiter','Weiter')}${b('sau','Sauspiel ›',!cl.length)}${b('g-wenz','Wenz')}${b('g-geier','Geier')}${b('solo','Solo ›')}</div>`;}
// Womit „Dieses Blatt spielen“ startet: die eigene Ansage, wenn sie taugt, sonst das beste Spiel, sonst die normale Ansage
const playG=()=>{const b=best(A.R);return A.pick&&A.j!=='bad'?A.pick:b?b.g:null;};
function resHTML(){const R=A.R,b=best(R),p=A.pick,J={ok:['good','c-ok','✓ Passt!'],near:['ok','c-near','Knapp daneben.'],bad:['bad','c-bad','✗ Lieber nicht.']}[A.j];
  const rec=b?`Am meisten bringt <b>${gameName(b.g)}</b>: Das gewinnst du in etwa ${Math.round(b.w*100)} von 100 Fällen.`:'Mit diesem Blatt gewinnst du kein Spiel öfter, als du es verlierst. <b>„Weiter“</b> ist vernünftig.';
  // je Spielart nur das Beste zeigen
  const seen=new Set(),L=R.filter(x=>!seen.has(x.g.type)&&seen.add(x.g.type)),pk=p&&R.find(x=>gameName(x.g)===gameName(p));if(pk&&!L.includes(pk))L.push(pk);
  return `<div class="coach ${A.own?'info':J[0]}">${A.own?'':`<b class="${J[1]}">${J[2]}</b> Du sagst „${p?gameName(p):'Weiter'}“. `}${rec}</div>
  <ul class="ubr">${L.map(x=>`<li class="${x===b?'b':''}"><span>${gameName(x.g)}${x===pk&&!A.own?' <small>(deins)</small>':''}</span><i><u style="width:${Math.round(x.w*100)}%"></u></i><b>${Math.round(x.w*100)} %</b></li>`).join('')}</ul>
  <p class="k">So oft gewinnst du mit diesem Blatt, gerechnet aus ${RUNS} gespielten Runden je Spiel. Ein Solo, Wenz oder Geier bringt mehr ein als ein Sauspiel, darum zählt nicht nur die Prozentzahl.</p>`;}
function ansHTML(){let h=`<div class="row ubt"><button class="btn ${A.own?'':'pri'}" data-ub="rnd">Zufälliges Blatt</button><button class="btn ${A.own?'pri':''}" data-ub="own">Mein Blatt eingeben</button></div>`;
  const N=short?6:8;
  if(A.own&&!A.done){h+=`<p class="mut" style="margin:0">Tipp die ${N} Karten an, die du auf der Hand hast. <b>${A.h.length} von ${N}</b></p><div class="ubgrid ${short?'k':''}">${[0,1,2,3].map(s=>[0,1,2,3,4,5,6,7].filter(r=>!short||r<6).map(r=>{const c=s*8+r,on=A.h.includes(c);return card(c,on?'on':'',`data-uc="${c}" aria-pressed="${on}"`);}).join('')).join('')}</div>
    <div class="row"><button class="btn pri" data-ub="calc" ${A.h.length===N?'':'disabled'}>Was soll ich spielen?</button><button class="btn" data-ub="clr" ${A.h.length?'':'disabled'}>Leeren</button></div>`;return h;}
  h+=`<div class="ubhand">${A.h.map(c=>card(c)).join('')}</div>`;
  if(A.R)h+=resHTML()+`<div class="row"><button class="btn" data-ub="play">${playG()?`Dieses Blatt spielen (${gameName(playG())})`:'Dieses Blatt spielen'}</button><button class="btn pri" data-ub="${A.own?'edit':'rnd'}">${A.own?'Anderes Blatt eingeben':'Nächstes Blatt'}</button></div>`;
  else if(A.pick!==undefined||A.own)h+='<div class="coach" role="status">Ich rechne kurz …</div>';else h+=bidBtns();
  if(!A.own&&S.an)h+=`<p class="k">Bisher ${S.aok} von ${S.an} Ansagen gut getroffen.</p>`;return h;}

/* ---------- Augen zählen auf Zeit ---------- */
const ZT=60;
function zNew(){const st=newState(deal(Math.random,short),{type:'wenz',trump:-1,player:0},rnd(4));for(let i=0;i<4;i++){const L=legal(st,st.turn);play(st,L[rnd(L.length)]);}const cs=st.tricks[0].cards.map(x=>x.c),v=cs.reduce((a,c)=>a+pts(c),0);if(Z.last===v&&rnd(3))return zNew();
  const o=new Set([v]);for(const d of shuffle([2,-2,1,-1,3,-3,4,10,-10,7],Math.random)){if(o.size>=4)break;if(v+d>=0)o.add(v+d);}Z.last=v;Z.cs=cs;Z.v=v;Z.o=[...o].sort((a,b)=>a-b);Z.a=null;}
function zStart(){clearInterval(tick);Z={ok:0,bad:0,end:Date.now()+ZT*1000,run:true};zNew();paint();tick=setInterval(()=>{if(!el||!el.isConnected||el.hidden||!el.getClientRects().length){clearInterval(tick);Z=null;return;}const l=zLeft(),b=el.querySelector('.ubz i');if(b)b.style.width=l/ZT*100+'%';const t=el.querySelector('.ubz b');if(t)t.textContent=Math.ceil(l)+' s';if(l<=0)zEnd();},200);}
const zLeft=()=>Math.max(0,(Z.end-Date.now())/1000);
function zEnd(){clearInterval(tick);Z.run=false;Z.rec=Z.ok>S.best;S.best=Math.max(S.best,Z.ok);S.n++;save();paint();}
function zPick(i){if(!Z||!Z.run||Z.a!==null)return;Z.a=i;const r=Z.o[i]===Z.v;if(r)Z.ok++;else Z.bad++;paint();const z=Z;setTimeout(()=>{if(Z!==z||!z.run)return;zNew();paint();},r?180:1300);}
function zHTML(){if(!Z)return `<p style="margin:0">Du siehst einen Stich nach dem anderen. Tipp an, wie viele Augen drin liegen. Du hast <b>${ZT} Sekunden</b>.</p><p class="k">Sau 11, Zehner 10, König 4, Ober 3, Unter 2, der Rest nichts.${S.best?` Dein Rekord: ${S.best} richtige Stiche.`:''}</p><div class="row"><button class="btn pri" data-ub="zgo">Los geht’s</button></div>`;
  if(!Z.run)return `<div class="lpres"><h3>${Z.rec?'Neuer Rekord!':'Zeit ist um!'}</h3><p><b style="font-size:34px">${Z.ok}</b><br>${Z.ok===1?'Stich':'Stiche'} richtig gezählt${Z.bad?`, ${Z.bad} daneben`:''}.${Z.rec?'':` Dein Rekord: ${S.best}.`}</p></div><div class="row" style="justify-content:center"><button class="btn pri" data-ub="zgo">Nochmal</button><button class="btn" data-ub="zsh">Ergebnis teilen</button></div><div class="msg mut" id="ubMsg" role="status"></div>`;
  return `<div class="ubz"><span><i style="width:${zLeft()/ZT*100}%"></i></span><b>${Math.ceil(zLeft())} s</b><em>${Z.ok} richtig</em></div><div class="ubhand z">${Z.cs.map(c=>card(c)).join('')}</div><div class="ubb z">${Z.o.map((x,i)=>`<button class="btn ${Z.a===null?'':x===Z.v?'right':i===Z.a?'wrong':''}" data-uz="${i}">${x}</button>`).join('')}</div>${Z.a!==null&&Z.o[Z.a]!==Z.v?`<p class="k" role="status">${Z.cs.map(pts).join(' + ')} = <b>${Z.v}</b></p>`:'<p class="k">&nbsp;</p>'}`;}

/* ---------- Rahmen ---------- */
const TI=[['ans','🗣️','Ansage-Trainer','Was spielst du mit diesem Blatt? Geht auch mit deinem echten Blatt vom Stammtisch.'],['aug','⏱️','Augen zählen','Wie viele Stiche zählst du in 60 Sekunden richtig?']];
function paint(){if(!el)return;if(!V){el.innerHTML=`<div class="lpxhead"><h3>Übungen</h3><p>Kurz zwischendurch, so oft du magst.</p></div><div class="lpxgrid ub2">${TI.map(([k,i,t,d])=>`<button class="lpxt" data-ub="v-${k}"><span class="ic" aria-hidden="true">${i}</span><b>${t}</b><span class="d">${d}</span><span class="st">${k==='aug'&&S.best?'Rekord '+S.best:k==='ans'&&S.an?`${S.aok} von ${S.an} gut`:''}</span></button>`).join('')}</div>`;return;}
  el.innerHTML=`<div class="ubhd"><h3>${TI.find(x=>x[0]===V)[2]}</h3><button class="btn" data-ub="home">‹ Zurück</button></div><div class="ubx">${V==='ans'?ansHTML():zHTML()}</div>`;}
function click(e){const uc=e.target.closest('[data-uc]');if(uc){const c=+uc.dataset.uc,N=short?6:8;A.h=A.h.includes(c)?A.h.filter(x=>x!==c):A.h.length<N?[...A.h,c]:A.h;paint();return;}
  const uz=e.target.closest('[data-uz]');if(uz){zPick(+uz.dataset.uz);return;}const b=e.target.closest('[data-ub]');if(!b)return;const k=b.dataset.ub;
  if(k==='home'){V='';A=null;Z=null;run++;clearInterval(tick);}else if(k==='v-ans'){V='ans';newHand();return;}else if(k==='v-aug'){V='aug';Z=null;}
  else if(k==='rnd'){newHand();return;}else if(k==='own'||k==='edit'){run++;A={own:true,h:[],done:false,R:null};}else if(k==='clr')A.h=[];
  else if(k==='calc'){A.done=true;A.h=sortHand(A.h,SAUG);choose(null);return;}
  else if(k==='sau'||k==='solo')A.sau=k;else if(k==='back')A.sau='';else if(k==='weiter'){choose(null);return;}
  else if(k.startsWith('g-')){const[,t,s]=k.split('-');choose(t==='sau'?{type:'sau',trump:2,called:+s,player:0}:t==='solo'?{type:'solo',trump:+s,player:0}:{type:t,trump:-1,player:0});return;}
  else if(k==='play'){window.SK_PLAY(A.h,playG());return;}
  else if(k==='zgo'){zStart();return;}
  else if(k==='zsh'){const t=`Ich habe beim Schafkopf-Trainer in ${ZT} Sekunden ${Z.ok} ${Z.ok===1?'Stich':'Stiche'} richtig gezählt. Schaffst du mehr?`,u=location.origin+location.pathname+'#lernen',m=el.querySelector('#ubMsg');
    if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({text:t,url:u}).catch(()=>{});else navigator.clipboard.writeText(t+' '+u).then(()=>{m.textContent='Kopiert. Jetzt in die Gruppe einfügen.';},()=>{m.textContent='Kopieren ging nicht.';});return;}
  paint();}
// Nur neu aufbauen, wenn das Blatt (lang/kurz) wechselt oder die Übungen frisch geöffnet werden
function render(e,sh){if(e!==el){el=e;el.addEventListener('click',click);}if(sh!==short){short=sh;V='';A=null;Z=null;run++;clearInterval(tick);}paint();}
return{render,analyse,judge,games,best,_z:()=>Z,_a:()=>A};
})();
