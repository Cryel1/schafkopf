/* Wirtshaus-Sprüche fürs Spielende. Schultauglich: keine Flüche, kein Alkohol.
   k = Schlüssel (auch Dateiname für fertige Audios unter audio/<k>.mp3), t = Anzeige, g = Gruppe.
   Gruppen: win, lose, sw (Schneider gewonnen), sl (Schneider verloren), xw/xl (schwarz), ro (Ramsch überstanden),
   rl (Ramsch verloren), du (Durchmarsch), last (letzter Stich gehört mir), any (passt immer). */
const SPR=[
  ['w1','Wer ko, der ko!','win'],['w2','Des hamma!','win'],['w3','Sauber, des hod highaut!','win'],['w4','Mia san mia!','win'],
  ['w5','Des war a gmahde Wiesn!','win'],['w6','Do schaugst, gell?','win'],['w7','Gelernt is gelernt!','win'],
  ['l1','Ja mei, heid is ned mei Dog.','lose'],['l2','Nächsts Moi pack ma’s!','lose'],['l3','Des Blatt war a Schmarrn!','lose'],
  ['l4','Mit dene Kartn ko ma nix macha.','lose'],['l5','Do legst di nieda!','lose'],['l6','Wer ned wagt, der ned gwinnt!','lose'],['l7','Oiwei des Gleiche mit mir!','lose'],
  ['s1','Schneider! Do bleibt nix übrig!','sw'],['s2','Ausgschneidert, sauber!','sw'],
  ['s3','Schneider – des duad weh!','sl'],['s4','Wenigstens ned schwarz!','sl'],
  ['x1','Schwarz! Ned amoi oan Stich!','xw'],['x2','Koan Stich für eich!','xw'],
  ['x3','Schwarz? Do sog i nix mehr.','xl'],
  ['r1','Glück ghabt – davokemma!','ro'],['r2','Ramsch überlebt!','ro'],
  ['r3','Ramsch verlorn – des is a Kas!','rl'],['r4','De meistn Augn – ausgrechnet i!','rl'],
  ['d1','Durchmarsch! Do schaugts!','du'],
  ['e1','Und da Letzte ghört mir!','last'],['e2','Den Letztn nimm i aa no mit!','last'],
  ['a1','Mischen, abheben, geben – weiter geht’s!','any'],['a2','A Spezi und no a Rundn!','any'],['a3','Herrschaftszeitn!','any'],['a4','Kartln is wos Scheens!','any']
].map(([k,t,g])=>({k,t,g}));
/* Die Freunde-Sprüche (nur mit Schalter „Freunde-Sprüche“), je Farbe des letzten Stichs: Eichel, Gras, Herz, Schellen. */
const SPR_FRIENDS=['Jason! Jason!','Lini, Linus rollt dich weg!','Döp, döp, döp – Basti Nützel!','Weggeradtket!'].map((t,i)=>({k:'f'+i,t,g:'friend',s:i}));
const SPR_ALL={};[...SPR,...SPR_FRIENDS].forEach(x=>SPR_ALL[x.k]=x);
/* Lage am Spielende → Gruppen, von speziell nach allgemein. o: {ram, win, schneider, schwarz, durch, ramLose, last} */
function sprGroups(o){const g=[];
  if(o.ram){if(o.durch)g.push('du');g.push(o.ramLose?'rl':'ro');g.push(o.ramLose?'lose':'win');}
  else{if(o.schwarz)g.push(o.win?'xw':'xl');if(o.schneider||o.schwarz)g.push(o.win?'sw':'sl');g.push(o.win?'win':'lose');}
  return g;}
/* Drei verschiedene Sprüche zur Auswahl. rnd: Zufallsfunktion 0..1. friendSuit: Farbe (0–3) oder -1. */
function sprPick(o,rnd,friendSuit){rnd=rnd||Math.random;const gs=sprGroups(o),out=[];
  const from=list=>{const c=SPR.filter(x=>list.includes(x.g)&&!out.includes(x));return c.length?c[Math.floor(rnd()*c.length)]:null;};
  const add=x=>{if(x&&out.length<3&&!out.includes(x))out.push(x);};
  add(from([gs[0]]));add(from(gs.slice(0,2)));
  if(friendSuit>=0)add(SPR_FRIENDS[friendSuit]);else add(from(o.last?['last','any']:['any']));
  while(out.length<3)add(from(gs.concat('any')));
  return out;}
/* Fertige Audios (bairische KI-Stimme „Rudolf“, erzeugt mit ElevenLabs) unter audio/<k>.mp3. Wird beim Einbauen gefüllt. */
const SPR_AUDIO={};
