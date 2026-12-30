/* Kurzes Blatt im Lernpfad (Schalter, Standard aus): ohne Achter und Siebener, 6 Karten pro Spieler. Fortschritt bleibt gemeinsam. */
let LP_SHORT=false;
const LP_K24=[0,1,2,3,4,5,8,9,10,11,12,13,16,17,18,19,20,21,24,25,26,27,28,29];
function lpRc(rng){return LP_SHORT?LP_K24[Math.floor(rng()*24)]:Math.floor(rng()*32);}
// Karten fürs kurze Blatt: Achter/Siebener werden zum Neuner derselben Farbe (doppelte fallen weg)
function lpCs(cs){if(!LP_SHORT||!cs)return cs||[];const o=[];for(const c of cs){const d=(c&7)>5?(c&~7)+5:c;if(!o.includes(d))o.push(d);}return o;}
function lpT(t){if(!LP_SHORT||typeof t!=='string')return t;return t
  .replace('32 Karten, 4 Farben','24 Karten, 4 Farben').replace('Acht Karten pro Farbe','Sechs Karten pro Farbe').replace('Jede Farbe hat acht Karten','Beim kurzen Blatt hat jede Farbe sechs Karten (Achter und Siebener sind raus)')
  .replace(/Neuner, Achter und Siebener zählen nichts/g,'Neuner zählen nichts').replace(/Neuner, Achter, Siebener zählen nichts/g,'Neuner zählen nichts')
  .replace(/, (Herz-|-)?Achter, (Herz-|-)?Siebener/g,'').replace('Herz-Siebener die Eichel-Sau','Herz-Neuner die Eichel-Sau')
  .replace(/alle acht Stiche/g,'alle sechs Stiche');}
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
  {t:'Taktik',ort:'Auf der Alm',sc:'alm',d:'Geier, Kontra und die besten Kniffe für jeden Stich.',snack:['m4','m5','m7']},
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
  {c:1,k:'boss',t:'Boss: Trumpf-Profi',qs:['trumpf','higher','highest','augenStich'],n:8},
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
  {c:4,k:'game',t:'Spiel mit – mit Hilfe',game:'sau-partner',grey:true,guide:true,les:[
    {h:'Jetzt wird gespielt!',x:'Ein anderer spielt ein Sauspiel – und <b>du hast die gerufene Sau</b>. Ihr spielt zusammen. Vor jeder Karte steht am Tisch, <b>worauf es gerade ankommt</b> und welche Karte passt. Was du nicht spielen darfst, ist ausgegraut.'},
  ]},
  {c:4,k:'game',t:'Dein erstes Sauspiel',game:'sau',grey:true,guide:true,les:[
    {h:'Du spielst!',x:'Diesmal hast du das Spiel angesagt und eine Sau gerufen. Ich sage dir wieder vor jeder Karte, worauf es ankommt. Mit vielen Trümpfen spielst du zuerst Trumpf, dann haben die Gegner bald keinen mehr.'},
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
  // ---------- Kapitel 7: Taktik ----------
  {c:6,k:'q',t:'Der Geier',qs:['geierTrumpf','stichGeier'],n:6,les:[
    {h:'Beim Geier sind nur die Ober Trumpf',x:'Der Geier ist das Gegenstück zum Wenz: Du spielst allein gegen drei, und <b>nur die vier Ober sind Trumpf</b>. Unter und Herz sind ganz normale Farbkarten.',cards:[3,11,19,27]},
    {h:'Die Reihenfolge in der Farbe',x:'Jetzt gehört der Unter zu seiner Farbe: <b>Sau, Zehner, König, Unter, Neuner, Achter, Siebener</b>.',cards:[8,9,10,12,13,14,15]},
  ]},
  {c:6,k:'game',t:'Dein erster Geier',game:'geier',les:[
    {h:'Geier spielen',x:'Mit den Obern holst du dir die Stiche und das Ausspielen, mit den Säuen die Augen. Du brauchst 61.'},
  ]},
  {c:6,k:'q',t:'Kontra und Retour',qs:['kontraFakt','kontraPreis'],n:6,les:[
    {h:'Kontra: Das verliert ihr!',x:'Glaubst du als Gegner, dass der Spieler verliert, sagst du <b>Kontra</b>. Dann zählt das Spiel <b>doppelt</b>. Du darfst das nur sagen, bis du deine erste Karte spielst.'},
    {h:'Retour: Von wegen!',x:'Ist sich die Spielerpartei trotzdem sicher, sagt sie <b>Retour</b>. Dann zählt das Spiel <b>vierfach</b>.'},
  ]},
  {c:6,k:'q',t:'Als Spieler: Trumpf ziehen',qs:['tZieh'],n:5,les:[
    {h:'Erst Trumpf, dann Farbe',x:'Als Spieler hast du viele Trümpfe. Spiel sie <b>zuerst aus</b>: Jeder muss zugeben, und bald haben die Gegner keinen Trumpf mehr. Danach laufen deine Säue durch, weil sie keiner mehr stechen kann.'},
  ]},
  {c:6,k:'q',t:'Als Gegner: die Sau suchen',qs:['tSuch'],n:5,les:[
    {h:'Gegner spielen Farbe',x:'Trumpf auszuspielen hilft meistens nur dem Spieler. Als Gegner spielst du lieber Farbe, und beim Sauspiel am besten die <b>Ruffarbe</b>: Dann muss die gerufene Sau raus, und alle wissen, wer zusammenspielt. Oft kann ein Gegner die Sau sogar stechen.'},
  ]},
  {c:6,k:'q',t:'Schmieren, sparen, stechen',qs:['tSchm','tSpar','tStech'],n:6,les:[
    {h:'Schmieren',x:'Gehört der Stich sicher deinem Partner, gib ihm <b>viele Augen</b> mit: eine Sau oder einen Zehner. Das heißt „schmieren“.'},
    {h:'Sparen',x:'Gehört der Stich dem Gegner und du kannst ihn nicht holen, gib <b>so wenig Augen wie möglich</b> her.'},
    {h:'Günstig stechen',x:'Bist du als Letzter dran und kannst einen dicken Stich holen, nimm <b>den kleinen Trumpf, der reicht</b>. Die Ober brauchst du später noch.'},
  ]},
  {c:6,k:'boss',t:'Boss: Taktik-Fuchs',qs:['tZieh','tSuch','tSchm','tSpar','tStech'],n:10},
  {c:6,k:'boss',t:'Meisterprüfung: als Gegner',game:'sau-def',les:[
    {h:'Jetzt hältst du dagegen',x:'Ein anderer spielt ein Sauspiel, und du bist Gegner. Deinen Partner kennst du erst, wenn die gerufene Sau gefallen ist. <b>60 Augen reichen euch zum Sieg.</b>'},
  ]},
];
const LP_FINAL=24;// Level mit der Urkunde „Spielfähig“, danach kommt die Taktik-Station
const LP_SAU={type:'sau',trump:2,called:0,player:0};
const LP_NAMES=['Du','Sepp','Resi','Hias'];
const lpPick=(rng,a)=>a[Math.floor(rng()*a.length)];
function lpShuffle(a,rng){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const lpOrder='Reihenfolge: Eichel-, Gras-, Herz-, Schellen-Ober, dann die Unter genauso, dann Herz-Sau, -Zehner, -König, -Neuner, -Achter, -Siebener.';
// Ein Stich nach den Regeln: alle spielen zufällige erlaubte Karten.
function lpTrick(rng,g){for(;;){const h=deal(rng,LP_SHORT),st=newState(h,g,Math.floor(rng()*4));
  if(g.type==='sau'&&(st.holder<0||st.holder===g.player))continue;
  for(let i=0;i<4;i++)play(st,lpPick(rng,legal(st,st.turn)));
  return st.tricks[0];}}
// Situation: die anderen spielen aus, bis du dran bist.
function lpSituation(rng,want){for(;;){const g={type:'sau',trump:2,called:lpPick(rng,[0,1,3]),player:1+Math.floor(rng()*3)},st=newState(deal(rng,LP_SHORT),g,1+Math.floor(rng()*3));
    if(st.holder<0||st.holder===g.player)continue;while(st.turn!==0)play(st,lpPick(rng,legal(st,st.turn)));
    const L=legal(st,0),H=sortHand(st.hands[0],g),lc=cat(st.trick[0].c,g);if(want(L,H,lc,st))return{st,g,L,H,lc};}}
function lpStichQ(t,q,why){return{q,opts:t.cards.map((x,i)=>({c:x.c,lab:LP_NAMES[x.s]+(i?'':' · spielt aus')})),ok:[t.cards.findIndex(x=>x.s===t.winner)],why};}
function lpStichWhy(t,g){const w=t.cards.find(x=>x.s===t.winner).c,lc=t.cards[0].c;
  if(t.cards.some(x=>isTrump(x.c,g)))return `${cardName(w)} ist der höchste Trumpf im Stich – der gewinnt.`;
  return `Kein Trumpf im Stich. Ausgespielt wurde ${SN[lc>>3]} – die höchste ${SN[lc>>3]}-Karte gewinnt: ${cardName(w)}.`;}
function lpHigher(rng,pool,n,q){const a=lpShuffle(pool,rng).slice(0,n);let b=0;for(let i=1;i<n;i++)if(beats(a[i],a[b],LP_SAU))b=i;return{q,opts:a.map(c=>({c})),ok:[b],why:lpOrder};}
const lpOkIdx=(H,L)=>H.map((c,i)=>L.includes(c)?i:-1).filter(i=>i>=0);
const LPQ={
  suit(rng){const c=lpRc(rng);return{q:'Welche Farbe hat diese Karte?',cards:[c],opts:SN.map(t=>({t})),ok:[c>>3],why:`Das ist ${cardName(c)}.`};},
  name(rng){const c=lpRc(rng),s=c>>3,r=c&7;
    const alt=lpShuffle([0,1,2,3,4,5,6,7].filter(x=>x!==r&&(!LP_SHORT||x<6)),rng).slice(0,3).map(x=>s*8+x),o=lpShuffle([c,...alt],rng);
    return{q:'Wie heißt diese Karte?',cards:[c],opts:o.map(x=>({t:cardName(x)})),ok:[o.indexOf(c)],why:r===0?'Das Ass heißt beim Schafkopf „Sau“.':r===3?'Ober: Zeichen O.':r===4?'Unter: Zeichen U.':`Das ist ${cardName(c)}.`};},
  augen(rng){const c=lpRc(rng),v=PTS[c&7],o=lpShuffle([11,10,4,3,2,0].filter(x=>x!==v),rng).slice(0,3).concat(v).sort((a,b)=>b-a);
    return{q:`Wie viele Augen zählt ${cardName(c)}?`,cards:[c],opts:o.map(x=>({t:String(x)})),ok:[o.indexOf(v)],why:'Sau 11, Zehner 10, König 4, Ober 3, Unter 2 – Neuner, Achter, Siebener zählen nichts.'};},
  augenStich(rng){const t=lpTrick(rng,{type:'wenz',trump:-1,player:0}),cs=t.cards.map(x=>x.c),v=cs.reduce((a,c)=>a+pts(c),0);
    const o=lpShuffle([...new Set([v+2,Math.max(0,v-3),v+10,Math.max(0,v-1),v+4])].filter(x=>x!==v),rng).slice(0,3).concat(v).sort((a,b)=>a-b);
    return{q:'Wie viele Augen liegen in diesem Stich?',cards:cs,opts:o.map(x=>({t:String(x)})),ok:[o.indexOf(v)],why:cs.map(c=>pts(c)).join(' + ')+' = '+v+'.'};},
  trumpf(rng){const c=rng()<0.35?lpPick(rng,[3,11,27,4,12,28,0,8,24]):lpRc(rng),y=isTrump(c,LP_SAU);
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
  ruf(rng){for(;;){const h=sortHand(deal(rng,LP_SHORT)[0],LP_SAU),cl=callable(h);if(!cl.length&&rng()<0.7)continue;
      const opts=[0,1,3].map(s=>({t:SN[s]+'-Sau'})).concat({t:'Keine'}),ok=cl.length?cl.map(s=>[0,1,-1,2][s]):[3];
      return{q:'Das ist deine Hand. Welche Säue darfst du rufen? Tipp alle an, die gehen – dann „Prüfen“.',hand:h,opts,ok,multi:true,
        why:cl.length?`Rufen darfst du: ${cl.map(s=>SN[s]+'-Sau').join(', ')}. Die Sau darfst du nicht selbst haben, und von ihrer Farbe brauchst du eine Karte (ohne Ober und Unter).`:'Keine Sau geht: Entweder hast du die Sau selbst, oder dir fehlt die Farbe (Ober und Unter zählen nicht).'};}},
  wenzTrumpf(rng){const c=rng()<0.5?lpPick(rng,[4,12,20,28,3,11,19,27,16,17]):lpRc(rng),g={type:'wenz',trump:-1};
    return{q:'Ist diese Karte beim Wenz Trumpf?',cards:[c],opts:[{t:'Ja, Trumpf'},{t:'Nein'}],ok:[isTrump(c,g)?0:1],why:'Beim Wenz sind nur die vier Unter Trumpf. Ober und Herz sind ganz normale Farbkarten.'};},
  soloTrumpf(rng){const s=Math.floor(rng()*4),c=rng()<0.4?lpPick(rng,[s*8,s*8+1,16,17,3,20]):lpRc(rng),g={type:'solo',trump:s};
    return{q:`Jemand spielt ${SN[s]}-Solo. Ist diese Karte Trumpf?`,cards:[c],opts:[{t:'Ja, Trumpf'},{t:'Nein'}],ok:[isTrump(c,g)?0:1],why:`Beim ${SN[s]}-Solo sind alle Ober, alle Unter und alle ${SN[s]}-Karten Trumpf.${s!==2?' Herz ist dann eine normale Farbe.':''}`};},
};
// ===== Taktik: echte Situationen, gespielt von den Bots, bis die gesuchte Lage da ist =====
// want(st) prüft die Lage, wenn du dran bist, und gibt die richtigen Karten zurück (oder nichts).
function lpTac(rng,mk,want){for(;;){const h=deal(rng,LP_SHORT),g=mk(h);if(!g)continue;const st=newState(h,g,Math.floor(rng()*4)),from=Math.floor(rng()*3);
  if(g.type==='sau'&&(st.holder<0||st.holder===g.player))continue;
  while(st.tricks.length<Math.min(5,st.nt-1)){if(st.turn===0&&st.tricks.length>=from){const L=legal(st,0),H=sortHand(st.hands[0],g),ok=want(st,L,H);if(ok&&ok.length&&ok.length<L.length&&lpSure(st,ok,rng))return{st,g,H,L,ok};}play(st,botPlay(st));}}}
// Nur Lagen nehmen, in denen auch die Durchrechnung eine der richtigen Karten vorn sieht
function lpSure(st,ok,rng){const ev=evaluate(st,40,Math.floor(rng()*1e9));return ev[0].v-Math.max(...ev.filter(e=>ok.includes(e.c)).map(e=>e.v))<=1;}
const lpBid=(p,types)=>h=>{const b=botBid(h[p]);return b&&types.includes(b.type)?Object.assign({},b,{player:p}):null;};
const lpWho=(g,me)=>g.player===0?`Du spielst ${gameName(g)}.`:`${LP_NAMES[g.player]} spielt ${gameName(g)}${me?', '+me:''}.`;
const lpBest=st=>{let w=st.trick[0];for(const x of st.trick.slice(1))if(beats(x.c,w.c,st.game))w=x;return w;};
const lpTacQ=(s,q,why)=>({q,trick:s.st.trick.length?s.st.trick.slice():undefined,opts:s.H.map(c=>({c})),ok:lpOkIdx(s.H,s.ok),why});
Object.assign(LPQ,{
  geierTrumpf(rng){const c=rng()<0.5?lpPick(rng,[3,11,19,27,4,12,20,28,16,17]):lpRc(rng);
    return{q:'Ist diese Karte beim Geier Trumpf?',cards:[c],opts:[{t:'Ja, Trumpf'},{t:'Nein'}],ok:[(c&7)===3?0:1],why:'Beim Geier sind nur die vier Ober Trumpf. Unter und Herz sind ganz normale Farbkarten.'};},
  stichGeier(rng){const g={type:'geier',trump:-1,player:0},t=lpTrick(rng,g),tr=t.cards.some(x=>isTrump(x.c,g));
    return lpStichQ(t,'Beim Geier: Welche Karte bekommt den Stich? Tipp drauf.',tr?'Beim Geier sind nur die Ober Trumpf – der höchste Ober gewinnt.':'Kein Ober im Stich: Die höchste Karte der ausgespielten Farbe gewinnt. Der Unter steht beim Geier zwischen König und Neuner.');},
  kontraFakt(rng){return lpPick(rng,[
    {q:'Wer darf Kontra sagen?',opts:[{t:'Die Gegner des Spielers'},{t:'Der Spieler selbst'},{t:'Nur der Geber'}],ok:[0],why:'Kontra sagen die Gegner, wenn sie glauben, dass der Spieler verliert.'},
    {q:'Bis wann darfst du Kontra sagen?',opts:[{t:'Bis du deine erste Karte spielst'},{t:'Bis zum letzten Stich'},{t:'Nur beim Geben'}],ok:[0],why:'Sobald deine erste Karte liegt, ist es zu spät.'},
    {q:'Was bedeutet Retour?',opts:[{t:'Die Spielerpartei verdoppelt nach einem Kontra nochmal'},{t:'Die Karten werden neu gegeben'},{t:'Der letzte Stich zählt nicht'}],ok:[0],why:'Auf ein Kontra kann die Spielerpartei mit Retour antworten. Dann zählt das Spiel vierfach.'},
    {q:'Du hast als Gegner fünf Trümpfe, darunter zwei hohe Ober. Was denkst du dir?',opts:[{t:'Kontra könnte sich lohnen'},{t:'Kontra ist verboten'},{t:'Ich muss Retour sagen'}],ok:[0],why:'Mit vielen hohen Trümpfen hat es der Spieler schwer. Dann lohnt sich ein Kontra oft.'}]);},
  kontraPreis(rng){const so=rng()<0.5,b=so?50:10,sch=rng()<0.4?10:0,k=rng()<0.6?1:2,v=(b+sch)*2**k,o=lpShuffle([...new Set([v,b+sch,(b+sch)*(k===1?4:2),(b+sch)*3])],rng);
    return{q:`${so?'Ein Solo zählt 50':'Ein Sauspiel zählt 10'}${sch?', Schneider 10 dazu':''}. Es gab Kontra${k===2?' und Retour':''}. Wie viel zählt das Spiel?`,opts:o.map(x=>({t:String(x)})),ok:[o.indexOf(v)],why:`${sch?`${b} + ${sch} = ${b+sch}. `:''}${k===1?'Kontra verdoppelt':'Kontra und Retour vervierfachen'}: ${b+sch} × ${2**k} = ${v}.`};},
  tZieh(rng){const s=lpTac(rng,lpBid(0,['sau','solo']),(st,L)=>{const T=L.filter(c=>isTrump(c,st.game));return!st.trick.length&&T.length>=4&&outTrumps(st,0)>=3?T:null;});
    return lpTacQ(s,`${lpWho(s.g)} Du bist dran und spielst aus. Was spielst du? Tipp eine Karte an.`,'Als Spieler ziehst du erst Trumpf. Dann können die Gegner deine Farbkarten später nicht mehr stechen.');},
  tSuch(rng){const p=1+Math.floor(rng()*3),s=lpTac(rng,lpBid(p,['sau']),(st,L)=>{const g=st.game;if(st.trick.length||st.revealed||st.holder===0||st.tricks.some(t=>cat(t.cards[0].c,g)===g.called))return null;return L.filter(c=>cat(c,g)===g.called);});
    return lpTacQ(s,`${lpWho(s.g,'und du bist Gegner')} Du spielst aus. Was spielst du? Tipp eine Karte an.`,`${SN[s.g.called]} ist die Ruffarbe. Spielst du sie an, muss die gerufene Sau raus, und alle wissen, wer zusammenspielt.`);},
  tSchm(rng){const p=1+Math.floor(rng()*3),s=lpTac(rng,lpBid(p,['solo','wenz','geier']),(st,L)=>{const g=st.game;if(st.trick.length!==3)return null;const w=lpBest(st);if(friend(st,0,w.s)!==true)return null;return L.filter(c=>!isTrump(c,g)&&pts(c)>=10);}),w=lpBest(s.st);
    return lpTacQ(s,`${lpWho(s.g)} Du bist der Letzte, und der Stich gehört ${LP_NAMES[w.s]}, deinem Partner. Was spielst du?`,`Der Stich ist euch sicher, also schmierst du: Eine Sau oder ein Zehner bringt eurer Partei die meisten Augen.`);},
  tSpar(rng){const p=1+Math.floor(rng()*3),s=lpTac(rng,lpBid(p,['solo','wenz','geier']),(st,L)=>{const g=st.game;if(st.trick.length!==3)return null;const w=lpBest(st);if(w.s!==g.player||L.some(c=>beats(c,w.c,g)))return null;
      const F=L.filter(c=>!isTrump(c,g)),A=F.length?F:L,m=Math.min(...A.map(pts));return Math.max(...L.map(pts))>=10&&m<=3?A.filter(c=>pts(c)===m):null;});
    return lpTacQ(s,`${lpWho(s.g)} Du bist der Letzte. Der Stich gehört ${LP_NAMES[s.g.player]}, und du kannst ihn nicht holen. Was gibst du her?`,'Den Stich bekommt der Gegner. Also gibst du ihm so wenig Augen wie möglich.');},
  tStech(rng){const p=1+Math.floor(rng()*3),s=lpTac(rng,lpBid(p,['solo','sau']),(st,L)=>{const g=st.game;if(st.trick.length!==3||cat(st.trick[0].c,g)===4)return null;const w=lpBest(st);if(friend(st,0,w.s)!==false||st.trick.reduce((a,x)=>a+pts(x.c),0)<10)return null;
      if(L.some(c=>!isTrump(c,g)&&beats(c,w.c,g)))return null;const W=L.filter(c=>isTrump(c,g)&&beats(c,w.c,g)),k=c=>(c&7)===3?2:(c&7)===4?1:0,m=Math.min(...W.map(k));return W.length&&W.some(c=>k(c)>m)?W.filter(c=>k(c)===m):null;});
    const n=s.st.trick.reduce((a,x)=>a+pts(x.c),0);return lpTacQ(s,`${lpWho(s.g)} Du bist Gegner und als Letzter dran. Im Stich liegen ${n} Augen für die andere Seite. Was spielst du?`,'Den Stich holst du dir, und zwar so günstig wie möglich. Hohe Trümpfe brauchst du später noch.');},
});
function lpQuestions(n,salt){if(typeof n==='string')return lpXQuestions(n,salt);const L=LP[n-1],rng=mulberry32(hashStr(salt+':lern2:'+n));const out=[];
  // Keine Aufgabe zweimal: dieselben Karten zählen als Wiederholung, auch in anderer Reihenfolge oder mit anderer Frage zur selben Karte.
  const seen=new Set();for(let i=0;i<L.n;i++){let q,k;for(let t=0;t<60;t++){q=LPQ[L.qs[i%L.qs.length]](rng);k=lpKey(q);if(!seen.has(k))break;}seen.add(k);out.push(q);}
  // Ja/Nein-Level: nicht nur eine Sorte Antwort
  if(L.qs.length===1&&out.every(q=>q.opts.length===2&&q.opts[0].t&&q.ok[0]===out[0].ok[0]))for(let t=0;t<200;t++){const q=LPQ[L.qs[0]](rng);if(q.ok[0]!==out[0].ok[0]&&!seen.has(lpKey(q))){out[out.length-1]=q;break;}}
  return lpShuffle(out,rng);}
function lpKey(q){const c=q.cards||q.hand||(q.trick&&q.trick.map(x=>x.c))||(q.opts[0].c!==undefined&&q.opts.map(o=>o.c));return !c?q.q+(/^Ramsch ist aus/.test(q.q)?q.opts.map(o=>o.t).join():''):(q.trick&&!q.hand?c.concat(q.opts.map(o=>o.c||0)):c.slice()).sort((a,b)=>a-b).join();}
function lpGame(n,salt){const L=LP[n-1],k=L.game,lim=(LP_SHORT?{sau:[9.5,12.2],'sau-partner':[0,99],wenz:[14,16],solo:[13.2,15],geier:[14,16]}:{sau:[11,14],'sau-partner':[0,99],wenz:[15,20],solo:[15,18],geier:[15,20]})[k]||[0,99];
  if(k==='sau-def')for(let i=0;;i++){const a=findGame(salt+(LP_SHORT?'-lern2k':'-lern2'),n+'/'+i,k,0,99,i%4,LP_SHORT);if(isWin(dailySim(a),0))return Object.assign(a,{title:L.t});}
  return Object.assign(findGame(salt+(LP_SHORT?'-lern2k':'-lern2'),String(n),k,lim[0],lim[1],k==='sau-partner'?1:0,LP_SHORT),{title:L.t});}
function lpStars(n,wrong){const L=typeof n==='string'?LPX.find(x=>x.id===n):LP[n-1],tot=L.n,ok=tot-wrong;if(ok<Math.ceil(tot*2/3))return 0;return wrong===0?3:wrong<=(L.k==='boss'?2:1)?2:1;}
// Bildchen für die Stationen (einfaches SVG im Wirtshaus-Stil)
const LP_SCENE={
  stube:'<rect x="0" y="70" width="240" height="50" fill="#6b4a2e"/><rect x="60" y="62" width="120" height="10" rx="3" fill="#8a5f3a"/><rect x="70" y="72" width="8" height="40" fill="#5a3d24"/><rect x="162" y="72" width="8" height="40" fill="#5a3d24"/><rect x="98" y="46" width="18" height="26" rx="2" fill="#fbf7ef" transform="rotate(-12 107 59)"/><rect x="118" y="46" width="18" height="26" rx="2" fill="#fbf7ef" transform="rotate(10 127 59)"/><rect x="20" y="14" width="44" height="34" fill="#cfe3f5" stroke="#5a3d24" stroke-width="4"/><path d="M42 14v34M20 31h44" stroke="#5a3d24" stroke-width="3"/><circle cx="200" cy="30" r="14" fill="#f3ecdf" stroke="#5a3d24" stroke-width="3"/><path d="M200 22v8l6 4" stroke="#5a3d24" stroke-width="2" fill="none"/>',
  garten:'<rect x="0" y="80" width="240" height="40" fill="#5c8a3a"/><rect x="34" y="40" width="10" height="50" fill="#6b4a2e"/><circle cx="39" cy="34" r="26" fill="#3f7d4a"/><circle cx="200" cy="40" r="22" fill="#3f7d4a"/><rect x="196" y="56" width="8" height="34" fill="#6b4a2e"/><rect x="80" y="70" width="90" height="8" fill="#8a5f3a"/><rect x="88" y="78" width="6" height="22" fill="#6b4a2e"/><rect x="156" y="78" width="6" height="22" fill="#6b4a2e"/><rect x="104" y="48" width="16" height="22" rx="2" fill="#f5c542" stroke="#fff" stroke-width="2"/><path d="M120 54h5v10h-5" stroke="#fff" stroke-width="2" fill="none"/><rect x="104" y="44" width="16" height="6" rx="3" fill="#fff"/><rect x="132" y="48" width="16" height="22" rx="2" fill="#f5c542" stroke="#fff" stroke-width="2"/><rect x="132" y="44" width="16" height="6" rx="3" fill="#fff"/>',
  kaerwa:'<rect x="0" y="90" width="240" height="30" fill="#5c8a3a"/><rect x="116" y="8" width="8" height="90" fill="#e9dfc8"/><path d="M120 8l-10 18h20z" fill="#3f7d4a"/><circle cx="120" cy="34" r="12" fill="none" stroke="#3f7d4a" stroke-width="4"/><path d="M120 46l-60 30M120 46l60 30" stroke="#2c6db5" stroke-width="2"/><path d="M70 71l6 8M84 64l6 8M156 64l-6 8M170 71l-6 8" stroke="#fff" stroke-width="4"/><path d="M60 76l4 10M180 76l-4 10" stroke="#2c6db5" stroke-width="4"/><path d="M20 90l14-30 14 30zM196 90l14-30 14 30z" fill="#c0392b"/><path d="M20 90l14-30 14 30M196 90l14-30 14 30" stroke="#fff" stroke-width="2" fill="none"/>',
  wirt:'<rect x="40" y="40" width="160" height="70" fill="#f3ecdf"/><path d="M30 44l90-34 90 34z" fill="#8a3b2a"/><rect x="104" y="72" width="32" height="38" rx="14" fill="#6b4a2e"/><rect x="56" y="58" width="28" height="24" fill="#cfe3f5" stroke="#6b4a2e" stroke-width="3"/><rect x="156" y="58" width="28" height="24" fill="#cfe3f5" stroke="#6b4a2e" stroke-width="3"/><rect x="84" y="28" width="72" height="16" rx="3" fill="#3a2718"/><text x="120" y="40" font-size="11" text-anchor="middle" fill="#f5c542" font-family="Vollkorn,serif" font-weight="800">WIRTSHAUS</text><rect x="0" y="108" width="240" height="12" fill="#6b4a2e"/>',
  rennen:'<rect x="0" y="86" width="240" height="34" fill="#1f6b45"/><rect x="30" y="20" width="180" height="20" rx="4" fill="#fbf7ef" stroke="#2c6db5" stroke-width="3"/><text x="120" y="35" font-size="12" text-anchor="middle" fill="#2c6db5" font-family="Vollkorn,serif" font-weight="800">SCHAFKOPFRENNEN</text><rect x="70" y="60" width="100" height="10" fill="#8a5f3a"/><circle cx="70" cy="56" r="8" fill="#f3d2b0"/><circle cx="170" cy="56" r="8" fill="#f3d2b0"/><circle cx="100" cy="52" r="8" fill="#f3d2b0"/><circle cx="140" cy="52" r="8" fill="#f3d2b0"/><rect x="62" y="64" width="16" height="22" fill="#2c6db5"/><rect x="162" y="64" width="16" height="22" fill="#c0392b"/>',
  zelt:'<path d="M10 100L40 30h160l30 70z" fill="#fff"/><path d="M40 30l20 70M80 30l10 70M120 30v70M160 30l-10 70M200 30l-20 70" stroke="#2c6db5" stroke-width="10" opacity=".85"/><path d="M40 30h160" stroke="#c98a12" stroke-width="4"/><path d="M120 6v24" stroke="#6b4a2e" stroke-width="3"/><path d="M120 6l20 6-20 6z" fill="#2c6db5"/><rect x="0" y="100" width="240" height="20" fill="#5c8a3a"/><path d="M100 76h40v24h-40z" fill="#3a2718"/><circle cx="120" cy="60" r="10" fill="#f5c542"/>',
};
if(typeof module!=='undefined')module.exports={LP,LP_CH,LPQ,LP_FINAL,lpQuestions,lpGame,lpStars};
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
  alm:{deco:[['baum',3,.12,70],['baum',87,.2,84],['bank',76,.44,104],['mass',10,.36,44],['fahne',6,.62,46],['brezn',84,.7,52],['baum',2,.84,80]],girl:[['wimpel',.06]]},
  stube:{deco:[['fenster',6,.12,64],['uhr',88,.2,46],['ofen',84,.62,70],['lampe',22,.04,40]],girl:[]},
  garten:{deco:[['baum',4,.08,84],['baum',86,.3,90],['tisch',78,.66,92],['mass',10,.58,44],['brezn',16,.82,50],['baum',2,.4,70]],girl:[]},
  kaerwa:{deco:[['maibaum',86,.06,56],['karussell',4,.36,96],['herz',16,.72,52],['herz',82,.78,48]],girl:[['wimpel',.1],['lichter',.55]]},
  wirt:{deco:[['geweih',10,.08,76],['lampe',80,.02,42],['lampe',20,.42,42],['schild',78,.46,84],['spieltisch',6,.7,96]],girl:[]},
  rennen:{deco:[['pokal',8,.1,56],['fahne',88,.08,48],['spieltisch',78,.44,100],['spieltisch',4,.56,100],['fahne',4,.86,44]],girl:[['wimpel',.3]]},
  zelt:{deco:[['bank',2,.32,110],['bank',80,.58,110],['mass',88,.3,42],['brezn',8,.66,52],['gstanzl',84,.84,56],['mass',14,.86,40]],girl:[['wimpel',.04],['lichter',.4]]},
};
function lpArt(k,w){const a=LP_ART[k];return `<svg viewBox="${a[0]}" width="${w}" aria-hidden="true">${a[1]}</svg>`;}

// ===== Zusatz-Karte: weitere Spiele (Raster, frei wählbar, ändert den Lernweg nicht) =====
// Fortschritt in LERN unter den Schlüsseln x1 … x7. Nach dem Level kann man das Spiel im Training einschalten (xk).
const LPX=[
  {id:'x1',t:'Ramsch',ic:'🍺',d:'Wenn keiner spielen mag.',xk:null,qs:['ramschLoser','ramschFakt'],n:5,les:[
    {h:'Alle sagen „weiter“',x:'Wenn keiner spielen mag, wird <b>Ramsch</b> gespielt: Jeder spielt für sich allein. Trumpf ist wie beim Sauspiel – Ober, Unter und Herz.'},
    {h:'Wenig Augen sind gut',x:'Beim Ramsch dreht sich alles um: <b>Wer die meisten Augen hat, verliert.</b> Also lieber keine dicken Stiche mitnehmen und Säue und Zehner bei anderen abladen.'},
    {h:'Durchmarsch',x:'Wer beim Ramsch <b>alle acht Stiche</b> macht, hat einen <b>Durchmarsch</b> – und gewinnt statt zu verlieren. Selten, aber legendär.'}]},
  {id:'x2',t:'Laufende',ic:'🏃',d:'Die höchsten Trümpfe am Stück.',xk:'lauf',qs:['lauf','laufPreis'],n:6,les:[
    {h:'Was sind Laufende?',x:'Laufende sind die <b>höchsten Trümpfe ohne Lücke</b>, von oben gezählt: Eichel-Ober, Gras-Ober, Herz-Ober … Hat die Spielerpartei die ersten drei, sind das <b>drei Laufende</b>.',cards:[3,11,19]},
    {h:'Mit oder ohne',x:'Fehlt der Spielerpartei der Eichel-Ober, zählt man umgekehrt: Haben die Gegner die obersten Trümpfe, spielt man „<b>ohne</b> drei“. Auch das zählt – Laufende bekommt immer die Partei, die gewinnt.'},
    {h:'Ab wann und was kostet’s?',x:'Laufende zählen beim Sauspiel und Solo <b>ab drei</b>, beim Wenz und Geier <b>ab zwei</b> (da gibt’s ja nur vier Trümpfe von oben). Jeder Laufende kostet so viel wie der Schneider-Zuschlag extra.'}]},
  {id:'x3',t:'Davonlaufen',ic:'💨',d:'Die gerufene Sau und ihre Regeln.',xk:null,qs:['sauMuss','davon'],n:6,les:[
    {h:'Die gerufene Sau',x:'Hast du die gerufene Sau, gelten Sonderregeln: Wird ihre Farbe zum ersten Mal ausgespielt, <b>musst du die Sau zugeben</b>. Und du darfst sie nicht einfach auf einen fremden Stich „abwerfen“.'},
    {h:'Davonlaufen',x:'Hast du von der Ruf-Farbe <b>vier oder mehr Karten</b> (Sau mitgezählt, ohne Ober und Unter), darfst du <b>davonlaufen</b>: Du spielst eine kleine Karte dieser Farbe aus und behältst die Sau. Beim kurzen Blatt reichen drei.'},
    {h:'Sonst nicht',x:'Mit weniger Karten darfst du die Ruf-Farbe nur mit der Sau selbst ausspielen. So bleibt fair, dass der Spieler seine Sau auch wirklich findet.'}]},
  {id:'x4',t:'Hochzeit',ic:'💍',d:'Nur ein Trumpf? Dann such dir einen Partner.',xk:'hochzeit',qs:['hzOK','hzFakt'],n:5,les:[
    {h:'Nur ein einziger Trumpf',x:'Hast du <b>genau einen Trumpf</b> (Ober, Unter oder Herz), darfst du eine <b>Hochzeit</b> anbieten: Du legst deinen Trumpf hin und fragst, wer ihn mag.'},
    {h:'„I mog!“',x:'Der Erste, der „I mog“ sagt, wird dein Partner. Er <b>nimmt deinen Trumpf</b> und gibt dir dafür <b>eine Karte zurück</b>. Dann spielt ihr zu zweit gegen die anderen zwei.'},
    {h:'Wie ein Sauspiel',x:'Gespielt und abgerechnet wird die Hochzeit wie ein <b>Sauspiel</b>. Ein Solo, Wenz oder Geier geht aber vor. Mag keiner, wird sie nicht gespielt.'}]},
  {id:'x5',t:'Bettel',ic:'🙏',d:'Du darfst keinen einzigen Stich machen.',xk:'bettel',qs:['bettelStich','bettelHoch','bettelWin'],n:6,les:[
    {h:'Keinen Stich!',x:'Beim <b>Bettel</b> spielst du allein und darfst <b>keinen einzigen Stich</b> machen. Ein Stich – und der Bettel ist verloren.'},
    {h:'Keine Trümpfe',x:'Beim Bettel gibt es <b>keine Trümpfe</b>. Ober und Unter gehören zu ihrer Farbe. Die Reihenfolge ist: <b>Sau, König, Ober, Unter, Zehner, Neuner, Achter, Siebener</b> – der Zehner steht also unter dem Unter.',cards:[16,18,19,20,17,21,22,23]},
    {h:'Rang und Preis',x:'Der Bettel geht über das Sauspiel, aber unter Wenz, Geier und Solo. Abgerechnet wird er wie ein Sauspiel.'}]},
  {id:'x6',t:'Farbwenz & Farbgeier',ic:'🎨',d:'Wenz oder Geier mit einer Trumpf-Farbe.',xk:'fwenz',qs:['fTrumpf','fStich'],n:6,les:[
    {h:'Farbwenz',x:'Beim <b>Farbwenz</b> sind die vier <b>Unter</b> die höchsten Trümpfe, dann kommt eine Farbe, die du dir aussuchst: Sau, Zehner, König, Ober, Neuner, Achter, Siebener. Die anderen Ober sind normale Farbkarten.',cards:[4,12,20,28,16,17,18,19]},
    {h:'Farbgeier',x:'Beim <b>Farbgeier</b> ist es genauso, nur mit den <b>Obern</b> oben. Die Unter sind dann normale Farbkarten.',cards:[3,11,19,27,24,25,26,28]},
    {h:'Wie ein Solo',x:'Farbwenz und Farbgeier spielst du allein gegen drei. Sie haben den gleichen Rang und Preis wie ein Solo.'}]},
  {id:'x7',t:'Tout',ic:'💯',d:'Alle Stiche – und es zählt doppelt.',xk:'tout',qs:['tout'],n:5,les:[
    {h:'Alle Stiche',x:'Wer sich ganz sicher ist, sagt sein Solo, seinen Wenz oder Geier als <b>Tout</b> an. Dann musst du <b>alle acht Stiche</b> machen.'},
    {h:'Doppelt oder nix',x:'Ein Tout zählt <b>doppelt</b>. Aber schon <b>ein einziger Stich</b> für die Gegner – und das Tout ist verloren. Ein Tout geht über jedes normale Solo.'}]},
];
const lpX=id=>LPX.find(x=>x.id===id);
const lpLv=n=>typeof n==='string'?lpX(n):LP[n-1];
Object.assign(LPQ,{
  ramschLoser(rng){for(;;){const a=[0,0,0,0];let rest=120;for(let i=0;i<3;i++){const v=Math.min(rest,Math.floor(rng()*55));a[i]=v;rest-=v;}a[3]=rest;const m=Math.max(...a);if(a.filter(x=>x===m).length>1||m>=120)continue;
    const L=lpShuffle([0,1,2,3],rng).map(i=>a[i]),w=L.indexOf(m);
    return{q:'Ramsch ist aus. Wer hat verloren?',opts:L.map((v,i)=>({t:`${LP_NAMES[i]}: ${v} Augen`})),ok:[w],why:`${LP_NAMES[w]} hat mit ${m} Augen die meisten – beim Ramsch verliert, wer die meisten Augen hat.`};}},
  ramschFakt(rng){return lpPick(rng,[
    {q:'Wann wird Ramsch gespielt?',opts:[{t:'Wenn alle „weiter“ sagen'},{t:'Wenn einer ein Solo hat'},{t:'Immer im letzten Spiel'}],ok:[0],why:'Ramsch kommt, wenn keiner spielen mag.'},
    {q:'Was ist beim Ramsch Trumpf?',opts:[{t:'Ober, Unter und Herz – wie beim Sauspiel'},{t:'Nur die Unter'},{t:'Gar nichts'}],ok:[0],why:'Beim Ramsch sind die Trümpfe wie beim Sauspiel.'},
    {q:'Jemand macht beim Ramsch alle acht Stiche. Was passiert?',opts:[{t:'Durchmarsch – er gewinnt'},{t:'Er verliert besonders hoch'},{t:'Neu geben'}],ok:[0],why:'Alle Stiche beim Ramsch sind ein Durchmarsch – der gewinnt.'},
    {q:'Mit wem spielst du beim Ramsch zusammen?',opts:[{t:'Mit keinem – jeder für sich'},{t:'Mit dem Gegenüber'},{t:'Mit dem, der die Eichel-Sau hat'}],ok:[0],why:'Beim Ramsch spielt jeder für sich allein.'}]);},
  lauf(rng){for(;;){const g={type:'sau',trump:2,called:lpPick(rng,[0,1,3]),player:0},st=newState(deal(rng,LP_SHORT),g,0);if(st.holder<0||st.holder===0)continue;
    const n=laufende(st);if(!n&&rng()<0.85)continue;const T=sortHand(st.hands[0].concat(st.hands[st.holder]).filter(c=>isTrump(c,g)),g),mit=T.includes(3);
    const opts=['Keine','3','4','5','6'].map(t=>({t})),k=n?Math.min(4,n-2):0;if(n>6)continue;
    return{q:'Sauspiel: Das sind alle Trümpfe der Spielerpartei (Spieler + Partner). Wie viele Laufende sind es?',cards:T,opts,ok:[k],
      why:n?(mit?`Die Spielerpartei hat die obersten ${n} Trümpfe am Stück – „mit ${n}“.`:`Die obersten ${n} Trümpfe haben alle die Gegner – die Spielerpartei spielt „ohne ${n}“. Zählt genauso.`):'Weder die Spielerpartei noch die Gegner haben die obersten drei Trümpfe am Stück – also keine Laufenden.'};}},
  laufPreis(rng){const typ=lpPick(rng,['sau','solo','wenz']),base=typ==='sau'?10:50,sch=rng()<0.4,n=typ==='wenz'?lpPick(rng,[2,3,4]):lpPick(rng,[3,4,5]),v=base+(sch?10:0)+n*10;
    const nm={sau:'Sauspiel',solo:'Solo',wenz:'Wenz'}[typ],o=lpShuffle([...new Set([v,v-10,v+10,base+n,base])].filter(x=>x>0),rng).slice(0,4);if(!o.includes(v))o[0]=v;o.sort((a,b)=>a-b);
    return{q:`Tarif: Sauspiel 10, Solo/Wenz 50, Schneider und jeder Laufende +10. Ein ${nm} wird gewonnen${sch?', mit Schneider,':''} mit ${n} Laufenden. Was zahlt jeder Verlierer?`,opts:o.map(x=>({t:String(x)})),ok:[o.indexOf(v)],
      why:`${base} für das ${nm}${sch?' + 10 Schneider':''} + ${n} × 10 für die Laufenden = ${v}.`};},
  sauMuss(rng){for(;;){const g={type:'sau',trump:2,called:lpPick(rng,[0,1,3]),player:1+Math.floor(rng()*3)},st=newState(deal(rng,LP_SHORT),g,1+Math.floor(rng()*3));if(st.holder!==0)continue;
    while(st.turn!==0)play(st,lpPick(rng,legal(st,st.turn)));const lc=cat(st.trick[0].c,g);if(lc!==g.called&&rng()<0.75)continue;const H=sortHand(st.hands[0],g),L=legal(st,0);
    return{q:`${LP_NAMES[g.player]} hat die ${SN[g.called]}-Sau gerufen – und du hast sie! Welche Karte darfst du jetzt spielen? Tipp eine an.`,trick:st.trick,opts:H.map(c=>({c})),ok:lpOkIdx(H,L),
      why:lc===g.called?`${SN[g.called]} ist ausgespielt – da musst du die gerufene Sau zugeben.`:L.includes(g.called*8)?`${lc===4?'Trumpf':SN[lc]} ist gefragt und du hast keine – du darfst frei spielen, auch die Sau.`:`Du musst ${lc===4?'Trumpf zugeben':SN[lc]+' bedienen'}. Die gerufene Sau darfst du dabei nicht abwerfen.`};}},
  davon(rng){const want=rng()<0.5;for(;;){const called=lpPick(rng,[0,1,3]),h=deal(rng,LP_SHORT)[0];if(!h.includes(called*8))continue;const g={type:'sau',trump:2,called,player:1},n=h.filter(c=>!isTrump(c,g)&&(c>>3)===called).length;
    if(n<2||(n>=4)!==want)continue;
    return{q:`Du hast die gerufene ${SN[called]}-Sau und kommst raus. Darfst du davonlaufen – also eine kleine ${SN[called]} ausspielen und die Sau behalten?`,hand:sortHand(h,g),opts:[{t:'Ja'},{t:'Nein'}],ok:[want?0:1],
      why:`Du hast ${n} ${SN[called]}-Karten (Sau mitgezählt, ohne Ober und Unter). ${want?'Ab vier darfst du davonlaufen.':'Unter vier darfst du nicht davonlaufen – du musst die Farbe mit der Sau ausspielen.'}`};}},
  hzOK(rng){const want=rng()<0.5;for(;;){const h=deal(rng,LP_SHORT)[0],n=h.filter(c=>isTrump(c,LP_SAU)).length;if((n===1)!==want||(!want&&n>3))continue;
    return{q:'Das ist deine Hand. Darfst du eine Hochzeit anbieten?',hand:sortHand(h,LP_SAU),opts:[{t:'Ja'},{t:'Nein'}],ok:[want?0:1],
      why:want?'Du hast genau einen Trumpf – also darfst du eine Hochzeit anbieten.':`Du hast ${n?n+' Trümpfe':'gar keinen Trumpf'}. Eine Hochzeit geht nur mit genau einem.`};}},
  hzFakt(rng){return lpPick(rng,[
    {q:'Wer wird bei der Hochzeit dein Partner?',opts:[{t:'Der Erste, der „I mog“ sagt'},{t:'Wer die Eichel-Sau hat'},{t:'Immer der links von dir'}],ok:[0],why:'Wer zuerst „I mog“ sagt, wird Partner.'},
    {q:'Was passiert mit deinem einen Trumpf?',opts:[{t:'Der Partner bekommt ihn und gibt dir eine Karte zurück'},{t:'Er wird abgelegt'},{t:'Du spielst ihn zuerst aus'}],ok:[0],why:'Der Partner nimmt deinen Trumpf und gibt dir eine Karte dafür.'},
    {q:'Wie wird eine Hochzeit abgerechnet?',opts:[{t:'Wie ein Sauspiel'},{t:'Wie ein Solo'},{t:'Gar nicht'}],ok:[0],why:'Die Hochzeit zählt wie ein Sauspiel.'},
    {q:'Ein anderer sagt ein Solo an. Was ist mit deiner Hochzeit?',opts:[{t:'Das Solo geht vor'},{t:'Die Hochzeit geht vor'},{t:'Beide werden gespielt'}],ok:[0],why:'Solo, Wenz und Geier sind höher als die Hochzeit.'}]);},
  bettelStich(rng){const g={type:'bettel',trump:-1,player:0},t=lpTrick(rng,g),lc=t.cards[0].c>>3,w=t.cards.find(x=>x.s===t.winner).c;
    return lpStichQ(t,'Bettel: Welche Karte bekommt den Stich? Tipp drauf.',`Keine Trümpfe beim Bettel – die höchste ${SN[lc]}-Karte gewinnt: ${cardName(w)}. Reihenfolge: Sau, König, Ober, Unter, Zehner, 9, 8, 7.`);},
  bettelHoch(rng){const s=Math.floor(rng()*4),r=lpShuffle([1,2,3,4,5],rng).slice(0,2).map(x=>s*8+x),b=beats(r[1],r[0],{type:'bettel',trump:-1})?1:0;
    return{q:'Beim Bettel: Welche Karte ist höher? Tipp drauf.',opts:r.map(c=>({c})),ok:[b],why:'Bettel-Reihenfolge: Sau, König, Ober, Unter, Zehner, Neuner, Achter, Siebener.'};},
  bettelWin(rng){const k=lpPick(rng,[0,0,1,1,2]),when=lpPick(rng,['im ersten','im letzten','im fünften']);
    return{q:k?`Beim Bettel bekommt der Spieler ${k===1?'einen Stich – '+when+' Stich':'zwei Stiche'}. Wie geht der Bettel aus?`:'Beim Bettel bekommt der Spieler bis zum Schluss keinen einzigen Stich. Wie geht der Bettel aus?',
      opts:[{t:'Gewonnen'},{t:'Verloren'}],ok:[k?1:0],why:k?'Schon ein Stich reicht – dann ist der Bettel verloren.':'Kein Stich – Bettel gewonnen!'};},
  fTrumpf(rng){const s=Math.floor(rng()*4),ty=lpPick(rng,['fwenz','fgeier']),g={type:ty,trump:s},c=rng()<0.5?lpPick(rng,[4,12,20,28,3,11,19,27,s*8,s*8+3,s*8+4]):lpRc(rng),nm=SN[s]+(ty==='fwenz'?'-Wenz':'-Geier'),top=ty==='fwenz'?'Unter':'Ober';
    return{q:`Jemand spielt ${nm}. Ist diese Karte Trumpf?`,cards:[c],opts:[{t:'Ja, Trumpf'},{t:'Nein'}],ok:[isTrump(c,g)?0:1],why:`Beim ${nm} sind die vier ${top} und alle ${SN[s]}-Karten Trumpf. Die ${ty==='fwenz'?'Ober':'Unter'} der anderen Farben sind normale Farbkarten.`};},
  fStich(rng){const s=Math.floor(rng()*4),ty=lpPick(rng,['fwenz','fgeier']),g={type:ty,trump:s,player:0},t=lpTrick(rng,g),nm=SN[s]+(ty==='fwenz'?'-Wenz':'-Geier');
    return lpStichQ(t,`${nm}: Welche Karte bekommt den Stich? Tipp drauf.`,lpStichWhy(t,g)+` Trumpf sind die ${ty==='fwenz'?'Unter':'Ober'}, dann alle ${SN[s]}.`);},
  tout(rng){return lpPick(rng,[
    {q:'Was musst du bei einem Tout schaffen?',opts:[{t:'Alle Stiche'},{t:'61 Augen'},{t:'91 Augen'}],ok:[0],why:'Tout heißt: alle Stiche.'},
    {q:'Ein Solo wäre mit Schneider und Schwarz 70 wert. Wie viel zählt es als gewonnenes Tout?',opts:[{t:'70'},{t:'140'},{t:'120'}],ok:[1],why:'Ein Tout zählt doppelt: Der ganze Betrag wird verdoppelt – 70 × 2 = 140.'},
    {q:'Wenz-Tout: Die Gegner machen genau einen Stich mit 0 Augen. Wie geht das Spiel aus?',opts:[{t:'Gewonnen – es sind ja 0 Augen'},{t:'Verloren'}],ok:[1],why:'Beim Tout zählt jeder Stich – egal wie viele Augen drin sind.'},
    {q:'Welches Spiel kann man als Tout ansagen?',opts:[{t:'Solo, Wenz, Geier'},{t:'Nur das Sauspiel'},{t:'Den Ramsch'}],ok:[0],why:'Tout geht bei allen Spielen, die man allein spielt.'},
    {q:'Wann sagt man Tout an?',opts:[{t:'Gleich bei der Ansage'},{t:'Nach dem dritten Stich'},{t:'Wenn man merkt, dass es gut läuft'}],ok:[0],why:'Tout sagt man gleich mit dem Spiel an – nicht erst später.'}]);},
});
function lpXQuestions(id,salt){const L=lpX(id),rng=mulberry32(hashStr(salt+':lernx:'+id));const out=[],seen=new Set();
  for(let i=0,tries=0;out.length<L.n&&tries<200;tries++){const q=LPQ[L.qs[i%L.qs.length]](rng);if(seen.has(lpKey(q)))continue;seen.add(lpKey(q));
    if(q.opts.length===3&&q.opts.every(o=>o.t)){const right=q.opts[q.ok[0]],o=lpShuffle(q.opts,rng);q.opts=o;q.ok=[o.indexOf(right)];}out.push(q);i++;}
  return lpShuffle(out,rng);}
