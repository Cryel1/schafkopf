// ===== Bayerisches Blatt (eigene Zeichnung, doppelköpfig, mit Eckzeichen) =====
// Frei nachempfunden dem traditionellen „Bayerischen Bild“ (Aufbau aus dem 19. Jh., gemeinfrei),
// komplett neu gezeichnet. Eckzeichen oben links/rechts (und gespiegelt unten), damit man die Karte
// auch im Fächer auf der Hand sofort erkennt.
const BY={ink:'#1b1410',paper:'#fffdf7',gold:'#e8b31e',goldD:'#9a6a00',skin:'#f6d2b0',skinD:'#d59a74',
  red:'#c8202a',green:'#2b8a3e',blue:'#2a5db0',yellow:'#f2c318',white:'#fff',
  hair:['#6b4421','#c8902e','#3b2414','#8a5a2b']};
// Kleidung je Farbe: [Wams, Ärmel/Besatz, Kragen-/Hutfarbe]
const BY_BASE=[BY.red,BY.green,BY.blue,BY.yellow];
const BY_DRESS=[[BY.red,BY.green,BY.yellow],[BY.green,BY.red,BY.yellow],[BY.red,BY.yellow,BY.blue],[BY.green,BY.yellow,BY.red]];
const BY_IDX=['A','10','K','O','U','9','8','7'];

// --- Farbzeichen im alten bayerischen Stil (eigene Symbole) ---
function byDefs(){return `
<pattern id="byErm" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><path d="M3 1.4v3M2 2.4h2" stroke="#111" stroke-width=".8"/></pattern>
${BY_BASE.map((c,i)=>`<pattern id="byBro${i}" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="${c}"/><path d="M4.5 1.2c1.6 0 2.4 1.4 1.6 2.6-.6.8-1.8.6-1.8-.4M4.5 7.8c-1.6 0-2.4-1.4-1.6-2.6.6-.8 1.8-.6 1.8.4" fill="none" stroke="${i===3?'#b37400':'#f2c94c'}" stroke-width=".7"/><circle cx="0" cy="0" r=".9" fill="${i===3?'#b37400':'#f2c94c'}"/><circle cx="9" cy="9" r=".9" fill="${i===3?'#b37400':'#f2c94c'}"/></pattern>
<pattern id="bySl${i}" width="5" height="12" patternUnits="userSpaceOnUse"><rect width="5" height="12" fill="${c}"/><rect x="3.2" width="1.8" height="12" fill="${['#fff',BY.yellow,BY.red,BY.red][i]}"/></pattern>`).join('')}
<symbol id="bp0" viewBox="0 0 24 24"><clipPath id="bpc0n"><path d="M7.4 11.6V6.6C7.4 3 9.4 .8 12 .8s4.6 2.2 4.6 5.8v5z"/></clipPath>
 <g clip-path="url(#bpc0n)"><rect x="0" y="0" width="12" height="13" fill="${BY.yellow}"/><rect x="12" y="0" width="12" height="13" fill="#8c1d1d"/><rect x="0" y="8" width="24" height="2" fill="${BY.blue}"/></g>
 <path d="M7.4 11.6V6.6C7.4 3 9.4 .8 12 .8s4.6 2.2 4.6 5.8v5z" fill="none" stroke="${BY.ink}" stroke-width=".9"/>
 <path d="M4.6 12.2C3.4 15.6 6.6 19.8 12 19.8s8.6-4.2 7.4-7.6z" fill="${BY.green}" stroke="${BY.ink}" stroke-width=".9"/>
 <path d="M6.2 13.4c.6 2.4 1.4 4 2.4 5.2M9.4 13.4c.2 2.4.6 4.4 1.2 6M14.6 13.4c-.2 2.4-.6 4.4-1.2 6M17.8 13.4c-.6 2.4-1.4 4-2.4 5.2" stroke="#155224" stroke-width=".7" fill="none"/>
 <path d="M4 12.2h16" stroke="${BY.ink}" stroke-width="1.4" stroke-linecap="round"/><path d="M12 19.8c0 2 1 3 2.4 3.4" stroke="${BY.ink}" stroke-width="1.3" fill="none" stroke-linecap="round"/></symbol>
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
  if(kind==='cap2')return `<path d="M${x+2} ${y-17}C${x+10} ${y-28} ${x+20} ${y-26} ${x+24} ${y-30}C${x+22} ${y-20} ${x+14} ${y-15} ${x+6} ${y-13}z" fill="${BY.blue}" stroke="${BY.ink}" stroke-width=".8"/>
    <path d="M${x+4} ${y-15}C${x+12} ${y-22} ${x+22} ${y-18} ${x+27} ${y-20}C${x+22} ${y-12} ${x+12} ${y-10} ${x+6} ${y-11}z" fill="#fff" stroke="${BY.ink}" stroke-width=".8"/>
    <path d="M${x-15} ${y-5}C${x-20} ${y-14} ${x-10} ${y-22} ${x+2} ${y-21}C${x+14} ${y-20} ${x+20} ${y-14} ${x+15} ${y-6}C${x+6} ${y-9} ${x-6} ${y-9} ${x-15} ${y-5}z" fill="url(#byBro0)" stroke="${BY.ink}" stroke-width="1"/>
    <path d="M${x-15} ${y-5}C${x-6} ${y-9} ${x+6} ${y-9} ${x+15} ${y-6}" stroke="${BY.ink}" stroke-width="2.6" fill="none"/>`;
  if(kind==='barett')return `<path d="M${x-17} ${y-6}C${x-20} ${y-16} ${x-6} ${y-22} ${x+6} ${y-20}C${x+16} ${y-19} ${x+20} ${y-12} ${x+16} ${y-6}z" fill="${d[0]}" stroke="${BY.ink}" stroke-width="1"/>
    <path d="M${x-17} ${y-6}C${x-10} ${y-10} ${x+10} ${y-10} ${x+16} ${y-6}" stroke="${d[2]}" stroke-width="2.6" fill="none"/>
    <path d="M${x-12} ${y-16}C${x-22} ${y-30} ${x-30} ${y-28} ${x-30} ${y-30}C${x-26} ${y-22} ${x-22} ${y-18} ${x-14} ${y-14}z" fill="${BY.white}" stroke="${BY.ink}" stroke-width=".8"/>
    <path d="M${x-10} ${y-17}C${x-16} ${y-32} ${x-22} ${y-34} ${x-20} ${y-36}C${x-14} ${y-30} ${x-12} ${y-24} ${x-8} ${y-17}z" fill="${d[1]}" stroke="${BY.ink}" stroke-width=".8"/>`;
  return `<path d="M${x-12} ${y-6}C${x-13} ${y-16} ${x+4} ${y-22} ${x+14} ${y-13}L${x+12} ${y-6}z" fill="${d[1]}" stroke="${BY.ink}" stroke-width="1"/><path d="M${x-13} ${y-6}h26" stroke="${BY.ink}" stroke-width="2.4" stroke-linecap="round"/><path d="M${x+12} ${y-14}l6-3" stroke="${BY.ink}" stroke-width="1.6" stroke-linecap="round"/>`;}
// ===== Kleidung mit Mustern: byBro0..3 (Brokat), bySl0..3 (geschlitzte Ärmel), byErm (Hermelin) – in byDefs() =====
function byRuff(x,y,w){let p='';const n=11;for(let i=0;i<=n;i++){const a=Math.PI*(i/n),xx=x-w*Math.cos(a),yy=y+4*Math.sin(a);p+=(i?'L':'M')+xx.toFixed(1)+' '+yy.toFixed(1);if(i<n){const a2=Math.PI*((i+.5)/n);p+='L'+(x-(w+3)*Math.cos(a2)).toFixed(1)+' '+(y+7*Math.sin(a2)).toFixed(1);}}
  return `<path d="${p}L${x+w-2} ${y-2}Q${x} ${y+3} ${x-w+2} ${y-2}z" fill="#fff" stroke="${BY.ink}" stroke-width=".8"/><path d="M${x-w+4} ${y+2}Q${x} ${y+7} ${x+w-4} ${y+2}" fill="none" stroke="#c9c2b6" stroke-width=".7"/>`;}
// Arm: Puffärmel (gestreift) von Schulter (x1,y1) zu Hand (x2,y2), mit Manschette
function byArm2(x1,y1,x2,y2,ci,cuff){const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)*180/Math.PI;
  return `<g transform="translate(${x1} ${y1}) rotate(${ang.toFixed(1)})">
    <path d="M-2 -8C${L*.35} -11 ${L*.7} -7 ${L-4} -4.6V4.6C${L*.7} 7 ${L*.35} 11 -2 8z" fill="url(#bySl${ci})" stroke="${BY.ink}" stroke-width="1"/>
    <path d="M${L*.3} -9.6V9.6M${L*.55} -8V8" stroke="${BY.ink}" stroke-width=".7" opacity=".6"/>
    <rect x="${L-6}" y="-5.4" width="5" height="10.8" rx="1.4" fill="${cuff||'#fff'}" stroke="${BY.ink}" stroke-width=".8"/></g>
    <circle cx="${x2}" cy="${y2}" r="4.4" fill="${BY.skin}" stroke="${BY.ink}" stroke-width="1"/>`;}
function byBodice(x,top,w,ci,ci2){// Wams mit Brokat, Mittelleiste mit Knöpfen, Gürtel
  return `<path d="M${x-w} 92C${x-w-2} ${top+12} ${x-w+6} ${top+2} ${x-10} ${top}H${x+10}C${x+w-6} ${top+2} ${x+w+2} ${top+12} ${x+w} 92z" fill="url(#byBro${ci})" stroke="${BY.ink}" stroke-width="1.2"/>
    <path d="M${x-7} ${top+2}L${x-5} 92H${x+5}L${x+7} ${top+2}z" fill="url(#byBro${ci2})" stroke="${BY.ink}" stroke-width=".8"/>
    ${[8,15,22].map(k=>`<circle cx="${x}" cy="${top+k}" r="1.5" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width=".5"/>`).join('')}
    <path d="M${x-w+1} 80Q${x} 84 ${x+w-1} 80" stroke="${BY.ink}" stroke-width="4.4" fill="none"/><path d="M${x-w+1} 80Q${x} 84 ${x+w-1} 80" stroke="#7a4a1c" stroke-width="3" fill="none"/>
    <rect x="${x-4}" y="79" width="8" height="6" rx="1" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width=".7"/>`;}
function byFigure(c){const s=c>>3,r=c&7;let g='';const P=(x,y,w)=>byPip(s,x,y,w);
  if(r===3){// Ober: Farbzeichen groß oben links, Kavalier mit Wappenschild und Schwert
    const x=68;
    g+=byBodice(x,56,26,[0,1,0,1][s],[3,3,3,2][s]);
    g+=byArm2(46,62,30,80,[1,0,1,2][s],BY.gold);
    // Wappenschild mit Sonne
    g+=`<g transform="translate(36 74) rotate(-18)"><path d="M-12 -14H12V0C12 9 6 14 0 17C-6 14 -12 9 -12 0z" fill="${BY.blue}" stroke="${BY.ink}" stroke-width="1.2"/>
      <path d="M-9.4 -11.4H9.4V0C9.4 7 4.6 11 0 13.6C-4.6 11-9.4 7-9.4 0z" fill="none" stroke="${BY.gold}" stroke-width="1.4"/>
      ${[...Array(12).keys()].map(i=>{const a=i*Math.PI/6;return `<path d="M${(3*Math.cos(a)).toFixed(1)} ${(3*Math.sin(a)).toFixed(1)}L${(8*Math.cos(a+.13)).toFixed(1)} ${(8*Math.sin(a+.13)).toFixed(1)}L${(5*Math.cos(a+.26)).toFixed(1)} ${(5*Math.sin(a+.26)).toFixed(1)}z" fill="${BY.red}"/>`;}).join('')}
      <circle r="3.6" fill="${BY.yellow}" stroke="${BY.ink}" stroke-width=".6"/></g>`;
    // Schwert schräg, Griff in der rechten Hand
    g+=`<path d="M88 84L104 56" stroke="${BY.ink}" stroke-width="4" stroke-linecap="round"/><path d="M88 84L104 56" stroke="#cfd7de" stroke-width="2.4" stroke-linecap="round"/><path d="M84 78l10 6" stroke="${BY.goldD}" stroke-width="3" stroke-linecap="round"/><path d="M84 78l10 6" stroke="${BY.gold}" stroke-width="1.6" stroke-linecap="round"/>`;
    g+=byArm2(86,62,88,82,[1,0,1,2][s],BY.gold);
    g+=byRuff(x,55,15);
    g+=byFace(x,38,s,{moust:true,goatee:true,brow:'cool'})+byHat(x,38,'barett',s);
    g+=P(37,34,30);}
  else if(r===4){// Unter: Farbzeichen auf halber Höhe links, Landsknecht mit Hand am Degen
    const x=64;
    g+=byBodice(x,58,25,[1,0,3,0][s],[0,3,0,2][s]);
    g+=`<path d="M86 92L98 66" stroke="${BY.ink}" stroke-width="2.6"/><path d="M92 76l8 4" stroke="${BY.goldD}" stroke-width="2.6" stroke-linecap="round"/>`;
    g+=byArm2(84,64,92,82,[2,2,1,1][s],'#fff');
    g+=byArm2(44,64,36,80,[2,2,1,1][s],'#fff');
    g+=byRuff(x,57,14);
    g+=byFace(x,40,s,{moust:true,brow:'cool'})+byHat(x,40,'cap2',s);
    g+=P(30,62,28);}
  else{// König: Krone, Hermelin-Mantel, Zepter
    const x=64;
    g+=`<path d="M${x-30} 92C${x-34} 70 ${x-26} 58 ${x-12} 56H${x+12}C${x+26} 58 ${x+34} 70 ${x+30} 92z" fill="url(#byBro${[0,1,0,2][s]})" stroke="${BY.ink}" stroke-width="1.2"/>
      <path d="M${x-14} 57C${x-18} 70 ${x-17} 84 ${x-16} 92H${x-8}C${x-9} 80 ${x-9} 66 ${x-6} 58zM${x+14} 57C${x+18} 70 ${x+17} 84 ${x+16} 92H${x+8}C${x+9} 80 ${x+9} 66 ${x+6} 58z" fill="url(#byErm)" stroke="${BY.ink}" stroke-width=".8"/>
      <path d="M${x-6} 58H${x+6}L${x+8} 92H${x-8}z" fill="url(#byBro3)" stroke="${BY.ink}" stroke-width=".8"/><circle cx="${x}" cy="70" r="3.2" fill="${BY.red}" stroke="${BY.goldD}" stroke-width="1"/>
      <path d="M${x-6} 62q6 6 12 0" stroke="${BY.gold}" stroke-width="1.6" fill="none" stroke-dasharray="1.6 1"/>`;
    g+=`<path d="M86 86L96 44" stroke="${BY.goldD}" stroke-width="3.6" stroke-linecap="round"/><path d="M86 86L96 44" stroke="${BY.gold}" stroke-width="2" stroke-linecap="round"/>
      <path d="M96 44l-3.6-6 3.6-5 3.6 5z" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width=".9"/><circle cx="96" cy="36" r="2" fill="${BY.red}"/><circle cx="91" cy="66" r="2.2" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width=".7"/>`;
    g+=byArm2(84,62,88,72,[1,0,1,2][s],BY.gold)+byArm2(44,62,40,80,[1,0,1,2][s],BY.gold);
    g+=byRuff(x,56,13);
    g+=byFace(x,38,s,{beard:true,moust:true})+byHat(x,38,'crown',s);
    g+=P(34,32,24);}
  return byFrame(c,`<clipPath id="byTop"><rect x="0" y="0" width="120" height="90"/></clipPath>`+byHalf(`<g clip-path="url(#byTop)">${g}</g>`)+`<path d="M5 90h110" stroke="${BY.ink}" stroke-width="1"/>`);}

// --- Sau: zwei große Farbzeichen + Sau in der Mitte ---
function byPig(x,y){return `<g transform="translate(${x} ${y})">
  <ellipse cx="0" cy="0" rx="17" ry="10" fill="#f2a7b0" stroke="${BY.ink}" stroke-width="1"/>
  <path d="M-12 7v6M-5 8v6M5 8v6M12 7v6" stroke="${BY.ink}" stroke-width="3" stroke-linecap="round"/><path d="M-12 7v5M-5 8v5M5 8v5M12 7v5" stroke="#f2a7b0" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="15" cy="-5" r="7.4" fill="#f2a7b0" stroke="${BY.ink}" stroke-width="1"/><path d="M13 -11l2-5 3 4z" fill="#e58f9a" stroke="${BY.ink}" stroke-width=".8"/>
  <ellipse cx="21" cy="-3" rx="3.2" ry="2.6" fill="#e58f9a" stroke="${BY.ink}" stroke-width=".8"/><circle cx="20.2" cy="-3.2" r=".6"/><circle cx="22" cy="-3.2" r=".6"/><circle cx="15.6" cy="-7" r="1" fill="${BY.ink}"/>
  <path d="M-17 -2q-5-3-3-7 3 1 0 4" fill="none" stroke="${BY.ink}" stroke-width="1"/></g>`;}
function bySau(c){const s=c>>3;
  const half=`<path d="M30 72C24 64 26 54 34 54M90 72C96 64 94 54 86 54" fill="none" stroke="${BY.goldD}" stroke-width="1.4"/>
    <path d="M28 60c-6-1-8-6-6-10 5 1 7 5 6 10zM92 60c6-1 8-6 6-10-5 1-7 5-6 10z" fill="${BY.green}" stroke="${BY.ink}" stroke-width=".7"/>`+byPip(s,60,40,50);
  return byFrame(c,byHalf(half)+`<ellipse cx="60" cy="90" rx="34" ry="15" fill="#e9f3d6" stroke="${BY.goldD}" stroke-width="1.2"/><path d="M30 96q30 8 60 0" stroke="#9cc47a" stroke-width="3" fill="none"/>`+`<g transform="translate(57 89) scale(1.3)">${byPig(0,0)}</g>`);}
// --- Zahlenkarten: zwei Säulen mit Stängel, Mittel-Ranke, X-Band bei der Zehn ---
const BY_COL={1:[30,60,90,120,150],5:[32,64,116,148],6:[32,64,116,148],7:[36,90,144]};// y-Positionen je Säule
function byNumber(c){const s=c>>3,r=c&7,ys=BY_COL[r];let b='';
  const xs=[42,78],stem=`stroke="${BY.green}" stroke-width="1.6"`;
  b+=`<path d="M42 ${ys[0]}V${180-ys[0]}M78 ${ys[0]}V${180-ys[0]}" ${stem}/>`;
  // Mittel-Ranke
  b+=`<path d="M60 22V158" stroke="${BY.red}" stroke-width="1.2"/>`+(r===7?[40,140]:[42,74,106,138]).map(y=>`<path d="M60 ${y}c-4-2-6-5-5-8 3 1 5 4 5 8zM60 ${y}c4-2 6-5 5-8-3 1-5 4-5 8z" fill="${BY.green}" stroke="${BY.ink}" stroke-width=".4"/>`).join('');
  for(const x of xs)for(const y of ys)b+=byPip(s,x,y,24,y>90?180:0);
  if(r===5)b+=byPip(s,60,90,24);if(r===7)b+=byPip(s,60,90,24);
  if(r===1)b+=[14,166].map(y=>`<g transform="translate(60 ${y})${y>90?' rotate(180)':''}"><path d="M-10 -6h20l-4 6 4 6h-20l4-6z" fill="${BY.gold}" stroke="${BY.goldD}" stroke-width=".8"/><text y="4" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="10" fill="${BY.ink}">X</text></g>`).join('');
  return byFrame(c,b);}
const _byCache={};
function bayernCard(c){if(_byCache[c])return _byCache[c];const r=c&7;return _byCache[c]=(r===0?bySau(c):r>=2&&r<=4?byFigure(c):byNumber(c));}
