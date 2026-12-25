/* Punkteschreiber: mitschreiben, wenn mit echten Karten gespielt wird. Läuft ohne Internet, alles bleibt auf dem Gerät (LS sk-pz).
   Abgerechnet wird wie am Online-Tisch: Grundtarif + Schneider + Schwarz + Laufende, Kontra/Retour/Tout verdoppeln,
   beim Sauspiel zahlen zwei an zwei, bei allen anderen Spielen einer gegen drei. */
const PZ=(()=>{
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const TYPES={sau:'Sauspiel',wenz:'Wenz',geier:'Geier',solo:'Solo',ramsch:'Ramsch',hochzeit:'Hochzeit',fwenz:'Farbwenz',fgeier:'Farbgeier',bettel:'Bettel'},MAIN=['sau','wenz','geier','solo','ramsch'];
const KN=['Kein Kontra','Kontra','Retour'],TN={sau:'Sauspiel',solo:'Solo, Wenz, Geier',sch:'Schneider / Schwarz, je',lauf:'Pro Laufendem',ram:'Ramsch, an jeden'};
const pair=t=>t==='sau'||t==='hochzeit',minLauf=t=>['wenz','geier','fwenz','fgeier'].includes(t)?2:3,noLauf=t=>t==='ramsch'||t==='bettel';
const nF=()=>({type:'sau',p:-1,m:-1,win:null,sch:false,sw:false,lauf:0,k:0,tout:false,durch:false});
let D=get('sk-pz',{cur:null,old:[]}),F=nF(),more=false,sure='',undone=null,msg='',S0=null;
const save=()=>set('sk-pz',D);
// Wer spielt mit? Bei fünf Leuten setzt der Geber aus.
const active=R=>R.names.map((_,i)=>i).filter(i=>R.names.length<5||i!==R.dealer);
/* Ergebnis eines Spiels: Betrag je Person, Summe immer 0. null = Eingabe unvollständig. */
function calc(f,T,act,n){const d=Array(n).fill(0);
  if(f.type==='ramsch'){if(!act.includes(f.p))return null;for(const i of act)d[i]=(i===f.p?-3:1)*T.ram*(f.durch?-1:1);return d;}
  if(!act.includes(f.p)||f.win===null||(pair(f.type)&&(!act.includes(f.m)||f.m===f.p)))return null;
  const bet=f.type==='bettel',base=pair(f.type)||bet?T.sau:T.solo,amt=(base+(!bet&&(f.sch||f.sw)?T.sch:0)+(!bet&&f.sw?T.sch:0)+(noLauf(f.type)?0:f.lauf*T.lauf))*2**f.k*(f.tout&&canTout(f.type)?2:1),s=f.win?1:-1;
  for(const i of act)d[i]=pair(f.type)?(i===f.p||i===f.m?s:-s)*amt:(i===f.p?3*s:-s)*amt;return d;}
const canTout=t=>!pair(t)&&t!=='ramsch'&&t!=='bettel';
const totals=R=>R.names.map((_,i)=>R.games.reduce((a,g)=>a+(g.d?g.d[i]:0),0));
const val=(v,u,plus)=>(plus&&v>0?'+':v<0?'−':'')+(u==='ct'?(Math.abs(v)/100).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €':Math.abs(v).toLocaleString('de-DE'));
/* Möglichst wenige Zahlungen: immer der größte Schuldner an den größten Gewinner. */
function settle(t){const a=t.slice(),o=[];for(let k=0;k<20;k++){let hi=0,lo=0;a.forEach((v,i)=>{if(v>a[hi])hi=i;if(v<a[lo])lo=i;});if(a[hi]<=0)break;const x=Math.min(a[hi],-a[lo]);o.push({von:lo,an:hi,x});a[hi]-=x;a[lo]+=x;}return o;}
function gameTxt(g,R){const n=i=>R.names[i];if(!g.d)return'Zusammengeworfen';const f=g.f;if(f.type==='ramsch')return f.durch?`Ramsch: Durchmarsch von ${n(f.p)}`:`Ramsch: ${n(f.p)} verliert`;
  return `${n(f.p)}${pair(f.type)?' mit '+n(f.m):''}: ${TYPES[f.type]}${f.tout&&canTout(f.type)?' Tout':''} ${f.win?'gewonnen':'verloren'}${f.type!=='bettel'&&f.sw?', schwarz':f.type!=='bettel'&&f.sch?', Schneider':''}${f.lauf&&!noLauf(f.type)?`, ${f.lauf} Laufende`:''}${f.k?', '+KN[f.k]:''}`;}
const chip=(on,at,t,dis)=>`<button class="btn pzc${on?' pri':''}" ${at} aria-pressed="${!!on}" ${dis?'disabled':''}>${t}</button>`;
const num=(k,v)=>`<label class="cf"><span>${TN[k]}</span><input type="number" min="0" max="10000" inputmode="numeric" data-pt="${k}" value="${v}"></label>`;
function setupHTML(){const c=get('sk-tblcfg',null),t=c&&c.t||{},last=D.old[0]||null;
  if(!S0)S0={n:last?last.names.length:4,names:last?last.names.concat('').slice(0,5):[(get('sk-name','')||''),'','','',''],unit:last?last.unit:'ct',t:last?Object.assign({},last.t):{sau:+t.sau||10,solo:+t.solo||50,sch:+t.sch||10,lauf:+t.sch||10,ram:+t.ram||10},dealer:0};
  return `<div class="panel"><h3 style="font-size:24px">Neue Runde</h3><p class="mut" style="margin-top:0">Ihr spielt mit echten Karten, die App rechnet und merkt sich, wer gibt. Geht auch ohne Internet.</p>
   <div class="k"><b>Wie viele seid ihr?</b></div><div class="row">${chip(S0.n===4,'data-pn="4"','4 Leute')}${chip(S0.n===5,'data-pn="5"','5 Leute (Geber setzt aus)')}</div>
   <div class="k" style="margin-top:12px"><b>Namen, der Reihe nach im Uhrzeigersinn</b></div><div class="pznames">${Array.from({length:S0.n},(_,i)=>`<input data-pname="${i}" maxlength="16" value="${esc(S0.names[i]||'')}" placeholder="Spieler ${i+1}" aria-label="Name ${i+1}" autocomplete="off">`).join('')}</div>
   <div class="k" style="margin-top:12px"><b>Wer gibt zuerst?</b></div><div class="row" id="pzD0">${Array.from({length:S0.n},(_,i)=>chip(S0.dealer===i,`data-pd="${i}"`,esc(S0.names[i]||'Spieler '+(i+1)))).join('')}</div>
   <div class="k" style="margin-top:12px"><b>Worum geht’s?</b></div><div class="row">${chip(S0.unit==='ct','data-pu="ct"','Cent')}${chip(S0.unit==='p','data-pu="p"','Nur Punkte')}</div>
   <div class="cfgg" style="margin-top:12px">${Object.keys(TN).map(k=>num(k,S0.t[k])).join('')}</div>
   <div class="row" style="margin-top:14px"><button class="btn pri" id="pzStart">Los geht’s</button></div></div>`;}
function formHTML(R){const A=active(R),f=F,ram=f.type==='ramsch',bet=f.type==='bettel',T=[...MAIN,...(more||!MAIN.includes(f.type)?Object.keys(TYPES).filter(k=>!MAIN.includes(k)):[])],d=calc(f,R.t,A,R.names.length);
  const need=!A.includes(f.p)?(ram?'Wer hat die meisten Augen?':'Wer hat gespielt?'):pair(f.type)&&!A.includes(f.m)?'Wer war Mitspieler?':!ram&&f.win===null?'Gewonnen oder verloren?':'';
  const who=(cur,at,ex)=>`<div class="row pzw">${A.map(i=>chip(cur===i,`${at}="${i}"`,esc(R.names[i]),i===ex)).join('')}</div>`;
  return `<div class="panel" id="pzForm"><div class="k">Spiel ${R.games.length+1} · ${esc(R.names[R.dealer])} gibt, ${esc(R.names[(R.dealer+1)%R.names.length])} kommt raus${R.names.length>4?` · ${esc(R.names[R.dealer])} setzt aus`:''}</div><h3 style="font-size:22px">Was wurde gespielt?</h3>
   <div class="row pzt">${T.map(k=>chip(f.type===k,`data-pf="${k}"`,TYPES[k])).join('')}${T.length===MAIN.length?'<button class="btn pzc" id="pzMore">Mehr …</button>':''}</div>
   <div class="k"><b>${ram?(f.durch?'Wer hat den Durchmarsch gemacht?':'Wer hat verloren?'):'Wer hat gespielt?'}</b></div>${who(f.p,'data-pp')}
   ${pair(f.type)?`<div class="k"><b>Mit wem?</b></div>${who(f.m,'data-pm',f.p)}`:''}
   ${ram?`<div class="row">${chip(f.durch,'data-px="durch"','Durchmarsch')}</div>`:`<div class="k"><b>Ergebnis</b></div><div class="row pzw">${chip(f.win===true,'data-pr="1"','Gewonnen')}${chip(f.win===false,'data-pr="0"','Verloren')}</div>
   <div class="row pzx">${bet?'':chip(f.sch||f.sw,'data-px="sch"','Schneider')+chip(f.sw,'data-px="sw"','Schwarz')}${chip(f.k>0,'data-px="k"',KN[f.k])}${canTout(f.type)?chip(f.tout,'data-px="tout"','Tout'):''}</div>
   ${noLauf(f.type)?'':`<div class="row pzl"><span>Laufende</span><button class="btn" data-pl="-1" aria-label="Weniger Laufende" ${f.lauf?'':'disabled'}>−</button><b aria-live="polite">${f.lauf||'keine'}</b><button class="btn" data-pl="1" aria-label="Mehr Laufende" ${f.lauf>=14?'disabled':''}>+</button></div>`}`}
   <div class="pzprev" aria-live="polite">${d?A.map(i=>`<span>${esc(R.names[i])} <b class="${d[i]>=0?'c-ok':'c-bad'}">${val(d[i],R.unit,true)}</b></span>`).join(''):`<span class="mut">${need}</span>`}</div>
   <div class="row"><button class="btn pri" id="pzAdd" style="flex:2" ${d?'':'disabled'}>Eintragen</button><button class="btn" id="pzSkip" style="flex:1">Kein Spiel</button></div><p class="k" style="margin:6px 0 0">„Kein Spiel“: Alle haben „weiter“ gesagt und es wird neu gegeben.</p></div>`;}
function standHTML(R){const t=totals(R),l=R.games[R.games.length-1],mx=Math.max(...t);
  return `<div class="panel"><h3 style="font-size:22px">Stand nach ${R.games.length} Spiel${R.games.length===1?'':'en'}</h3><table class="pzs"><tbody>${R.names.map((n,i)=>`<tr class="${mx>0&&t[i]===mx?'top1':''}"><td><b>${esc(n)}</b>${i===R.dealer?' <span class="ge2">gibt</span>':''}</td><td class="mut">${l&&l.d&&l.d[i]?val(l.d[i],R.unit,true):''}</td><td><b class="${t[i]<0?'c-bad':t[i]>0?'c-ok':''}">${val(t[i],R.unit,true)}</b></td></tr>`).join('')}</tbody></table>
   ${undone?'<div class="coach info" style="min-height:0;margin-top:10px">Letztes Spiel gelöscht. <button class="btn" id="pzRedo">Doch behalten</button></div>':''}
   ${R.games.length?`<details class="pzh"${R.games.length<4?' open':''}><summary>Alle Spiele</summary><ol reversed>${R.games.slice().reverse().map(g=>`<li>${esc(gameTxt(g,R))}</li>`).join('')}</ol></details><div class="row"><button class="btn" id="pzUndo">Letztes Spiel löschen</button></div>`:''}</div>`;}
function settleHTML(R){const t=totals(R),z=settle(t),r=t.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]);
  return R.unit==='ct'?(z.length?`<ul class="pzz">${z.map(x=>`<li><b>${esc(R.names[x.von])}</b> zahlt <b>${esc(R.names[x.an])}</b> <span>${val(x.x,'ct')}</span></li>`).join('')}</ul>`:'<p>Alle sind quitt, keiner muss zahlen.</p>')
   :`<ol class="pzz">${r.map(([v,i])=>`<li><b>${esc(R.names[i])}</b> <span>${val(v,'p',true)}</span></li>`).join('')}</ol>`;}
function shareTxt(R){const t=totals(R),r=t.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]);return `Schafkopf-Runde vom ${new Date(R.t0).toLocaleDateString('de-DE')}, ${R.games.length} Spiele\n`+r.map(([v,i],k)=>`${k+1}. ${R.names[i]} ${val(v,R.unit,true)}`).join('\n')+(R.unit==='ct'?'\n'+settle(t).map(x=>`${R.names[x.von]} zahlt ${R.names[x.an]} ${val(x.x,'ct')}`).join('\n'):'');}
function render(){const b=$('pzBox');if(!b)return;const R=D.cur;
  const old=D.old.length?`<div class="panel"><h3 style="font-size:22px">Frühere Runden</h3>${D.old.map((o,i)=>`<details class="pzh"><summary>${new Date(o.t0).toLocaleDateString('de-DE')} · ${o.names.map(esc).join(', ')} · ${o.games.length} Spiele</summary>${settleHTML(o)}<div class="row"><button class="btn" data-posh="${i}">Teilen</button><button class="btn" data-podel="${i}">${sure==='d'+i?'Wirklich löschen?':'Löschen'}</button></div></details>`).join('')}</div>`:'';
  const open=[...b.querySelectorAll('details')].map(d=>d.open),keep=b.dataset.k===(R?'r':'s')+(R?R.games.length:'')+D.old.length;
  b.innerHTML=(R?formHTML(R)+standHTML(R)+`<div class="panel"><h3 style="font-size:22px">${R.unit==='ct'?'Wer zahlt wem?':'Rangfolge'}</h3>${R.games.length?settleHTML(R):'<p class="mut">Hier steht nach dem ersten Spiel die Abrechnung.</p>'}<div class="row"><button class="btn" id="pzShare" ${R.games.length?'':'disabled'}>Stand teilen</button><button class="btn" id="pzEnd">${sure==='end'?(R.games.length?'Wirklich beenden?':'Wirklich abbrechen?'):R.games.length?'Runde beenden':'Runde abbrechen'}</button></div>
     <details class="pzh"><summary>Namen und Tarife ändern</summary><div class="pznames">${R.names.map((n,i)=>`<input data-prn="${i}" maxlength="16" value="${esc(n)}" aria-label="Name ${i+1}" autocomplete="off">`).join('')}</div><div class="cfgg" style="margin-top:10px">${Object.keys(TN).map(k=>num(k,R.t[k])).join('')}</div><p class="k">Neue Tarife gelten ab dem nächsten Spiel.</p></details></div>`:setupHTML())+`<div class="msg" id="pzMsg" role="status">${esc(msg)}</div>`+old;
  b.dataset.k=(R?'r':'s')+(R?R.games.length:'')+D.old.length;if(keep)b.querySelectorAll('details').forEach((d,i)=>{if(open[i]!==undefined)d.open=open[i];});}
async function share(R){const t=shareTxt(R);if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:t});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(t);msg='Kopiert. Jetzt in die Gruppe einfügen.';}catch(e){msg='Kopieren ging nicht.';}render();}
const clampT=v=>{v=Math.round(+v);return isFinite(v)?Math.max(0,Math.min(10000,v)):0;};
function push(g){const R=D.cur;R.games.push(Object.assign(g,{dealer:R.dealer}));R.dealer=(R.dealer+1)%R.names.length;F=nF();more=false;undone=null;save();render();const f=$('pzForm');if(f&&f.getBoundingClientRect().top<0)f.scrollIntoView({block:'start'});}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#pzBox button');if(!b)return;const R=D.cur,x=b.dataset,s=sure;sure='';msg='';
  if(!R){if(x.pn)S0.n=+x.pn,S0.dealer=Math.min(S0.dealer,S0.n-1);if(x.pd)S0.dealer=+x.pd;if(x.pu)S0.unit=x.pu;
    if(b.id==='pzStart'){const nm=S0.names.slice(0,S0.n).map((n,i)=>(n||'').trim()||'Spieler '+(i+1));if(new Set(nm.map(n=>n.toLowerCase())).size<nm.length){msg='Zwei Leute heißen gleich. Schreib zum Beispiel den ersten Buchstaben vom Nachnamen dazu.';}
      else{D.cur={t0:Date.now(),names:nm,unit:S0.unit,t:Object.assign({},S0.t),dealer:S0.dealer,games:[]};S0=null;F=nF();undone=null;save();render();scrollTo(0,0);return;}}}
  else{
    if(x.pf){const o=F.type;F.type=x.pf;if(!pair(F.type))F.m=-1;if(x.pf==='ramsch')F.win=null;if(F.lauf&&F.lauf<minLauf(F.type))F.lauf=minLauf(F.type);if(o==='ramsch')F.durch=false;}
    if(b.id==='pzMore')more=true;
    if(x.pp){F.p=+x.pp;if(F.m===F.p)F.m=-1;}if(x.pm)F.m=+x.pm;if(x.pr)F.win=x.pr==='1';
    if(x.px==='sch'){if(F.sch||F.sw)F.sch=F.sw=false;else F.sch=true;}else if(x.px==='sw'){F.sw=!F.sw;if(F.sw)F.sch=true;}else if(x.px==='k')F.k=(F.k+1)%3;else if(x.px)F[x.px]=!F[x.px];
    if(x.pl){const m=minLauf(F.type);F.lauf=x.pl==='1'?(F.lauf?Math.min(14,F.lauf+1):m):(F.lauf<=m?0:F.lauf-1);}
    if(b.id==='pzAdd'){const d=calc(F,R.t,active(R),R.names.length);if(d){push({f:F,d});return;}}
    if(b.id==='pzSkip'){push({f:null,d:null});return;}
    if(b.id==='pzUndo'&&R.games.length){undone=R.games.pop();R.dealer=undone.dealer;save();}
    if(b.id==='pzRedo'&&undone){const g=undone;undone=null;R.games.push(g);R.dealer=(g.dealer+1)%R.names.length;save();}
    if(b.id==='pzShare'){share(R);return;}
    if(b.id==='pzEnd'){if(s!=='end')sure='end';else{if(R.games.length){D.old.unshift(R);D.old=D.old.slice(0,20);}D.cur=null;S0=null;undone=null;save();msg=R.games.length?'Runde beendet. Du findest sie unten bei „Frühere Runden“.':'';}}}
  if(x.posh){share(D.old[+x.posh]);return;}
  if(x.podel){if(s!=='d'+x.podel)sure='d'+x.podel;else{D.old.splice(+x.podel,1);save();}}
  render();});
document.addEventListener('input',e=>{const x=e.target.dataset||{};if(!e.target.closest||!e.target.closest('#pzBox'))return;
  if(x.pname){S0.names[+x.pname]=e.target.value;const c=document.querySelector(`#pzD0 [data-pd="${x.pname}"]`);if(c)c.textContent=e.target.value.trim()||'Spieler '+(+x.pname+1);}
  if(x.pt){(D.cur||S0).t[x.pt]=clampT(e.target.value);if(D.cur)save();}
  if(x.prn&&e.target.value.trim()){D.cur.names[+x.prn]=e.target.value.trim();save();}});
document.addEventListener('change',e=>{if(D.cur&&e.target.closest&&e.target.closest('#pzBox')&&(e.target.dataset.prn||e.target.dataset.pt))render();});
return{render,calc,settle,totals};})();
window.PZ=PZ;
