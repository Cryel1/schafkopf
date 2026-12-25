/* ===== Mathe hinter Schafkopf =====
   Reine Rechnung, ohne Oberfläche (die steht in schule.js): Schätzfragen mit Simulation, Rechenaufgaben, Karten-Rechner.
   Drei Stufen: a = Klasse 5–7, b = Klasse 8–10, c = Klasse 11–13. Alles rechnet mit dem langen Blatt (32 Karten, 8 pro Spieler),
   nur der Karten-Rechner kann auch das kurze. Die genauen Werte prüft tests/schule.cjs gegen Simulation und Abzählen. */
const SM=(()=>{
const binom=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r);};
const hyp=(N,K,n,k)=>binom(K,k)*binom(N-K,n-k)/binom(N,n);
const bin=(n,p,k)=>binom(n,k)*p**k*(1-p)**(n-k);
const SAU={type:'sau',trump:2,called:0,player:0},isT=c=>isTrump(c,SAU);
/* Schreibweisen */
const num=(x,d)=>x.toLocaleString('de-DE',{maximumFractionDigits:d===undefined?2:d});
const pc=p=>{const v=p*100;return num(v,v>0&&v<1?2:1)+' %';};
const fr=(a,b)=>`<span class="fr" role="img" aria-label="${a} durch ${b}"><span>${a}</span><span>${b}</span></span>`;
const bi=(n,k)=>`<span class="bin" role="img" aria-label="${n} über ${k}"><span>${n}</span><span>${k}</span></span>`;
const bf=(o,u)=>`<span class="fr"><span>${o}</span><span>${u}</span></span>`;

/* ---------- Schätzen und nachspielen ----------
   run(rng) gibt eine Runde neu und liefert {hit, cards}. p ist der genaue Wert. */
const hand=rng=>deal(rng,false)[0],one=t=>rng=>{const c=hand(rng)[0];return{hit:t(c),cards:[c]};},h8=t=>rng=>{const h=hand(rng);return{hit:t(h),cards:sortHand(h,SAU)};};
// Deine Karten stehen fest, der Rest wird auf die drei anderen verteilt
const rest=(mine,t)=>rng=>{const r=shuffle([...Array(32).keys()].filter(c=>!mine.includes(c)),rng),o=[r.slice(0,8),r.slice(8,16),r.slice(16)];return t(o);};
const MY_OB=[19,27,4,16,21,1,30,31],MY_EI=[3,11,12,17,22,2,5,29];// ohne Alten und Blauen | Eichel-König und Eichel-Neuner
const EST=[
  {id:'a1',l:'a',t:'Ziehst du einen Trumpf?',q:'Du ziehst aus dem ganzen Stapel eine Karte. Wie wahrscheinlich ist sie im Sauspiel Trumpf?',run:one(isT),p:14/32,
   how:`Trumpf sind 4 Ober, 4 Unter und 6 weitere Herz-Karten, also 14 von 32 Karten: ${fr(14,32)} = ${fr(7,16)} ≈ 43,8 %.`},
  {id:'a2',l:'a',t:'Eine dicke Karte',q:'Du ziehst eine Karte. Wie wahrscheinlich ist sie eine Sau oder ein Zehner?',run:one(c=>(c&7)<2),p:.25,
   how:`Es gibt 4 Säue und 4 Zehner, zusammen 8 von 32 Karten: ${fr(8,32)} = ${fr(1,4)} = 25 %.`},
  {id:'a3',l:'a',t:'Wer hat die Sau?',q:'Du rufst die Eichel-Sau. Wie wahrscheinlich hat sie Resi?',run:rest(MY_EI,o=>({hit:o[1].includes(0),cards:[]})),p:1/3,
   how:`Du hast die Sau nicht, also liegt sie bei Sepp, Resi oder Hias. Alle drei haben gleich viele Karten, darum ist es für jeden ${fr(1,3)} ≈ 33,3 %.`},
  {id:'a4',l:'a',t:'Zählt sie was?',q:'Du ziehst eine Karte. Wie wahrscheinlich zählt sie null Augen?',run:one(c=>pts(c)===0),p:12/32,
   how:`Neuner, Achter und Siebener zählen nichts. Das sind 3 · 4 = 12 von 32 Karten: ${fr(12,32)} = ${fr(3,8)} = 37,5 %.`},
  {id:'b1',l:'b',t:'Der Alte bei dir',q:'Du bekommst 8 Karten. Wie wahrscheinlich ist der Eichel-Ober dabei?',run:h8(h=>h.includes(3)),p:.25,
   how:`Der Alte liegt auf einem von 32 Plätzen, 8 davon gehören dir: ${fr(8,32)} = 25 %. Im Schnitt hast du ihn also in jedem vierten Spiel.`},
  {id:'b2',l:'b',t:'Zwei Trümpfe hintereinander',q:'Du hebst die ersten zwei Karten auf. Wie wahrscheinlich sind beide Trumpf?',run:rng=>{const h=hand(rng).slice(0,2);return{hit:h.every(isT),cards:h};},p:14/32*13/31,
   how:`Ziehen ohne Zurücklegen: Bei der zweiten Karte fehlt schon ein Trumpf und eine Karte. ${fr(14,32)} · ${fr(13,31)} ≈ 18,3 %.`},
  {id:'b3',l:'b',t:'Wenigstens ein Ober',q:'Wie wahrscheinlich hast du unter deinen 8 Karten mindestens einen Ober?',run:h8(h=>h.some(c=>(c&7)===3)),p:1-hyp(32,4,8,0),
   how:`Einfacher ist das Gegenereignis „kein Ober“: Alle vier Ober müssen auf den 24 Plätzen der anderen liegen. ${fr(24,32)} · ${fr(23,31)} · ${fr(22,30)} · ${fr(21,29)} ≈ 29,5 %. Also 100 % − 29,5 % = 70,5 %.`},
  {id:'b4',l:'b',t:'Der Alte und der Blaue',q:'Wie wahrscheinlich bekommst du den Eichel-Ober und den Gras-Ober zusammen?',run:h8(h=>h.includes(3)&&h.includes(11)),p:8/32*7/31,
   how:`Der Alte liegt mit ${fr(8,32)} bei dir. Dann bleiben dir noch 7 von 31 Plätzen für den Blauen: ${fr(8,32)} · ${fr(7,31)} ≈ 5,6 %. Das passiert ungefähr in jedem 18. Spiel.`},
  {id:'c1',l:'c',t:'Genau vier Trümpfe',q:'Wie wahrscheinlich hast du im Sauspiel genau 4 der 14 Trümpfe auf der Hand?',run:h8(h=>h.filter(isT).length===4),p:hyp(32,14,8,4),
   how:`Ziehen ohne Zurücklegen, die Reihenfolge ist egal: 4 aus 14 Trümpfen und 4 aus 18 anderen Karten. ${bf(bi(14,4)+' · '+bi(18,4),bi(32,8))} = ${bf('1001 · 3060','10 518 300')} ≈ 29,1 %.`},
  {id:'c2',l:'c',t:'Ein Blatt zum Spielen',q:'Wie wahrscheinlich hast du mindestens 5 der 14 Trümpfe?',run:h8(h=>h.filter(isT).length>=5),p:[5,6,7,8].reduce((a,k)=>a+hyp(32,14,8,k),0),
   how:`Addiere die Fälle mit 5, 6, 7 und 8 Trümpfen: ${bf(bi(14,'k')+' · '+bi(18,'8−k'),bi(32,8))} für k = 5 bis 8. Das sind rund 15,5 % + 4,4 % + 0,6 % + 0,03 % ≈ 20,5 %.`},
  {id:'c3',l:'c',t:'Alter und Blauer in einer Hand',q:'Du hast weder den Eichel-Ober noch den Gras-Ober. Wie wahrscheinlich sitzen beide beim selben Mitspieler?',run:rest(MY_OB,o=>({hit:o.some(h=>h.includes(3)&&h.includes(11)),cards:[]})),p:7/23,
   how:`Bedingte Wahrscheinlichkeit: 24 Karten sind verdeckt. Egal, wer den Alten hat: Von den übrigen 23 Plätzen gehören ihm noch 7. Also ${fr(7,23)} ≈ 30,4 %. Meist sitzen die beiden getrennt.`},
  {id:'c4',l:'c',t:'Geht die Farbe durch?',q:'Du hast den Eichel-König und den Eichel-Neuner. Wie wahrscheinlich hat jeder der drei anderen mindestens eine Eichel, die nicht Trumpf ist?',run:rest(MY_EI,o=>({hit:o.every(h=>h.some(c=>c>>3===0&&!isT(c))),cards:[]})),p:1-(3*1820-3*70)/10626,
   how:`Außerhalb deiner Hand gibt es noch 4 Eichel ohne Trumpf auf 24 Plätzen, das sind ${bi(24,4)} = 10 626 Lagen. Ein bestimmter Spieler ist frei: ${bi(16,4)} = 1820 Lagen. Zwei bestimmte sind frei: ${bi(8,4)} = 70. Mit der Siebformel: 1 − ${bf('3 · 1820 − 3 · 70','10 626')} ≈ 50,6 %. Fast in jedem zweiten Spiel kann also gleich einer stechen.`},
  {id:'c5',l:'c',t:'Zehn Spiele, dreimal der Alte',q:'Ihr spielt 10 Runden. Wie wahrscheinlich hast du den Eichel-Ober mindestens dreimal?',run:rng=>{let n=0;for(let i=0;i<10;i++)if(rng()<.25)n++;return{hit:n>=3,cards:[]};},p:1-[0,1,2].reduce((a,k)=>a+bin(10,.25,k),0),
   how:`Eine Bernoulli-Kette mit n = 10 und p = ${fr(1,4)}. Rechne über das Gegenereignis: 1 − P(X ≤ 2) = 1 − (0,056 + 0,188 + 0,282) ≈ 47,4 %.`}];

/* ---------- Rechenaufgaben ---------- */
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1)),pk=(r,a)=>a[Math.floor(r()*a.length)];
// Vier verschiedene Antworten, gemischt. good und bad sind fertige Texte.
function mk(r,q,good,bad,why,x){const o=[String(good)];for(const b of bad){const s=String(b);if(!o.includes(s)&&o.length<4)o.push(s);}shuffle(o,r);return Object.assign({q,o,ok:o.indexOf(String(good)),why},x);}
const near=(v,d)=>d.map(x=>v+x).filter(x=>x>=0&&x!==v);
const GR=[['ein Ober',4],['eine Sau',4],['eine Herz-Karte',8],['Trumpf im Sauspiel',14]],GP=[['Ober',4],['Säue',4],['Trümpfe',14],['Herz-Karten',8]];
const ggt=(a,b)=>b?ggt(b,a%b):a;
const GEN={
 a:{
  rest:r=>{const h=ri(r,2,5),g=ri(r,3,13-h),v=14-h-g;return mk(r,`Im Sauspiel gibt es 14 Trümpfe. ${g} sind schon gefallen, ${h} hast du noch auf der Hand. Wie viele haben die anderen?`,v,shuffle(near(v,[1,-1,2,h]),r),`14 − ${g} − ${h} = <b>${v}</b>. Mitzählen lohnt sich: Bei 0 kann dich keiner mehr stechen.`);},
  bis61:r=>{const v=ri(r,8,34),a=61-v;return mk(r,`Deine Partei hat ${a} Augen. Zum Gewinnen braucht der Spieler 61. Wie viele fehlen noch?`,v,shuffle(near(v,[1,-1,10,-2]),r),`61 − ${a} = <b>${v}</b>. Mit genau 60 Augen hätte der Spieler verloren.`);},
  anteil:r=>{const g=pk(r,GR),d=ggt(g[1],32),W={4:[[1,4],[1,32],[4,28]],8:[[1,8],[8,24],[1,3]],14:[[14,18],[1,2],[8,32]]}[g[1]];return mk(r,`Du ziehst aus 32 Karten eine. Welcher Anteil der Karten ist ${g[0]}?`,fr(g[1]/d,32/d),W.map(w=>fr(w[0],w[1])),`Das sind ${g[1]} von 32 Karten: ${fr(g[1],32)} = ${fr(g[1]/d,32/d)}.`);},
  proz:r=>{const n=pk(r,[20,25,50]),w=ri(r,Math.round(n*.2),Math.round(n*.8)),v=w/n*100;return mk(r,`Du hast ${w} von ${n} Spielen gewonnen. Wie viel Prozent sind das?`,num(v)+' %',shuffle([w,100-v,v+5,v-5].filter(x=>x!==v&&x>=0),r).map(x=>num(x)+' %'),`${fr(w,n)} = ${fr(v,100)} = <b>${num(v)} %</b>. Das nennt man relative Häufigkeit.`);},
  proz2:r=>{const n=pk(r,[20,40,50,60,80]),p=pk(r,[10,20,25,30,40,60,75]),v=n*p/100;if(v%1)return GEN.a.proz2(r);return mk(r,`Hias gewinnt ${p} % von ${n} Spielen. Wie viele sind das?`,v,shuffle([p,n-v,v+5,v-2,v*2].filter(x=>x!==v&&x>0),r),`${p} % von ${n} sind ${fr(p,100)} · ${n} = <b>${v}</b>.`);},
  stich:r=>{const cs=shuffle([...Array(32).keys()],r).slice(0,4),v=cs.reduce((a,c)=>a+pts(c),0);return mk(r,'Wie viele Augen liegen in diesem Stich?',v,shuffle([1,-1,2,-2,10,4].map(x=>v+x).filter(x=>x>=0),r),`${cs.map(pts).join(' + ')} = <b>${v}</b>.`,{cards:cs});},
  sau:r=>{const f=ri(r,0,1);return mk(r,f?'Du suchst die Gras-Sau, sie ist noch nicht gefallen und du hast sie nicht. Sepp hat gerade Gras nicht bedient. Wie wahrscheinlich hat sie jetzt Resi?':'Du rufst die Gras-Sau. Wie wahrscheinlich hat sie Hias?',f?fr(1,2):fr(1,3),[f?fr(1,3):fr(1,2),fr(1,4),fr(1,8)],f?`Sepp hat kein Gras, also bleiben nur Resi und Hias: <b>${fr(1,2)}</b>.`:`Drei Mitspieler kommen infrage, alle gleich wahrscheinlich: <b>${fr(1,3)}</b>.`);},
  mehr:r=>{const [a,b]=shuffle([['einen Ober',4],['eine Eichel-Karte',8],['einen Trumpf im Sauspiel',14],['eine Karte ohne Augen',12]],r),w=a[1]>b[1]?a:b;return mk(r,`Du ziehst eine Karte. Was ist wahrscheinlicher: ${a[0]} zu ziehen oder ${b[0]}?`,w[0][0].toUpperCase()+w[0].slice(1),[(w===a?b:a)[0]].map(x=>x[0].toUpperCase()+x.slice(1)).concat('Beides gleich'),`${a[1]} von 32 Karten gegen ${b[1]} von 32 Karten. Mehr passende Karten heißt: wahrscheinlicher.`);}
 },
 b:{
  pfad:r=>{const [n,K]=pk(r,GP);return mk(r,`Du hebst zwei Karten auf. Wie wahrscheinlich sind beide ${n}?`,`${fr(K,32)} · ${fr(K-1,31)}`,[`${fr(K,32)} · ${fr(K,32)}`,`${fr(K,32)} + ${fr(K-1,31)}`,`${fr(K,32)} · ${fr(K-1,32)}`],`Ohne Zurücklegen: Nach der ersten Karte bleiben ${K-1} passende von 31. Das Ergebnis ist ungefähr ${pc(K*(K-1)/992)}.`);},
  gegen:r=>{const n=ri(r,2,5),v=1-.75**n;return mk(r,`Den Eichel-Ober bekommst du in einem Spiel mit 25 % Wahrscheinlichkeit. Wie wahrscheinlich hast du ihn in ${n} Spielen mindestens einmal?`,pc(v),[pc(.75**n),pc(Math.min(1,n*.25)),pc(.25**n),pc(v/2)].filter(x=>x!==pc(v)),`Gegenereignis „nie“: 0,75<sup>${n}</sup> ≈ ${pc(.75**n)}. Also 100 % − ${pc(.75**n)} = <b>${pc(v)}</b>.`);},
  gegen2:r=>{const [n,K]=pk(r,GP.filter(x=>x[1]!==14)),k=ri(r,2,4);let q=1,s=[];for(let i=0;i<k;i++){q*=(32-K-i)/(32-i);s.push(fr(32-K-i,32-i));}const v=1-q;return mk(r,`Du hebst ${k} Karten auf. Wie wahrscheinlich ist mindestens eine der ${K} ${n==='Ober'?'Ober-Karten':n} dabei?`,pc(v),[pc(q),pc(k*K/32),pc((K/32)**k),pc(v/2)].filter(x=>x!==pc(v)),`Gegenereignis „keine dabei“: ${s.join(' · ')} ≈ ${pc(q)}. Also 100 % − ${pc(q)} = <b>${pc(v)}</b>.`);},
  erw:r=>{const n=pk(r,[40,60,80,120,200]),v=n/4;return mk(r,`Ihr spielt ${n} Runden. Wie oft hast du den Eichel-Ober ungefähr auf der Hand?`,v+'-mal',[n/8,n/2,n/32*4+5,n/3].map(x=>Math.round(x)+'-mal'),`Pro Spiel ist die Wahrscheinlichkeit ${fr(8,32)} = 25 %. ${n} · 0,25 = <b>${v}</b>. An einem Abend kann es natürlich auch mal öfter oder seltener sein.`);},
  rel:r=>{let a,b,n,m;do{n=pk(r,[20,25,40]);m=pk(r,[50,80]);a=ri(r,8,n-4);b=ri(r,20,m-10);}while(Math.abs(a/n-b/m)<.04||(a/n>b/m)===(a>b));const w=a/n>b/m?'Sepp':'Resi';return mk(r,`Sepp hat ${a} von ${n} Spielen gewonnen, Resi ${b} von ${m}. Wer war erfolgreicher?`,w,[w==='Sepp'?'Resi':'Sepp','Beide gleich'],`Vergleiche die relativen Häufigkeiten: Sepp ${pc(a/n)}, Resi ${pc(b/m)}.`);},
  verd:r=>{const t=ri(r,2,8),o=pk(r,[12,15,18]);return mk(r,`Bei den drei anderen liegen noch ${o} Karten, darunter ${t} Trümpfe. Einer spielt eine davon ganz zufällig. Wie wahrscheinlich ist es ein Trumpf?`,pc(t/o),[pc(t/32),pc(t/14),pc((o-t)/o),pc(1/t),pc(t/(o+6))].filter(x=>x!==pc(t/o)),`Laplace: günstige durch mögliche Fälle, ${fr(t,o)} ≈ <b>${pc(t/o)}</b>. Echte Spieler wählen aber nicht zufällig.`);},
  spitz:r=>{const k=ri(r,2,4);let v=1,s=[];for(let i=0;i<k;i++){v*=(8-i)/(32-i);s.push(fr(8-i,32-i));}return mk(r,`Wie wahrscheinlich bekommst du die ${k===4?'vier':k===3?'drei':'zwei'} höchsten Ober alle auf einmal?`,pc(v),[pc(.25**k),pc(v*2),pc(1/4),pc(k/8)],`Jeder Ober muss auf einem deiner Plätze liegen, und jedes Mal ist einer weniger frei: ${s.join(' · ')} ≈ <b>${pc(v)}</b>.`);}
 },
 c:{
  formel:r=>{const [n,K]=pk(r,GP),k=ri(r,1,3);return mk(r,`Du bekommst 8 von 32 Karten. Mit welchem Term rechnest du „genau ${k} ${n}“ aus? (Davon gibt es ${K}.)`,bf(bi(K,k)+' · '+bi(32-K,8-k),bi(32,8)),[bf(bi(K,k)+' + '+bi(32-K,8-k),bi(32,8)),bf(bi(K,k),bi(32,8)),bf(bi(8,k)+' · '+bi(32,8-k),bi(32,8))],`${k} aus ${K} passenden und ${8-k} aus ${32-K} anderen Karten, geteilt durch alle Möglichkeiten. Das ergibt ${pc(hyp(32,K,8,k))}.`);},
  hyper:r=>{const [n,K]=pk(r,GP.filter(x=>x[1]!==14)),k=ri(r,0,2),v=hyp(32,K,8,k);return mk(r,`Wie wahrscheinlich hast du unter deinen 8 Karten ${k===0?'gar '+(n==='Ober'?'keinen':'keine'):'genau '+k} der ${K} ${n}?`,pc(v),shuffle([0,1,2,3].filter(j=>j!==k).map(j=>pc(hyp(32,K,8,j))),r).concat(pc(k/K+.05)),`${bf(bi(K,k)+' · '+bi(32-K,8-k),bi(32,8))} ≈ <b>${pc(v)}</b>.`);},
  wahl:r=>{const [n,K]=pk(r,[['Obern',4],['Trümpfen',14],['Herz-Karten',8],['Karten auf deiner Hand',8]]),k=ri(r,2,3),v=binom(K,k);let a=1;for(let i=0;i<k;i++)a*=K-i;return mk(r,`Wie viele Möglichkeiten gibt es, aus ${K} ${n} genau ${k} auszuwählen? Die Reihenfolge ist egal.`,v,[a,K*k,K**k,v+K],`${bi(K,k)} = <b>${v}</b>. Mit Reihenfolge wären es ${a}, jede Auswahl zählt dann aber ${k===2?'2':'6'}-mal.`);},
  bmin:r=>{const n=pk(r,[6,8,10,12]),k=ri(r,2,3),w=[];let q=0;for(let i=0;i<k;i++){q+=bin(n,.25,i);w.push(pc(bin(n,.25,i)));}return mk(r,`Ihr spielt ${n} Runden. Wie wahrscheinlich hast du den Eichel-Ober mindestens ${k}-mal? (p = 0,25)`,pc(1-q),[pc(q),pc(bin(n,.25,k)),pc(1-q-bin(n,.25,k)),pc(k/n)].filter(x=>x!==pc(1-q)),`Gegenereignis „höchstens ${k-1}-mal“: ${w.join(' + ')} ≈ ${pc(q)}. Also ungefähr <b>${pc(1-q)}</b>.`);},
  sitz:r=>{const m=ri(r,3,8),v=(m-1)/(3*m-1);return mk(r,`Jeder hat noch ${m} Karten. Blauer und Roter sind noch im Spiel, du hast keinen davon. Du weißt sicher, dass Sepp den Blauen hat. Wie wahrscheinlich hat er auch den Roten?`,pc(v),[pc(1/3),pc((m-1)/(4*m-1)),pc(m/(3*m-1)),pc(1/9)].filter(x=>x!==pc(v)),`Bei den anderen liegen noch ${3*m} Karten. Ohne den Blauen bleiben ${3*m-1} Plätze, ${m-1} davon bei Sepp: ${fr(m-1,3*m-1)} ≈ <b>${pc(v)}</b>. Das ist weniger als ${fr(1,3)}, weil bei ihm schon ein Platz belegt ist.`);},
  schwelle:r=>{const e=pk(r,[3,6,9,15,30]),v=(150+e)/3;return mk(r,`Mit deinem Blatt bringt ein Sauspiel im Schnitt +${e} Punkte. Ein Solo bringt +150 oder −150. Ab welcher Gewinnwahrscheinlichkeit ist das Solo im Schnitt besser?`,`über ${num(v)} %`,[`über ${num(100-v)} %`,`über ${num(v+10)} %`,'über 75 %','über 50 %'].filter(x=>x!==`über ${num(v)} %`),`Der Erwartungswert des Solos ist 150p − 150(1 − p) = 300p − 150. Aus 300p − 150 &gt; ${e} folgt p &gt; ${fr(150+e,300)} = <b>${num(v)} %</b>.`);},
  krit:r=>{const n=pk(r,[16,20,24,30,40]);let P=0,k=-1;while(P+bin(n,.25,k+1)<=.05){k++;P+=bin(n,.25,k);}const t=j=>j<0?'gar nicht':j===0?'nur bei X = 0':`bei X ≤ ${j}`;return mk(r,`X zählt den Eichel-Ober in ${n} Spielen. Du prüfst H<sub>0</sub>: p ≥ 0,25 auf dem 5-%-Niveau. Wann verwirfst du H<sub>0</sub>?`,t(k),[t(k+1),t(k+2),t(Math.round(n/4))].concat(t(k-1)),`Unter p = 0,25 ist P(X ≤ ${k}) ≈ ${pc(P)}, aber P(X ≤ ${k+1}) ≈ ${pc(P+bin(n,.25,k+1))} liegt schon über 5 %. Der Ablehnungsbereich endet also bei <b>${k}</b>.`);},
  fehler:r=>{const e=ri(r,0,1),A='Fehler 1. Art',B='Fehler 2. Art';return mk(r,`H<sub>0</sub>: „Es wird fair gemischt.“ ${e?'Es wird fair gemischt, aber der Test verwirft H<sub>0</sub>, und du beschuldigst den Geber zu Unrecht.':'Der Geber schummelt, aber der Test verwirft H<sub>0</sub> nicht.'} Was ist passiert?`,e?A:B,[e?B:A,'Kein Fehler'],e?`H<sub>0</sub> ist wahr und wird trotzdem verworfen: <b>${A}</b>. Seine Wahrscheinlichkeit begrenzt das Signifikanzniveau.`:`H<sub>0</sub> ist falsch und wird trotzdem beibehalten: <b>${B}</b>.`);},
  bern:r=>{const n=pk(r,[8,10,12]),k=ri(r,1,4),v=bin(n,.25,k);return mk(r,`Ihr spielt ${n} Runden. Wie wahrscheinlich hast du den Eichel-Ober genau ${k===1?'einmal':k+'-mal'}? (p = 0,25)`,pc(v),[pc(.25**k*.75**(n-k)),pc(k/n),pc(bin(n,.25,k+1)),pc(bin(n,.75,k)),pc(v/2)].filter(x=>x!==pc(v)),`Bernoulli-Kette: ${bi(n,k)} · 0,25<sup>${k}</sup> · 0,75<sup>${n-k}</sup> ≈ <b>${pc(v)}</b>. Den Vorfaktor nicht vergessen, er zählt die Reihenfolgen.`);},
  ewert:r=>{const p=pk(r,[40,45,55,60,65,70]),v=3*p-150,s=x=>(x>0?'+':x<0?'−':'')+Math.abs(x)+' Punkte';return mk(r,`Ein Solo zählt 50 Punkte von jedem der drei Gegner, also +150 oder −150. Du gewinnst es mit ${p} %. Wie hoch ist der Erwartungswert?`,s(v),[s(-v),s(1.5*p),s(v/3),s(150)],`150 · ${num(p/100)} − 150 · ${num(1-p/100)} = <b>${s(v)}</b>. ${v>0?'Auf Dauer lohnt sich das Solo.':'Auf Dauer verlierst du damit.'}`);},
  beding:r=>{const S=pk(r,[20,25,40]),N=100-S,sw=Math.round(S*pk(r,[.6,.7,.8]))||12,nw=Math.round(N*pk(r,[.3,.4,.5]));return mk(r,'Hias hat 100 Spiele mitgeschrieben. Wie wahrscheinlich hat er gewonnen, wenn er selbst der Spieler war?',pc(sw/S),[pc(sw/100),pc(sw/(sw+nw)),pc((sw+nw)/100),pc(S/100)].filter(x=>x!==pc(sw/S)),`Es zählen nur die ${S} Spiele, in denen er Spieler war: P(gewonnen | Spieler) = ${fr(sw,S)} = <b>${pc(sw/S)}</b>.`,{tab:[['','Spieler','Gegner','Summe'],['gewonnen',sw,nw,sw+nw],['verloren',S-sw,N-nw,100-sw-nw],['Summe',S,N,100]]});},
  sigma:r=>{const n=pk(r,[12,48,108,192]),s=Math.sqrt(n*3/16);return mk(r,`X zählt, wie oft du in ${n} Spielen den Eichel-Ober bekommst (p = 0,25). Wie groß sind Erwartungswert und Standardabweichung?`,`μ = ${n/4}, σ = ${num(s)}`,[`μ = ${n/4}, σ = ${num(s*s)}`,`μ = ${n/2}, σ = ${num(s)}`,`μ = ${n/4}, σ = ${num(Math.sqrt(n/4))}`],`μ = n · p = ${n} · 0,25 = ${n/4}. σ = √(n · p · (1 − p)) = √${num(s*s)} = <b>${num(s)}</b>.`);},
  test:r=>{const n=20,k=ri(r,0,4);let P=0;for(let i=0;i<=k;i++)P+=bin(n,.25,i);const rej=P<=.05,A=`P(X ≤ ${k}) ≈ ${pc(P)}`,g=rej?`Ja, denn ${A}`:`Nein, denn ${A}`;return mk(r,`Resi behauptet: „Beim Mischen wird geschummelt, ich bekomme den Eichel-Ober zu selten!“ In ${n} Spielen hatte Resi ihn ${k===0?'nie':k===1?'einmal':k+'-mal'}. Nullhypothese: p ≥ 0,25. Kannst du sie auf dem 5-%-Niveau verwerfen?`,g,[rej?`Nein, denn ${A}`:`Ja, denn ${A}`,`Ja, denn ${k} ist kleiner als μ = 5`],`Bei fairem Mischen ist ${A}. Das ist ${rej?'höchstens':'mehr als'} 5 %, also wird H<sub>0</sub> <b>${rej?'verworfen':'nicht verworfen'}</b>. ${rej?'Ein Beweis ist das nicht, der Irrtum bleibt möglich.':'So etwas kommt auch bei fairem Mischen oft genug vor.'}`);}
 }};
/* Themen je Stufe: e = Schätzfragen (EST), g = Aufgaben (GEN). Jede Frage gehört zu genau einem Thema. */
const TOP={
 a:[{k:'chance',t:'Anteile und Chancen',d:'Welcher Teil der Karten passt?',e:['a1','a2','a4','a3'],g:['anteil','mehr','sau']},
  {k:'prozent',t:'Prozent und Häufigkeit',d:'Gewonnene Spiele in Prozent ausdrücken.',e:[],g:['proz','proz2']},
  {k:'zaehlen',t:'Augen und Trümpfe zählen',d:'Kopfrechnen, das am Tisch wirklich hilft.',e:[],g:['rest','bis61','stich']}],
 b:[{k:'laplace',t:'Laplace und relative Häufigkeit',d:'Günstige durch mögliche Fälle, und was man über viele Spiele erwartet.',e:['b1'],g:['verd','erw','rel']},
  {k:'pfad',t:'Pfadregel',d:'Mehrere Karten nacheinander, ohne Zurücklegen.',e:['b2','b4'],g:['pfad','spitz']},
  {k:'gegen',t:'Gegenereignis',d:'„Mindestens einmal“ rechnet man am besten andersherum.',e:['b3'],g:['gegen','gegen2']}],
 c:[{k:'kombi',t:'Kombinatorik',d:'Blätter zählen mit dem Binomialkoeffizienten.',e:['c1','c2','c4'],g:['formel','hyper','wahl']},
  {k:'beding',t:'Bedingte Wahrscheinlichkeit',d:'Was ändert sich, wenn du schon etwas weißt?',e:['c3'],g:['beding','sitz']},
  {k:'bern',t:'Bernoulli-Ketten',d:'Viele Runden, jedes Mal dieselbe Chance.',e:['c5'],g:['bern','bmin']},
  {k:'ewert',t:'Erwartungswert und Streuung',d:'Lohnt sich das Solo auf Dauer?',e:[],g:['ewert','schwelle','sigma']},
  {k:'test',t:'Hypothesentest',d:'Pech oder gezinkt? Wann ein Verdacht begründet ist.',e:[],g:['test','krit','fehler']}]};
// n Fragen zu einem Thema (t) oder gemischt. Die Aufgabenarten wechseln sich ab, keine Frage kommt doppelt.
function round(l,r,n,t){n=n||6;const T=t&&TOP[l].find(x=>x.k===t),ks=shuffle(T?T.g.slice():Object.keys(GEN[l]),r),out=[],seen=new Set();
  for(let i=0;out.length<n&&i<200;i++){const k=ks[i%ks.length],q=GEN[l][k](r),id=q.q+'|'+(q.tab||q.cards||'');if(seen.has(id))continue;seen.add(id);out.push(Object.assign(q,{k}));}return out;}

/* ---------- Karten-Rechner ---------- */
const GRP=[['tr','Trümpfe im Sauspiel',c=>isT(c)],['ob','Ober',c=>(c&7)===3],['un','Unter',c=>(c&7)===4],['ou','Ober und Unter',c=>(c&7)===3||(c&7)===4],['sa','Säue',c=>(c&7)===0],['ei','Eichel ohne Trumpf',c=>c>>3===0&&!isT(c)]];
function dist(k,short){const cs=[...Array(32).keys()].filter(c=>!short||(c&7)<6),N=cs.length,K=cs.filter(GRP.find(g=>g[0]===k)[2]).length,n=short?6:8,P=[];for(let i=0;i<=Math.min(K,n);i++)P.push(hyp(N,K,n,i));return{N,K,n,P,mu:n*K/N};}
return{binom,hyp,bin,num,pc,fr,bi,bf,EST,GEN,TOP,round,GRP,dist};
})();
if(typeof module!=='undefined')module.exports=SM;
