// ===== Klassisches bayerisches Blatt (selbst gezeichnet, angelehnt an das „Bayerische Bild“) =====
// Einköpfige Ganzfiguren wie beim echten Blatt. Ober und Unter erkennt man – wie im Original –
// an der Lage des Farbzeichens: beim Ober oben, beim Unter unten. Zahlenkarten mit Ziffer in den Ecken.
const CL={ink:'#1d1712',paper:'#fbf6ea',gold:'#e0a92a',goldD:'#8a6210',skin:'#f1c9a5',skinD:'#c98f6a',
  // Kleiderfarben je Farbe (Eichel, Gras, Herz, Schellen): Rock, Besatz, Hose
  dress:[['#2f5ea8','#c62828','#e0a92a'],['#2f7d32','#e0a92a','#c62828'],['#c62828','#2f5ea8','#e0a92a'],['#e0a92a','#2f7d32','#2f5ea8']],
  hair:['#5a3a1c','#2b1d12','#8a5a2b','#3d2a18']};
function clPip(s,x,y,w,rot){return `<use href="#p${s}" x="${x-w/2}" y="${y-w/2}" width="${w}" height="${w}"${rot?` transform="rotate(${rot} ${x} ${y})"`:''} style="color:${SUITCOL[s]}"/>`;}
function clFrame(inner){return `<svg viewBox="0 0 120 180" aria-hidden="true"><rect x="1.5" y="1.5" width="117" height="177" rx="9" fill="${CL.paper}"/>
  <rect x="6" y="6" width="108" height="168" rx="5" fill="none" stroke="${CL.ink}" stroke-width="1.3"/>${inner}</svg>`;}
function clIndex(n){const t=`<text font-family="Vollkorn,Georgia,serif" font-weight="800" font-size="15" text-anchor="middle" fill="${CL.ink}">${n}</text>`;
  return `<g transform="translate(16 22)">${t}</g><g transform="rotate(180 60 90) translate(16 22)">${t}</g>`;}
// --- Zahlenkarten ---
const CL_LAY={1:[[36,34],[84,34],[36,66],[84,66],[36,114],[84,114],[36,146],[84,146],[60,50],[60,130]],
  5:[[36,34],[84,34],[36,68],[84,68],[60,90],[36,112],[84,112],[36,146],[84,146]],
  6:[[36,34],[84,34],[36,72],[84,72],[36,108],[84,108],[36,146],[84,146]],
  7:[[36,36],[84,36],[60,63],[36,90],[84,90],[36,144],[84,144]]};
function clNumber(c){const s=c>>3,r=c&7;
  if(r===0)return clFrame(clSau(s));
  let b=CL_LAY[r].map(([x,y])=>clPip(s,x,y,24,y>95?180:0)).join('');
  if(r===1)b+=`<path d="M22 90h76l-5 5 5 5H22l5-5z" fill="${CL.gold}" stroke="${CL.goldD}" stroke-width=".8"/><text x="60" y="98.5" text-anchor="middle" font-family="Vollkorn,Georgia,serif" font-weight="800" font-size="10" fill="${CL.ink}">X</text>`;
  return clFrame(b+clIndex(['','10','','','','9','8','7'][r]));}
// --- Sau (Daus): großes Farbzeichen mit Ranken ---
function clSau(s){const col=SUITCOL[s];
  const vine=(f)=>`<g transform="${f}"><path d="M60 150C40 150 28 140 26 124C24 110 34 102 42 108C48 113 44 122 38 120" fill="none" stroke="${CL.ink}" stroke-width="1.4"/>
    <path d="M34 134c-6-2-9-7-8-12 5 1 9 5 8 12zM44 144c-4-4-4-10 0-14 3 4 3 10 0 14z" fill="${SUITCOL[1]}" stroke="${CL.ink}" stroke-width=".7"/></g>`;
  return `<ellipse cx="60" cy="80" rx="40" ry="48" fill="${col}" opacity=".07"/>
    ${vine('')}${vine('translate(120 0) scale(-1 1)')}
    ${clPip(s,60,78,64)}
    <path d="M30 150h60" stroke="${CL.ink}" stroke-width="1"/><circle cx="60" cy="150" r="5" fill="${CL.gold}" stroke="${CL.goldD}" stroke-width="1"/>
    <path d="M24 26h72M24 30h72" stroke="${col}" stroke-width="1.2" opacity=".55"/>`;}
// --- Figuren ---
function clHead(x,y,s,o){const hair=CL.hair[s];
  let h=`<path d="M${x-10} ${y-2}C${x-10} ${y-14} ${x+10} ${y-14} ${x+10} ${y-2}C${x+10} ${y+9} ${x+5} ${y+13} ${x} ${y+13}C${x-5} ${y+13} ${x-10} ${y+9} ${x-10} ${y-2}z" fill="${CL.skin}" stroke="${CL.ink}" stroke-width="1.1"/>
   <path d="M${x-10} ${y-1}C${x-13} ${y+6} ${x-11} ${y+12} ${x-7} ${y+14}M${x+10} ${y-1}C${x+13} ${y+6} ${x+11} ${y+12} ${x+7} ${y+14}" fill="none" stroke="${hair}" stroke-width="3" stroke-linecap="round"/>
   <circle cx="${x-4}" cy="${y}" r="1.2" fill="${CL.ink}"/><circle cx="${x+4}" cy="${y}" r="1.2" fill="${CL.ink}"/>
   <path d="M${x-4} ${y-4}h3M${x+1} ${y-4}h3" stroke="${hair}" stroke-width="1.2"/>
   <path d="M${x} ${y+1}q-1.5 3.5 0 4.5" fill="none" stroke="${CL.skinD}" stroke-width="1"/>
   <path d="M${x-6} ${y+7}q3-2.5 6-1 3-1.5 6 1q-3 1.6-6 .4-3 1.2-6-.4z" fill="${hair}"/>`;
  if(o.beard)h+=`<path d="M${x-8} ${y+6}C${x-8} ${y+16} ${x-3} ${y+21} ${x} ${y+22}C${x+3} ${y+21} ${x+8} ${y+16} ${x+8} ${y+6}q-4 4-8 2.4q-4 1.6-8-2.4z" fill="${hair}" stroke="${CL.ink}" stroke-width=".8"/>`;
  return h;}
function clHat(x,y,kind,s){const d=CL.dress[s];
  if(kind==='crown')return `<path d="M${x-11} ${y-9}l-2-13 6 7 4-10 3 10 3-10 4 10 6-7-2 13z" fill="${CL.gold}" stroke="${CL.goldD}" stroke-width="1"/><rect x="${x-11}" y="${y-11}" width="22" height="4" fill="${CL.gold}" stroke="${CL.goldD}" stroke-width=".8"/><circle cx="${x}" cy="${y-9}" r="1.6" fill="${SUITCOL[2]}"/>`;
  if(kind==='feather')return `<path d="M${x-14} ${y-8}C${x-12} ${y-20} ${x+12} ${y-22} ${x+15} ${y-8}z" fill="${d[1]}" stroke="${CL.ink}" stroke-width="1"/><path d="M${x-16} ${y-8}h32" stroke="${CL.ink}" stroke-width="2.4" stroke-linecap="round"/><path d="M${x+6} ${y-17}C${x+16} ${y-30} ${x+26} ${y-28} ${x+30} ${y-34}C${x+24} ${y-22} ${x+16} ${y-18} ${x+8} ${y-15}z" fill="#fffaf0" stroke="${CL.ink}" stroke-width=".8"/>`;
  return `<path d="M${x-12} ${y-6}C${x-12} ${y-17} ${x+12} ${y-17} ${x+12} ${y-6}z" fill="${d[0]}" stroke="${CL.ink}" stroke-width="1"/><path d="M${x-13} ${y-6}h26" stroke="${CL.ink}" stroke-width="2" stroke-linecap="round"/><circle cx="${x}" cy="${y-15}" r="2" fill="${d[1]}" stroke="${CL.ink}" stroke-width=".6"/>`;}
function clBody(x,top,bottom,s,o){const d=CL.dress[s],w1=15,w2=o.robe?27:21,hem=o.robe?bottom:top+56;
  let b='';
  if(!o.robe)b+=`<path d="M${x-10} ${hem-4}L${x-11} ${bottom-6}h8l1-${bottom-hem-2}zM${x+10} ${hem-4}L${x+11} ${bottom-6}h-8l-1-${bottom-hem-2}z" fill="${d[2]}" stroke="${CL.ink}" stroke-width="1"/>
     <path d="M${x-14} ${bottom-2}c0-5 4-6 11-6v6zM${x+14} ${bottom-2}c0-5-4-6-11-6v6z" fill="${CL.ink}"/>`;
  b+=`<path d="M${x-w1} ${top}L${x-w2} ${hem}H${x+w2}L${x+w1} ${top}Q${x} ${top-5} ${x-w1} ${top}z" fill="${d[0]}" stroke="${CL.ink}" stroke-width="1.2"/>
   <path d="M${x-4} ${top+1}L${x-6} ${hem}H${x+6}L${x+4} ${top+1}z" fill="${d[1]}" stroke="${CL.ink}" stroke-width=".8"/>
   ${[10,20,30,40].filter(k=>top+k<hem-4).map(k=>`<circle cx="${x}" cy="${top+k}" r="1.4" fill="${CL.gold}" stroke="${CL.goldD}" stroke-width=".5"/>`).join('')}
   <path d="M${x-w2} ${hem}H${x+w2}" stroke="${CL.gold}" stroke-width="2.4"/>
   <path d="M${x-w1} ${top+16}H${x+w1}" stroke="${CL.ink}" stroke-width="2.6"/><rect x="${x-3}" y="${top+14}" width="6" height="5" fill="${CL.gold}" stroke="${CL.goldD}" stroke-width=".6"/>
   <path d="M${x-12} ${top-1}q12 7 24 0q-12 5-24 0z" fill="#fff" stroke="${CL.ink}" stroke-width=".9"/>`;
  return b;}
function clArm(x1,y1,x2,y2,s){const d=CL.dress[s];
  return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${CL.ink}" stroke-width="9" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${d[0]}" stroke-width="7" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="4" fill="${CL.skin}" stroke="${CL.ink}" stroke-width="1"/>`;}
function clFigure(c){const s=c>>3,r=c&7,x=60;let g='';
  if(r===2){// König: thronend, mit Zepter und Krone, Farbzeichen oben rechts
    g+=`<rect x="26" y="74" width="68" height="84" rx="4" fill="${SUITCOL[s]}" opacity=".18" stroke="${CL.ink}" stroke-width="1"/><path d="M26 80c0-14 68-14 68 0" fill="none" stroke="${CL.goldD}" stroke-width="2"/>`;
    g+=clBody(x,78,160,s,{robe:true})+`<path d="M38 162h44" stroke="${CL.ink}" stroke-width="3" stroke-linecap="round"/>`;
    g+=`<path d="M40 76L36 44" stroke="${CL.goldD}" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="41" r="4" fill="${CL.gold}" stroke="${CL.goldD}" stroke-width="1"/>`;
    g+=clArm(48,84,40,98,s)+clArm(72,84,78,104,s);
    g+=clHead(x,58,s,{beard:true})+clHat(x,58,'crown',s)+clPip(s,90,28,24);}
  else if(r===3){// Ober: steht, hält das Farbzeichen hoch – Zeichen oben links
    g+=clBody(x,74,166,s,{})+clArm(47,80,32,58,s)+clArm(73,80,82,110,s);
    g+=`<path d="M83 116L91 162" stroke="#7d8790" stroke-width="2.6" stroke-linecap="round"/><path d="M77 117l12-2" stroke="${CL.goldD}" stroke-width="2.4" stroke-linecap="round"/>`;
    g+=clHead(x,54,s,{})+clHat(x,54,'feather',s)+clPip(s,30,32,28);}
  else{// Unter: steht, Farbzeichen unten links
    g+=clBody(x,62,160,s,{})+clArm(47,68,36,92,s)+clArm(73,68,84,48,s);
    g+=`<path d="M84 48L86 24" stroke="${CL.ink}" stroke-width="2"/><path d="M86 18l-3 7h6z" fill="#9aa3ad" stroke="${CL.ink}" stroke-width=".8"/>`;
    g+=clHead(x,44,s,{})+clHat(x,44,'cap',s)+clPip(s,30,146,28);}
  return clFrame(g);}
const _clCache={};
function classicCard(c){if(_clCache[c])return _clCache[c];const r=c&7;return _clCache[c]=(r>=2&&r<=4?clFigure(c):clNumber(c));}
