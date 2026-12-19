// ===== Wissen nebenbei: Geschichte, Sprache, Mathe =====
// Standardmäßig AUS, einzeln auf der Startseite einschaltbar. Kurze Kärtchen im passenden Moment.
// Jede Aussage ist mit einer Quelle belegt (oder bei Mathe nachgerechnet).
const KQ={
  dewiki:{n:'Wikipedia: Schafkopf',u:'https://de.wikipedia.org/wiki/Schafkopf'},
  enwiki:{n:'Wikipedia (engl.): Schafkopf',u:'https://en.wikipedia.org/wiki/Schafkopf'},
  lang:{n:'Wikipedia (engl.): Schafkopf language',u:'https://en.wikipedia.org/wiki/Schafkopf_language'},
  pagat:{n:'pagat.com: Bavarian Schafkopf',u:'https://www.pagat.com/schafkopf/bavarian.html'},
  bayblatt:{n:'Wikipedia: Bayerisches Blatt',u:'https://de.wikipedia.org/wiki/Bayerisches_Blatt'},
  dtblatt:{n:'Wikipedia: Deutsches Blatt',u:'https://de.wikipedia.org/wiki/Deutsches_Blatt'},
  unter:{n:'Wikipedia (engl.): Unter (playing card)',u:'https://en.wikipedia.org/wiki/Unter_(playing_card)'},
  scharw:{n:'Wikipedia (engl.): Scharwenzel',u:'https://en.wikipedia.org/wiki/Scharwenzel'},
  skschule:{n:'Schafkopfschule: Schafkopfregeln (2007)',u:'https://www.schafkopfschule.de/index.php/files/inhalte/dokumente/Spielen/Regeln/Schafkopfregeln-Aktuell-29.3.2007.pdf'},
  bwb:{n:'Bayerisches Wörterbuch (BAdW): „Bums“',u:'https://publikationen.badw.de/de/bwb/a/3.747.pdf'},
  calc:{n:'nachgerechnet',u:''}};
// trigger: start | trick | ober0..ober3 | sau | zehn | schmier | davon | end | schneider | schwarz | laufende | tip | trumpf | hand
const KNOW=[
  // ---------- Geschichte ----------
  {id:'g1',t:'g',on:'start',h:'Seit wann gibt’s Schafkopf?',x:'Zum ersten Mal schriftlich erwähnt wird Schafkopf 1782 – ausgerechnet in einem sächsischen Straf- und Bußgeldkatalog.',q:'dewiki'},
  {id:'g2',t:'g',on:'start',h:'Neun Sorten Schafkopf',x:'1811 beschreibt Paul Hammer in Leipzig schon neun verschiedene Arten, Schafkopf zu spielen. Ungefähr zur selben Zeit entsteht daraus auch das Skat.',q:'pagat'},
  {id:'g3',t:'g',on:'start',h:'Wie kam Schafkopf nach Bayern?',x:'Der bayerische Schafkopf ist ein Ableger des älteren „deutschen Schafkopfs“ aus Sachsen. In Franken war die Vierer-Variante schon in den 1840ern verbreitet, der früheste Beleg für bayerische Regeln stammt aus Gräfenberg (1849).',q:'enwiki'},
  {id:'g4',t:'g',on:'start',h:'Das Sauspiel ist jünger als gedacht',x:'Das Rufspiel – also das Sauspiel mit gerufener Sau – kam erst in der ersten Hälfte des 19. Jahrhunderts dazu, wahrscheinlich in Franken. Die ältesten bayerischen Regeln stammen aus Würzburg (1884).',q:'enwiki'},
  {id:'g5',t:'g',on:'start',h:'Regeln aus dem Hofbräuhaus',x:'Offiziell festgelegt wurden die Schafkopf-Regeln erst am 17. Dezember 1989 beim 1. Bayerischen Schafkopf-Kongress im Münchner Hofbräuhaus. 2007 hat die Schafkopfschule sie überarbeitet.',q:'dewiki'},
  {id:'g6',t:'g',on:'start',h:'Warum „Schafkopf“?',x:'So ganz genau weiß das keiner. Eine Idee: Die Striche der Kreide-Abrechnung ergaben am Ende das Bild eines Schafskopfs – belegt ist das für Bayern aber nicht. Die Geschichte, man habe auf Fassdeckeln („Schaff“) gespielt, lehnen Fachleute ab.',q:'dewiki'},
  {id:'g7',t:'g',on:'start',h:'Der Wenz war mal exotisch',x:'Heute gehört der Wenz zum Standard. 1974 wurde er aber noch als Sonderform beschrieben.',q:'enwiki'},
  {id:'g8',t:'g',on:'start',h:'Die Sau ist eigentlich ein Zweier',x:'Im deutschen Blatt gibt es gar kein echtes Ass. Die höchste Karte heißt „Daus“ – das war ursprünglich die Zwei. Die Einser sind schon im 16. Jahrhundert aus den deutschen Blättern verschwunden.',q:'pagat'},
  {id:'g9',t:'g',on:'start',h:'Könige mit Turban',x:'Ende des 17. Jahrhunderts, während der Türkenkriege, bekamen Gras- und Eichel-König auf den bayerischen Karten Turbane statt Kronen. Der Gras-König trägt ihn bis heute.',q:'bayblatt'},
  {id:'g10',t:'g',on:'start',h:'Schafkopf in Amerika',x:'Deutsche Auswanderer haben Schafkopf im 19. Jahrhundert in die USA mitgenommen. Dort heißt es „Sheepshead“ – Schafskopf auf Englisch.',q:'pagat'},
  // ---------- Sprache ----------
  {id:'s1',t:'s',on:'ober0',h:'„Der Alte“',x:'Der Eichel-Ober heißt am Tisch „der Alte“ (bairisch „da Oide“). Er ist der höchste Trumpf – an dem kommt keiner vorbei.',q:'lang'},
  {id:'s2',t:'s',on:'ober1',h:'„Der Blaue“',x:'Der Gras-Ober heißt „der Blaue“ oder „der Grüne“, je nach Gegend auch „Peterl“ oder „Jäger“.',q:'lang'},
  {id:'s3',t:'s',on:'ober2',h:'„Der Rote“',x:'Der Herz-Ober heißt „der Rote“, mancherorts auch „Fuchs“ oder „Herzer“.',q:'lang'},
  {id:'s4',t:'s',on:'ober3',h:'„Der Runde“',x:'Für den Schellen-Ober gibt’s viele Namen: „der Runde“, „Bugl“, „der Gelbe“ – oder „der Schiache“.',q:'lang'},
  {id:'s5',t:'s',on:'sau',h:'Warum „Sau“?',x:'In Bayern und Österreich heißen die Asse „Säue“, weil früher Wildschweine auf ihnen abgebildet waren. Heute hat meist nur noch die Schellen-Sau ein Wildschwein drauf.',q:'pagat'},
  {id:'s6',t:'s',on:'sau',h:'„Die Alte“',x:'Die Eichel-Sau heißt auch „Alt-Sau“ oder einfach „die Alte“ – passend zum Eichel-Ober, dem „Alten“.',q:'lang'},
  {id:'s7',t:'s',on:'zehn',h:'Der „Eisenbahner“',x:'Der Zehner wird manchmal „Eisenbahner“ genannt – vielleicht, weil die Zeichen wie Gleise nebeneinander liegen, vielleicht vom alten Namen „Banner“.',q:'pagat'},
  {id:'s8',t:'s',on:'schmier',h:'„Schmieren“',x:'Wer seinem Partner einen Stich mit viel Augen „auffüllt“ (Sau oder Zehner zugibt), der schmiert. Die dicken Karten heißen deshalb auch „Schmier“.',q:'lang'},
  {id:'s9',t:'s',on:'davon',h:'„Davonlaufen“',x:'Hat der Mitspieler vier oder mehr Karten der Ruffarbe (beim kurzen Blatt drei), darf er beim Ausspielen dieser Farbe „davonlaufen“: eine kleinere Karte spielen statt der gerufenen Sau.',q:'lang'},
  {id:'s10',t:'s',on:'end',h:'„Bums“',x:'„Bumbs“ ist ein Spitzname für die Schellen-Sau. Und in manchen Gegenden heißt „bumsen“ am Tisch auch: den Spielwert verdoppeln – sonst sagt man dazu „Stoß“, „Kontra“ oder „Spritzn“.',q:'bwb'},
  {id:'s16',t:'s',on:'start',h:'Woher kommt der „Wenz“?',x:'„Wenzel“ ist ein alter Spitzname für den Unter – und Wenzel ist die Kurzform von Wenzeslaus. Beim Wenz sind nur die Unter Trumpf, daher der Name.',q:'unter'},
  {id:'s17',t:'s',on:'start',h:'Woher kommt der „Geier“?',x:'„Geier“ ist auch ein Spitzname für den Ober. Beim Geier sind – passend dazu – nur die Ober Trumpf.',q:'pagat'},
  {id:'s11',t:'s',on:'laufende',h:'„Laufende“',x:'Laufende sind die höchsten Trümpfe ohne Lücke – vom Alten abwärts, beim Wenz vom Eichel-Unter. Jeder Laufende zählt bei der Abrechnung extra.',q:'lang'},
  {id:'s12',t:'s',on:'schneider',h:'„Schneider“',x:'Schneider ist, wer am Ende 30 Augen oder weniger hat. Der Spieler muss also mindestens 31 holen, um „schneiderfrei“ zu sein.',q:'lang'},
  {id:'s13',t:'s',on:'start',h:'„Spatz“',x:'Ein „Spatz“ ist eine einzelne, kleine Farbkarte – beim Solo oft die einzige Nicht-Trumpf-Karte auf der Hand.',q:'lang'},
  {id:'s14',t:'s',on:'start',h:'„Tout“',x:'Wer „Wenz Tout“ oder „Solo Tout“ ansagt, verspricht alle Stiche zu machen. Geht ein einziger Stich verloren, ist das Spiel verloren – dafür zählt es doppelt.',q:'pagat'},
  {id:'s15',t:'s',on:'start',h:'Die „Herren“',x:'Ober und Unter zusammen heißen am Tisch auch „die Herren“.',q:'pagat'},
  // ---------- Mathe ----------
  {id:'m1',t:'m',on:'start',h:'120 Augen',x:'Jede Farbe hat 30 Augen: Sau 11 + Zehner 10 + König 4 + Ober 3 + Unter 2 = 30. Mal 4 Farben macht 120. Gewonnen hat, wer mehr als die Hälfte holt – also 61.',q:'calc'},
  {id:'m2',t:'m',on:'start',h:'14 Trümpfe im Sauspiel',x:'4 Ober + 4 Unter + die 6 übrigen Herz-Karten = 14 Trümpfe. Gleichmäßig verteilt hätte jeder 14 : 4 = 3,5 Trümpfe – mit 5 oder mehr bist du also schon gut dran.',q:'calc'},
  {id:'m3',t:'m',on:'start',h:'Wie viele Blätter gibt es?',x:'Aus 32 Karten kann man auf C(32,8) = 10.518.300 verschiedene Arten 8 Karten ziehen. Ein „Sie“ (alle 4 Ober und alle 4 Unter) ist genau eins davon – also 1 zu gut 10 Millionen.',q:'calc'},
  {id:'m4',t:'m',on:'start',h:'Wer hat die Sau?',x:'Ruft jemand eine Sau, die du nicht hast, sitzt sie bei einem der anderen drei. Ohne weitere Infos ist die Chance für jeden 1/3 – also gut 33 %. Mit jedem gespielten Stich weißt du mehr.',q:'calc'},
  {id:'m5',t:'m',on:'tip',h:'So rechnet der Trainer',x:'Für den Tipp spielt der Trainer jede erlaubte Karte gegen 100 zufällige Verteilungen der Karten durch, die du nicht siehst. Die Prozentzahl heißt: In so vielen von 100 Fällen gewinnst du damit. Das nennt man Monte-Carlo-Methode.',q:'calc'},
  {id:'m6',t:'m',on:'trumpf',h:'Trümpfe mitzählen',x:'',q:'calc'},
  {id:'m7',t:'m',on:'schneider',h:'Ein Viertel',x:'31 Augen braucht man, um nicht Schneider zu sein. 30 von 120 ist genau ein Viertel (25 %) – „Schneider“ heißt also: weniger als ein Viertel geholt.',q:'calc'},
  {id:'m8',t:'m',on:'end',h:'Durchschnitt pro Stich',x:'120 Augen verteilt auf 8 Stiche sind im Schnitt 15 Augen pro Stich. Ein Stich mit Sau und Zehner (21 Augen) ist also schon deutlich mehr als ein durchschnittlicher.',q:'calc'},
  {id:'m9',t:'m',on:'hand',h:'Kurzes Blatt',x:'Beim kurzen Blatt fallen die 7er und 8er raus: 24 Karten, je 6 pro Spieler. Die Augen bleiben gleich, denn 7er und 8er zählen 0 – es sind weiter 120.',q:'calc'},
];
const KNOW_TOPICS={g:'Geschichte',s:'Sprache',m:'Mathe'};
