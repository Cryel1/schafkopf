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
<symbol id="bp0" viewBox="0 0 24 24"><path d="M12 .6v3.2" stroke="#4a2c10" stroke-width="1.8" stroke-linecap="round"/>
 <path d="M6.2 10.6C5.4 16.4 8.4 22 12 23.2c3.6-1.2 6.6-6.8 5.8-12.6z" fill="#e0a230" stroke="${BY.ink}" stroke-width="1"/>
 <path d="M9.4 13c-.6 3 .2 6 1.6 8" stroke="#fff" stroke-opacity=".6" stroke-width="1.3" fill="none" stroke-linecap="round"/>
 <clipPath id="bpc0"><path d="M3.4 11.4C3.4 6.4 7.2 3.2 12 3.2s8.6 3.2 8.6 8.2c0 .9-.6 1.4-1.4 1.4H4.8c-.8 0-1.4-.5-1.4-1.4z"/></clipPath>
 <path d="M3.4 11.4C3.4 6.4 7.2 3.2 12 3.2s8.6 3.2 8.6 8.2c0 .9-.6 1.4-1.4 1.4H4.8c-.8 0-1.4-.5-1.4-1.4z" fill="#6b4318"/>
 <g clip-path="url(#bpc0)" stroke="#b07f3e" stroke-width=".9"><path d="M0 5l14 10M3 2l14 10M7 0l14 10M24 5L10 15M21 2L7 12M17 0L3 10"/></g>
 <path d="M3.4 11.4C3.4 6.4 7.2 3.2 12 3.2s8.6 3.2 8.6 8.2c0 .9-.6 1.4-1.4 1.4H4.8c-.8 0-1.4-.5-1.4-1.4z" fill="none" stroke="${BY.ink}" stroke-width="1"/></symbol>
<symbol id="bp1" viewBox="0 0 24 24"><path d="M12 23V18.6" stroke="#1d5e2a" stroke-width="1.8" stroke-linecap="round"/>
 <path d="M12 .8C7.6 5 3.6 9.6 4.2 14c.5 3.4 3.6 5 7.8 5s7.3-1.6 7.8-5C20.4 9.6 16.4 5 12 .8z" fill="${BY.green}" stroke="${BY.ink}" stroke-width="1"/>
 <path d="M12 18V4.4M12 8.4L9 6.4M12 11.6L7.6 9.2M12 14.8l-5-2.4M12 8.4l3-2M12 11.6l4.4-2.4M12 14.8l5-2.4" stroke="#d9f2c4" stroke-width=".9" fill="none" stroke-linecap="round"/></symbol>
<symbol id="bp2" viewBox="0 0 24 24"><path d="M12 22.4C5.6 18 1.4 13.4 1.8 8.4 2.1 4.6 5.2 2.2 8.4 2.8c1.6.3 2.8 1.4 3.6 2.8.8-1.4 2-2.5 3.6-2.8 3.2-.6 6.3 1.8 6.6 5.6.4 5-3.8 9.6-10.2 14z" fill="${BY.red}" stroke="${BY.ink}" stroke-width="1"/>
 <path d="M6.2 6.2c-1.4.8-1.8 2.6-1.3 4" stroke="#fff" stroke-opacity=".65" stroke-width="1.4" fill="none" stroke-linecap="round"/></symbol>
<symbol id="bp3" viewBox="0 0 24 24"><circle cx="12" cy="2.8" r="1.9" fill="none" stroke="#7a5200" stroke-width="1.5"/>
 <clipPath id="bpc3"><circle cx="12" cy="13.4" r="9.2"/></clipPath><circle cx="12" cy="13.4" r="9.2" fill="#f5bf1d"/>
 <g clip-path="url(#bpc3)"><path d="M1 9.2Q12 6.8 23 9.2V12.6Q12 10.2 1 12.6z" fill="${BY.red}"/></g>
 <ellipse cx="8.4" cy="8" rx="2.4" ry="1.2" fill="#fff" opacity=".65" transform="rotate(-25 8.4 8)"/>
 <path d="M7.6 17.8h8.8" stroke="#4a2e00" stroke-width="1.4" stroke-linecap="round"/><circle cx="7.6" cy="17.8" r="1.6" fill="#4a2e00"/><circle cx="16.4" cy="17.8" r="1.6" fill="#4a2e00"/>
 <circle cx="12" cy="13.4" r="9.2" fill="none" stroke="${BY.ink}" stroke-width="1"/></symbol>`;}

function byPip(s,x,y,w,rot){return `<use href="#bp${s}" x="${x-w/2}" y="${y-w/2}" width="${w}" height="${w}"${rot?` transform="rotate(${rot} ${x} ${y})"`:''}/>`;}
// Rahmen + Eckzeichen (oben links und rechts, unten gespiegelt)
function byFrame(c,inner){const s=c>>3,t=BY_IDX[c&7],fs=t.length>1?17:23;
  const one=x=>`<text x="${x}" y="25" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${fs}" text-anchor="middle" fill="${BY.ink}">${t}</text>${byPip(s,x,38,15)}`;
  const corner=one(14)+one(106);
  return `<svg viewBox="0 0 120 180" aria-hidden="true"><rect x="1" y="1" width="118" height="178" rx="8" fill="${BY.paper}" stroke="#b9b2a4" stroke-width="1"/>
   <clipPath id="byCard"><rect x="4.5" y="4.5" width="111" height="171" rx="5"/></clipPath><g clip-path="url(#byCard)">${inner}</g><rect x="4.5" y="4.5" width="111" height="171" rx="5" fill="none" stroke="${BY.ink}" stroke-width=".8"/>${corner}<g transform="rotate(180 60 90)">${corner}</g></svg>`;}
const byHalf=(g,k)=>{if(k)g=`<g transform="translate(60 90) scale(${k}) translate(-60 -90)">${g}</g>`;return `<g>${g}</g><g transform="rotate(180 60 90)">${g}</g>`;};

// --- Figuren (Halbfigur oben, gespiegelt unten) ---
function byFace(x,y,s,o){const h=BY.hair[s];let f='';
  f+=`<path d="M${x-11} ${y-4}C${x-14} ${y+6} ${x-12} ${y+15} ${x-7} ${y+18}L${x-5} ${y+4}zM${x+11} ${y-4}C${x+14} ${y+6} ${x+12} ${y+15} ${x+7} ${y+18}L${x+5} ${y+4}z" fill="${h}" stroke="${BY.ink}" stroke-width=".8"/>`;
  f+=`<path d="M${x-9} ${y-3}C${x-9} ${y-14} ${x+9} ${y-14} ${x+9} ${y-3}C${x+9} ${y+8} ${x+5} ${y+13} ${x} ${y+13}C${x-5} ${y+13} ${x-9} ${y+8} ${x-9} ${y-3}z" fill="${BY.skin}" stroke="${BY.ink}" stroke-width="1"/>`;
  f+=`<path d="M${x-6} ${y-3.4}q2.2-1.4 4 0M${x+2} ${y-3.4}q2.2-1.4 4 0" stroke="${BY.ink}" stroke-width=".9" fill="none"/><circle cx="${x-4}" cy="${y-1}" r="1.1" fill="${BY.ink}"/><circle cx="${x+4}" cy="${y-1}" r="1.1" fill="${BY.ink}"/>`;
  f+=`<path d="M${x} ${y-1}q-1.8 4.2 .4 5" fill="none" stroke="${BY.skinD}" stroke-width="1"/><path d="M${x-3} ${y+8}q3 1.6 6 0" stroke="#a23a2a" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  f+=`<path d="M${x-9} ${y-4}C${x-8} ${y-12} ${x+8} ${y-12} ${x+9} ${y-4}C${x+4} ${y-8} ${x-4} ${y-8} ${x-9} ${y-4}z" fill="${h}"/>`;
  if(o.brow==='cool')f+=`<path d="M${x-7} ${y-5.6}l5 1.4M${x+7} ${y-5.6}l-5 1.4" stroke="${BY.ink}" stroke-width="1.5" stroke-linecap="round"/>`;
  if(o.smirk)f+=`<path d="M${x-3} ${y+8}q3 1.6 6 0" stroke="${BY.skin}" stroke-width="1.6"/><path d="M${x-3} ${y+8.4}q4 .8 6.4-1.6" stroke="#a23a2a" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  if(o.stubble)f+=`<path d="M${x-7} ${y+6}C${x-6} ${y+11} ${x-3} ${y+13} ${x} ${y+13}C${x+3} ${y+13} ${x+6} ${y+11} ${x+7} ${y+6}" fill="none" stroke="${BY.hair[s]}" stroke-width="2" stroke-dasharray=".8 1" opacity=".7"/>`;
  if(o.goatee)f+=`<path d="M${x-2} ${y+10.4}q2 6 4 0z" fill="${BY.hair[s]}" stroke="${BY.ink}" stroke-width=".5"/>`;
  if(o.moust)f+=`<path d="M${x} ${y+5.6}c-3-1.6-6-1-7.4 1.2-.8 1.2-2.4 1-2.6-.2.4 2.4 2.8 2.8 4.4 1.6 1.6-1 3.6-1.4 5.6-1.6 2 .2 4 .6 5.6 1.6 1.6 1.2 4 .8 4.4-1.6-.2 1.2-1.8 1.4-2.6.2-1.4-2.2-4.4-2.8-7.4-1.2z" fill="${h}" stroke="${BY.ink}" stroke-width=".5"/>`;
  if(o.beard)f+=`<path d="M${x-8.6} ${y+3}C${x-9} ${y+16} ${x-3} ${y+22} ${x} ${y+23}C${x+3} ${y+22} ${x+9} ${y+16} ${x+8.6} ${y+3}q-2 6-8.6 4.4q-6.6 1.6-8.6-4.4z" fill="${h}" stroke="${BY.ink}" stroke-width=".8"/>
     <path d="M${x-3} ${y+8}q3 1.6 6 0" stroke="#a23a2a" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  return f;}
function byHat(x,y,kind,s){const d=BY_DRESS[s];
  if(kind==='crown')return `<path d="M${x-11} ${y-9}l-2.4-13 6.2 7 4.2-11 3 11 3-11 4.2 11 6.2-7-2.4 13z" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width="1"/>
    <rect x="${x-12}" y="${y-12}" width="24" height="4.6" rx="1" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width=".9"/><circle cx="${x}" cy="${y-9.7}" r="1.7" fill="${BY.red}"/><circle cx="${x-7}" cy="${y-9.7}" r="1.2" fill="${BY.blue}"/><circle cx="${x+7}" cy="${y-9.7}" r="1.2" fill="${BY.green}"/>`;
  if(kind==='feather')return `<path d="M${x+4} ${y-14}C${x+12} ${y-30} ${x+24} ${y-30} ${x+30} ${y-34}C${x+26} ${y-22} ${x+16} ${y-16} ${x+7} ${y-12}z" fill="${BY.white}" stroke="${BY.ink}" stroke-width=".8"/>
    <path d="M${x+2} ${y-15}C${x+6} ${y-30} ${x+14} ${y-36} ${x+16} ${y-42}C${x+18} ${y-32} ${x+12} ${y-22} ${x+6} ${y-13}z" fill="${d[1]}" stroke="${BY.ink}" stroke-width=".8"/>
    <path d="M${x+8} ${y-16}q8-6 16-14M${x+6} ${y-17}q4-10 8-18" stroke="${BY.ink}" stroke-width=".5" fill="none" opacity=".6"/>
    <path d="M${x-15} ${y-7}C${x-13} ${y-20} ${x+13} ${y-22} ${x+15} ${y-7}z" fill="${d[2]}" stroke="${BY.ink}" stroke-width="1"/><path d="M${x-14} ${y-10}h28" stroke="${d[1]}" stroke-width="2.6"/>
    <path d="M${x-22} ${y-4}Q${x} ${y-12} ${x+22} ${y-6}" stroke="${BY.ink}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${x-22} ${y-4}Q${x} ${y-12} ${x+22} ${y-6}" stroke="${d[2]}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  if(kind==='barett')return `<path d="M${x-17} ${y-6}C${x-20} ${y-16} ${x-6} ${y-22} ${x+6} ${y-20}C${x+16} ${y-19} ${x+20} ${y-12} ${x+16} ${y-6}z" fill="${d[0]}" stroke="${BY.ink}" stroke-width="1"/>
    <path d="M${x-17} ${y-6}C${x-10} ${y-10} ${x+10} ${y-10} ${x+16} ${y-6}" stroke="${d[2]}" stroke-width="2.6" fill="none"/>
    <path d="M${x-12} ${y-16}C${x-22} ${y-30} ${x-30} ${y-28} ${x-30} ${y-30}C${x-26} ${y-22} ${x-22} ${y-18} ${x-14} ${y-14}z" fill="${BY.white}" stroke="${BY.ink}" stroke-width=".8"/>
    <path d="M${x-10} ${y-17}C${x-16} ${y-32} ${x-22} ${y-34} ${x-20} ${y-36}C${x-14} ${y-30} ${x-12} ${y-24} ${x-8} ${y-17}z" fill="${d[1]}" stroke="${BY.ink}" stroke-width=".8"/>`;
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
    g+=`<path d="M84 84L89 36" stroke="${BY.goldD}" stroke-width="3.4" stroke-linecap="round"/><path d="M84 84L89 36" stroke="${BY.gold}" stroke-width="1.8" stroke-linecap="round"/><circle cx="89.4" cy="33" r="4.6" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width="1"/><path d="M89.4 26.4v4M87.4 28.4h4" stroke="${BY.goldD}" stroke-width="1.2"/>`;
    g+=byArm(80,64,86,80,s)+byArm(40,64,36,80,s);
    g+=byFace(x,40,s,{beard:true})+byHat(x,40,'crown',s);
    g+=byPip(s,36,62,20);}
  else if(r===3){// Ober: Kavalier mit Federhut, Degen und erhobenem Farbzeichen
    const d=BY_DRESS[s];
    g+=byTorso(x,60,s,{});
    // Schärpe quer über die Brust + Goldkette
    g+=`<path d="M34 64L84 88L80 90L30 70z" fill="${d[2]}" stroke="${BY.ink}" stroke-width=".9"/><path d="M44 62q16 12 32 0" fill="none" stroke="${BY.gold}" stroke-width="1.8" stroke-dasharray="2 1.4"/><circle cx="60" cy="71" r="3" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width=".7"/>`;
    // Degen: Klinge schräg nach oben rechts, Korb-Griff an der Hand
    g+=`<path d="M80 86L99 34" stroke="${BY.ink}" stroke-width="3.6" stroke-linecap="round"/><path d="M80 86L99 34" stroke="#d6dde4" stroke-width="2" stroke-linecap="round"/><path d="M82 80L97.6 38" stroke="#fff" stroke-width=".6"/>
      <path d="M74 80q8-8 14 4" fill="none" stroke="${BY.goldD}" stroke-width="2.4" stroke-linecap="round"/><path d="M73 76l16 7" stroke="${BY.gold}" stroke-width="3" stroke-linecap="round"/><path d="M73 76l16 7" stroke="${BY.goldD}" stroke-width="1" stroke-linecap="round"/>`;
    g+=byArm(40,66,28,44,s)+byArm(80,66,80,82,s);
    g+=byFace(x,42,s,{moust:true,goatee:true,brow:'cool'})+byHat(x,42,'feather',s);
    g+=byPip(s,33,40,22);}
  else{// Unter: Landsknecht mit Barett, Hellebarde und Rundschild mit Farbzeichen
    const d=BY_DRESS[s];
    g+=byTorso(x,62,s,{});
    // Schulterpanzer
    g+=`<path d="M70 62c10-2 18 3 20 12l-8 2c-2-5-6-8-12-8z" fill="#b8c1ca" stroke="${BY.ink}" stroke-width=".9"/><path d="M73 66c6 0 10 3 12 7" stroke="#fff" stroke-width=".7" fill="none"/>`;
    // Hellebarde mit Quaste
    g+=`<g transform="translate(-6 8)"><path d="M92 80L90 16" stroke="#6b4318" stroke-width="2.6" stroke-linecap="round"/><path d="M90 6l-4 10h8z" fill="#c9d1d9" stroke="${BY.ink}" stroke-width=".8"/>
      <path d="M90 18c7-2 12 2 12 9-5-3-8-4-12-3z" fill="#c9d1d9" stroke="${BY.ink}" stroke-width=".8"/><path d="M90 20l-6 3 6 2" fill="#c9d1d9" stroke="${BY.ink}" stroke-width=".8"/>
      <path d="M90 28c-3 2-4 6-3 10M90 28c3 2 4 6 3 10M90 28v11" stroke="${d[1]}" stroke-width="1.6" stroke-linecap="round"/></g>`;
    g+=byArm(78,68,85,60,s)+byArm(40,68,38,80,s);
    // Rundschild mit Farbzeichen
    g+=`<circle cx="36" cy="76" r="14" fill="${d[2]}" stroke="${BY.ink}" stroke-width="1.2"/><circle cx="36" cy="76" r="11" fill="${BY.paper}" stroke="${BY.goldD}" stroke-width="1.4"/>`+byPip(s,36,76,17);
    g+=byFace(x,44,s,{brow:'cool',smirk:true,stubble:true})+byHat(x,44,'barett',s);}
  return byFrame(c,`<defs><pattern id="byErm" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><path d="M3 1.4v3M2 2.4h2" stroke="#111" stroke-width=".8"/></pattern></defs>`+
    byHalf(g)+`<path d="M5 90h110" stroke="${BY.ink}" stroke-width="1"/>`);}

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
