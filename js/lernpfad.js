// ===== Lernpfad für Anfänger =====
// 7 Kapitel, 30 Level. Quiz-Level erzeugen ihre Fragen aus einem festen Startwert,
// Spiel-Level sind feste, gutmütige Blätter mit Tipps. Kein Leben-System, kein Warten.
const LP_CH=[
  {t:'Die Karten',d:'Farben, Namen und was jede Karte zählt.',snack:['g8','s5','s6','s7','s15','m1']},
  {t:'Trumpf oder Farbe?',d:'Welche Karten im Sauspiel Trumpf sind – und welcher höher sticht.',snack:['s1','s2','s3','s4','m2']},
  {t:'Wer sticht?',d:'Wer den Stich bekommt, wenn vier Karten liegen.',snack:['g1','g2','g3','g6']},
  {t:'Bedienen',d:'Welche Karte du spielen darfst – und welche nicht.',snack:['s8','g4','g5']},
  {t:'Augen zählen',d:'61 Augen gewinnen, 30 sind Schneider.',snack:['s12','m7','m8','m3']},
  {t:'Das Sauspiel',d:'Sau rufen, Partner finden, selber spielen.',snack:['s9','m4','s10','m5']},
  {t:'Wenz & Solo',d:'Allein gegen drei – und dann bist du spielfähig.',snack:['g7','s11','s13','s14','m9']},
];
// Level: [Kapitel, Art, Fragen-Typen | Spiel-Art, Anzahl Fragen, Titel]
const LP=[
  [0,'q',['suit','name'],6,'Die vier Farben'],
  [0,'q',['name'],6,'Ober, Unter, Sau'],
  [0,'q',['augen'],6,'Was zählt eine Karte?'],
  [0,'boss',['suit','name','augen'],8,'Boss: Kartenkenner'],
  [1,'q',['trumpf'],6,'Trumpf oder nicht?'],
  [1,'q',['higher'],6,'Welcher Trumpf ist höher?'],
  [1,'q',['trumpf','higher','highest'],6,'Die Reihenfolge'],
  [1,'boss',['trumpf','higher','highest'],8,'Boss: Trumpf-Profi'],
  [2,'q',['stich'],6,'Wer kriegt den Stich?'],
  [2,'q',['stich','higher'],6,'Trumpf sticht Farbe'],
  [2,'q',['stich'],6,'Lauter Stiche'],
  [2,'boss',['stich','highest','trumpf'],8,'Boss: Stich-Meister'],
  [3,'q',['legal'],5,'Farbe bedienen'],
  [3,'q',['legal'],5,'Trumpf zugeben'],
  [3,'q',['legal','stich'],6,'Bedienen und stechen'],
  [3,'boss',['legal','stich'],8,'Boss: Regelfest'],
  [4,'q',['augenStich'],5,'Augen im Stich'],
  [4,'q',['reicht','schneider'],6,'Gewonnen oder nicht?'],
  [4,'q',['augenStich','reicht','schneider'],6,'Rechnen am Tisch'],
  [4,'boss',['augenStich','reicht','schneider','augen'],8,'Boss: Abrechnung'],
  [5,'q',['ruf'],5,'Welche Sau darfst du rufen?'],
  [5,'q',['ruf','legal'],6,'Ruf und Bedienen'],
  [5,'game','sau-partner',0,'Du hast die Sau – spiel mit!'],
  [5,'game','sau',0,'Dein erstes Sauspiel'],
  [5,'boss','sau',0,'Boss: Sauspiel gewinnen'],
  [6,'q',['wenzTrumpf','stichWenz'],6,'Beim Wenz sind nur Unter Trumpf'],
  [6,'q',['soloTrumpf'],6,'Solo: deine Farbe ist Trumpf'],
  [6,'game','wenz',0,'Dein erster Wenz'],
  [6,'game','solo',0,'Dein erstes Solo'],
  [6,'boss',['suit','trumpf','highest','stich','legal','augenStich','reicht','ruf','wenzTrumpf','soloTrumpf'],12,'Finale: Spielfähig?'],
];
const LP_SAU={type:'sau',trump:2,called:0,player:0};
const lpPick=(rng,a)=>a[Math.floor(rng()*a.length)];
function lpShuffle(a,rng){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const lpTrumpWhy='Im Sauspiel sind alle Ober, alle Unter und alle Herz-Karten Trumpf – zusammen 14.';
const lpOrder='Reihenfolge: Eichel-, Gras-, Herz-, Schellen-Ober, dann die Unter genauso, dann Herz-Sau, -Zehner, -König, -Neuner, -Achter, -Siebener.';
// Ein Stich nach den Regeln: Spieler spielen zufällige erlaubte Karten.
function lpTrick(rng,g){const h=deal(rng),st=newState(h,g,Math.floor(rng()*4));
  if(g.type==='sau'&&(st.holder<0||st.holder===g.player))return null;
  for(let i=0;i<4;i++){const L=legal(st,st.turn);play(st,lpPick(rng,L));}
  return st.tricks[0];}
const LPQ={
  suit(rng){const c=Math.floor(rng()*32);return{q:'Welche Farbe hat diese Karte?',cards:[c],opts:SN.map(t=>({t})),ok:[c>>3],why:`Das ist ${cardName(c)}. Die vier Farben: Eichel, Gras (Laub), Herz und Schellen.`};},
  name(rng){const c=Math.floor(rng()*32),s=c>>3,r=c&7;
    const alt=lpShuffle([0,1,2,3,4,5,6,7].filter(x=>x!==r),rng).slice(0,3).map(x=>s*8+x),o=lpShuffle([c,...alt],rng);
    return{q:'Wie heißt diese Karte?',cards:[c],opts:o.map(x=>({t:cardName(x)})),ok:[o.indexOf(c)],why:r===0?'Das Ass heißt beim Schafkopf „Sau“.':r===3?'Ober erkennst du an der Figur oben im Bild (Zeichen O).':r===4?'Unter: die Figur mit dem Zeichen U, das Farbzeichen sitzt unten.':`Das ist ${cardName(c)}.`};},
  augen(rng){const c=Math.floor(rng()*32),v=PTS[c&7],o=lpShuffle([11,10,4,3,2,0].filter(x=>x!==v),rng).slice(0,3).concat(v).sort((a,b)=>b-a);
    return{q:`Wie viele Augen zählt ${cardName(c)}?`,cards:[c],opts:o.map(x=>({t:String(x)})),ok:[o.indexOf(v)],why:'Sau 11, Zehner 10, König 4, Ober 3, Unter 2 – Neuner, Achter, Siebener zählen nichts.'};},
  trumpf(rng){const c=Math.floor(rng()*32),y=isTrump(c,LP_SAU);return{q:'Ist diese Karte im Sauspiel Trumpf?',cards:[c],opts:[{t:'Ja, Trumpf'},{t:'Nein, Farbe'}],ok:[y?0:1],why:lpTrumpWhy};},
  higher(rng){const T=[...Array(32).keys()].filter(c=>isTrump(c,LP_SAU)),a=lpShuffle(T,rng).slice(0,2),hi=beats(a[0],a[1],LP_SAU)?0:1;
    return{q:'Welcher der beiden Trümpfe sticht höher? Tipp drauf.',cards:[],opts:a.map(c=>({c})),ok:[hi],why:lpOrder};},
  highest(rng){const T=[...Array(32).keys()].filter(c=>isTrump(c,LP_SAU)),a=lpShuffle(T,rng).slice(0,4);let b=0;for(let i=1;i<4;i++)if(beats(a[i],a[b],LP_SAU))b=i;
    return{q:'Welcher Trumpf ist der höchste? Tipp drauf.',cards:[],opts:a.map(c=>({c})),ok:[b],why:lpOrder};},
  stich(rng){let t=null;while(!t)t=lpTrick(rng,{type:'sau',trump:2,called:lpPick(rng,[0,1,3]),player:0});
    const w=t.winner,lc=t.cards[0].c,tr=t.cards.some(x=>isTrump(x.c,LP_SAU));
    return{q:`Herz ist Trumpf (Sauspiel). ${LP_NAMES[t.cards[0].s]} spielt zuerst aus. Wer bekommt den Stich?`,trick:t.cards,opts:LP_NAMES.map(t=>({t})),ok:[w],
      why:tr?`Es liegt Trumpf drin – der höchste Trumpf (${cardName(t.cards.find(x=>x.s===w).c)}) gewinnt.`:`Kein Trumpf im Stich: die höchste Karte der ausgespielten Farbe (${SN[lc>>3]}) gewinnt.`};},
  stichWenz(rng){const g={type:'wenz',trump:-1,player:0};let t=null;while(!t)t=lpTrick(rng,g);const w=t.winner,tr=t.cards.some(x=>isTrump(x.c,g));
    return{q:`Beim Wenz: ${LP_NAMES[t.cards[0].s]} spielt zuerst aus. Wer bekommt den Stich?`,trick:t.cards,opts:LP_NAMES.map(t=>({t})),ok:[w],
      why:tr?'Beim Wenz sind nur die vier Unter Trumpf – der höchste Unter gewinnt.':'Kein Unter im Stich: die höchste Karte der ausgespielten Farbe gewinnt. Ober sind beim Wenz normale Farbkarten zwischen König und Neuner.'};},
  legal(rng){for(;;){const g={type:'sau',trump:2,called:lpPick(rng,[0,1,3]),player:1+Math.floor(rng()*3)},h=deal(rng),st=newState(h,g,1+Math.floor(rng()*3));
      if(st.holder<0||st.holder===g.player)continue;while(st.turn!==0)play(st,lpPick(rng,legal(st,st.turn)));
      const L=legal(st,0),H=sortHand(st.hands[0],g);if(L.length===H.length||L.length>H.length-2)continue;
      const lc=cat(st.trick[0].c,g);
      return{q:'Du bist dran. Welche Karte darfst du spielen? Tipp eine an.',trick:st.trick,opts:H.map(c=>({c})),ok:H.map((c,i)=>L.includes(c)?i:-1).filter(i=>i>=0),
        why:lc===4?'Trumpf wurde ausgespielt – wer Trumpf hat, muss Trumpf zugeben. Denk dran: Ober, Unter und Herz sind Trumpf.':`${SN[lc]} wurde ausgespielt – du musst ${SN[lc]} bedienen. Ober und Unter zählen dabei nicht als ${SN[lc]}, die sind Trumpf.`};}},
  augenStich(rng){const t=lpTrick(rng,{type:'wenz',trump:-1,player:0})||lpTrick(rng,{type:'wenz',trump:-1,player:0});const cs=t.cards.map(x=>x.c),v=cs.reduce((a,c)=>a+pts(c),0);
    const o=lpShuffle([...new Set([v,v+2,Math.max(0,v-3),v+10,Math.max(0,v-1)])].filter(x=>x!==v),rng).slice(0,3).concat(v).sort((a,b)=>a-b);
    return{q:'Wie viele Augen liegen in diesem Stich?',cards:cs,opts:o.map(x=>({t:String(x)})),ok:[o.indexOf(v)],why:cs.map(c=>pts(c)).join(' + ')+' = '+v+'. Sau 11, Zehner 10, König 4, Ober 3, Unter 2.'};},
  reicht(rng){const p=54+Math.floor(rng()*13);return{q:`Der Spieler und sein Partner haben am Ende ${p} Augen. Haben sie gewonnen?`,opts:[{t:'Ja'},{t:'Nein'}],ok:[p>=61?0:1],why:'Es gibt 120 Augen. Gewonnen hat der Spieler mit 61 oder mehr – bei 60 zu 60 gewinnen die Gegner.'};},
  schneider(rng){const p=24+Math.floor(rng()*14);return{q:`Die Gegner haben am Ende nur ${p} Augen. Sind sie Schneider?`,opts:[{t:'Ja, Schneider'},{t:'Nein, schneiderfrei'}],ok:[p<=30?0:1],why:'Schneider ist, wer 30 Augen oder weniger hat. Ab 31 ist man „frei“.'};},
  ruf(rng){for(;;){const h=sortHand(deal(rng)[0],LP_SAU),cl=callable(h);if(!cl.length&&rng()<0.7)continue;
      const opts=[0,1,3].map(s=>({t:SN[s]+'-Sau'})).concat({t:'Keine'}),ok=cl.length?cl.map(s=>[0,1,-1,2][s]):[3];
      return{q:'Das ist deine Hand. Welche Sau darfst du im Sauspiel rufen?',hand:h,opts,ok,
        why:'Rufen darfst du eine Sau, die du nicht selbst hast – und von ihrer Farbe musst du mindestens eine Karte haben (Ober und Unter zählen nicht, die sind Trumpf). Die Herz-Sau kann man nie rufen.'};}},
  wenzTrumpf(rng){const c=rng()<0.4?lpPick(rng,[4,12,20,28,3,11,19,27]):Math.floor(rng()*32),g={type:'wenz',trump:-1};
    return{q:'Ist diese Karte beim Wenz Trumpf?',cards:[c],opts:[{t:'Ja, Trumpf'},{t:'Nein'}],ok:[isTrump(c,g)?0:1],why:'Beim Wenz sind nur die vier Unter Trumpf. Ober und Herz sind ganz normale Farbkarten.'};},
  soloTrumpf(rng){const s=Math.floor(rng()*4),c=Math.floor(rng()*32),g={type:'solo',trump:s};
    return{q:`Jemand spielt ${SN[s]}-Solo. Ist diese Karte Trumpf?`,cards:[c],opts:[{t:'Ja, Trumpf'},{t:'Nein'}],ok:[isTrump(c,g)?0:1],why:`Beim ${SN[s]}-Solo sind alle Ober, alle Unter und alle ${SN[s]}-Karten Trumpf – Herz ist dann eine ganz normale Farbe${s===2?' (hier ist es ja Herz)':''}.`};},
};
const LP_NAMES=['Du','Sepp','Resi','Hias'];
function lpQuestions(n,salt){const L=LP[n-1],rng=mulberry32(hashStr(salt+':lern:'+n));const out=[];
  for(let i=0;i<L[3];i++){const t=L[2][i%L[2].length];out.push(LPQ[t](rng));}return lpShuffle(out,rng);}
function lpGame(n,salt){const L=LP[n-1],k=L[2],lim={sau:[11,14],'sau-partner':[0,99],wenz:[15,20],solo:[15,18]}[k];
  return Object.assign(findGame(salt+'-lern',String(n),k,lim[0],lim[1],k==='sau-partner'?1:0),{title:L[4]});}
function lpStars(n,wrong){const tot=LP[n-1][3],ok=tot-wrong;if(ok<Math.ceil(tot*2/3))return 0;return wrong===0?3:wrong<=(LP[n-1][1]==='boss'?2:1)?2:1;}
if(typeof module!=='undefined')module.exports={LP,LP_CH,LPQ,lpQuestions,lpGame,lpStars};
