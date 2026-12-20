// ===== Bayerisches Blatt (eigene Zeichnung, doppelköpfig, mit Eckzeichen) =====
// Frei nachempfunden dem traditionellen „Bayerischen Bild“ (Aufbau aus dem 19. Jh., gemeinfrei),
// komplett neu gezeichnet. Eckzeichen oben links/rechts (und gespiegelt unten), damit man die Karte
// auch im Fächer auf der Hand sofort erkennt.
const BY={ink:'#1b1410',paper:'#fffdf7',gold:'#e8b31e',goldD:'#9a6a00',skin:'#f6d2b0',skinD:'#d59a74',
  red:'#c8202a',green:'#2b8a3e',blue:'#2a5db0',yellow:'#f2c318',white:'#fff',
  hair:['#6b4421','#c8902e','#3b2414','#8a5a2b']};
// Kleidung je Farbe: [Wams, Ärmel/Besatz, Kragen-/Hutfarbe]
const BY_DRESS=[[BY.red,BY.green,BY.yellow],[BY.green,BY.red,BY.yellow],[BY.red,BY.yellow,BY.blue],[BY.green,BY.yellow,BY.red]];
const BY_IDX=['A','10','K','O','U','9','8','7'];

// --- Farbzeichen im alten bayerischen Stil (eigene Symbole) ---
function byDefs(){return `
<symbol id="bp0" viewBox="0 0 24 24"><path d="M12 1.2C8.6 1.2 7 5 7 8.6c0 2.2.6 4 1.4 5.2h7.2c.8-1.2 1.4-3 1.4-5.2C17 5 15.4 1.2 12 1.2z" fill="${BY.yellow}" stroke="${BY.ink}" stroke-width=".9"/>
 <path d="M8.2 6.2h7.6v2.6H7.4z" fill="${BY.red}"/><path d="M7.3 9.4h9.4c0 1-.2 1.8-.4 2.4H7.7c-.2-.6-.4-1.4-.4-2.4z" fill="${BY.blue}"/>
 <path d="M12 1.2C8.6 1.2 7 5 7 8.6c0 2.2.6 4 1.4 5.2h7.2c.8-1.2 1.4-3 1.4-5.2C17 5 15.4 1.2 12 1.2z" fill="none" stroke="${BY.ink}" stroke-width=".9"/>
 <path d="M5.2 13.6h13.6c.3 3.6-2.6 6.2-6.8 6.2s-7.1-2.6-6.8-6.2z" fill="${BY.green}" stroke="${BY.ink}" stroke-width=".9"/>
 <path d="M7 15.6l1.6 2M10 15.2l.8 3.4M14 15.2l-.8 3.4M17 15.6l-1.6 2" stroke="${BY.ink}" stroke-width=".6"/>
 <path d="M12 19.8v3" stroke="${BY.ink}" stroke-width="1.6" stroke-linecap="round"/></symbol>
<symbol id="bp1" viewBox="0 0 24 24"><path d="M12 22.6V18" stroke="${BY.ink}" stroke-width="1.5" stroke-linecap="round"/>
 <path d="M12 18.6C6.4 16 2.4 11.6 3.4 7 4.2 3.6 8 2.4 10.4 4.4c.8.6 1.3 1.4 1.6 2.2.3-.8.8-1.6 1.6-2.2 2.4-2 6.2-.8 7 2.6 1 4.6-3 9-8.6 11.6z" fill="${BY.green}" stroke="${BY.ink}" stroke-width="1"/>
 <path d="M12 17.6V7M12 10.6L8 8.2M12 13.4L7.2 11.4M12 10.6l4-2.4M12 13.4l4.8-2" stroke="#d9f2c4" stroke-width=".8" fill="none" stroke-linecap="round"/></symbol>
<symbol id="bp2" viewBox="0 0 24 24"><path d="M12 22C6 18 1.6 13.4 2 8.4 2.3 4.6 5.4 2.4 8.4 3c1.6.3 2.8 1.4 3.6 2.8.8-1.4 2-2.5 3.6-2.8 3-.6 6.1 1.6 6.4 5.4.4 5-4 9.6-10 13.6z" fill="${BY.red}" stroke="${BY.ink}" stroke-width="1"/>
 <path d="M6.4 6.4c-1.2.8-1.6 2.4-1.2 3.8" stroke="#fff" stroke-opacity=".6" stroke-width="1.2" fill="none" stroke-linecap="round"/></symbol>
<symbol id="bp3" viewBox="0 0 24 24"><clipPath id="bpc3"><circle cx="12" cy="13" r="9.4"/></clipPath>
 <circle cx="12" cy="13" r="9.4" fill="${BY.yellow}"/><g clip-path="url(#bpc3)"><rect x="0" y="9.6" width="24" height="4.2" fill="${BY.red}"/><rect x="0" y="16.2" width="24" height="8" fill="${BY.green}"/>
 <path d="M3 11.7h18" stroke="${BY.ink}" stroke-width=".5"/><circle cx="6.6" cy="11.7" r="1" fill="${BY.yellow}" stroke="${BY.ink}" stroke-width=".4"/><circle cx="12" cy="11.7" r="1" fill="${BY.yellow}" stroke="${BY.ink}" stroke-width=".4"/><circle cx="17.4" cy="11.7" r="1" fill="${BY.yellow}" stroke="${BY.ink}" stroke-width=".4"/></g>
 <path d="M7.6 19.2h8.8" stroke="${BY.ink}" stroke-width="1.4" stroke-linecap="round"/><circle cx="12" cy="13" r="9.4" fill="none" stroke="${BY.ink}" stroke-width="1"/>
 <path d="M10 2.6h4v1.8h-4z" fill="${BY.yellow}" stroke="${BY.ink}" stroke-width=".7"/></symbol>`;}

function byPip(s,x,y,w,rot){return `<use href="#bp${s}" x="${x-w/2}" y="${y-w/2}" width="${w}" height="${w}"${rot?` transform="rotate(${rot} ${x} ${y})"`:''}/>`;}
// Rahmen + Eckzeichen (oben links und rechts, unten gespiegelt)
function byFrame(c,inner){const s=c>>3,t=BY_IDX[c&7],fs=t.length>1?17:23;
  const one=x=>`<text x="${x}" y="25" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${fs}" text-anchor="middle" fill="${BY.ink}">${t}</text>${byPip(s,x,37,13)}`;
  const corner=one(14)+one(106);
  return `<svg viewBox="0 0 120 180" aria-hidden="true"><rect x="1" y="1" width="118" height="178" rx="8" fill="${BY.paper}" stroke="#b9b2a4" stroke-width="1"/>
   ${inner}${corner}<g transform="rotate(180 60 90)">${corner}</g></svg>`;}
const byHalf=(g,k)=>{if(k)g=`<g transform="translate(60 86) scale(${k}) translate(-60 -90)">${g}</g>`;return `<g>${g}</g><g transform="rotate(180 60 90)">${g}</g>`;};

// --- Figuren (Halbfigur oben, gespiegelt unten) ---
function byFace(x,y,s,o){const h=BY.hair[s];let f='';
  f+=`<path d="M${x-11} ${y-4}C${x-14} ${y+6} ${x-12} ${y+15} ${x-7} ${y+18}L${x-5} ${y+4}zM${x+11} ${y-4}C${x+14} ${y+6} ${x+12} ${y+15} ${x+7} ${y+18}L${x+5} ${y+4}z" fill="${h}" stroke="${BY.ink}" stroke-width=".8"/>`;
  f+=`<path d="M${x-9} ${y-3}C${x-9} ${y-14} ${x+9} ${y-14} ${x+9} ${y-3}C${x+9} ${y+8} ${x+5} ${y+13} ${x} ${y+13}C${x-5} ${y+13} ${x-9} ${y+8} ${x-9} ${y-3}z" fill="${BY.skin}" stroke="${BY.ink}" stroke-width="1"/>`;
  f+=`<path d="M${x-6} ${y-3.4}q2.2-1.4 4 0M${x+2} ${y-3.4}q2.2-1.4 4 0" stroke="${BY.ink}" stroke-width=".9" fill="none"/><circle cx="${x-4}" cy="${y-1}" r="1.1" fill="${BY.ink}"/><circle cx="${x+4}" cy="${y-1}" r="1.1" fill="${BY.ink}"/>`;
  f+=`<path d="M${x} ${y-1}q-1.8 4.2 .4 5" fill="none" stroke="${BY.skinD}" stroke-width="1"/><path d="M${x-3} ${y+8}q3 1.6 6 0" stroke="#a23a2a" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  f+=`<path d="M${x-9} ${y-4}C${x-8} ${y-12} ${x+8} ${y-12} ${x+9} ${y-4}C${x+4} ${y-8} ${x-4} ${y-8} ${x-9} ${y-4}z" fill="${h}"/>`;
  if(o.moust)f+=`<path d="M${x-6} ${y+6.4}q3-2.4 6-1q3-1.4 6 1q-3 1.4-6 .4q-3 1-6-.4z" fill="${h}" stroke="${BY.ink}" stroke-width=".5"/>`;
  if(o.beard)f+=`<path d="M${x-8.6} ${y+3}C${x-9} ${y+16} ${x-3} ${y+22} ${x} ${y+23}C${x+3} ${y+22} ${x+9} ${y+16} ${x+8.6} ${y+3}q-2 6-8.6 4.4q-6.6 1.6-8.6-4.4z" fill="${h}" stroke="${BY.ink}" stroke-width=".8"/>
     <path d="M${x-3} ${y+8}q3 1.6 6 0" stroke="#a23a2a" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  return f;}
function byHat(x,y,kind,s){const d=BY_DRESS[s];
  if(kind==='crown')return `<path d="M${x-11} ${y-9}l-2.4-13 6.2 7 4.2-11 3 11 3-11 4.2 11 6.2-7-2.4 13z" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width="1"/>
    <rect x="${x-12}" y="${y-12}" width="24" height="4.6" rx="1" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width=".9"/><circle cx="${x}" cy="${y-9.7}" r="1.7" fill="${BY.red}"/><circle cx="${x-7}" cy="${y-9.7}" r="1.2" fill="${BY.blue}"/><circle cx="${x+7}" cy="${y-9.7}" r="1.2" fill="${BY.green}"/>`;
  if(kind==='feather')return `<path d="M${x+4} ${y-14}C${x+12} ${y-30} ${x+24} ${y-30} ${x+30} ${y-34}C${x+26} ${y-22} ${x+16} ${y-16} ${x+7} ${y-12}z" fill="${BY.white}" stroke="${BY.ink}" stroke-width=".8"/>
    <path d="M${x-15} ${y-7}C${x-13} ${y-20} ${x+13} ${y-22} ${x+15} ${y-7}z" fill="${d[2]}" stroke="${BY.ink}" stroke-width="1"/><path d="M${x-18} ${y-6.4}h36" stroke="${BY.ink}" stroke-width="3" stroke-linecap="round"/><path d="M${x-18} ${y-6.4}h36" stroke="${d[1]}" stroke-width="1.6" stroke-linecap="round"/>`;
  return `<path d="M${x-12} ${y-6}C${x-13} ${y-16} ${x+4} ${y-22} ${x+14} ${y-13}L${x+12} ${y-6}z" fill="${d[1]}" stroke="${BY.ink}" stroke-width="1"/><path d="M${x-13} ${y-6}h26" stroke="${BY.ink}" stroke-width="2.4" stroke-linecap="round"/><path d="M${x+12} ${y-14}l6-3" stroke="${BY.ink}" stroke-width="1.6" stroke-linecap="round"/>`;}
// Oberkörper bis zur Mittellinie (y=90)
function byTorso(x,top,s,o){const d=BY_DRESS[s];let b='';
  b+=`<path d="M${x-30} 90C${x-31} ${top+10} ${x-24} ${top+1} ${x-12} ${top}H${x+12}C${x+24} ${top+1} ${x+31} ${top+10} ${x+30} 90z" fill="${o.robe?d[0]:d[0]}" stroke="${BY.ink}" stroke-width="1.2"/>`;
  if(o.robe)b+=`<path d="M${x-12} ${top}C${x-16} ${top+14} ${x-16} 80 ${x-14} 90M${x+12} ${top}C${x+16} ${top+14} ${x+16} 80 ${x+14} 90" stroke="url(#byErm)" stroke-width="7" fill="none"/>`;
  b+=`<path d="M${x-6} ${top+1}L${x-8} 90H${x+8}L${x+6} ${top+1}z" fill="${d[1]}" stroke="${BY.ink}" stroke-width=".8"/>`;
  b+=[10,19,28].map(k=>`<circle cx="${x}" cy="${top+k}" r="1.6" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width=".5"/>`).join('');
  b+=`<path d="M${x-14} ${top-1}q14 9 28 0q-3 6-14 6.4q-11-.4-14-6.4z" fill="${BY.white}" stroke="${BY.ink}" stroke-width=".9"/>`;
  b+=`<path d="M${x-30} 78h60" stroke="${BY.ink}" stroke-width="3"/><path d="M${x-30} 78h60" stroke="${BY.gold}" stroke-width="1.6"/>`;
  return b;}
// Arm mit Puffärmel: Schulter (x1,y1) → Hand (x2,y2)
function byArm(x1,y1,x2,y2,s){const d=BY_DRESS[s],mx=(x1+x2)/2,my=(y1+y2)/2;
  return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${BY.ink}" stroke-width="10" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${d[1]}" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="${x1+(x2-x1)*.25}" cy="${y1+(y2-y1)*.25}" rx="7.4" ry="6.4" fill="${d[2]}" stroke="${BY.ink}" stroke-width=".9"/>
    <path d="M${mx} ${my}L${x2} ${y2}" stroke="${BY.ink}" stroke-width="0"/><circle cx="${x2}" cy="${y2}" r="4.2" fill="${BY.skin}" stroke="${BY.ink}" stroke-width="1"/>`;}
function byFigure(c){const s=c>>3,r=c&7,x=60;let g='';
  if(r===2){// König: Krone, Bart, Zepter
    g+=byTorso(x,58,s,{robe:true});
    g+=`<path d="M85 84L93 34" stroke="${BY.goldD}" stroke-width="3.4" stroke-linecap="round"/><path d="M85 84L93 34" stroke="${BY.gold}" stroke-width="1.8" stroke-linecap="round"/><circle cx="93.6" cy="31" r="4.6" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width="1"/><path d="M93.6 24.4v4M91.6 26.4h4" stroke="${BY.goldD}" stroke-width="1.2"/>`;
    g+=byArm(80,64,86,80,s)+byArm(40,64,36,80,s);
    g+=byFace(x,40,s,{beard:true})+byHat(x,40,'crown',s);
    g+=byPip(s,33,62,20);}
  else if(r===3){// Ober: Farbzeichen oben gehalten
    g+=byTorso(x,60,s,{});
    g+=`<path d="M82 88L98 54" stroke="#8b95a0" stroke-width="2.6" stroke-linecap="round"/><path d="M78 84l9 4" stroke="${BY.goldD}" stroke-width="2.4" stroke-linecap="round"/>`;
    g+=byArm(40,66,30,50,s)+byArm(80,66,82,84,s);
    g+=byFace(x,42,s,{moust:true})+byHat(x,42,'feather',s);
    g+=byPip(s,30,48,22);}
  else{// Unter: Farbzeichen auf Brusthöhe, Hellebarde
    g+=byTorso(x,62,s,{});
    g+=`<path d="M90 88L88 28" stroke="${BY.ink}" stroke-width="2.2"/><path d="M88 18l-4 9h8z" fill="#aab3bd" stroke="${BY.ink}" stroke-width=".8"/><path d="M88 30c5-1 8 2 8 6-4-2-6-2-8-1z" fill="#aab3bd" stroke="${BY.ink}" stroke-width=".8"/>`;
    g+=byArm(80,68,88,60,s)+byArm(40,68,34,78,s);
    g+=byFace(x,44,s,{})+byHat(x,44,'cap',s);
    g+=byPip(s,30,76,22);}
  return byFrame(c,`<defs><pattern id="byErm" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><path d="M3 1.4v3M2 2.4h2" stroke="#111" stroke-width=".8"/></pattern></defs>`+
    `<clipPath id="byClip"><rect x="24" y="8" width="72" height="164" rx="3"/></clipPath><rect x="24" y="8" width="72" height="164" rx="3" fill="#fbf3df"/><g clip-path="url(#byClip)">`+byHalf(g,.84)+`</g><rect x="24" y="8" width="72" height="164" rx="3" fill="none" stroke="${BY.ink}" stroke-width=".9"/><path d="M24 90h72" stroke="${BY.ink}" stroke-width="1"/>`);}

// --- Sau: großes Farbzeichen, Wappen-Rauten, Ranken ---
function bySau(c){const s=c>>3;
  const orn=`<path d="M60 86C44 86 34 78 32 66C30 56 38 50 44 55C49 59 45 66 40 64" fill="none" stroke="${BY.goldD}" stroke-width="1.6"/>
    <path d="M60 86C76 86 86 78 88 66C90 56 82 50 76 55C71 59 75 66 80 64" fill="none" stroke="${BY.goldD}" stroke-width="1.6"/>
    <path d="M36 74c-6-1-9-6-8-11 5 1 9 5 8 11zM84 74c6-1 9-6 8-11-5 1-9 5-8 11z" fill="${BY.green}" stroke="${BY.ink}" stroke-width=".7"/>`;
  const diam=`<g transform="translate(60 22)"><path d="M-14 0l7-6 7 6 7-6 7 6-7 6-7-6-7 6z" fill="${BY.blue}" stroke="${BY.ink}" stroke-width=".7"/><path d="M-7 -6l7 6 7-6M-7 6l7-6 7 6" fill="${BY.white}" stroke="${BY.ink}" stroke-width=".7"/></g>`;
  return byFrame(c,byHalf(orn+diam)+byPip(s,60,90,64)+`<path d="M30 90h-14M90 90h14" stroke="${BY.goldD}" stroke-width="1.2"/>`);}
// --- Zahlenkarten ---
const BY_LAY={1:[[44,24],[76,24],[44,48],[76,48],[60,68]],5:[[44,26],[76,26],[44,56],[76,56]],6:[[44,28],[76,28],[44,60],[76,60]],7:[[44,30],[76,30],[60,60]]};
function byNumber(c){const s=c>>3,r=c&7;
  let b=BY_LAY[r].flatMap(([x,y])=>[byPip(s,x,y,24),byPip(s,120-x,180-y,24,180)]).join('');if(r===5||r===7)b+=byPip(s,60,90,24);
  if(r===1)b+=`<path d="M30 90h60" stroke="${BY.goldD}" stroke-width="1"/><g transform="translate(60 90)"><path d="M-9 -7h18l-4 7 4 7h-18l4-7z" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width=".8"/><text y="4.2" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="11" fill="${BY.ink}">X</text></g>`;
  return byFrame(c,b);}
const _byCache={};
function bayernCard(c){if(_byCache[c])return _byCache[c];const r=c&7;return _byCache[c]=(r===0?bySau(c):r>=2&&r<=4?byFigure(c):byNumber(c));}
