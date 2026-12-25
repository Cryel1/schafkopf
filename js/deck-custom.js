// ===== Eigenes Kartenblatt (z. B. von einer Klasse gezeichnet) =====
// Bilder werden im Gerät verkleinert (240×360, JPEG) und lokal gespeichert. Karten ohne eigenes
// Bild zeigt das Spiel im Standard-Blatt (CUSTOM_FALLBACK). Das ganze Blatt lässt sich als Datei weitergeben.
const CUSTOM_KEY='sk-deck-custom';
let CUSTOM=(()=>{try{const v=JSON.parse(localStorage.getItem(CUSTOM_KEY)||'null');if(v&&v.imgs)return v;}catch(e){}return{name:'Eigenes Blatt',imgs:{}};})();
function customSave(){try{localStorage.setItem(CUSTOM_KEY,JSON.stringify(CUSTOM));return true;}catch(e){return false;}}
function customCount(){return Object.keys(CUSTOM.imgs).length;}
const CUSTOM_RL=['A','10','K','O','U','9','8','7'];
let CUSTOM_FALLBACK=c=>typeof bayernCard==='function'?bayernCard(c):anyCard(c);
function customCard(c){const img=CUSTOM.imgs[c];if(!img)return CUSTOM_FALLBACK(c);const s=c>>3,r=CUSTOM_RL[c&7];
  // Zeichen und Farbe in allen vier Ecken, damit man die Karte auch im Fächer und auf dem Kopf erkennt
  const one=x=>`<rect x="${x-12.5}" y="2.5" width="25" height="45" rx="6" fill="#fffaf0" stroke="#1d1712" stroke-opacity=".35" stroke-width=".8"/><text x="${x}" y="21" text-anchor="middle" font-family="Vollkorn,Georgia,serif" font-weight="800" font-size="${r.length>1?17:20}" ${r.length>1?'letter-spacing="-1.2"':''} fill="#1d1712">${r}</text><use href="#bp${s}" x="${x-9.5}" y="25" width="19" height="19"/>`,E=one(16)+one(104);
  return `<svg viewBox="0 0 120 180" aria-hidden="true"><defs><clipPath id="cuc${c}"><rect x="1.5" y="1.5" width="117" height="177" rx="9"/></clipPath></defs>
   <rect x="1.5" y="1.5" width="117" height="177" rx="9" fill="#fbf6ea"/>
   <image href="${img}" x="0" y="0" width="120" height="180" preserveAspectRatio="xMidYMid slice" clip-path="url(#cuc${c})"/>
${E}<g transform="rotate(180 60 90)">${E}</g></svg>`;}
// Bild-Datei -> verkleinertes JPEG (Bildmitte, Seitenverhältnis 2:3)
function customResize(file){return new Promise((res,rej)=>{if(!file||!/^image\//.test(file.type)){rej(new Error('kein Bild'));return;}
  const url=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const W=240,H=360,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
    const sc=Math.max(W/im.width,H/im.height),w=im.width*sc,h=im.height*sc;g.fillStyle='#fbf6ea';g.fillRect(0,0,W,H);g.drawImage(im,(W-w)/2,(H-h)/2,w,h);
    URL.revokeObjectURL(url);res(cv.toDataURL('image/jpeg',.8));};
  im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('Bild kaputt'));};im.src=url;});}
function customExport(){return JSON.stringify({schafkopfDeck:1,name:CUSTOM.name,imgs:CUSTOM.imgs});}
function customImport(txt){const o=JSON.parse(txt);if(!o||o.schafkopfDeck!==1||typeof o.imgs!=='object')throw new Error('keine Blatt-Datei');
  const imgs={};for(const k in o.imgs){const c=+k,v=o.imgs[k];if(c>=0&&c<32&&typeof v==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(v)&&v.length<400000)imgs[c]=v;}
  return{name:String(o.name||'Eigenes Blatt').slice(0,40),imgs};}
