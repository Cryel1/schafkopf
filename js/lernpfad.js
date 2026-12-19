// ===== Lernpfad für Anfänger =====
// Jedes Level: erst eine kurze Erklärung (Folien), dann Fragen oder ein echtes Spiel.
// Langsam ans Spiel heran: Trumpf → Stechen → Was darf ich spielen? → erstes Spiel
// (erst mit ausgegrauten Karten, dann ohne) → Wenz & Solo. Kein Leben-System, kein Warten.
// Der Weg führt von der Stube daheim über Biergarten, Kärwa und Wirtshaus bis ins Festzelt.
const LP_CH=[
  {t:'Das Blatt',ort:'Daheim in der Stube',sc:'stube',d:'Farben, Karten und was sie zählen.',snack:['g8','s5','s7','m1']},
  {t:'Trümpfe',ort:'Im Biergarten',sc:'garten',d:'Was Trumpf ist – und in welcher Reihenfolge.',snack:['s1','s2','s3','s4','s15','m2']},
  {t:'Stechen',ort:'Auf der Kärwa',sc:'kaerwa',d:'Welche Karte den Stich bekommt.',snack:['g1','g2','g3','g6']},
  {t:'Was darf ich spielen?',ort:'Am Stammtisch im Wirtshaus',sc:'wirt',d:'Bedienen, Trumpf zugeben, frei spielen.',snack:['s8','g4','g5','s6']},
  {t:'Dein erstes Spiel',ort:'Beim Schafkopfrennen',sc:'rennen',d:'Sauspiel – erst mit Hilfe, dann allein.',snack:['s9','m4','s10','m5','s12','m7']},
  {t:'Wenz & Solo',ort:'Im Festzelt',sc:'zelt',d:'Allein gegen drei – und dann bist du spielfähig.',snack:['g7','s11','s13','s14','m3','m8','m9']},
];
const LP_TRUMPS=[3,11,19,27,4,12,20,28,16,17,18,21,22,23];
// Namen am Tisch – stehen unter den Karten, wenn „Sprache“ an ist.
const LP_SPN={3:'der Alte',11:'der Blaue',19:'der Rote',27:'der Runde',0:'die Alte'};
const LP=[
  // ---------- Kapitel 1: Das Blatt ----------
  {c:0,k:'q',t:'Farben und Karten',qs:['suit','name'],n:5,les:[
    {h:'32 Karten, 4 Farben',x:'Schafkopf spielt man mit dem bayerischen Blatt. Es hat vier Farben: <b>Eichel, Gras, Herz und Schellen</b>. Hier siehst du von jeder Farbe die höchste Karte, die Sau.',cards:[0,8,16,24]},
    {h:'Acht Karten pro Farbe',x:'Jede Farbe hat acht Karten: <b>Sau, Zehner, König, Ober, Unter, Neuner, Achter, Siebener</b>. Ober und Unter erkennst du an den Zeichen O und U.',cards:[0,1,2,3,4,5,6,7]},
  ]},
  {c:0,k:'q',t:'Augen zählen',qs:['augen','augenStich'],n:5,les:[
    {h:'Augen',x:'Am Ende zählt man die „Augen“ in den eigenen Stichen: <b>Sau 11, Zehner 10, König 4, Ober 3, Unter 2</b>. Neuner, Achter und Siebener zählen nichts.',cards:[16,17,18,19,20,21]},
    {h:'61 gewinnt',x:'Zusammen sind es <b>120 Augen</b>. Wer spielt, braucht mit seinem Partner <b>61</b> – bei 60 zu 60 gewinnen die Gegner. Wer 30 oder weniger hat, ist „Schneider“.'},
  ]},
  // ---------- Kapitel 2: Trümpfe ----------
  {c:1,k:'q',t:'Was ist Trumpf?',qs:['trumpf'],n:6,les:[
    {h:'Trümpfe',x:'Im normalen Spiel, dem Sauspiel, sind <b>14 Karten Trumpf</b>: alle vier Ober, alle vier Unter und alle Herz-Karten. Ein Trumpf sticht jede andere Karte.',cards:LP_TRUMPS,sp:'Ober und Unter zusammen heißen am Tisch auch „die Herren“.'},
    {h:'Und der Rest?',x:'Alle anderen Karten sind „Farbe“: Eichel, Gras und Schellen – jeweils ohne Ober und Unter. Achtung: Der Eichel-Ober ist also kein Eichel, sondern Trumpf!',cards:[0,1,2,5,3]},
  ]},
  {c:1,k:'q',t:'Die Ober',qs:['higherO'],n:5,les:[
    {h:'Die Ober sind die höchsten Trümpfe',x:'Die Reihenfolge ist immer gleich: <b>Eichel-Ober, Gras-Ober, Herz-Ober, Schellen-Ober</b>. Merkhilfe: Eichel, Gras, Herz, Schellen – so geht die Reihenfolge bei allem.',cards:[3,11,19,27],sp:'Am Tisch heißen sie „der Alte“ (Eichel), „der Blaue“ (Gras), „der Rote“ (Herz) und „der Runde“ (Schellen).'},
  ]},
  {c:1,k:'q',t:'Die Unter',qs:['higherOU'],n:6,les:[
    {h:'Dann kommen die Unter',x:'Gleich nach den Obern kommen die Unter – in derselben Reihenfolge: <b>Eichel, Gras, Herz, Schellen</b>. Jeder Ober sticht jeden Unter.',cards:[4,12,20,28]},
  ]},
  {c:1,k:'q',t:'Die Herz-Trümpfe',qs:['higher','highest'],n:6,les:[
    {h:'Zum Schluss: Herz',x:'Nach den Untern kommen die übrigen Herz-Karten: <b>Herz-Sau, Herz-Zehner, Herz-König, Herz-Neuner, Herz-Achter, Herz-Siebener</b>. Das ist die ganze Trumpf-Reihe, von hoch nach niedrig:',cards:LP_TRUMPS},
  ]},
  {c:1,k:'boss',t:'Boss: Trumpf-Profi',qs:['trumpf','higher','highest'],n:8},
  // ---------- Kapitel 3: Stechen ----------
  {c:2,k:'q',t:'Wer sticht bei Farbe?',qs:['stichFarbe'],n:5,les:[
    {h:'Die ausgespielte Farbe zählt',x:'Wird eine Farbe ausgespielt und keiner gibt Trumpf, gewinnt die <b>höchste Karte dieser Farbe</b>: Sau, Zehner, König, Neuner, Achter, Siebener. Eine Karte einer anderen Farbe kann nie stechen – auch keine Sau.',cards:[8,9,10,13,14,15]},
    {h:'Und so geht’s hier',x:'Es liegen vier Karten, die erste wurde ausgespielt. <b>Tipp die Karte an, die den Stich bekommt.</b>'},
  ]},
  {c:2,k:'q',t:'Trumpf sticht Farbe',qs:['stichMix'],n:6,les:[
    {h:'Trumpf schlägt alles',x:'Liegt im Stich ein Trumpf, gewinnt der Trumpf – egal wie hoch die Farbkarten sind. Hier sticht der Herz-Siebener die Eichel-Sau. Liegen mehrere Trümpfe, gewinnt der <b>höchste Trumpf</b>.',cards:[0,23]},
  ]},
  {c:2,k:'boss',t:'Boss: Stich-Meister',qs:['stichFarbe','stichMix','highest'],n:8},
  // ---------- Kapitel 4: Was darf ich spielen? ----------
  {c:3,k:'q',t:'Farbe bedienen',qs:['legalFarbe'],n:5,les:[
    {h:'Bedienen',x:'Wird eine Farbe ausgespielt, <b>musst du diese Farbe spielen</b>, wenn du eine hast. Das heißt „bedienen“. Vorsicht: Ober und Unter gehören nicht zu ihrer Farbe, die sind Trumpf.'},
  ]},
  {c:3,k:'q',t:'Trumpf zugeben',qs:['legalTrumpf'],n:5,les:[
    {h:'Trumpf ist gefragt',x:'Wird Trumpf ausgespielt, <b>musst du Trumpf zugeben</b>, wenn du einen hast – einen Ober, einen Unter oder eine Herz-Karte.',cards:[11,20,17]},
  ]},
  {c:3,k:'q',t:'Frei spielen',qs:['frei'],n:6,les:[
    {h:'Wenn du nicht bedienen kannst',x:'Hast du die gefragte Farbe (oder Trumpf) nicht, bist du <b>frei</b>: Du darfst jede Karte spielen. Du kannst mit Trumpf stechen – oder eine Karte abwerfen.',sp:'Gibst du deinem Partner dabei Sau oder Zehner mit in seinen Stich, sagt man „schmieren“.'},
  ]},
  {c:3,k:'boss',t:'Boss: Regelfest',qs:['legalFarbe','legalTrumpf','frei','stichMix'],n:8},
  // ---------- Kapitel 5: Dein erstes Spiel ----------
  {c:4,k:'q',t:'Das Sauspiel',qs:['ruf'],n:5,les:[
    {h:'So geht ein Sauspiel',x:'Wer ein gutes Blatt hat, sagt „I dad spuin“ und <b>ruft eine Sau</b>. Wer diese Sau hat, ist sein geheimer Partner – das kommt erst raus, wenn die Sau fällt. Zusammen brauchen die beiden 61 Augen.'},
    {h:'Welche Sau darf man rufen?',x:'Nur eine Sau, die du <b>selbst nicht hast</b> – und von deren Farbe du <b>mindestens eine Karte</b> hast (Ober und Unter zählen nicht). Die Herz-Sau kann man nie rufen, Herz ist ja Trumpf.',cards:[0,8,24]},
  ]},
  {c:4,k:'game',t:'Spiel mit – mit Hilfe',game:'sau-partner',grey:true,les:[
    {h:'Jetzt wird gespielt!',x:'Ein anderer spielt ein Sauspiel – und <b>du hast die gerufene Sau</b>. Ihr spielt zusammen. Die Karten, die du gerade nicht spielen darfst, sind <b>ausgegraut</b>. Wenn du nicht weiterweißt: Tipp-Knopf.'},
  ]},
  {c:4,k:'game',t:'Dein erstes Sauspiel',game:'sau',grey:true,les:[
    {h:'Du spielst!',x:'Diesmal hast du das Spiel angesagt und eine Sau gerufen. Wieder sind die Karten ausgegraut, die du nicht spielen darfst. Tipp: Mit vielen Trümpfen zuerst Trumpf spielen – dann haben die Gegner bald keinen mehr.'},
  ]},
  {c:4,k:'game',t:'Ohne Ausgrauen',game:'sau',les:[
    {h:'Jetzt ohne Hilfe beim Bedienen',x:'Ab jetzt ist <b>nichts mehr ausgegraut</b> – du überlegst selber, was du spielen darfst. Spielst du eine falsche Karte, erklärt dir der Trainer warum. Tipps gibt’s weiter.'},
  ]},
  {c:4,k:'boss',t:'Boss: Sauspiel gewinnen',game:'sau'},
  // ---------- Kapitel 6: Wenz & Solo ----------
  {c:5,k:'q',t:'Der Wenz',qs:['wenzTrumpf','stichWenz'],n:6,les:[
    {h:'Beim Wenz sind nur die Unter Trumpf',x:'Beim Wenz spielst du allein gegen drei. <b>Nur die vier Unter sind Trumpf</b> (Eichel, Gras, Herz, Schellen). Ober und Herz sind ganz normale Farbkarten.',cards:[4,12,20,28]},
    {h:'Die Reihenfolge in der Farbe',x:'Beim Wenz gehört der Ober zu seiner Farbe: <b>Sau, Zehner, König, Ober, Neuner, Achter, Siebener</b>.',cards:[8,9,10,11,13,14,15]},
  ]},
  {c:5,k:'game',t:'Dein erster Wenz',game:'wenz',les:[
    {h:'Wenz spielen',x:'Du spielst allein und brauchst 61 Augen. Mit den Untern holst du dir die Stiche, mit den Säuen die Augen.'},
  ]},
  {c:5,k:'q',t:'Das Solo',qs:['soloTrumpf'],n:6,les:[
    {h:'Solo: du wählst den Trumpf',x:'Beim Solo spielst du auch allein. Trumpf sind <b>alle Ober, alle Unter und die Farbe, die du ansagst</b> – zum Beispiel beim Eichel-Solo alle Eichel. Herz ist dann eine normale Farbe.',cards:[3,11,19,27,4,12,20,28,0,1,2,5,6,7]},
  ]},
  {c:5,k:'game',t:'Dein erstes Solo',game:'solo',les:[
    {h:'Solo spielen',x:'Allein gegen drei, 61 Augen. Mit vielen Trümpfen: Trumpf spielen, bis die Gegner keinen mehr haben.'},
  ]},
  {c:5,k:'boss',t:'Finale: Spielfähig?',qs:['trumpf','highest','stichMix','legalFarbe','legalTrumpf','frei','augenStich','ruf','wenzTrumpf','soloTrumpf'],n:10},
];
const LP_SAU={type:'sau',trump:2,called:0,player:0};
const LP_NAMES=['Du','Sepp','Resi','Hias'];
const lpPick=(rng,a)=>a[Math.floor(rng()*a.length)];
function lpShuffle(a,rng){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const lpOrder='Reihenfolge: Eichel-, Gras-, Herz-, Schellen-Ober, dann die Unter genauso, dann Herz-Sau, -Zehner, -König, -Neuner, -Achter, -Siebener.';
// Ein Stich nach den Regeln: alle spielen zufällige erlaubte Karten.
function lpTrick(rng,g){for(;;){const h=deal(rng),st=newState(h,g,Math.floor(rng()*4));
  if(g.type==='sau'&&(st.holder<0||st.holder===g.player))continue;
  for(let i=0;i<4;i++)play(st,lpPick(rng,legal(st,st.turn)));
  return st.tricks[0];}}
// Situation: die anderen spielen aus, bis du dran bist.
function lpSituation(rng,want){for(;;){const g={type:'sau',trump:2,called:lpPick(rng,[0,1,3]),player:1+Math.floor(rng()*3)},st=newState(deal(rng),g,1+Math.floor(rng()*3));
    if(st.holder<0||st.holder===g.player)continue;while(st.turn!==0)play(st,lpPick(rng,legal(st,st.turn)));
    const L=legal(st,0),H=sortHand(st.hands[0],g),lc=cat(st.trick[0].c,g);if(want(L,H,lc,st))return{st,g,L,H,lc};}}
function lpStichQ(t,q,why){return{q,opts:t.cards.map((x,i)=>({c:x.c,lab:LP_NAMES[x.s]+(i?'':' · spielt aus')})),ok:[t.cards.findIndex(x=>x.s===t.winner)],why};}
function lpStichWhy(t,g){const w=t.cards.find(x=>x.s===t.winner).c,lc=t.cards[0].c;
  if(t.cards.some(x=>isTrump(x.c,g)))return `${cardName(w)} ist der höchste Trumpf im Stich – der gewinnt.`;
  return `Kein Trumpf im Stich. Ausgespielt wurde ${SN[lc>>3]} – die höchste ${SN[lc>>3]}-Karte gewinnt: ${cardName(w)}.`;}
function lpHigher(rng,pool,n,q){const a=lpShuffle(pool,rng).slice(0,n);let b=0;for(let i=1;i<n;i++)if(beats(a[i],a[b],LP_SAU))b=i;return{q,opts:a.map(c=>({c})),ok:[b],why:lpOrder};}
const lpOkIdx=(H,L)=>H.map((c,i)=>L.includes(c)?i:-1).filter(i=>i>=0);
const LPQ={
  suit(rng){const c=Math.floor(rng()*32);return{q:'Welche Farbe hat diese Karte?',cards:[c],opts:SN.map(t=>({t})),ok:[c>>3],why:`Das ist ${cardName(c)}.`};},
  name(rng){const c=Math.floor(rng()*32),s=c>>3,r=c&7;
    const alt=lpShuffle([0,1,2,3,4,5,6,7].filter(x=>x!==r),rng).slice(0,3).map(x=>s*8+x),o=lpShuffle([c,...alt],rng);
    return{q:'Wie heißt diese Karte?',cards:[c],opts:o.map(x=>({t:cardName(x)})),ok:[o.indexOf(c)],why:r===0?'Das Ass heißt beim Schafkopf „Sau“.':r===3?'Ober: Zeichen O.':r===4?'Unter: Zeichen U.':`Das ist ${cardName(c)}.`};},
  augen(rng){const c=Math.floor(rng()*32),v=PTS[c&7],o=lpShuffle([11,10,4,3,2,0].filter(x=>x!==v),rng).slice(0,3).concat(v).sort((a,b)=>b-a);
    return{q:`Wie viele Augen zählt ${cardName(c)}?`,cards:[c],opts:o.map(x=>({t:String(x)})),ok:[o.indexOf(v)],why:'Sau 11, Zehner 10, König 4, Ober 3, Unter 2 – Neuner, Achter, Siebener zählen nichts.'};},
  augenStich(rng){const t=lpTrick(rng,{type:'wenz',trump:-1,player:0}),cs=t.cards.map(x=>x.c),v=cs.reduce((a,c)=>a+pts(c),0);
    const o=lpShuffle([...new Set([v+2,Math.max(0,v-3),v+10,Math.max(0,v-1),v+4])].filter(x=>x!==v),rng).slice(0,3).concat(v).sort((a,b)=>a-b);
    return{q:'Wie viele Augen liegen in diesem Stich?',cards:cs,opts:o.map(x=>({t:String(x)})),ok:[o.indexOf(v)],why:cs.map(c=>pts(c)).join(' + ')+' = '+v+'.'};},
  trumpf(rng){const c=rng()<0.35?lpPick(rng,[3,11,27,4,12,28,0,8,24]):Math.floor(rng()*32),y=isTrump(c,LP_SAU);
    return{q:'Ist diese Karte im Sauspiel Trumpf?',cards:[c],opts:[{t:'Ja, Trumpf'},{t:'Nein, Farbe'}],ok:[y?0:1],why:(c&7)===3||(c&7)===4?'Alle Ober und Unter sind Trumpf – egal welche Farbe.':(c>>3)===2?'Alle Herz-Karten sind Trumpf.':'Eichel, Gras und Schellen sind Farbe (nur ihre Ober und Unter sind Trumpf).'};},
  higherO(rng){return lpHigher(rng,[3,11,19,27],2,'Welcher Ober sticht höher? Tipp drauf.');},
  higherOU(rng){return lpHigher(rng,[3,11,19,27,4,12,20,28],2,'Welcher Trumpf sticht höher? Tipp drauf.');},
  higher(rng){return lpHigher(rng,LP_TRUMPS,2,'Welcher Trumpf sticht höher? Tipp drauf.');},
  highest(rng){return lpHigher(rng,LP_TRUMPS,4,'Welcher Trumpf ist der höchste? Tipp drauf.');},
  stichFarbe(rng){for(;;){const g={type:'sau',trump:2,called:lpPick(rng,[0,1,3]),player:0},t=lpTrick(rng,g);if(t.cards.some(x=>isTrump(x.c,g)))continue;
      return lpStichQ(t,`${LP_NAMES[t.cards[0].s]} spielt ${SN[t.cards[0].c>>3]} aus. Welche Karte bekommt den Stich? Tipp drauf.`,lpStichWhy(t,g));}},
  stichMix(rng){for(;;){const g={type:'sau',trump:2,called:lpPick(rng,[0,1,3]),player:0},t=lpTrick(rng,g);if(!t.cards.some(x=>isTrump(x.c,g))&&rng()<0.7)continue;
      return lpStichQ(t,'Welche Karte bekommt den Stich? Tipp drauf.',lpStichWhy(t,g));}},
  stichWenz(rng){const g={type:'wenz',trump:-1,player:0},t=lpTrick(rng,g),tr=t.cards.some(x=>isTrump(x.c,g));
    return lpStichQ(t,'Beim Wenz: Welche Karte bekommt den Stich? Tipp drauf.',tr?'Beim Wenz sind nur die Unter Trumpf – der höchste Unter gewinnt.':'Kein Unter im Stich: die höchste Karte der ausgespielten Farbe gewinnt. Der Ober steht beim Wenz zwischen König und Neuner.');},
  legalFarbe(rng){const s=lpSituation(rng,(L,H,lc)=>lc!==4&&L.length<H.length-1);
    return{q:`${SN[s.lc]} wurde ausgespielt. Welche Karte darfst du spielen? Tipp eine an.`,trick:s.st.trick,opts:s.H.map(c=>({c})),ok:lpOkIdx(s.H,s.L),
      why:`Du hast ${SN[s.lc]}, also musst du ${SN[s.lc]} bedienen. Ober und Unter zählen nicht als ${SN[s.lc]}, die sind Trumpf.`};},
  legalTrumpf(rng){const s=lpSituation(rng,(L,H,lc)=>lc===4&&L.length<H.length-1);
    return{q:'Trumpf wurde ausgespielt. Welche Karte darfst du spielen? Tipp eine an.',trick:s.st.trick,opts:s.H.map(c=>({c})),ok:lpOkIdx(s.H,s.L),
      why:'Trumpf ist gefragt – du musst Trumpf zugeben: einen Ober, einen Unter oder eine Herz-Karte.'};},
  frei(rng){const yes=rng()<0.5,s=lpSituation(rng,(L,H,lc,st)=>yes?!H.some(c=>cat(c,st.game)===lc):L.length<H.length),what=s.lc===4?'Trumpf':SN[s.lc];
    return{q:`${what} wurde ausgespielt. Darfst du jede deiner Karten spielen?`,trick:s.st.trick,hand:s.H,opts:[{t:'Ja, ich bin frei'},{t:'Nein, ich muss bedienen'}],ok:[yes?0:1],
      why:yes?`Du hast kein${s.lc===4?'en Trumpf':' '+what} – also bist du frei und darfst jede Karte spielen.`:`Du hast ${what} auf der Hand – also musst du ${s.lc===4?'Trumpf zugeben':'bedienen'}.`};},
  ruf(rng){for(;;){const h=sortHand(deal(rng)[0],LP_SAU),cl=callable(h);if(!cl.length&&rng()<0.7)continue;
      const opts=[0,1,3].map(s=>({t:SN[s]+'-Sau'})).concat({t:'Keine'}),ok=cl.length?cl.map(s=>[0,1,-1,2][s]):[3];
      return{q:'Das ist deine Hand. Welche Säue darfst du rufen? Tipp alle an, die gehen – dann „Prüfen“.',hand:h,opts,ok,multi:true,
        why:cl.length?`Rufen darfst du: ${cl.map(s=>SN[s]+'-Sau').join(', ')}. Die Sau darfst du nicht selbst haben, und von ihrer Farbe brauchst du eine Karte (ohne Ober und Unter).`:'Keine Sau geht: Entweder hast du die Sau selbst, oder dir fehlt die Farbe (Ober und Unter zählen nicht).'};}},
  wenzTrumpf(rng){const c=rng()<0.5?lpPick(rng,[4,12,20,28,3,11,19,27,16,17]):Math.floor(rng()*32),g={type:'wenz',trump:-1};
    return{q:'Ist diese Karte beim Wenz Trumpf?',cards:[c],opts:[{t:'Ja, Trumpf'},{t:'Nein'}],ok:[isTrump(c,g)?0:1],why:'Beim Wenz sind nur die vier Unter Trumpf. Ober und Herz sind ganz normale Farbkarten.'};},
  soloTrumpf(rng){const s=Math.floor(rng()*4),c=rng()<0.4?lpPick(rng,[s*8,s*8+1,16,17,3,20]):Math.floor(rng()*32),g={type:'solo',trump:s};
    return{q:`Jemand spielt ${SN[s]}-Solo. Ist diese Karte Trumpf?`,cards:[c],opts:[{t:'Ja, Trumpf'},{t:'Nein'}],ok:[isTrump(c,g)?0:1],why:`Beim ${SN[s]}-Solo sind alle Ober, alle Unter und alle ${SN[s]}-Karten Trumpf.${s!==2?' Herz ist dann eine normale Farbe.':''}`};},
};
function lpQuestions(n,salt){const L=LP[n-1],rng=mulberry32(hashStr(salt+':lern2:'+n));const out=[];
  for(let i=0;i<L.n;i++)out.push(LPQ[L.qs[i%L.qs.length]](rng));return lpShuffle(out,rng);}
function lpGame(n,salt){const L=LP[n-1],k=L.game,lim={sau:[11,14],'sau-partner':[0,99],wenz:[15,20],solo:[15,18]}[k];
  return Object.assign(findGame(salt+'-lern2',String(n),k,lim[0],lim[1],k==='sau-partner'?1:0),{title:L.t});}
function lpStars(n,wrong){const tot=LP[n-1].n,ok=tot-wrong;if(ok<Math.ceil(tot*2/3))return 0;return wrong===0?3:wrong<=(LP[n-1].k==='boss'?2:1)?2:1;}
// Bildchen für die Stationen (einfaches SVG im Wirtshaus-Stil)
const LP_SCENE={
  stube:'<rect x="0" y="70" width="240" height="50" fill="#6b4a2e"/><rect x="60" y="62" width="120" height="10" rx="3" fill="#8a5f3a"/><rect x="70" y="72" width="8" height="40" fill="#5a3d24"/><rect x="162" y="72" width="8" height="40" fill="#5a3d24"/><rect x="98" y="46" width="18" height="26" rx="2" fill="#fbf7ef" transform="rotate(-12 107 59)"/><rect x="118" y="46" width="18" height="26" rx="2" fill="#fbf7ef" transform="rotate(10 127 59)"/><rect x="20" y="14" width="44" height="34" fill="#cfe3f5" stroke="#5a3d24" stroke-width="4"/><path d="M42 14v34M20 31h44" stroke="#5a3d24" stroke-width="3"/><circle cx="200" cy="30" r="14" fill="#f3ecdf" stroke="#5a3d24" stroke-width="3"/><path d="M200 22v8l6 4" stroke="#5a3d24" stroke-width="2" fill="none"/>',
  garten:'<rect x="0" y="80" width="240" height="40" fill="#5c8a3a"/><rect x="34" y="40" width="10" height="50" fill="#6b4a2e"/><circle cx="39" cy="34" r="26" fill="#3f7d4a"/><circle cx="200" cy="40" r="22" fill="#3f7d4a"/><rect x="196" y="56" width="8" height="34" fill="#6b4a2e"/><rect x="80" y="70" width="90" height="8" fill="#8a5f3a"/><rect x="88" y="78" width="6" height="22" fill="#6b4a2e"/><rect x="156" y="78" width="6" height="22" fill="#6b4a2e"/><rect x="104" y="48" width="16" height="22" rx="2" fill="#f5c542" stroke="#fff" stroke-width="2"/><path d="M120 54h5v10h-5" stroke="#fff" stroke-width="2" fill="none"/><rect x="104" y="44" width="16" height="6" rx="3" fill="#fff"/><rect x="132" y="48" width="16" height="22" rx="2" fill="#f5c542" stroke="#fff" stroke-width="2"/><rect x="132" y="44" width="16" height="6" rx="3" fill="#fff"/>',
  kaerwa:'<rect x="0" y="90" width="240" height="30" fill="#5c8a3a"/><rect x="116" y="8" width="8" height="90" fill="#e9dfc8"/><path d="M120 8l-10 18h20z" fill="#3f7d4a"/><circle cx="120" cy="34" r="12" fill="none" stroke="#3f7d4a" stroke-width="4"/><path d="M120 46l-60 30M120 46l60 30" stroke="#2c6db5" stroke-width="2"/><path d="M70 71l6 8M84 64l6 8M156 64l-6 8M170 71l-6 8" stroke="#fff" stroke-width="4"/><path d="M60 76l4 10M180 76l-4 10" stroke="#2c6db5" stroke-width="4"/><path d="M20 90l14-30 14 30zM196 90l14-30 14 30z" fill="#c0392b"/><path d="M20 90l14-30 14 30M196 90l14-30 14 30" stroke="#fff" stroke-width="2" fill="none"/>',
  wirt:'<rect x="40" y="40" width="160" height="70" fill="#f3ecdf"/><path d="M30 44l90-34 90 34z" fill="#8a3b2a"/><rect x="104" y="72" width="32" height="38" rx="14" fill="#6b4a2e"/><rect x="56" y="58" width="28" height="24" fill="#cfe3f5" stroke="#6b4a2e" stroke-width="3"/><rect x="156" y="58" width="28" height="24" fill="#cfe3f5" stroke="#6b4a2e" stroke-width="3"/><rect x="84" y="28" width="72" height="16" rx="3" fill="#3a2718"/><text x="120" y="40" font-size="11" text-anchor="middle" fill="#f5c542" font-family="Vollkorn,serif" font-weight="800">WIRTSHAUS</text><rect x="0" y="108" width="240" height="12" fill="#6b4a2e"/>',
  rennen:'<rect x="0" y="86" width="240" height="34" fill="#1f6b45"/><rect x="30" y="20" width="180" height="20" rx="4" fill="#fbf7ef" stroke="#2c6db5" stroke-width="3"/><text x="120" y="35" font-size="12" text-anchor="middle" fill="#2c6db5" font-family="Vollkorn,serif" font-weight="800">SCHAFKOPFRENNEN</text><rect x="70" y="60" width="100" height="10" fill="#8a5f3a"/><circle cx="70" cy="56" r="8" fill="#f3d2b0"/><circle cx="170" cy="56" r="8" fill="#f3d2b0"/><circle cx="100" cy="52" r="8" fill="#f3d2b0"/><circle cx="140" cy="52" r="8" fill="#f3d2b0"/><rect x="62" y="64" width="16" height="22" fill="#2c6db5"/><rect x="162" y="64" width="16" height="22" fill="#c0392b"/>',
  zelt:'<path d="M10 100L40 30h160l30 70z" fill="#fff"/><path d="M40 30l20 70M80 30l10 70M120 30v70M160 30l-10 70M200 30l-20 70" stroke="#2c6db5" stroke-width="10" opacity=".85"/><path d="M40 30h160" stroke="#c98a12" stroke-width="4"/><path d="M120 6v24" stroke="#6b4a2e" stroke-width="3"/><path d="M120 6l20 6-20 6z" fill="#2c6db5"/><rect x="0" y="100" width="240" height="20" fill="#5c8a3a"/><path d="M100 76h40v24h-40z" fill="#3a2718"/><circle cx="120" cy="60" r="10" fill="#f5c542"/>',
};
if(typeof module!=='undefined')module.exports={LP,LP_CH,LPQ,lpQuestions,lpGame,lpStars};
// ---------- Deko für die Level-Karte ----------
// Jede Station: Hintergrund per CSS, Deko-Bildchen links/rechts vom Weg (x in %, y in Anteil der Höhe, w in px).
const LP_ART={
  baum:['0 0 60 80','<rect x="26" y="44" width="8" height="34" fill="#6b4a2e"/><circle cx="30" cy="30" r="24" fill="#3f7d4a"/><circle cx="18" cy="38" r="14" fill="#4a8d54"/><circle cx="42" cy="36" r="15" fill="#357044"/><circle cx="24" cy="20" r="3" fill="#f3f0e0"/><circle cx="38" cy="26" r="3" fill="#f3f0e0"/><circle cx="30" cy="40" r="3" fill="#f3f0e0"/>'],
  tisch:['0 0 80 50','<rect x="4" y="22" width="72" height="7" rx="2" fill="#8a5f3a"/><rect x="10" y="29" width="5" height="20" fill="#6b4a2e"/><rect x="65" y="29" width="5" height="20" fill="#6b4a2e"/><rect x="0" y="36" width="80" height="4" fill="#7a5232"/><rect x="20" y="6" width="11" height="16" rx="2" fill="#f5c542" stroke="#fff" stroke-width="1.5"/><rect x="20" y="3" width="11" height="5" rx="2.5" fill="#fff"/><rect x="46" y="6" width="11" height="16" rx="2" fill="#f5c542" stroke="#fff" stroke-width="1.5"/><rect x="46" y="3" width="11" height="5" rx="2.5" fill="#fff"/>'],
  mass:['0 0 40 50','<rect x="6" y="12" width="22" height="34" rx="3" fill="#f5c542" stroke="#fff" stroke-width="2.5"/><path d="M28 20h6a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-6" stroke="#fff" stroke-width="3" fill="none"/><ellipse cx="17" cy="12" rx="13" ry="7" fill="#fff"/><circle cx="10" cy="9" r="5" fill="#fff"/><circle cx="23" cy="8" r="5" fill="#fff"/>'],
  brezn:['0 0 50 40','<path d="M25 34c-14 0-22-8-20-17 2-8 12-11 18-4l6 9c4 6 14 4 15-3 1-6-5-10-11-7-6 3-14 13-22 16M25 34c8 0 13-3 16-8" stroke="#a5652e" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="14" cy="20" r="1.3" fill="#fff"/><circle cx="34" cy="16" r="1.3" fill="#fff"/><circle cx="26" cy="30" r="1.3" fill="#fff"/>'],
  fenster:['0 0 50 60','<rect x="3" y="3" width="44" height="54" rx="3" fill="#cfe3f5" stroke="#4d3624" stroke-width="5"/><path d="M25 3v54M3 28h44" stroke="#4d3624" stroke-width="4"/><path d="M8 8l10 0-10 14z" fill="#fff" opacity=".6"/><rect x="0" y="54" width="50" height="6" fill="#4d3624"/><circle cx="14" cy="50" r="5" fill="#c0392b"/><circle cx="36" cy="50" r="5" fill="#c0392b"/>'],
  uhr:['0 0 40 70','<rect x="8" y="2" width="24" height="64" rx="4" fill="#6b4a2e"/><circle cx="20" cy="18" r="10" fill="#fbf7ef" stroke="#3a2718" stroke-width="2"/><path d="M20 12v6l4 3" stroke="#3a2718" stroke-width="2" fill="none"/><path d="M20 30v20" stroke="#c98a12" stroke-width="2"/><circle cx="20" cy="52" r="5" fill="#c98a12"/>'],
  ofen:['0 0 60 80','<rect x="6" y="10" width="48" height="62" rx="4" fill="#2e7d6b"/><path d="M6 26h48M6 42h48M6 58h48M22 10v62M38 10v62" stroke="#1f5c4f" stroke-width="2"/><rect x="0" y="70" width="60" height="8" fill="#4d3624"/><rect x="2" y="4" width="56" height="8" rx="2" fill="#256858"/>'],
  geweih:['0 0 70 50','<ellipse cx="35" cy="40" rx="10" ry="8" fill="#8a5f3a"/><path d="M30 36C20 30 12 20 10 6M14 22l-10-4M12 14l-8-8M40 36c10-6 18-16 20-30M56 22l10-4M58 14l8-8" stroke="#e9dcc0" stroke-width="4" fill="none" stroke-linecap="round"/>'],
  lampe:['0 0 40 70','<path d="M20 0v34" stroke="#2a1a10" stroke-width="2"/><path d="M6 50l6-16h16l6 16z" fill="#c98a12"/><ellipse cx="20" cy="52" rx="10" ry="4" fill="#ffe9a8"/><circle cx="20" cy="60" r="14" fill="#ffe9a8" opacity=".25"/>'],
  schild:['0 0 70 40','<rect x="2" y="6" width="66" height="28" rx="4" fill="#3a2718" stroke="#c98a12" stroke-width="2"/><text x="35" y="25" font-size="11" text-anchor="middle" fill="#f5c542" font-family="Vollkorn,serif" font-weight="800">Stammtisch</text>'],
  maibaum:['0 0 50 200','<rect x="22" y="10" width="6" height="190" fill="url(#lpmb)"/><defs><pattern id="lpmb" width="6" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="6" height="8" fill="#fff"/><rect y="8" width="6" height="8" fill="#2c6db5"/></pattern></defs><path d="M25 0l-8 14h16z" fill="#3f7d4a"/><circle cx="25" cy="26" r="11" fill="none" stroke="#3f7d4a" stroke-width="4"/><rect x="4" y="60" width="42" height="8" rx="2" fill="#fbf7ef" stroke="#2c6db5" stroke-width="2"/><rect x="4" y="100" width="42" height="8" rx="2" fill="#fbf7ef" stroke="#2c6db5" stroke-width="2"/><rect x="4" y="140" width="42" height="8" rx="2" fill="#fbf7ef" stroke="#2c6db5" stroke-width="2"/>'],
  karussell:['0 0 90 90','<path d="M45 6l38 20H7z" fill="#c0392b"/><path d="M7 26h76" stroke="#f5c542" stroke-width="3"/><rect x="42" y="26" width="6" height="60" fill="#e9dfc8"/><path d="M12 26l-6 36M30 26l-4 40M60 26l4 40M78 26l6 36" stroke="#888" stroke-width="1"/><rect x="0" y="60" width="12" height="7" rx="2" fill="#2c6db5"/><rect x="20" y="64" width="12" height="7" rx="2" fill="#f5c542"/><rect x="58" y="64" width="12" height="7" rx="2" fill="#3f7d4a"/><rect x="78" y="60" width="12" height="7" rx="2" fill="#c0392b"/><circle cx="45" cy="6" r="4" fill="#f5c542"/>'],
  herz:['0 0 50 54','<path d="M25 4v6" stroke="#2c6db5" stroke-width="2"/><path d="M25 50S4 36 4 22C4 14 10 10 16 10c4 0 7 2 9 5 2-3 5-5 9-5 6 0 12 4 12 12 0 14-21 28-21 28z" fill="#a5652e"/><path d="M25 45S9 34 9 23c0-5 4-8 8-8 3 0 6 2 8 5 2-3 5-5 8-5 4 0 8 3 8 8 0 11-16 22-16 22z" fill="#c0392b"/><text x="25" y="32" font-size="7" text-anchor="middle" fill="#fff" font-family="Source Sans 3,sans-serif" font-weight="700">Servus</text>'],
  pokal:['0 0 50 70','<path d="M12 6h26v14c0 10-6 18-13 18S12 30 12 20z" fill="#e9a91c"/><path d="M12 10H4c0 10 4 14 10 14M38 10h8c0 10-4 14-10 14" stroke="#e9a91c" stroke-width="3" fill="none"/><rect x="21" y="38" width="8" height="14" fill="#c98a12"/><rect x="12" y="52" width="26" height="8" rx="2" fill="#c98a12"/><rect x="8" y="60" width="34" height="8" rx="2" fill="#3a2718"/><path d="M19 12l4 2" stroke="#fff6dd" stroke-width="3"/>'],
  fahne:['0 0 50 90','<rect x="4" y="0" width="3" height="90" fill="#6b4a2e"/><path d="M7 4h38v40l-19-8-19 8z" fill="url(#lprau)"/><defs><pattern id="lprau" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#fff"/><rect width="5" height="5" fill="#2c6db5"/><rect x="5" y="5" width="5" height="5" fill="#2c6db5"/></pattern></defs>'],
  spieltisch:['0 0 90 60','<ellipse cx="45" cy="34" rx="40" ry="14" fill="#1f6b45" stroke="#6b4a2e" stroke-width="4"/><rect x="34" y="26" width="9" height="13" rx="1.5" fill="#fbf7ef" transform="rotate(-15 38 32)"/><rect x="46" y="26" width="9" height="13" rx="1.5" fill="#fbf7ef" transform="rotate(12 50 32)"/><circle cx="8" cy="20" r="7" fill="#f3d2b0"/><circle cx="82" cy="20" r="7" fill="#f3d2b0"/><circle cx="45" cy="12" r="7" fill="#f3d2b0"/><rect x="2" y="26" width="12" height="16" rx="3" fill="#2c6db5"/><rect x="76" y="26" width="12" height="16" rx="3" fill="#c0392b"/><rect x="39" y="0" width="12" height="6" rx="3" fill="#3f7d4a"/>'],
  bank:['0 0 100 40','<rect x="0" y="10" width="100" height="8" rx="2" fill="#a37446"/><rect x="0" y="24" width="100" height="5" rx="2" fill="#8a5f3a"/><rect x="8" y="18" width="5" height="22" fill="#6b4a2e"/><rect x="87" y="18" width="5" height="22" fill="#6b4a2e"/>'],
  gstanzl:['0 0 60 60','<circle cx="30" cy="30" r="26" fill="#fff6dd" stroke="#c98a12" stroke-width="3"/><path d="M18 34c4 8 20 8 24 0" stroke="#3a2718" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="22" cy="24" r="3" fill="#3a2718"/><circle cx="38" cy="24" r="3" fill="#3a2718"/>'],
};
// Girlanden quer über die ganze Breite (Rauten-Wimpel bzw. Lichterkette)
const LP_GIRL={
  wimpel:'<svg class="lpgirl" viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q200 30 400 4" stroke="#6b4a2e" stroke-width="1.5" fill="none"/>'+Array.from({length:16},(_,i)=>{const x=i*25+6,y=4+26*(1-Math.pow((x+6-200)/200,2))*0.5;return `<path d="M${x} ${y}l12 0-6 13z" fill="${i%2?'#2c6db5':'#fff'}" stroke="#2c6db5" stroke-width=".6"/>`;}).join('')+'</svg>',
  lichter:'<svg class="lpgirl" viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q200 34 400 4" stroke="#3a2718" stroke-width="1.5" fill="none"/>'+Array.from({length:14},(_,i)=>{const x=i*29+12,y=6+30*(1-Math.pow((x-200)/200,2))*0.5;return `<circle cx="${x}" cy="${y}" r="4" fill="${['#ffe08a','#ff9a7a','#9fd7ff'][i%3]}"/>`;}).join('')+'</svg>',
};
const LP_DECO={
  stube:{deco:[['fenster',6,.12,64],['uhr',88,.2,46],['ofen',84,.62,70],['lampe',22,.04,40]],girl:[]},
  garten:{deco:[['baum',4,.08,84],['baum',86,.3,90],['tisch',78,.66,92],['mass',10,.58,44],['brezn',16,.82,50],['baum',2,.4,70]],girl:[]},
  kaerwa:{deco:[['maibaum',86,.06,56],['karussell',4,.36,96],['herz',16,.72,52],['herz',82,.78,48]],girl:[['wimpel',.1],['lichter',.55]]},
  wirt:{deco:[['geweih',10,.08,76],['lampe',80,.02,42],['lampe',20,.42,42],['schild',78,.46,84],['spieltisch',6,.7,96]],girl:[]},
  rennen:{deco:[['pokal',8,.1,56],['fahne',88,.08,48],['spieltisch',78,.44,100],['spieltisch',4,.56,100],['fahne',4,.86,44]],girl:[['wimpel',.3]]},
  zelt:{deco:[['bank',2,.32,110],['bank',80,.58,110],['mass',88,.3,42],['brezn',8,.66,52],['gstanzl',84,.84,56],['mass',14,.86,40]],girl:[['wimpel',.04],['lichter',.4]]},
};
function lpArt(k,w){const a=LP_ART[k];return `<svg viewBox="${a[0]}" width="${w}" aria-hidden="true">${a[1]}</svg>`;}
