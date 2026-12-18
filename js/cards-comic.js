// ===== Comic-Bildkarten v2: Karikaturen, doppelköpfig wie ein bayerisches Blatt =====
const SUITCOL=['#7b4a1c','#2f7d32','#c62828','#c98400'];
const SUITDARK=['#4e2e10','#1c5420','#8c1616','#8a5a00'];
const LN='#24170f',MU='#120c08';
function figDefs(){return `<pattern id="patPix" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#2a2b33"/><rect width="2.5" height="2.5" fill="#5a5d70"/><rect x="2.5" y="2.5" width="2.5" height="2.5" fill="#40424f"/></pattern>
<pattern id="patPlaid" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#2f4f8c"/><rect width="9" height="3" fill="#1b2f5c"/><rect width="3" height="9" fill="#1b2f5c" opacity=".75"/><path d="M0 6.5h9M6.5 0v9" stroke="#eef3fb" stroke-width=".7"/></pattern>
<pattern id="patPais" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#f5f0e6"/><path d="M1.5 1.8c1.8-1 2.8.8 1 1.8s-1.8 1.8 0 2.6" stroke="#8d8577" stroke-width=".7" fill="none"/><circle cx="5.4" cy="5.2" r=".8" fill="#8d8577"/></pattern>
<pattern id="patBand" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#1b1b1d"/><circle cx="1.5" cy="1.5" r=".7" fill="#e8e8e8"/><path d="M3.5 4.2q1-1 2 0" stroke="#e8e8e8" stroke-width=".5" fill="none"/></pattern>
<pattern id="patDenim" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#a9c4dc"/><path d="M0 4L4 0" stroke="#93b2cf" stroke-width=".7"/></pattern>
<pattern id="patGlit" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#8e8b87"/><path d="M0 2h4" stroke="#b9b6b1" stroke-width=".9"/><circle cx="1" cy="1" r=".45" fill="#fff"/></pattern>
<pattern id="patErm" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#fffdf8"/><path d="M3.5 1.5v3M2.4 2.6h2.2" stroke="#111" stroke-width=".9"/></pattern>`;}

/* ---------- Gesichter ---------- */
function headPath(rx,ry){return `M${-rx} -3C${-rx} ${-ry-3} ${rx} ${-ry-3} ${rx} -3C${rx} ${ry*.5} ${rx*.55} ${ry} 0 ${ry}C${-rx*.55} ${ry} ${-rx} ${ry*.5} ${-rx} -3Z`;}
function baseHead(P){const{rx,ry,skin,shade}=P;
  return `<ellipse cx="${-rx+.5}" cy="2" rx="3.6" ry="5.4" fill="${skin}" stroke="${LN}" stroke-width="1.1"/><ellipse cx="${rx-.5}" cy="2" rx="3.6" ry="5.4" fill="${shade}" stroke="${LN}" stroke-width="1.1"/>
  <path d="M0 ${ry-4}v9" stroke="${LN}" stroke-width="0"/>
  <path d="${headPath(rx,ry)}" fill="${skin}"/>
  <path d="M${rx*.3} ${-ry}C${rx*1.06} ${-ry*.55} ${rx*1.02} ${ry*.45} ${rx*.15} ${ry}C${rx*.72} ${ry*.35} ${rx*.78} ${-ry*.45} ${rx*.3} ${-ry}Z" fill="${shade}" opacity=".7"/>
  <path d="${headPath(rx,ry)}" fill="none" stroke="${LN}" stroke-width="1.5"/>`;}
function eyes(kind,lid,skin,look){look=look||0;let o='';
  for(const x of[-7.2,7.2]){
    if(kind==='laugh'){o+=`<path d="M${x-4.2} -2.2q4.2-4.6 8.4 0" stroke="${LN}" stroke-width="2.1" fill="none" stroke-linecap="round"/><path d="M${x+(x<0?-5:5)} -1.2l${x<0?-2:2} 1.5M${x+(x<0?-5:5)} .6l${x<0?-2:2} 2" stroke="${LN}" stroke-width=".9" stroke-linecap="round"/>`;continue;}
    o+=`<ellipse cx="${x}" cy="-3" rx="4.3" ry="3.1" fill="#fff" stroke="${LN}" stroke-width=".9"/><circle cx="${x+look}" cy="-2.6" r="2.1" fill="#4a3424"/><circle cx="${x+look}" cy="-2.6" r="1.1" fill="#0d0907"/><circle cx="${x+look+.7}" cy="-3.4" r=".55" fill="#fff"/>`;
    if(lid>0){const y=-6.2+lid*6.2;o+=`<path d="M${x-4.6} -3.2C${x-4.6} -7 ${x+4.6} -7 ${x+4.6} -3.2L${x+4.6} ${y}C${x+2} ${y+.9} ${x-2} ${y+.9} ${x-4.6} ${y}Z" fill="${skin}"/><path d="M${x-4.6} ${y}C${x-2} ${y+.9} ${x+2} ${y+.9} ${x+4.6} ${y}" stroke="${LN}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;}
    else o+=`<path d="M${x-4.4} -3.4C${x-3} -6.6 ${x+3} -6.6 ${x+4.4} -3.4" stroke="${LN}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    o+=`<path d="M${x-3} 1.6q3 1.2 6 0" stroke="${LN}" stroke-width=".6" opacity=".45" fill="none"/>`;}
  return o;}
function nose(kind,shade){const k={
  mid:'M-.6 -1.5C-.4 3.5-3.6 6-3 8.3C-2.3 10 2.2 10.2 3.6 8.4C4.4 7 3 5.6 2.3 3.6',
  long:'M-.8 -2C-.8 5-4.2 8.2-3.4 10.6C-2.6 12.4 2.4 12.5 3.8 10.6C4.6 9.2 3.2 7.6 2.2 5',
  round:'M-1 -1C-1 3.5-5 5.6-4.2 8.2C-3.4 10.6 3.4 10.8 4.4 8.2C5 6.4 3 5 2.4 3'}[kind];
  return `<path d="${k}Z" fill="${shade}" opacity=".55"/><path d="${k}" stroke="${LN}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;}

const PEOPLE=[
 { // Eichel – der mit dem Strich-Schnurrbart, Weste, schwarzes Tuch
  rx:17,ry:21.5,skin:'#f3c7a3',shade:'#d99a74',hair:'#8a6440',hat:'cap',capc:'#2b2b2e',
  face(P){return baseHead(P)+`<path d="M${-P.rx+1} -9v8h3.5v-9zM${P.rx-1} -9v8h-3.5v-9z" fill="${P.hair}"/>
   <path d="M-11.5 -9.5q4-2.2 8 -.6M3.5 -10.1q4-1.6 8 .6" stroke="#6b4a2c" stroke-width="2.1" fill="none" stroke-linecap="round"/>`+eyes('n',.38,P.skin,.8)+nose('mid',P.shade)+
   `<path d="M-6.5 15.2q5 2.4 9.5-.4q1.6-1.2 2.6-2.6" stroke="${LN}" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M6.8 11.2q1.2 1.8 .4 3.8" stroke="${LN}" stroke-width=".9" fill="none" opacity=".6"/>
   <path d="M-7.8 11.4q7.6-2.2 15.6-.2" stroke="${MU}" stroke-width="2.1" fill="none" stroke-linecap="round"/><path d="M-7.8 11.4l-1.2-1.2M7.8 11.2l1.2-1.3" stroke="${MU}" stroke-width="1.4" stroke-linecap="round"/>`;},
  outfit(r,c){return `<path d="M-46 54C-46 36-33 28-14 25H14C33 28 46 36 46 54Z" fill="url(#patDenim)" stroke="${LN}" stroke-width="1.4"/>
   <path d="M-44 54C-44 38-34 30-18 27L-6 54ZM44 54C44 38 34 30 18 27L6 54Z" fill="#4a2f1c" stroke="${LN}" stroke-width="1.2"/>
   <path d="M-13 23.5L13 23.5L4 36L0 43L-4 36Z" fill="url(#patBand)" stroke="${LN}" stroke-width="1"/><path d="M-3 33l-4 9 3 1M3 33l4 9-3 1" stroke="${LN}" stroke-width="0" fill="#1b1b1d"/>
   <path d="M-12 24L-8 31L-3 25M12 24L8 31L3 25" fill="#bcd3e8" stroke="${LN}" stroke-width=".9"/>`;}},
 { // Gras – gezwirbelter Bart, verschlafener Blick, hellblaues Tuch, Pixelhemd
  rx:15.5,ry:23.5,skin:'#f0c29d',shade:'#d4976f',hair:'#2e2018',hat:'cap',capc:'#1d1d20',
  face(P){return baseHead(P)+`<path d="M${-P.rx+1} -10v9h3.5v-10zM${P.rx-1} -10v9h-3.5v-10z" fill="${P.hair}"/>
   <path d="M-11.5 -8.4l8 -.9M3.5 -9.3l8 .9" stroke="${P.hair}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`+eyes('n',.6,P.skin,0)+nose('long',P.shade)+
   `<ellipse cx=".5" cy="17.8" rx="4.2" ry="2.9" fill="#c0665c" stroke="${LN}" stroke-width="1.1"/><path d="M-2.6 17.6h6.2" stroke="${LN}" stroke-width=".8"/>
   <path d="M.3 13.2C-5 11.2-9.5 14.4-13.6 11.4C-16.6 9.2-15.6 4.6-12.3 5.6C-10.6 6.2-11.2 8.4-12.8 8M.7 13.2C6 11.2 10.5 14.4 14.6 11.4C17.6 9.2 16.6 4.6 13.3 5.6C11.6 6.2 12.2 8.4 13.8 8" stroke="${MU}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;},
  outfit(r,c){return `<path d="M-46 54C-46 36-33 28-13 25H13C33 28 46 36 46 54Z" fill="url(#patPix)" stroke="${LN}" stroke-width="1.4"/>
   <path d="M-7 25L0 37L7 25Z" fill="#e9c6a6"/>
   <path d="M-14 23.5Q0 27 14 23.5L8 33Q0 38-8 33Z" fill="#7cc6e2" stroke="${LN}" stroke-width="1"/><path d="M-3 34l-5 10 5-2 3-8M3 34l5 10-5-2-3-8" fill="#6ab6d4" stroke="${LN}" stroke-width=".9"/>
   <path d="M-13 25L-6 34L-9 24M13 25L6 34L9 24" fill="#3b3d48" stroke="${LN}" stroke-width=".9"/>`;}},
 { // Herz – Locken, Riesengrinsen, Karohemd
  rx:18,ry:21,skin:'#f6cdab',shade:'#e2a280',hair:'#c99a50',hat:'cap',capc:'#2a2a2d',curls:true,
  face(P){const cu=[[-20,-6],[-22,3],[-20,12],[20,-6],[22,3],[20,12],[-14,-15],[14,-15],[-6,-18],[5,-18]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.4" fill="${P.hair}" stroke="${LN}" stroke-width="1"/><path d="M${x-2} ${y}q2-2.5 4 0" stroke="#8d6530" stroke-width=".8" fill="none"/>`).join('');
   return cu+baseHead(P)+`<circle cx="-11" cy="7.5" r="4.4" fill="#ee7b7b" opacity=".5"/><circle cx="11" cy="7.5" r="4.4" fill="#ee7b7b" opacity=".5"/>
   <path d="M-12 -10q4-4.4 8.4-1.4M3.6 -11.4q4.4-3 8.4 1.4" stroke="#8d6530" stroke-width="2" fill="none" stroke-linecap="round"/>`+eyes('laugh',0,P.skin)+nose('mid',P.shade)+
   `<path d="M-12.5 10.5Q0 31 12.5 10.5Q0 14-12.5 10.5Z" fill="#5c1616" stroke="${LN}" stroke-width="1.4" stroke-linejoin="round"/><path d="M-11.4 11.2Q0 14.4 11.4 11.2L10.6 14Q0 17-10.6 14Z" fill="#fff"/><path d="M-5.5 13v3M0 13.7v3.2M5.5 13v3" stroke="#ddd" stroke-width=".7"/>
   <ellipse cx="2.5" cy="21" rx="5" ry="2.8" fill="#e45e5e"/><path d="M-14 9.5q-1.4 2 .2 3.8M14 9.5q1.4 2-.2 3.8" stroke="${LN}" stroke-width="1" fill="none"/>
   <path d="M-6 9.8q6-1.4 12 0" stroke="#9a7038" stroke-width="1.2" fill="none" opacity=".75" stroke-linecap="round"/>`;},
  outfit(r,c){return `<path d="M-46 54C-46 36-33 28-13 25H13C33 28 46 36 46 54Z" fill="url(#patPlaid)" stroke="${LN}" stroke-width="1.4"/>
   <path d="M-8 25L0 36L8 25Z" fill="#f0c4a2"/><path d="M-13 24L-5 33L-1 25.5L-6 23ZM13 24L5 33L1 25.5L6 23Z" fill="url(#patPlaid)" stroke="${LN}" stroke-width="1"/><path d="M0 36v18" stroke="${LN}" stroke-width=".9"/><circle cx="0" cy="44" r="1.1" fill="#eee"/>`;}},
 { // Schellen – Hufeisen-Bart, Glitzerhut, weißes Paisley-Tuch, rundes Gesicht
  rx:20.5,ry:21,skin:'#efc19b',shade:'#d4966d',hair:'#a07a52',hat:'fedora',capc:'url(#patGlit)',
  face(P){return baseHead(P)+`<path d="M${-P.rx+1} -9v8h4v-9zM${P.rx-1} -9v8h-4v-9z" fill="${P.hair}"/>
   <path d="M-13 -8.8h8.4M4.6 -8.8h8.4" stroke="#7a5a3a" stroke-width="2.3" stroke-linecap="round"/>`+eyes('n',.45,P.skin,-.4)+nose('round',P.shade)+
   `<path d="M-5 15.5q5 2.6 10 0" stroke="${LN}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-12 8.5q-2 4-.6 7.4M12 8.5q2 4 .6 7.4" stroke="${LN}" stroke-width=".9" fill="none" opacity=".5"/>
   <path d="M-8.6 21.5V12.6Q0 9.2 8.6 12.6V21.5" stroke="${MU}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;},
  outfit(r,c){return `<path d="M-48 54C-48 36-34 28-15 25H15C34 28 48 36 48 54Z" fill="#dfe3e8" stroke="${LN}" stroke-width="1.4"/><path d="M-30 54L-26 34M30 54L26 34" stroke="#9aa6b4" stroke-width="1"/>
   <path d="M-17 22Q0 28 17 22L11 35Q0 42-11 35Z" fill="url(#patPais)" stroke="${LN}" stroke-width="1.1"/><path d="M-4 36L-9 50L0 44L9 50L4 36Z" fill="url(#patPais)" stroke="${LN}" stroke-width="1"/>`;}}
];

/* ---------- Kopfbedeckungen ---------- */
function capHat(P,feather,s){const w=P.rx+3;return `<path d="M${-w} -8C${-w-1} -27-6-32 3-31.5C15-31 ${w+3}-24 ${w} -9Z" fill="${P.capc}" stroke="${LN}" stroke-width="1.5"/>
  <path d="M-6 -30q10-2 16 6" stroke="#fff" stroke-opacity=".18" stroke-width="2" fill="none"/><path d="M${-w} -9Q0 -17 ${w} -9Q0 -3 ${-w} -9Z" fill="#0e0e10"/><circle cx="2" cy="-31" r="1.8" fill="${P.capc}" stroke="${LN}"/>
  ${feather?`<path d="M${w-6} -24C${w+2}-34 ${w+6}-44 ${w+14}-50C${w+10}-40 ${w+7}-30 ${w-2}-20Z" fill="${SUITCOL[s]}" stroke="${LN}" stroke-width="1"/><path d="M${w-4} -23L${w+11} -46" stroke="#fff" stroke-width=".8" opacity=".6"/>`:''}`;}
function fedora(P,feather,s){return `<ellipse cx="0" cy="-11" rx="31" ry="6" fill="${P.capc}" stroke="${LN}" stroke-width="1.4"/>
  <path d="M-16 -12L-13.5 -34Q0 -41 13.5 -34L16 -12Z" fill="${P.capc}" stroke="${LN}" stroke-width="1.4"/><path d="M-6 -36q6 4 12 0" stroke="${LN}" stroke-width="1" fill="none"/>
  <path d="M-15.4 -17H15.4V-22H-15.4Z" fill="#3a3a3a"/><path d="M-13 -19.5h3M-6 -19.5h3M1 -19.5h3M8 -19.5h3" stroke="#e6e6e6" stroke-width="1.2"/>
  ${feather?`<path d="M12 -22C18-32 22-42 30-48C27-38 24-29 16-18Z" fill="${SUITCOL[s]}" stroke="${LN}" stroke-width="1"/>`:''}`;}
function crownOn(P,s){const y=P.hat==='fedora'?-34:-29;const g='#e6b93c',gd='#8f6a10';
  return `<path d="M-12 ${y+2}h24l2-5h-28z" fill="${g}" stroke="${gd}" stroke-width="1.1"/><path d="M-14 ${y-3}l-2-10 8 6 8-10 8 10 8-6-2 10z" fill="${g}" stroke="${gd}" stroke-width="1.1" stroke-linejoin="round"/>
   <circle cx="-16" cy="${y-13}" r="2.2" fill="${SUITCOL[s]}" stroke="${gd}" stroke-width=".6"/><circle cx="0" cy="${y-17}" r="2.5" fill="${SUITCOL[s]}" stroke="${gd}" stroke-width=".6"/><circle cx="16" cy="${y-13}" r="2.2" fill="${SUITCOL[s]}" stroke="${gd}" stroke-width=".6"/><circle cx="0" cy="${y-.5}" r="1.5" fill="#fff"/>`;}
/* ---------- eine Kartenhälfte ---------- */
function pipAt(s,x,y,w){return `<use href="#p${s}" x="${x-w/2}" y="${y-w/2}" width="${w}" height="${w}" style="color:${SUITCOL[s]}"/>`;}
function hand(x,y,skin){return `<circle cx="${x}" cy="${y}" r="4.6" fill="${skin}" stroke="${LN}" stroke-width="1.2"/>`;}
function half(s,r){
  const P=PEOPLE[s],c=SUITCOL[s],d=SUITDARK[s];let o='';
  const hx=62,hy=47;
  // Hintergrund-Bogen in der Farbe
  o+=`<path d="M22 90V40Q22 14 62 10Q102 14 102 40V90Z" fill="${c}" opacity=".09"/>`;
  if(r===4){ // Steckenpferd hinter dem Unter
    o+=`<g transform="translate(30 74) scale(.85)"><path d="M6 -4L60 26" stroke="#8a5a2b" stroke-width="4.5" stroke-linecap="round"/>
      ${[0,1,2,3,4].map(i=>`<path d="M${6+i*3} ${-20+i}q-7 6-3 ${12+i}" stroke="#f0c75a" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}
      <path d="M-14 4C-22 0-22-10-14-14L4-26C12-30 18-24 16-16L10 2C6 10-6 10-14 4Z" fill="#7a4521" stroke="${LN}" stroke-width="1.3"/>
      <path d="M7 -26l3-9 4 8z" fill="#7a4521" stroke="${LN}" stroke-width="1.1"/><circle cx="1" cy="-14" r="5.4" fill="#fff" stroke="${LN}" stroke-width="1.1"/><circle cx="-1.8" cy="-12" r="2.6" fill="${LN}"/>
      <ellipse cx="-17" cy="-3" rx="2" ry="1.4" fill="${LN}"/><path d="M-20 3q4 4 9 0" stroke="${LN}" stroke-width="1.2" fill="none"/>
      <path d="M-16 -6Q-4 -14 10 -9M-5 4L-1 -13" stroke="${c}" stroke-width="2.6" fill="none"/></g>`;}
  o+=`<g transform="translate(${hx} ${hy+6}) scale(.92 .78)">${P.outfit(r,c)}</g>`;
  if(r===2){ // Königsmantel über dem Outfit
    o+=`<g transform="translate(${hx} ${hy+6}) scale(.92 .78)"><path d="M-46 54C-46 36-34 28-15 25L-9 54ZM46 54C46 36 34 28 15 25L9 54Z" fill="${c}" stroke="${LN}" stroke-width="1.3"/>
      <path d="M-15 25C-30 27-44 33-46 44Q-36 40-28 42Q-20 38-12 40ZM15 25C30 27 44 33 46 44Q36 40 28 42Q20 38 12 40Z" fill="url(#patErm)" stroke="${LN}" stroke-width="1.1"/>
      <path d="M-11 40Q0 50 11 40" stroke="#e6b93c" stroke-width="2.2" fill="none"/><circle cx="0" cy="47" r="3.2" fill="#e6b93c" stroke="#8f6a10"/></g>`;
    o+=`<path d="M100 88V30" stroke="#e6b93c" stroke-width="3.6" stroke-linecap="round"/><path d="M100 88V30" stroke="#8f6a10" stroke-width=".9"/>${hand(100,74,P.skin)}
      <circle cx="100" cy="22" r="10" fill="#fffaf0" stroke="#e6b93c" stroke-width="2"/>${pipAt(s,100,22,15)}`;}
  if(r===3){ // Ober: Farbzeichen oben
    const sl=s===0?'#a9c4dc':s===1?'#3a3b46':s===2?'#2f4f8c':'#dfe3e8';
    o+=`<path d="M88 78Q103 62 101 34" stroke="${LN}" stroke-width="10.5" stroke-linecap="round" fill="none"/><path d="M88 78Q103 62 101 34" stroke="${sl}" stroke-width="8" stroke-linecap="round" fill="none"/>${hand(101,32,P.skin)}${pipAt(s,101,15,24)}`;}
  if(r===4){ // Unter: Farbzeichen unten
    o+=`${pipAt(s,100,68,20)}${hand(99,80,P.skin)}`;}
  o+=`<g transform="translate(${hx} ${hy}) scale(${r===2?.9:.98})">${P.face(P)}${P.hat==='fedora'?fedora(P,r===3,s):capHat(P,r===3,s)}${r===2?crownOn(P,s):''}</g>`;
  return o;}
function corner(s,lab){return `<rect x="3" y="3" width="19" height="45" rx="3" fill="#fffaf0"/><text x="12" y="24" font-family="Vollkorn,Georgia,serif" font-weight="800" font-size="22" fill="${SUITCOL[s]}" text-anchor="middle">${lab}</text>${pipAt(s,12,36,17)}`;}
function figureCardSVG(c){const s=c>>3,r=c&7,lab=['','','K','O','U'][r],col=SUITCOL[s];
  const h=`<g clip-path="url(#clh${c})">${half(s,r)}</g>${corner(s,lab)}`;
  return `<svg viewBox="0 0 120 180" aria-hidden="true"><defs><clipPath id="clh${c}"><rect x="7" y="7" width="106" height="83"/></clipPath></defs>
   <rect x="2.5" y="2.5" width="115" height="175" rx="9" fill="#fffaf0"/>
   <rect x="7" y="7" width="106" height="166" rx="6" fill="none" stroke="${col}" stroke-width="1.6"/><rect x="9.5" y="9.5" width="101" height="161" rx="4.5" fill="none" stroke="${col}" stroke-width=".6" opacity=".6"/>
   ${h}<g transform="rotate(180 60 90)">${h}</g>
   <rect x="7" y="85.5" width="106" height="9" fill="${col}"/><path d="M7 86.6H113M7 93.4H113" stroke="#f3d27a" stroke-width=".7"/>${[17,29,41,79,91,103].map(x=>`<circle cx="${x}" cy="90" r="1.4" fill="#f3d27a"/>`).join("")}<path d="M60 83.5l8 6.5-8 6.5-8-6.5z" fill="#f3d27a" stroke="${col}" stroke-width="1"/>${pipAt(s,60,90,8.5)}</svg>`;}
const _figCache={};function figureCard(c){return _figCache[c]||(_figCache[c]=figureCardSVG(c));}

/* ---------- Zahlenkarten im selben Rahmen ---------- */
const PIPLAY={1:[[42,36],[78,36],[42,76],[78,76],[42,116],[78,116],[42,156],[78,156],[60,56],[60,136]], // 10
  5:[[42,36],[78,36],[42,70],[78,70],[42,110],[78,110],[42,144],[78,144],[60,90]], // 9
  6:[[42,34],[78,34],[42,70],[78,70],[42,110],[78,110],[42,146],[78,146]], // 8
  7:[[42,40],[78,40],[42,90],[78,90],[42,140],[78,140],[60,64]]}; // 7
function cornerN(s,lab){return `<rect x="3" y="3" width="19" height="45" rx="3" fill="#fffaf0"/><text x="12.5" y="${lab.length>1?22:24}" font-family="Vollkorn,Georgia,serif" font-weight="800" font-size="${lab.length>1?16.5:22}" fill="${SUITCOL[s]}" text-anchor="middle" letter-spacing="-1">${lab}</text>${pipAt(s,12.5,36,17)}`;}
function numberCardSVG(c){const s=c>>3,r=c&7,col=SUITCOL[s],lab=['A','10','','','','9','8','7'][r];let body='';
  if(r===0){body=`<path d="M60 40Q92 46 92 90Q92 134 60 140Q28 134 28 90Q28 46 60 40Z" fill="${col}" opacity=".08"/>${pipAt(s,60,84,52)}
    <path d="M30 120h60l-5 6 5 6H30l5-6z" fill="${col}"/><text x="60" y="130.5" text-anchor="middle" font-family="Vollkorn,Georgia,serif" font-weight="800" font-size="11" fill="#fffaf0" letter-spacing="2">SAU</text>
    ${[[36,30],[84,30],[36,150],[84,150]].map(([x,y])=>`<path d="M${x} ${y-4}l4 4-4 4-4-4z" fill="${col}" opacity=".5"/>`).join('')}`;}
  else body=PIPLAY[r].map(([x,y])=>`<g ${y>90?`transform="rotate(180 ${x} ${y})"`:''}>${pipAt(s,x,y,21)}</g>`).join('');
  return `<svg viewBox="0 0 120 180" aria-hidden="true"><rect x="2.5" y="2.5" width="115" height="175" rx="9" fill="#fffaf0"/>
   <rect x="7" y="7" width="106" height="166" rx="6" fill="none" stroke="${col}" stroke-width="1.6"/><rect x="9.5" y="9.5" width="101" height="161" rx="4.5" fill="none" stroke="${col}" stroke-width=".6" opacity=".6"/>
   ${body}${cornerN(s,lab)}<g transform="rotate(180 60 90)">${cornerN(s,lab)}</g></svg>`;}
function anyCard(c){const r=c&7;return r>=2&&r<=4?figureCard(c):(_figCache[c]||(_figCache[c]=numberCardSVG(c)));}

