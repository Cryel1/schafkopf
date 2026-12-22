// ===== Das Schafkopf-Buch: Geschichte, Wortherkunft, Bräuche zum Durchblättern =====
// Eigene Ansicht #buch. Keine Spielregeln (die stehen unter #regeln).
// Jede Aussage ist mit einer Quelle belegt (Schlüssel aus KQ in knowledge.js).
(function(){
const BQ=Object.assign({},typeof KQ!=='undefined'?KQ:{});
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const D=()=>window.SK_DECK;
const suit=i=>{const y=D()?D().sym(i):{id:'bp'+i,col:''};return `<svg class="bk-suit" viewBox="0 0 24 24" aria-hidden="true"${y.col?` style="color:${y.col}"`:''}><use href="#${y.id}"/></svg>`;};
const card=(c,cap)=>`<figure class="bk-fig"><div class="card s${c>>3} bk-card" aria-hidden="true">${D()?D().card(c):(typeof bayernCard==='function'?bayernCard(c):'')}</div>${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`;
const cards=(list)=>`<div class="bk-cards">${list.map(x=>card(x[0],x[1])).join('')}</div>`;
const box=(t,x)=>`<aside class="bk-box"><b>${t}</b>${x}</aside>`;
const rauten='<div class="bk-rauten" aria-hidden="true"></div>';

// ---------- Inhalt ----------
// ch: Kapitel-Nr. (Startseite eines Kapitels hat ct = Kapiteltitel)
const CH=['Woher kommt der Schafkopf?','Warum heißt er „Schafkopf“?','Das Blatt','Die Sprache am Tisch','Bräuche und Wirtshaus','Schafkopf heute','Sprüche zum Nachlesen'];
const ROM=['I','II','III','IV','V','VI','VII'];
const PAGES=[
 {k:'exlibris'},
 {k:'toc'},
 // ---------- I Geschichte ----------
 {ch:0,ct:1,h:'Ein Spiel aus dem Norden',q:['enwiki','dewiki','pagat'],x:`
  <p class="bk-drop">Wer glaubt, der Schafkopf sei in einem bayerischen Wirtshaus erfunden worden, der irrt. Die ältesten Spuren führen nach Mitteldeutschland, vor allem nach <b>Sachsen</b>.</p>
  <p><b>1780</b> taucht ein „Schaafkopf“ in dem Theaterstück <i>Die dankbare Tochter</i> auf. Zwei Jahre später, <b>1782</b>, steht er in einem sächsischen Straf- und Bußgeldkatalog – aber nicht als verbotenes Glücksspiel, sondern als erlaubtes Spiel.</p>
  <p>Anfang des 19. Jahrhunderts beschreibt Paul Hammer in Leipzig schon <b>neun verschiedene Arten</b>, Schafkopf zu spielen. Ungefähr zur selben Zeit entsteht aus dem alten Schafkopf ein neues Spiel: der <b>Skat</b>.</p>`},
 {ch:0,h:'Der Weg nach Bayern',q:['dewiki','enwiki'],x:`
  <p class="bk-drop">Über Franken wandert das Spiel nach Süden. In den <b>1840er-Jahren</b> ist es dort schon weit verbreitet – darüber berichtet 1843 sogar eine Zeitung in Amberg.</p>
  <p><b>1849</b> wird in <b>Gräfenberg</b> (Oberfranken) zum ersten Mal ein Schafkopf nach bayerischen Regeln erwähnt.</p>
  <p>1876 dichtet L. Schwarzmann im Regensburger Conversations-Blatt <i>„Das edle Schafkopf-Spiel“</i>. Die ältesten aufgeschriebenen bayerischen Regeln erscheinen <b>1884 in Würzburg</b>, und 1895 kommt in Amberg das <i>Schafkopf-Büchlein</i> heraus.</p>
  ${box('Schon gewusst?','Auch im <i>Bayerischen Wörterbuch</i> von Johann Andreas Schmeller steht der Schafkopf schon 1837.')}`},
 {ch:0,h:'Neue Spiele kommen dazu',q:['enwiki','dewiki'],x:`
  <p class="bk-drop">Der Schafkopf von früher war nicht der von heute. Viele Spiele, die dir im Trainer ganz normal vorkommen, kamen erst nach und nach dazu:</p>
  <ul class="bk-list">
   <li><b>Sauspiel</b> (Rufspiel): in der ersten Hälfte des 19. Jahrhunderts, wahrscheinlich in Franken.</li>
   <li><b>Ramsch</b>: taucht zum ersten Mal 1933 auf.</li>
   <li><b>Bettel</b>: kommt 1956 dazu.</li>
   <li><b>Wenz</b>: wird 1974 noch als Sonderform beschrieben – heute gehört er fest dazu.</li></ul>
  <p>Auch die Schreibweise hat sich geändert: Bis Ende der 1960er-Jahre schrieb man oft noch „<b>Schaffkopf</b>“. Erst ab etwa 1970 setzte sich „Schafkopf“ durch.</p>`},
 {ch:0,h:'Regeln aus dem Hofbräuhaus',q:['dewiki','enwiki'],x:`
  <p class="bk-drop">Fast zweihundert Jahre lang hat jede Gegend, jedes Wirtshaus und jede Familie ein bisserl anders gespielt. Feste Regeln für ganz Bayern gab es lange nicht.</p>
  <p>Das änderte sich am <b>17. Dezember 1989</b>: Beim <b>1. Bayerischen Schafkopf-Kongress</b> im Münchner <b>Hofbräuhaus</b> legte der Bayerische Schafkopf-Verein die Regeln zum ersten Mal offiziell fest.</p>
  <p><b>2007</b> hat die Schafkopfschule in München das Regelwerk überarbeitet. 2023 erschien es sogar auf Englisch.</p>
  ${box('Trotzdem gilt am Tisch:','Hausregeln gibt es bis heute – darum fragt man vor dem ersten Spiel: „Wia spuin ma?“')}`},
 {ch:0,k:'zeit',h:'Zeitleiste',q:['enwiki','dewiki'],x:`<ol class="bk-time">
  <li><b>1780</b>„Schaafkopf“ in einem Theaterstück</li>
  <li><b>1782</b>Erlaubt im sächsischen Bußgeldkatalog</li>
  <li><b>1837</b>Im Bayerischen Wörterbuch</li>
  <li><b>1840er</b>Weit verbreitet in Franken</li>
  <li><b>1849</b>Bayerische Regeln in Gräfenberg</li>
  <li><b>1884</b>Älteste Regeln, gedruckt in Würzburg</li>
  <li><b>1933</b>Erster Ramsch</li>
  <li><b>1989</b>1. Schafkopf-Kongress im Hofbräuhaus</li>
  <li><b>2007</b>Neues Regelwerk der Schafkopfschule</li></ol>`},
 // ---------- II Name ----------
 {ch:1,ct:1,h:'Ein Rätsel bis heute',q:['dewiki','enwiki'],x:`
  <p class="bk-drop">Warum heißt ein Kartenspiel nach dem Kopf eines Schafs? Die ehrliche Antwort: <b>Das weiß keiner genau.</b> Es gibt aber mehrere Ideen:</p>
  <div class="bk-theo"><div class="bk-ico">${svgTafel()}</div><div><b>1. Die Kreidestriche</b><br>Früher schrieb man die Punkte mit Kreide auf eine Tafel. Neun oder zwölf Striche sollen zusammen wie ein Schafskopf ausgesehen haben. Für Bayern gibt es dafür aber <b>keine Belege</b>.</div></div>
  <div class="bk-theo"><div class="bk-ico">${svgKopf()}</div><div><b>2. „Schaffen“ und „Kopf“</b><br>Eine Erklärung aus der Mitte des 19. Jahrhunderts: Bei dem Spiel muss man mit dem Kopf arbeiten.</div></div>`},
 {ch:1,h:'Die Geschichte vom Fass',q:['dewiki','enwiki'],x:`
  <div class="bk-theo"><div class="bk-ico">${svgFass()}</div><div><b>3. Das „Schaff“</b><br>„Schaff“ ist ein altes oberdeutsches Wort für ein Fass oder einen Bottich. Man habe auf Fassdeckeln gespielt und darauf geklopft – daher „Schaffkopf“.</div></div>
  <p>Diese Geschichte hat Anfang der 1990er-Jahre ein Autor bekannt gemacht. Sie steht bis heute auf vielen Internetseiten. Aber: Fachleute lehnen sie einhellig ab, denn <b>keine alte Quelle belegt sie</b>.</p>
  <p>Und weil das Spiel aus Sachsen kommt, ist wohl auch der Name gar nicht bayerisch.</p>
  ${box('Merk dir:','Nur weil etwas oft im Internet steht, ist es noch lange nicht wahr. Gute Forscher fragen immer: <i>Wo steht das zuerst – und wer hat es belegt?</i>')}`},
 // ---------- III Blatt ----------
 {ch:2,ct:1,h:'Eichel, Gras, Herz, Schellen',q:['dtblatt','bayblatt'],x:`
  <div class="bk-suits">${suit(0)}${suit(1)}${suit(2)}${suit(3)}</div>
  <p class="bk-drop">Geschafkopft wird mit dem <b>deutschen Blatt</b>. Seine vier Farben sind im 16. Jahrhundert entstanden. Vorher waren auf Spielkarten oft Tiere, Blumen, Wappen oder Helme zu sehen.</p>
  <p>Das grüne Blatt hat viele Namen: <b>Gras, Grün, Laub</b> oder <b>Blatt</b>. Wer französische Karten kennt, kann übersetzen:</p>
  <table class="bk-tab"><tr><td>${suit(0)} Eichel</td><td>= Kreuz</td></tr><tr><td>${suit(1)} Gras</td><td>= Pik</td></tr><tr><td>${suit(2)} Herz</td><td>= Herz</td></tr><tr><td>${suit(3)} Schellen</td><td>= Karo</td></tr></table>
  <p class="bk-small">Das älteste erhaltene gedruckte Kartenspiel stammt von etwa 1450.</p>`},
 {ch:2,h:'Die Sau ist eigentlich ein Zweier',q:['dtblatt','pagat','bayblatt'],x:`
  ${card(24,'Die Schellen-Sau')}
  <p class="bk-drop">Die höchste Karte heißt eigentlich <b>Daus</b>. Das Wort kommt vom französischen <i>deux</i> oder lateinischen <i>duo</i> – also <b>zwei</b>! Die Einser sind schon im 16. Jahrhundert aus den deutschen Karten verschwunden. Darum sind auf der Sau zwei Farbzeichen.</p>
  <p>Und warum „<b>Sau</b>“? Früher waren auf diesen Karten <b>Wildschweine</b> abgebildet. Heute hat meist nur noch die Schellen-Sau eins.</p>
  <p>Auf den alten bayerischen Karten gab es kleine Bilder: Wildschwein mit Jagdhund (Schellen), der Weingott Bacchus (Eichel), meist Amor (Herz) und Einhorn, Hirsch und Adler (Gras). Heute sitzt auf der Gras-Sau eine Vase.</p>`},
 {ch:2,h:'Könige mit Turban',q:['bayblatt','dtblatt'],x:`
  <p class="bk-drop">Das bayerische Blatt hat eine lange Familiengeschichte. Sein Urahn ist das <b>Augsburger Bild</b> von etwa 1500. Damals spielte der Gras-Ober noch Dudelsack wie ein Hofnarr.</p>
  <p>Nach dem Dreißigjährigen Krieg, Mitte des 17. Jahrhunderts, schrumpfte das Blatt von 48 auf 36 Karten. Gras-Ober und Gras-Unter spielen seitdem <b>Trommel und Pfeife</b> – das Erkennungszeichen des bayerischen Blatts.</p>
  <p>Ende des 17. Jahrhunderts, während der <b>Türkenkriege</b>, tauschten Gras- und Eichel-König ihre Kronen gegen <b>Turbane</b>. Nach 1810 bekam der Eichel-König seine Krone zurück – der Gras-König behielt seinen Turban.</p>
  ${box('Doppelköpfig','Um 1854 entstand der „Münchner Typ“. Nach dem Zweiten Weltkrieg setzten sich die doppelköpfigen Karten durch – so wie die Karten in diesem Trainer.')}`},
 {ch:2,h:'Ober und Unter',q:['dtblatt','unter'],x:`
  ${cards([[3,'Ober'],[4,'Unter']])}
  <p class="bk-drop">Statt Dame und Bube hat das deutsche Blatt <b>Ober</b> und <b>Unter</b>. Der Ober stammt vermutlich vom <b>Ritter</b> aus dem Tarot-Kartenspiel ab.</p>
  <p>„Unter“ ist die Kurzform von <b>Untermann</b> – das hieß so viel wie Untergebener. Ein Forscher meinte: König, Ober und Unter stehen für General, Offizier und Unteroffizier.</p>
  <p>Schon <b>1377</b> beschrieb Johannes von Rheinfelden die niedrigste Bildkarte: einen Marschall, damals wohl noch hoch zu Pferd.</p>`},
 // ---------- IV Sprache ----------
 {ch:3,ct:1,h:'Der Alte und seine Brüder',q:['lang','bayblatt'],x:`
  ${cards([[3,'der Alte'],[11,'der Blaue'],[19,'der Rote'],[27,'der Runde']])}
  <p class="bk-drop">Am Schafkopftisch hat fast jede wichtige Karte einen Spitznamen. Die vier Ober heißen:</p>
  <ul class="bk-list">
   <li><b>der Alte</b> (bairisch „da Oide“) – der Eichel-Ober, der höchste Trumpf.</li>
   <li><b>der Blaue</b> oder <b>der Grüne</b> – der Gras-Ober.</li>
   <li><b>der Rote</b>, mancherorts auch <b>Fuchs</b> – der Herz-Ober.</li>
   <li><b>der Runde</b> – der Schellen-Ober.</li></ul>
  <p>Zusammen mit den Untern heißen sie <b>die Herren</b>. Und die Eichel-Sau ist – passend zum Alten – <b>die Alte</b>.</p>`},
 {ch:3,h:'Bums!',q:['skschule','bwb','bayblatt'],x:`
  ${card(24,'„Da Bumbs“')}
  <p class="bk-drop">Der „<b>Bumbs</b>“ (auch <i>Bums</i> oder <i>Bumps</i>) ist ein Spitzname für die <b>Schellen-Sau</b>. So steht es sogar im offiziellen Regelwerk der Schafkopfschule. Anderswo heißt sie „Bumpel“.</p>
  <p>Das <i>Bayerische Wörterbuch</i> kennt dazu den Spruch: <i>„Bumps, da liegt sie drunt'n!“</i> – wenn einer die Schellen-Sau ausspielt.</p>
  <p>In manchen Gegenden heißt <b>bumsen</b> am Tisch aber auch: den Spielwert <b>verdoppeln</b>. Sonst sagt man dazu <b>Stoß</b>, <b>Kontra</b> oder <b>Spritzn</b>. Wer zurückverdoppelt, gibt <b>Retour</b> – kurz „Re“.</p>`},
 {ch:3,h:'Wenz und Geier',q:['unter','scharw','pagat'],x:`
  <p class="bk-drop">Hinter manchen Spielnamen steckt ein Spitzname für eine Karte:</p>
  <p><b>Wenz</b>: „Wenzel“ ist ein alter Spitzname für den <b>Unter</b>. Wenzel ist die Kurzform des Vornamens Wenzeslaus. Beim Wenz sind nur die Unter Trumpf – logisch, oder?</p>
  <p><b>Geier</b>: „Geier“ ist auch ein Spitzname für den <b>Ober</b>, mancherorts sagt man „Jäger“. Beim Geier sind nur die Ober Trumpf.</p>
  <p>Den Unter nennt man auch <b>Bauer</b>. Daraus wurde im Englischen „Bower“, ein Name für den Buben in amerikanischen Kartenspielen.</p>
  ${box('Wortspiel:','Ein „Scharwenzel“ war früher ein übertrieben höflicher Mensch, der sich bei Wichtigen einschmeichelt. Vielleicht steckt im Wort auch der Wenzel.')}`},
 {ch:3,h:'Spatzen, Luschen, Eisenbahner',q:['lang','dewiki','pagat'],x:`
  ${cards([[13,'Spatz'],[9,'Eisenbahner']])}
  <p class="bk-drop">Die Neuner, Achter und Siebener zählen keine Augen. Darum haben sie wenig schmeichelhafte Namen: <b>Spatzen, Luschen, Leere, Nichtser</b> oder <b>Zwiebeln</b>. Ein einzelner kleiner Farbkarten-Rest auf der Hand heißt <b>Spatz</b>.</p>
  <p>Der Zehner heißt manchmal <b>Eisenbahner</b> – vielleicht, weil die Zeichen wie Gleise liegen, vielleicht vom alten Namen „Banner“. Und der König ist der <b>Keenich</b>, der Herz-König auch „Max“.</p>
  <p>Wer seinem Partner Sau oder Zehner in den Stich legt, der <b>schmiert</b> – die dicken Karten heißen deshalb <b>Schmier</b>.</p>`},
 {ch:3,h:'Schneider, schwarz und Kindergeld',q:['lang','dewiki','pagat'],x:`
  <dl class="bk-dl">
   <dt>Schneider</dt><dd>Wer am Ende 30 Augen oder weniger hat, ist Schneider. Wer 31 hat, ist „schneiderfrei“.</dd>
   <dt>Schwarz</dt><dd>Keinen einzigen Stich gemacht.</dd>
   <dt>Laufende</dt><dd>Die höchsten Trümpfe ohne Lücke, vom Alten abwärts. Die Belohnung dafür heißt scherzhaft <b>Kindergeld</b>.</dd>
   <dt>Tout</dt><dd>Französisch für „alles“: Wer Tout spielt, verspricht alle Stiche.</dd>
   <dt>Sie</dt><dd>Alle vier Ober und alle vier Unter auf einer Hand – das höchste Spiel überhaupt.</dd>
   <dt>Stock</dt><dd>Ein gemeinsamer Topf, in den alle einzahlen, wenn die Karten zusammengeworfen werden.</dd></dl>`},
 // ---------- V Bräuche ----------
 {ch:4,ct:1,h:'Am Stammtisch',q:['pagat','dewiki'],x:`
  <p class="bk-drop">Zu Hause ist der Schafkopf vor allem im <b>Wirtshaus</b>, in der Familie und unter Freunden. Viele Runden treffen sich jede Woche am selben Tisch.</p>
  <p><b>Klopfen</b>: Wer abhebt, darf auf den Tisch klopfen. Dann zählt das Spiel doppelt. Oft legt man dazu eine Münze auf den Tisch, damit es keiner vergisst.</p>
  <p>Und wie hört eine Runde auf? Traditionell mit dem Satz: <b>„Der Alte gibt die letzte Runde.“</b></p>
  ${box('Fair spielen','Beim Schafkopf gehört dazu: Man redet nicht über seine Karten, man zeigt sie keinem, und man verliert mit Anstand.')}`},
 {ch:4,h:'Das Sie an der Wand',q:['dewiki','pagat','calc'],x:`
  <div class="bk-frame">${cards([[3,''],[11,''],[19,''],[27,''],[4,''],[12,''],[20,''],[28,'']])}<div class="bk-plate">Sie · gespielt am …</div></div>
  <p class="bk-drop">Ein <b>Sie</b> – alle vier Ober und alle vier Unter – ist so selten, dass es in bayerischen Wirtshäusern oft <b>eingerahmt</b> und mit Datum und Namen <b>an die Wand gehängt</b> wird.</p>
  <p>Wie selten? Aus 32 Karten kann man auf <b>10.518.300</b> verschiedene Arten 8 Karten bekommen. Genau eine davon ist das Sie. Wer jeden Tag 100 Spiele macht, wartet im Schnitt fast 300 Jahre darauf.</p>`},
 {ch:4,h:'Schafkopfrennen',q:['dewiki','skschule'],x:`
  <p class="bk-drop">Ein <b>Schafkopfrennen</b> ist ein Turnier. Ausgerichtet wird es von Vereinen, Brauereien oder Gaststätten.</p>
  <p>Gerannt wird dabei natürlich nicht. Gespielt wird in Runden, nach der Turnierordnung der Schafkopfschule zum Beispiel 32 Spiele pro Runde. Verdoppeln mit Stoß oder Spritzn ist im Turnier nicht erlaubt.</p>
  <p>Weil jede Gegend ihre Eigenheiten hat, unterscheiden sich die Regeln von Rennen zu Rennen.</p>
  ${box('Rekord!','2011 wurde in München mehr als 170 Stunden am Stück geschafkopft – also über eine Woche lang.')}`},
 // ---------- VI Heute ----------
 {ch:5,ct:1,h:'Das bayerische Nationalspiel',q:['enwiki','pagat','dewiki'],x:`
  <p class="bk-drop">Schafkopf gilt als <b>Nationalspiel der Bayern</b> und als Teil der altbayerischen und fränkischen Lebensart. Geschätzt <b>zwei bis zweieinhalb Millionen</b> Menschen spielen es.</p>
  <p>Gespielt wird mit dem bayerischen Blatt, in Franken mit dem verwandten fränkischen Blatt. In der Oberpfalz und in Oberfranken ist das <b>kurze Blatt</b> mit 24 Karten üblich.</p>
  <p>Bei jungen Leuten wird das Spiel allerdings seltener. Darum bieten Volkshochschulen in Bayern immer mehr Schafkopfkurse an.</p>
  ${box('Und du?','Mit diesem Trainer gehörst du zu denen, die das Spiel weitertragen. Pfundig!')}`},
 {ch:5,h:'Schafkopf in aller Welt',q:['pagat','dewiki'],x:`
  <p class="bk-drop">Im 19. Jahrhundert wanderten viele Deutsche nach Amerika aus – und nahmen den Schafkopf mit. In den USA heißt er <b>„Sheepshead“</b>, also wörtlich Schafskopf. Besonders beliebt ist er in <b>Wisconsin</b> und <b>Minnesota</b>.</p>
  <p>Auch in der Pfalz gibt es verwandte Spielarten.</p>
  <p>Und ein naher Verwandter ist der <b>Skat</b>: Er ist ja aus dem alten Schafkopf entstanden.</p>`},
 {ch:5,h:'Im Fernsehen, im Lied, im Stadion',q:['dewiki'],x:`
  <ul class="bk-list">
   <li><b>Fernsehen</b>: Seit 2012 läuft im ZDF die Serie <i>„Schafkopf – a bissel was geht immer“</i>.</li>
   <li><b>Buch</b>: Andreas Föhr hat einen Krimi mit dem Titel <i>„Schafkopf“</i> geschrieben.</li>
   <li><b>Musik</b>: Max Griesser singt in einer bairischen Fassung des Liedes <i>„Herz ist Trumpf“</i> von einem Herz-Solo.</li>
   <li><b>Fußball</b>: Der FC Bayern brachte für die Champions League 2022/23 ein Trikot im Schafkopf-Design heraus.</li></ul>
  ${box('Für dich zum Forschen','Frag Oma, Opa oder Nachbarn: Wie haben sie früher Schafkopf gelernt? Welche Spitznamen für die Karten kennen sie?')}`},
 {k:'quellen'},
 {k:'ende'}
];
// ---------- VII Sprüche (aus spruchtag.js, auch „Spruch des Tages“ auf der Startseite) ----------
{const PER=9,out=[];let first=true;
 Object.keys(TAG_G).forEach(g=>{const l=TAG.filter(x=>x.g===g),n=Math.ceil(l.length/PER);
  for(let i=0;i<n;i++){out.push({ch:6,ct:first?1:0,h:TAG_G[g]+(n>1?` (${i+1}/${n})`:''),q:[...new Set(l.slice(i*PER,i*PER+PER).flatMap(x=>x.q.map(k=>k.split(':')[0])))],
   x:`${first?'<p class="bk-small bk-hint">Tippe auf einen Spruch, dann klappt die Erklärung auf.</p>':''}<div class="bk-spr">${l.slice(i*PER,i*PER+PER).map(x=>`<details><summary>${esc(x.s)}</summary><p>${x.h?`<i>Hochdeutsch: ${esc(x.h)}</i><br>`:''}<b>${esc(x.m)}</b> ${esc(x.w)}</p></details>`).join('')}</div>`});first=false;}});
 PAGES.splice(PAGES.findIndex(p=>p.k==='quellen'),0,...out);}
if(PAGES.length%2)PAGES.push({k:'leer'});

// ---------- kleine Zeichnungen ----------
function svgTafel(){return `<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="2" y="2" width="76" height="56" rx="3" fill="#2d3a2e" stroke="#6b4a2b" stroke-width="4"/><g stroke="#f2ede0" stroke-width="2.2" stroke-linecap="round" opacity=".9"><path d="M14 16v14M19 16v14M24 16v14M29 16v14M11 27l21-8"/><path d="M42 16v14M47 16v14M52 16v14"/></g><text x="62" y="46" font-family="Vollkorn,serif" font-size="22" fill="#f2ede0" opacity=".85">?</text></svg>`;}
function svgKopf(){return `<svg viewBox="0 0 80 60" aria-hidden="true"><circle cx="40" cy="30" r="20" fill="#f3e4c4" stroke="#6b4a2b" stroke-width="2.5"/><path d="M28 26q12-12 24 0M30 36q10 6 20 0" stroke="#6b4a2b" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M58 14l6-6M62 20l8-2M56 8l2-6" stroke="#c98a12" stroke-width="2.5" stroke-linecap="round"/></svg>`;}
function svgFass(){return `<svg viewBox="0 0 80 60" aria-hidden="true"><path d="M20 8h40q6 22 0 44H20q-6-22 0-44z" fill="#a8743f" stroke="#4d3624" stroke-width="2.5"/><path d="M17 18h46M17 42h46" stroke="#4d3624" stroke-width="3.5"/><path d="M32 9q-2 21 0 42M48 9q2 21 0 42" stroke="#7a5230" stroke-width="1.5" fill="none"/><path d="M60 50l-46-44" stroke="#c0392b" stroke-width="3" stroke-linecap="round" opacity=".85"/></svg>`;}

// ---------- Seiten bauen ----------
const pno=i=>i+1; // Seitenzahl (Exlibris = 1)
function startOf(ch){return PAGES.findIndex(p=>p.ch===ch&&p.ct);}
function srcHTML(q){if(!q||!q.length)return'';return `<div class="bk-src"><span>Quellen:</span> ${q.map(k=>{const s=BQ[k];if(!s)return'';return s.u?`<a href="${s.u}" target="_blank" rel="noopener">${esc(s.n)}</a>`:'selbst nachgerechnet';}).filter(Boolean).join(' · ')}</div>`;}
function name(){try{return JSON.parse(localStorage.getItem('sk-name')||'""')||'';}catch(e){return'';}}
function inner(p,i){
  if(p.k==='cover')return `<div class="bk-cover-in"><div class="bk-cc tl"></div><div class="bk-cc tr"></div><div class="bk-cc bl"></div><div class="bk-cc br"></div>
    <div class="bk-ctop">Geschichte · Wortherkunft · Bräuche</div>
    <h2 class="bk-ctitle">Das<br>Schafkopf-<br>Buch</h2>
    <div class="bk-emb">${suit(0)}${suit(1)}${suit(2)}${suit(3)}</div>
    <div class="bk-csub">Vom Spiel, das 1782 zum ersten Mal<br>aufgeschrieben wurde</div>
    <button class="bk-open" data-bk="open">Aufschlagen</button>${rauten}</div>`;
  if(p.k==='exlibris'){const n=name();return `<div class="bk-exl"><div class="bk-orn">❦</div><div class="bk-exl-t">Ex Libris</div><div class="bk-exl-n">${n?esc(n):'<span class="bk-line"></span>'}</div><p class="bk-motto">„Wer ko, der ko.“</p><p class="bk-small">In diesem Buch steht, woher der Schafkopf kommt, warum die Karten so heißen, wie sie heißen, und was am Wirtshaustisch so Brauch ist.<br><br>Die Spielregeln selbst findest du unter <a href="#regeln">Regeln</a>.</p>${rauten}</div>`;}
  if(p.k==='toc')return `<h3 class="bk-h">Inhalt</h3><ol class="bk-toc">${CH.map((c,ci)=>{const s=startOf(ci);return `<li><button data-bk-go="${s}"><span class="r">${ROM[ci]}.</span><span class="t">${esc(c)}</span><span class="d"></span><span class="n">${pno(s)}</span></button></li>`;}).join('')}<li><button data-bk-go="${PAGES.findIndex(x=>x.k==='quellen')}"><span class="r"></span><span class="t">Quellen</span><span class="d"></span><span class="n">${pno(PAGES.findIndex(x=>x.k==='quellen'))}</span></button></li></ol><p class="bk-small bk-hint">Tipp: Wischen oder die Pfeile unten zum Blättern. Auf eine Zeile tippen springt direkt hin.</p>`;
  if(p.k==='quellen'){const used=[...new Set(PAGES.flatMap(x=>x.q||[]))].filter(k=>BQ[k]&&BQ[k].u);return `<h3 class="bk-h">Quellen</h3><p class="bk-small">Alles in diesem Buch ist in diesen Quellen nachzulesen. Wo zwei Quellen sich widersprechen, steht nur, worin sie sich einig sind.</p><ul class="bk-qlist">${used.map(k=>`<li><a href="${BQ[k].u}" target="_blank" rel="noopener">${esc(BQ[k].n)}</a></li>`).join('')}</ul><p class="bk-small">Die Rechnung zum Sie (10.518.300 Möglichkeiten) ist selbst nachgerechnet: „8 aus 32“.</p>`;}
  if(p.k==='ende')return `<div class="bk-exl"><div class="bk-orn">❦</div><div class="bk-exl-t">Ende</div><p class="bk-motto">„Gut Blatt!“</p><p class="bk-small">So wünschen sich Kartenspieler Glück.<br>Und jetzt: ab an den Tisch!</p><div class="bk-endbtns"><a class="btn pri" href="#lernen">Zum Lernpfad</a><a class="btn" href="#training">Zum Training</a></div>${rauten}</div>`;
  if(p.k==='leer')return `<div class="bk-exl"><div class="bk-orn">❦</div></div>`;
  const head=p.ct?`<div class="bk-chap"><span class="bk-rom">${ROM[p.ch]}</span><span class="bk-ct">${esc(CH[p.ch])}</span></div>${rauten}`:`<div class="bk-run">${ROM[p.ch]} · ${esc(CH[p.ch])}</div>`;
  return `${head}<h3 class="bk-h">${esc(p.h)}</h3><div class="bk-x">${p.x}</div>${srcHTML(p.q)}`;}
function pageHTML(i,side){
  if(i===-2)return `<div class="bk-pg ${side} bk-none"></div>`;
  if(i===-1)return `<div class="bk-pg ${side} bk-cover">${inner({k:'cover'})}</div>`;
  const p=PAGES[i];if(!p)return `<div class="bk-pg ${side} bk-none"></div>`;
  return `<div class="bk-pg ${side}${p.k?' k-'+p.k:''}"><div class="bk-pin">${inner(p,i)}</div><div class="bk-no">— ${pno(i)} —</div></div>`;}

// ---------- Blättern ----------
// Folge: -1 = Einband, 0.. = Seiten. Doppelseite (Desktop): links/rechts, Einband steht allein rechts.
let cur=-1,busy=false,inited=false;
try{const v=parseInt(localStorage.getItem('sk-buch'),10);if(v>=-1&&v<PAGES.length)cur=v;}catch(e){}
const wide=()=>matchMedia('(min-width:880px)').matches;
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function spread(i){if(i<0)return[-2,-1];const l=i-(i%2);return[l,l+1];}
const $=id=>document.getElementById(id);
function save(){try{localStorage.setItem('sk-buch',String(cur));}catch(e){}}
function controls(){const last=PAGES.length-1,w=wide(),[l,r]=spread(cur);
  const atEnd=w?r>=last:cur>=last;
  $('bkPrev').disabled=cur<0;$('bkNext').disabled=atEnd;$('bkToc').disabled=cur<0;
  $('bkPos').textContent=cur<0?'Einband':(w?`Seite ${pno(l)}–${pno(Math.min(r,last))} von ${PAGES.length}`:`Seite ${pno(cur)} von ${PAGES.length}`);
  $('bkBook').classList.toggle('closed',cur<0);$('bkBook').classList.toggle('wide',w);}
function draw(){const b=$('bkPages');if(wide()){const[l,r]=spread(cur);b.innerHTML=pageHTML(l,'l')+pageHTML(r,'r');}else b.innerHTML=pageHTML(cur,'s');controls();}
function go(to){const last=PAGES.length-1;to=Math.max(-1,Math.min(last,to));if(busy||to===cur)return;
  const w=wide(),from=cur;
  if(w){const[a]=spread(from),[b]=spread(to);if(a===b){cur=to;draw();save();return;}}
  cur=to;save();
  if(reduce()){draw();return;}
  controls();
  const b=$('bkPages'),fw=to>from;busy=true;
  let leaf;
  if(w){const[fl,fr]=spread(from),[tl,tr]=spread(to);
    if(fw){b.innerHTML=pageHTML(fl,'l')+pageHTML(tr,'r');leaf=`<div class="bk-leaf fw"><div class="bk-face front">${pageHTML(fr,'r')}</div><div class="bk-face back">${pageHTML(tl,'l')}</div></div>`;}
    else{b.innerHTML=pageHTML(tl,'l')+pageHTML(fr,'r');leaf=`<div class="bk-leaf bw"><div class="bk-face front">${pageHTML(fl,'l')}</div><div class="bk-face back">${pageHTML(tr,'r')}</div></div>`;}
    $('bkBook').classList.toggle('closed',to<0);}
  else{b.innerHTML=pageHTML(fw?to:from,'s');leaf=`<div class="bk-leaf sg ${fw?'fw':'bw'}"><div class="bk-face front">${pageHTML(fw?from:to,'s')}</div></div>`;}
  b.insertAdjacentHTML('beforeend',leaf);const el=b.querySelector('.bk-leaf');
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('go')));
  let done=false;const fin=()=>{if(done)return;done=true;busy=false;draw();};
  el.addEventListener('transitionend',fin);setTimeout(fin,1100);
  const top=$('bkBook').getBoundingClientRect().top;if(top<0)window.scrollBy({top:top-70,behavior:'smooth'});}
function step(d){if(cur<0){go(d>0?0:-1);return;}if(wide()){const[l]=spread(cur);go(d>0?l+2:(l===0?-1:l-1));}else go(cur+d);}
function init(){if(inited)return;inited=true;
  const v=$('v-buch');
  v.addEventListener('click',e=>{const t=e.target.closest('[data-bk],[data-bk-go]');if(!t)return;
    if(t.dataset.bkGo!==undefined){go(+t.dataset.bkGo);return;}
    const a=t.dataset.bk;if(a==='prev')step(-1);if(a==='next'||a==='open')step(1);if(a==='toc')go(1);});
  v.addEventListener('click',e=>{if(e.target.closest('button,a,summary'))return;const pg=e.target.closest('.bk-pg');if(!pg||busy)return;
    if(pg.classList.contains('bk-cover'))step(1);});
  let sx=null,sy=0;const bk=$('bkBook');
  bk.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;},{passive:true});
  bk.addEventListener('touchend',e=>{if(sx===null)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;sx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)step(dx<0?1:-1);},{passive:true});
  addEventListener('keydown',e=>{if(!v.classList.contains('on')||e.target.closest('input,textarea'))return;if(e.key==='ArrowRight'){step(1);e.preventDefault();}if(e.key==='ArrowLeft'){step(-1);e.preventDefault();}});
  let lw=wide();addEventListener('resize',()=>{if(wide()!==lw){lw=wide();if(v.classList.contains('on'))draw();}});}
function show(){if(location.hash!=='#buch')return;init();draw();}
addEventListener('hashchange',show);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show);else show();
window.BUCH={sprueche:()=>{cur=startOf(6);save();},go,step,pages:()=>PAGES.length,cur:()=>cur};
})();
