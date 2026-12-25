// ===== Schafkopf-Engine =====
const SUITS=['E','G','H','S'], SN=['Eichel','Gras','Herz','Schellen'];
const RANKS=['A','10','K','O','U','9','8','7'];
const RN=['Sau','Zehner','König','Ober','Unter','Neuner','Achter','Siebener'];
const PTS=[11,10,4,3,2,0,0,0];
const pts=c=>PTS[c&7];
const cardName=c=>SN[c>>3]+'-'+RN[c&7];

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hashStr(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19;}h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return(h^h>>>16)>>>0;}
function shuffle(a,rng){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function deal(rng,short){const d=shuffle([...Array(32).keys()].filter(c=>!short||(c&7)<6),rng),n=d.length/4;return[0,1,2,3].map(i=>d.slice(i*n,i*n+n));}

function isTrump(c,g){const r=c&7;if(g.type==='wenz')return r===4;if(g.type==='geier')return r===3;if(g.type==='bettel')return false;if(g.type==='fwenz')return r===4||(c>>3)===g.trump;if(g.type==='fgeier')return r===3||(c>>3)===g.trump;if(r===3||r===4)return true;return(c>>3)===g.trump;}
function tRank(c,g){const r=c&7,s=c>>3;if(g.type==='fwenz')return r===4?90+(3-s):80+(8-r);if(g.type==='fgeier')return r===3?100+(3-s):80+(8-r);if(r===3&&g.type!=='wenz')return 100+(3-s);if(g.type==='geier')return 80+(8-r);if(r===4)return 90+(3-s);return 80+(8-r);}
function cat(c,g){return isTrump(c,g)?4:(c>>3);}
const BETTEL_POS=[0,4,1,2,3,5,6,7];// Sau, König, Ober, Unter, Zehner, 9, 8, 7
function strength(c,g){return isTrump(c,g)?tRank(c,g):g.type==='bettel'?8-BETTEL_POS[c&7]:(8-(c&7));}
function beats(a,b,g){const ta=isTrump(a,g),tb=isTrump(b,g);if(ta!==tb)return ta;if(ta)return tRank(a,g)>tRank(b,g);if((a>>3)!==(b>>3))return false;if(g.type==='bettel')return BETTEL_POS[a&7]<BETTEL_POS[b&7];return(a&7)<(b&7);}
function trickWinner(tr,g){let w=tr[0];for(let i=1;i<tr.length;i++)if(beats(tr[i].c,w.c,g))w=tr[i];return w.s;}
function sortHand(h,g){return h.slice().sort((a,b)=>{const ca=cat(a,g),cb=cat(b,g);if(ca!==cb)return(ca===4?-1:cb===4?1:ca-cb);return strength(b,g)-strength(a,g);});}
function gameName(g){if(g.tout)return gameName(Object.assign({},g,{tout:false}))+' Tout';if(g.type==='bettel')return'Bettel';if(g.type==='hochzeit')return'Hochzeit';if(g.type==='fwenz')return SN[g.trump]+'-Wenz';if(g.type==='fgeier')return SN[g.trump]+'-Geier';if(g.type==='wenz')return'Wenz';if(g.type==='geier')return'Geier';if(g.type==='ramsch')return'Ramsch';if(g.type==='solo')return SN[g.trump]+'-Solo';return'Sauspiel auf die '+SN[g.called]+'-Sau';}

function newState(hands,game,leader){
  return{nt:hands[0].length,hands:hands.map(h=>h.slice()),game,leader,turn:leader,trick:[],tricks:[],pts:[0,0,0,0],voids:[[],[],[],[]],played:[],
    revealed:game.type!=='sau',ranAway:false,holder:game.type==='sau'?hands.findIndex(h=>h.includes(game.called*8)):game.type==='hochzeit'?game.partner:-1};
}
function clone(st){return{nt:st.nt,hands:st.hands.map(h=>h.slice()),game:st.game,leader:st.leader,turn:st.turn,trick:st.trick.slice(),tricks:st.tricks.slice(),pts:st.pts.slice(),voids:st.voids.map(v=>v.slice()),played:st.played.slice(),revealed:st.revealed,ranAway:st.ranAway,holder:st.holder};}

function legal(st,s){
  const g=st.game,h=st.hands[s];
  if(h.length<=1)return h.slice();
  const ace=g.type==='sau'?g.called*8:-1, hasAce=ace>=0&&h.includes(ace)&&!st.ranAway;
  if(!st.trick.length){
    if(hasAce){const n=h.filter(c=>!isTrump(c,g)&&(c>>3)===g.called).length;
      if(n<(st.nt<8?3:4))return h.filter(c=>isTrump(c,g)||(c>>3)!==g.called||c===ace);}
    return h.slice();
  }
  const lc=cat(st.trick[0].c,g), f=h.filter(c=>cat(c,g)===lc);
  if(f.length){if(hasAce&&lc===g.called)return[ace];return f;}
  if(hasAce){const r=h.filter(c=>c!==ace);return r.length?r:h.slice();}
  return h.slice();
}
function play(st,c){
  const s=st.turn,g=st.game;
  if(st.trick.length){const lc=cat(st.trick[0].c,g);if(cat(c,g)!==lc&&!st.voids[s].includes(lc))st.voids[s].push(lc);}
  else if(g.type==='sau'&&s===st.holder&&!isTrump(c,g)&&(c>>3)===g.called&&c!==g.called*8)st.ranAway=true;
  st.hands[s].splice(st.hands[s].indexOf(c),1);
  st.trick.push({s,c});st.played.push(c);
  if(g.type==='sau'&&c===g.called*8)st.revealed=true;
  if(st.trick.length===4){const w=trickWinner(st.trick,g),p=st.trick.reduce((a,x)=>a+pts(x.c),0);
    st.pts[w]+=p;st.tricks.push({cards:st.trick,winner:w,p});st.trick=[];st.turn=w;}
  else st.turn=(s+1)%4;
}
function onPT(st,s){const g=st.game;return s===g.player||((g.type==='sau'||g.type==='hochzeit')&&s===st.holder);}
function teamPts(st,s){if(st.game.type==='ramsch')return st.pts[s];const me=onPT(st,s);let t=0;for(let i=0;i<4;i++)if(onPT(st,i)===me)t+=st.pts[i];return t;}
function teamTricks(st,s){if(st.game.type==='ramsch')return st.tricks.filter(t=>t.winner===s).length;const me=onPT(st,s);return st.tricks.filter(t=>onPT(st,t.winner)===me).length;}
function friend(st,s,o){
  if(o===s)return true;const g=st.game;if(g.type==='ramsch')return false;
  if(g.type!=='sau'||st.revealed)return onPT(st,s)===onPT(st,o);
  if(s===g.player)return null;
  if(s===st.holder)return o===g.player;
  if(o===g.player)return false;
  return null;
}
function ramschResult(st){const tr=[0,1,2,3].map(s=>st.tricks.filter(t=>t.winner===s).length);
  const durch=tr.indexOf(st.nt);let loser=0;for(let s=1;s<4;s++){if(st.pts[s]>st.pts[loser]||(st.pts[s]===st.pts[loser]&&tr[s]>tr[loser]))loser=s;}
  return{ramsch:true,pts:st.pts.slice(),tricks:tr,durch,loser:durch>=0?-1:loser};}
function isWin(st,s){if(st.game.type==='bettel'||st.game.tout){const r=result(st);return onPT(st,s)?r.win:!r.win;}if(st.game.type==='ramsch'){const r=ramschResult(st);return r.durch===s||(r.durch<0&&r.loser!==s);}const tp=teamPts(st,s);return onPT(st,s)?tp>=61:tp>=60;}
function result(st){if(st.game.type==='ramsch')return ramschResult(st);
  const p=st.game.player,pp=teamPts(st,p),op=120-pp;
  const pt=teamTricks(st,p);
  if(st.game.type==='bettel')return{pp,op,win:pt===0,bettel:true,schneider:false,schwarz:false};
  if(st.game.tout)return{pp,op,win:pt===st.nt,tout:true,schneider:pp>=61?op<=30:pp<=30,schwarz:pt===st.nt||pt===0};
  return{pp,op,win:pp>=61,schneider:pp>=61?op<=30:pp<=30,schwarz:pp>=61?pt===st.nt:pt===0};
}
function utility(st,s){if(st.game.type==='bettel'||st.game.tout){const w=isWin(st,s);return(w?100:0)+(st.game.type==='bettel'?0:teamPts(st,s)/4);}if(st.game.type==='ramsch'){const r=ramschResult(st);return -st.pts[s]-(r.loser===s?40:0)+(r.durch===s?160:0)-(r.durch>=0&&r.durch!==s?40:0);}const tp=teamPts(st,s),me=onPT(st,s);const win=me?tp>=61:tp>=60;return tp+(win?40:0)+(tp>=91?10:0)-(tp<=30?10:0);}

// ===== Bots =====
function isTop(st,s,c){const g=st.game,k=cat(c,g),sc=strength(c,g);
  for(let x=0;x<32;x++){if(x===c||st.played.includes(x)||st.hands[s].includes(x))continue;if(cat(x,g)===k&&strength(x,g)>sc)return false;}return true;}
function outTrumps(st,s){const g=st.game;let n=0;for(let c=0;c<32;c++)if(isTrump(c,g)&&!st.played.includes(c)&&!st.hands[s].includes(c))n++;return n;}
function botPlay(st){return botChoice(st).c;}
function botChoice(st){
  if(st.game.type==='ramsch')return ramschChoice(st);
  if(st.game.type==='bettel')return bettelChoice(st);
  const s=st.turn,g=st.game,h=st.hands[s],L=legal(st,s);
  const T=c=>isTrump(c,g);
  if(L.length===1)return{c:L[0],why:'Hier gibt es nur eine erlaubte Karte.'};
  const mine=onPT(st,s);
  const lowCost=c=>pts(c)*2+(T(c)?12+(tRank(c,g)-80)*1.2:0);
  const low=a=>a.slice().sort((x,y)=>lowCost(x)-lowCost(y)||strength(x,g)-strength(y,g))[0];
  if(!st.trick.length){
    const myT=h.filter(T),ot=outTrumps(st,s);
    if(mine&&myT.length&&ot){
      const isP=s===g.player;
      if((isP&&myT.length>=3)||(!isP&&myT.length>=2)){
        const tops=L.filter(c=>T(c)&&isTop(st,s,c));
        if(tops.length)return{c:tops.sort((a,b)=>strength(b,g)-strength(a,g))[0],why:'Als Spieler Trumpf ziehen: Mit dem höchsten Trumpf holst du den Gegnern die Trümpfe raus.'};
        if(myT.length>=4)return{c:low(L.filter(T)),why:'Viele Trümpfe auf der Hand – Trumpf spielen, damit die Gegner ihre Trümpfe abgeben müssen.'};
      }
    }
    const led=new Set(st.tricks.map(t=>cat(t.cards[0].c,g)));
    const aces=L.filter(c=>!T(c)&&isTop(st,s,c)&&pts(c)>=10&&!led.has(cat(c,g)));
    if(aces.length)return{c:aces.sort((a,b)=>pts(b)-pts(a))[0],why:'Eine Sau (oder blanker Zehner) in einer noch nicht gespielten Farbe läuft meistens durch – sichere Punkte.'};
    if(!mine&&g.type==='sau'&&!st.revealed){const rs=L.filter(c=>!T(c)&&(c>>3)===g.called);if(rs.length)return{c:low(rs),why:'Als Gegner die Ruffarbe anspielen: So muss die gerufene Sau raus und ihr wisst, wer zusammenspielt.'};}
    const nonT=L.filter(c=>!T(c));
    if(nonT.length)return{c:low(nonT),why:'Lieber eine kleine Farbkarte ausspielen als Trümpfe oder Punkte herzuschenken.'};
    return{c:low(L),why:'Nur noch Trümpfe – den schwächsten zuerst.'};
  }
  const lc=cat(st.trick[0].c,g);let w=st.trick[0];for(const x of st.trick.slice(1))if(beats(x.c,w.c,g))w=x;
  const last=st.trick.length===3,fw=friend(st,s,w.s),tp=st.trick.reduce((a,x)=>a+pts(x.c),0);
  const win=L.filter(c=>beats(c,w.c,g));
  if(fw===true){
    let safe=last||isTop(st,s,w.c);
    if(!safe&&!T(w.c)&&lc!==4&&!st.tricks.some(t=>cat(t.cards[0].c,g)===lc)&&(w.c&7)===0)safe=true;
    if(!safe){let all=true;for(let k=st.trick.length+1;k<4;k++){if(friend(st,s,(st.trick[0].s+k)%4)!==true)all=false;}if(all)safe=true;}
    if(safe){const key=c=>pts(c)*3-(T(c)?((c&7)===3||(c&7)===4||g.type==='wenz'||g.type==='geier'?30:8):0);
      return{c:L.slice().sort((a,b)=>key(b)-key(a))[0],why:'Dein Partner hat den Stich sicher – schmieren! Gib ihm möglichst viele Punkte mit.'};}
    return{c:low(L),why:'Dein Partner liegt vorne, aber der Stich ist noch nicht sicher – nichts Wertvolles reinwerfen.'};
  }
  if(win.length){
    const nt=win.filter(c=>!T(c)),tw=win.filter(T).sort((a,b)=>tRank(a,g)-tRank(b,g));
    if(last){if(nt.length)return{c:nt.sort((a,b)=>pts(b)-pts(a))[0],why:'Du bist als Letzter dran und kannst den Stich mitnehmen – gleich mit der punktreichsten Karte.'};
      return{c:tw[0],why:'Als Letzter reicht der kleinste Trumpf, der den Stich gewinnt.'};}
    if(nt.length){const top=nt.filter(c=>isTop(st,s,c));if(top.length)return{c:top.sort((a,b)=>pts(b)-pts(a))[0],why:'Deine Karte ist die höchste noch offene dieser Farbe – Stich holen.'};}
    if(tw.length&&(tp>=4||mine)){const topT=tw.filter(c=>isTop(st,s,c));
      if(topT.length&&tp>=10)return{c:topT[0],why:'Im Stich liegen viele Punkte – mit einem sicheren hohen Trumpf holen.'};
      return{c:tw[0],why:'Mit dem kleinsten Trumpf stechen, der reicht.'};}
  }
  return{c:low(L),why:'Den Stich kannst du nicht sinnvoll holen – also die billigste Karte abgeben.'};
}

// Bettel: der Spieler will keinen Stich, die Gegner wollen ihm einen anhängen.
function bettelChoice(st){const s=st.turn,g=st.game,L=legal(st,s),P=g.player;if(L.length===1)return{c:L[0],why:'Hier gibt es nur eine erlaubte Karte.'};
  const lo=a=>a.slice().sort((x,y)=>strength(x,g)-strength(y,g))[0],hi=a=>a.slice().sort((x,y)=>strength(y,g)-strength(x,g))[0];
  if(!st.trick.length)return s===P?{c:lo(L),why:'Beim Bettel möglichst kleine Karten ausspielen.'}:{c:lo(L),why:'Als Gegner klein anspielen – vielleicht muss der Spieler drüber.'};
  let w=st.trick[0];for(const x of st.trick.slice(1))if(beats(x.c,w.c,g))w=x;
  const under=L.filter(c=>!beats(c,w.c,g));
  if(s===P){if(under.length)return{c:hi(under),why:'Drunter bleiben – und dabei die höchste Karte loswerden, die nicht sticht.'};return{c:lo(L),why:'Leider musst du drüber.'};}
  const pDone=st.trick.some(x=>x.s===P);
  if(pDone&&w.s===P){if(under.length)return{c:hi(under),why:'Der Spieler liegt vorne – drunter bleiben, dann hat er den Stich.'};return{c:lo(L),why:'Drunter geht nicht.'};}
  return{c:lo(L),why:'Klein bleiben, damit der Spieler vielleicht drüber muss.'};}
function ramschChoice(st){
  const s=st.turn,g=st.game,L=legal(st,s);if(L.length===1)return{c:L[0],why:'Hier gibt es nur eine erlaubte Karte.'};
  if(!st.trick.length){const key=c=>(isTrump(c,g)?20+(tRank(c,g)-80):0)+strength(c,g)+pts(c)*.6;
    return{c:L.slice().sort((a,b)=>key(a)-key(b))[0],why:'Beim Ramsch klein ausspielen – eine niedrige Karte holt den Stich fast nie.'};}
  let w=st.trick[0];for(const x of st.trick.slice(1))if(beats(x.c,w.c,g))w=x;
  const lose=L.filter(c=>!beats(c,w.c,g));
  if(lose.length){const key=c=>pts(c)*3+(isTrump(c,g)?tRank(c,g)-70:strength(c,g));
    return{c:lose.sort((a,b)=>key(b)-key(a))[0],why:'Du kannst drunter bleiben – also die gefährlichste Karte loswerden, die den Stich nicht gewinnt.'};}
  if(st.trick.length===3)return{c:L.slice().sort((a,b)=>pts(a)-pts(b)||strength(b,g)-strength(a,g))[0],why:'Den Stich musst du nehmen – als Letzter dann mit möglichst wenig Augen.'};
  return{c:L.slice().sort((a,b)=>strength(b,g)-strength(a,g))[0],why:'Du musst stechen – dann gleich mit der höchsten Karte, die wirst du so los.'};}

// ===== Monte-Carlo-Bewertung =====
function sampleWorld(st,s,rng){
  const g=st.game,unk=[];for(let o=0;o<4;o++)if(o!==s)unk.push(...st.hands[o]);
  const need=[0,1,2,3].map(o=>o===s?0:st.hands[o].length);
  const can=(o,c)=>!st.voids[o].includes(cat(c,g))&&!(g.type==='sau'&&!st.revealed&&c===g.called*8&&o===g.player);
  const cnt=c=>[0,1,2,3].filter(o=>o!==s&&can(o,c)).length;
  for(let t=0;t<60;t++){
    const cards=shuffle(unk.slice(),rng);cards.sort((a,b)=>cnt(a)-cnt(b));
    const left=need.slice(),hs=[[],[],[],[]];let ok=true;
    for(const c of cards){const op=[0,1,2,3].filter(o=>o!==s&&left[o]>0&&can(o,c));if(!op.length){ok=false;break;}
      let r=rng()*op.reduce((a,o)=>a+left[o],0),pick=op[0];for(const o of op){r-=left[o];if(r<0){pick=o;break;}}hs[pick].push(c);left[pick]--;}
    if(ok){hs[s]=st.hands[s].slice();const w=clone(st);w.hands=hs;if(g.type==='sau'&&!st.revealed)w.holder=hs.findIndex(x=>x.includes(g.called*8));return w;}
  }
  return clone(st);
}
function evaluate(st,n,seed){
  const s=st.turn,L=legal(st,s),rng=mulberry32(seed),v=L.map(()=>0),wn=L.map(()=>0),pp=L.map(()=>0);
  if(L.length<2&&n<0)return[];
  for(let i=0;i<n;i++){const w=sampleWorld(st,s,rng);
    for(let j=0;j<L.length;j++){const x=clone(w);play(x,L[j]);while(x.tricks.length<x.nt)play(x,botPlay(x));v[j]+=utility(x,s);wn[j]+=isWin(x,s)?1:0;pp[j]+=teamPts(x,s);}}
  return L.map((c,j)=>({c,v:v[j]/n,win:wn[j]/n,pts:pp[j]/n})).sort((a,b)=>b.v-a.v);
}
function rate(ev,c){ // -> null (trivial) | 'ok' | 'near' | 'bad'
  if(ev.length<2)return null;const best=ev[0].v,worst=ev[ev.length-1].v;if(best-worst<2)return null;
  const me=ev.find(e=>e.c===c),d=best-me.v;return d<=2?'ok':d<=6?'near':'bad';
}

// ===== Reizen / Handbewertung =====
function soloScore(h,suit){const g={type:'solo',trump:suit};let sc=0,tr=0;
  for(const c of h){const r=c&7,s=c>>3;if(isTrump(c,g)){tr++;sc+=r===3?[3.5,3.2,2.8,2.5][s]:r===4?[2.2,2,1.8,1.6][s]:r===0?1.4:r===1?1.2:0.9;}
    else if(r===0)sc+=1;else if(r===1&&h.includes(s*8))sc+=0.5;}return{sc,tr};}
function wenzScore(h){let sc=0,u=0;for(const c of h){const r=c&7,s=c>>3;if(r===4){u++;sc+=3+(3-s)*0.3;}
  else if(r===0)sc+=2;else if(r===1&&h.includes(s*8))sc+=1.2;else if(r===2&&h.includes(s*8)&&h.includes(s*8+1))sc+=0.8;}return{sc,u};}
function geierScore(h){let sc=0,u=0;for(const c of h){const r=c&7,s=c>>3;if(r===3){u++;sc+=3+(3-s)*0.3;}
  else if(r===0)sc+=2;else if(r===1&&h.includes(s*8))sc+=1.2;else if(r===2&&h.includes(s*8)&&h.includes(s*8+1))sc+=0.8;}return{sc,u};}
function callable(h){const g={type:'sau',trump:2};return[0,1,3].filter(s=>!h.includes(s*8)&&h.some(c=>!isTrump(c,g)&&(c>>3)===s))
  .sort((a,b)=>h.filter(c=>!isTrump(c,g)&&(c>>3)===a).length-h.filter(c=>!isTrump(c,g)&&(c>>3)===b).length);}
let SOLO6=12.5,SOLO5=14;
function botBid(h,X){
  if(X)return botBidX(h,X);
  const f=h.length/8,fs=h.length<8?.92:1;let best=null;
  for(let s=0;s<4;s++){const{sc,tr}=soloScore(h,s);if((tr>=Math.round(6*f)&&sc>=SOLO6*fs)||(tr>=Math.round(5*f)&&sc>=SOLO5*fs)){if(!best||sc>best.sc)best={type:'solo',trump:s,sc,rank:2};}}
  const w=wenzScore(h);if((w.u>=2&&w.sc>=14*fs)||(w.u>=3&&w.sc>=12.5*fs)){if(!best||w.sc>best.sc)best={type:'wenz',trump:-1,sc:w.sc,rank:2};}
  const gg=geierScore(h);if((gg.u>=2&&gg.sc>=14*fs)||(gg.u>=3&&gg.sc>=12.5*fs)){if(!best||gg.sc>best.sc)best={type:'geier',trump:-1,sc:gg.sc,rank:2};}
  if(best)return best;
  const s=soloScore(h,2),cl=callable(h);if(s.tr>=Math.round(4*f)&&s.sc>=7*fs&&cl.length)return{type:'sau',trump:2,called:cl[0],sc:s.sc,rank:1};
  return null;
}
if(typeof module!=='undefined')module.exports={isWin,ramschResult,SN,RN,PTS,pts,cardName,mulberry32,hashStr,shuffle,deal,isTrump,cat,strength,beats,sortHand,gameName,newState,clone,legal,play,onPT,teamPts,teamTricks,result,utility,botPlay,botChoice,evaluate,rate,soloScore,wenzScore,callable,botBid};

// ===== Feste Spiele: Adventskalender & Challenge =====
const ADVENT_PLAN=['sau','wenz','solo','def-solo','wenz','geier','sau','def-wenz','solo','wenz','def-solo','solo','geier','sau','def-wenz','solo','wenz','def-geier','solo','wenz','def-wenz','solo','geier','solo'];
// kind, Untergrenze, Obergrenze Handstärke (je kleiner, desto schwerer)
const CHALLENGE_PLAN=(()=>{const L=[];const add=(n,k,lo,hi)=>{for(let i=0;i<n;i++)L.push([k,lo,hi]);};
  add(4,'sau',10,13);add(4,'sau',8,10);add(4,'sau-partner',0,99);add(4,'sau-def',0,99);
  add(4,'wenz',14,18);add(2,'wenz',12,14);add(3,'geier',13,18);add(1,'geier',12,13);
  add(4,'solo',14,17);add(4,'solo',12,14);add(4,'def-wenz',0,99);add(2,'def-geier',0,99);add(4,'def-solo',0,99);
  add(2,'wenz',12,13);add(2,'solo',12,13);add(1,'geier',12,13);add(1,'solo',11.5,12.5);return L;})();
// Kurzes Blatt (6 Karten): gleicher Aufbau, Handstärke-Grenzen über die gleiche Häufigkeit (Perzentil) aufs kurze Blatt umgerechnet
const CHALLENGE_PLAN_K=(()=>{const L=[];const add=(n,k,lo,hi)=>{for(let i=0;i<n;i++)L.push([k,lo,hi]);};
  add(4,'sau',8.6,11.4);add(4,'sau',6.8,8.7);add(4,'sau-partner',0,99);add(4,'sau-def',0,99);
  add(4,'wenz',13.2,15.8);add(2,'wenz',11.5,13.4);add(3,'geier',12.6,15.9);add(1,'geier',11.5,12.6);
  add(4,'solo',12.6,14.7);add(4,'solo',10.7,12.7);add(4,'def-wenz',0,99);add(2,'def-geier',0,99);add(4,'def-solo',0,99);
  add(2,'wenz',11.5,12.6);add(2,'solo',10.7,11.7);add(1,'geier',11.5,12.6);add(1,'solo',10.2,11.2);return L;})();
const CH_TITLES={'sau':'Sauspiel als Spieler','sau-partner':'Sauspiel als Mitspieler','sau-def':'Sauspiel als Gegenspieler','wenz':'Wenz als Spieler','geier':'Geier als Spieler','solo':'Solo als Spieler','def-wenz':'Gegen einen Wenz','def-geier':'Gegen einen Geier','def-solo':'Gegen ein Solo'};
function findGame(salt,key,kind,lo,hi,leader,short){
  for(let k=0;k<8000;k++){
    const rng=mulberry32(hashStr(salt+':'+key+':'+k)),h=deal(rng,short);let g=null;
    if(kind==='sau'){const s=soloScore(h[0],2),cl=callable(h[0]);if(s.tr>=(short?3:4)&&s.sc>=lo&&s.sc<=hi&&cl.length)g={type:'sau',trump:2,called:cl[0],player:0};}
    else if(kind==='solo'){let b=-1,bs=0;for(let s=0;s<4;s++){const r=soloScore(h[0],s);if(r.tr>=(short?4:5)&&r.sc>bs){bs=r.sc;b=s;}}if(b>=0&&bs>=lo&&bs<=hi)g={type:'solo',trump:b,player:0};}
    else if(kind==='wenz'){const w=wenzScore(h[0]);if(w.u>=2&&w.sc>=lo&&w.sc<=hi)g={type:'wenz',trump:-1,player:0};}
    else if(kind==='geier'){const w=geierScore(h[0]);if(w.u>=2&&w.sc>=lo&&w.sc<=hi)g={type:'geier',trump:-1,player:0};}
    else{const p=1+(hashStr(key)%3),b=botBid(h[p]);
      if(kind==='sau-partner'||kind==='sau-def'){if(b&&b.type==='sau'){const hasAce=h[0].includes(b.called*8);if((kind==='sau-partner')===hasAce)g={type:'sau',trump:2,called:b.called,player:p};}}
      else{const want=kind.slice(4);if(b&&b.type===want&&b.sc<=17)g={type:want,trump:b.trump,player:p};}}
    if(g)return{kind,hands:h,game:g,leader};
  }
  throw new Error('no deal '+key);
}
function adventGame(day,salt){const kind=ADVENT_PLAN[day-1];
  const lim={sau:[8,11],solo:[12,15.5],wenz:[12.5,17],geier:[12.5,17]}[kind]||[0,99];
  const r=findGame(salt,String(day),kind,lim[0],lim[1],day%4);
  // Kompatibilität: bisheriges Seed-Schema für die Tage 1-4
  return Object.assign(r,{day});}
function challengeGame(n,salt,short){const[k,lo,hi]=(short?CHALLENGE_PLAN_K:CHALLENGE_PLAN)[n-1];return Object.assign(findGame(salt+(short?'-chk':'-ch'),String(n),k,lo,hi,n%4,short),{level:n,title:CH_TITLES[k],short:!!short});}
// Sterne in der Challenge: „Knapp daneben“ zählt halb. 3 ★ ab 80 %, 2 ★ ab 55 %, 1 ★ bei Sieg, schneiderfrei oder ordentlichem Spiel (ab 30 %).
function chStars(ok,near,tot,pass){const q=tot?(ok+0.5*near)/tot:1;return q>=0.8?3:q>=0.55?2:(pass||q>=0.3)?1:0;}
if(typeof module!=='undefined'){Object.assign(module.exports,{adventGame,challengeGame,ADVENT_PLAN,CHALLENGE_PLAN,CHALLENGE_PLAN_K,geierScore,chStars});}

// ===== Verdeckte Ansage =====
// Runde 1 ('ann'): jeder sagt der Reihe nach nur „I dad spuin“ oder „weiter“.
// Runde 2 ('decl'): wer spielen will, nennt in Sitzreihenfolge sein Spiel; ein späterer
// Spieler kommt nur mit einem höheren Spiel drüber (Sauspiel < Wenz/Geier/Solo).
// Runde 3 ('nz', nur Menschen): wer weiter vorne sitzt und überboten wurde, darf mit einem
// gleichwertigen Spiel nachziehen – bei Gleichstand hat der Vordere Vorrang.
function auNew(leader,humans){return{leader,ph:'ann',turn:leader,anns:[],decls:[],best:null,q:[],asked:[],humans:humans||[]};}
function auPrio(A,s){return (s-A.leader+4)%4;}
function auOpts(A){const m=A.best?A.best.b.rank:0;return A.ph==='nz'?{min:m,eq:true,must:false}:{min:m,eq:false,must:A.ph==='decl'&&!A.best};}
function auAllowed(A,b){const o=auOpts(A);if(!b)return!o.must;return o.eq?b.rank>=o.min:b.rank>o.min;}
function auAnn(A,s,play){if(A.ph!=='ann'||A.turn!==s)return false;A.anns.push({s,play:!!play});A.turn=(s+1)%4;
  if(A.anns.length===4){A.q=A.anns.filter(x=>x.play).map(x=>x.s);A.ph='decl';auNext(A);}return true;}
function auDecl(A,s,b){if((A.ph!=='decl'&&A.ph!=='nz')||A.turn!==s||!auAllowed(A,b))return false;
  A.decls.push({s,b:b||null,nz:A.ph==='nz'});if(b)A.best={s,b};auNext(A);return true;}
function auNext(A){const done=s=>A.decls.some(d=>d.s===s&&!d.nz);
  if(A.ph==='decl'){for(const s of A.q){if(done(s))continue;
      if(A.best&&A.best.b.rank>=(A.maxRank||2)){A.decls.push({s,b:null,auto:true});continue;}
      A.turn=s;return;}
    A.ph='nz';}
  if(A.ph==='nz'&&A.best){const bp=auPrio(A,A.best.s);
    for(const d of A.decls){if(d.nz||!d.b||A.asked.includes(d.s)||!A.humans.includes(d.s))continue;
      if(auPrio(A,d.s)<bp&&d.b.rank<A.best.b.rank){A.asked.push(d.s);A.turn=d.s;return;}}}
  A.ph='done';A.turn=-1;}
function auText(A,s,names){const a=A.anns.find(x=>x.s===s);if(!a)return'';
  const ds=A.decls.filter(d=>d.s===s);if(!ds.length)return a.play?'I dad spuin':'weiter';
  const d=ds[ds.length-1];return d.b?(d.nz?'zieht nach: ':'')+gameName(d.b):d.nz?'lässt’s':'dann ned';}
// Spielauswahl eines Bots in Runde 2 (null = „dann ned“)
function auBot(A,s,hand){const b=botBid(hand,A.x);return b&&auAllowed(A,b)?b:null;}

// ===== Kontra / Retour =====
// Jeder darf, solange er selbst noch keine Karte gespielt hat (Jasons Regel, 19.12.). k: 0 = nichts, 1 = Kontra (Gegner), 2 = Retour (Spieler-Partei). Jede Stufe verdoppelt.
function kontraCan(st,s,k){if(!st||st.game.type==='ramsch'||st.tricks.length||st.trick.some(x=>x.s===s))return false;return k===0?!onPT(st,s):k===1?onPT(st,s):false;}
function kontraTop(g){const T=[];for(let c=0;c<32;c++)if(isTrump(c,g))T.push(c);return T.sort((a,b)=>tRank(b,g)-tRank(a,g));}
// Bots sagen nur mit wirklich starkem Blatt Kontra bzw. Retour.
function kontraBot(st,s,k){if(!kontraCan(st,s,k))return false;const g=st.game,h=st.hands[s],T=kontraTop(g),tr=h.filter(c=>isTrump(c,g)).length,top=T.slice(0,4).filter(c=>h.includes(c)).length,
  saus=h.filter(c=>(c&7)===0&&!isTrump(c,g)).length,alone=g.type!=='sau';
  if(k===0)return alone?(tr>=4&&top>=2&&saus>=1):(tr>=5&&top>=2&&saus>=1);
  return s===g.player?(alone?(tr>=6&&top>=3):(tr>=6&&top>=3&&saus>=1)):(tr>=5&&top>=2);}
const KONTRA_TXT=['','Kontra','Retour'];
if(typeof module!=='undefined')Object.assign(module.exports,{kontraCan,kontraBot});

// ===== Zusatz-Spiele (nur wenn eingeschaltet) =====
// X = {bettel,fwenz,fgeier,tout,hochzeit,lauf}
const X_NAMES={bettel:'Bettel',fwenz:'Farbwenz',fgeier:'Farbgeier',tout:'Tout',hochzeit:'Hochzeit',lauf:'Laufende zählen'};
function xOn(X){return!!X&&Object.keys(X_NAMES).some(k=>X[k]);}
function fScore(h,s,type){const g={type,trump:s};let sc=0,tr=0,top=0;for(const c of h){const r=c&7;if(isTrump(c,g)){tr++;const big=type==='fwenz'?r===4:r===3;if(big){top++;sc+=3+(3-(c>>3))*0.3;}else sc+=r===0?1.4:r===1?1.2:0.9;}
  else if(r===0)sc+=1.2;else if(r===1&&h.includes((c>>3)*8))sc+=0.6;}return{sc,tr,top};}
function bettelOK(h){// keine Sau, kein König, höchstens ein Ober, je Farbe die höchste Karte unterm Unter oder blank klein
  return h.every(c=>BETTEL_POS[c&7]>=3)||h.filter(c=>BETTEL_POS[c&7]<=2).length===0&&h.length>0;}
function hochzeitOK(h){return h.filter(c=>isTrump(c,{type:'sau',trump:2})).length===1;}
function botBidX(h,X){const base=botBid(h);let best=base?Object.assign({},base):null;const fs=h.length<8?.92:1;
  for(const type of ['fwenz','fgeier'])if(X[type])for(let s=0;s<4;s++){const r=fScore(h,s,type);if(r.top>=2&&r.tr>=5&&r.sc>=13.5*fs&&(!best||best.rank<2||r.sc>best.sc))best={type,trump:s,sc:r.sc,rank:2};}
  if(X.tout&&best&&best.rank>=2&&best.sc>=19.5*fs)best=Object.assign({},best,{tout:true,rank:2.5});
  if(!best||best.rank<1.5){if(X.bettel&&bettelOK(h))return{type:'bettel',trump:-1,sc:0,rank:1.5};}
  if(!best&&X.hochzeit&&hochzeitOK(h)&&h.filter(c=>(c&7)===0&&(c>>3)!==2).length>=2)return{type:'hochzeit',trump:2,sc:0,rank:1};
  return best;}
// Hochzeit annehmen? (Bot) – mit genug Trümpfen
function hochzeitTake(h){const s=soloScore(h,2);return s.tr>=4&&s.sc>=7;}
// Karte, die der Partner bei der Hochzeit zurückgibt (Bot): kleinste Farbkarte
function hochzeitGive(h,g){const nt=h.filter(c=>!isTrump(c,g));const a=nt.length?nt:h;return a.slice().sort((x,y)=>pts(x)-pts(y)||strength(x,g)-strength(y,g))[0];}
// Laufende: die höchsten Trümpfe ohne Lücke bei einer Partei (am Spielende aus den Stichen)
function laufende(st){const g=st.game;if(g.type==='ramsch'||g.type==='bettel')return 0;const own={};for(const t of st.tricks)for(const x of t.cards)own[x.c]=onPT(st,x.s);
  for(let s=0;s<4;s++)for(const c of st.hands[s])own[c]=onPT(st,s);
  const T=[];for(let c=0;c<32;c++)if(isTrump(c,g)&&c in own)T.push(c);T.sort((a,b)=>tRank(b,g)-tRank(a,g));if(!T.length)return 0;
  let n=0;const o=own[T[0]];while(n<T.length&&own[T[n]]===o)n++;const min=(g.type==='wenz'||g.type==='geier'||g.type==='fwenz'||g.type==='fgeier')?2:3;return n>=min?n:0;}
// Tarif-Grundwert: Sauspiel, Hochzeit, Bettel wie Sauspiel; sonst wie Solo. Tout doppelt.
// Grundpreis ohne Tout – Tout verdoppelt am Ende den ganzen Betrag (wie Kontra).
function gameBase(g,T){return(g.type==='sau'||g.type==='hochzeit'||g.type==='bettel')?T.sau:T.solo;}
function soloType(g){return g.type!=='sau'&&g.type!=='hochzeit'&&g.type!=='ramsch';}
if(typeof module!=='undefined')Object.assign(module.exports,{botBidX,hochzeitOK,hochzeitTake,hochzeitGive,laufende,gameBase,soloType,bettelChoice,X_NAMES,xOn,BETTEL_POS});

// ===== Bot-Stärken (nur Training und Online-Tisch; feste Spiele bleiben bei „mittel“) =====
const BOT_LEVELS={leicht:'Leicht',mittel:'Mittel',stark:'Stark'};
// leicht: spielt öfter eine beliebige erlaubte Karte. stark: rechnet seine Karten gegen zufällige Verteilungen durch,
// kennt dabei nur das eigene Blatt und die gespielten Karten.
function botPlayLv(st,lv,rnd){rnd=rnd||Math.random;
  const L=legal(st,st.turn);if(L.length<2)return L[0];
  if(lv==='leicht'&&rnd()<.6)return L[Math.floor(rnd()*L.length)];
  if(lv==='stark'){const ev=evaluate(st,40,Math.floor(rnd()*4294967296));return ev[0].c;}
  return botPlay(st);}
if(typeof module!=='undefined')Object.assign(module.exports,{botPlayLv,BOT_LEVELS});

// ===== Tagesaufgabe: jeden Tag ein Blatt mit Ziel, für alle gleich =====
// Ziel: 'win' gewinnen, 'schn' mit Schneider gewinnen. Das Blatt ist so gewählt, dass schon ein mittlerer Bot das Ziel schafft.
const DAILY_KINDS=['sau','wenz','def-solo','solo','sau-partner','geier','sau-def','solo','def-wenz','sau','solo','wenz','sau-def','geier'];
// Ab dem 26.12.2026 hat jeder Wochentag sein Spiel (0 = Sonntag). Stehen mehrere da, wechseln sie Woche für Woche. Sonntag: mit Schneider gewinnen.
const DAILY_WEEK=[['sau','solo','wenz'],['solo'],['sau'],['wenz'],['def-solo','def-wenz'],['geier'],['sau-partner','sau-def']];
const DAILY_NAMES=['Schneider-Sonntag','Solo','Sauspiel','Wenz','Dagegenhalten','Geier','Partner oder Gegner'];
const dayWd=n=>(((n+5)%7)+7)%7;
function dayNo(d){return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,25))/864e5);}
function dailySim(a){const st=newState(a.hands,a.game,a.leader);while(st.tricks.length<st.nt)play(st,botPlay(st));return st;}
function dailyGame(n){const wd=dayWd(n),W=DAILY_WEEK[wd],kind=n<1?DAILY_KINDS[((n%14)+14)%14]:W[Math.floor((n+5)/7)%W.length],schn=n>0&&wd===0;
  const lim={sau:[8,12],solo:[12,16],wenz:[12.5,17],geier:[12.5,17]}[kind]||[0,99];let a;
  for(let k=0;k<400;k++){a=findGame('sk-tag',n+'/'+k,kind,lim[0],lim[1],(((n+k)%4)+4)%4);const st=dailySim(a),r=result(st),w=isWin(st,0);if(w&&(!schn||r.schneider))return Object.assign(a,{n,goal:schn?'schn':'win'});}
  return Object.assign(a,{n,goal:'win'});}
if(typeof module!=='undefined')Object.assign(module.exports,{dailyGame,dailySim,dayNo,dayWd,DAILY_KINDS,DAILY_WEEK,DAILY_NAMES});
