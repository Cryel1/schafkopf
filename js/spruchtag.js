// ===== Spruch des Tages =====
// Kleine Zeile auf der Startseite (LS sk-tag, Standard AN), Sammlung im Schafkopf-Buch (Kapitel VII).
// s = Spruch, g = Gruppe, m = Bedeutung, w = Herkunft oder wann man es sagt, q = Quellen (Schlüssel aus KQ).
// Nur belegte Aussagen. Ist eine Herkunft unsicher, steht das dabei.
const GZ='https://wortschaetze.uni-graz.at/de/wortschaetze/wortschaetze-nach-themen/belegdatenbank-spiel/';
Object.assign(KQ,{
  graz:{n:'Uni Graz: Deutsche WortSchätze, Belegdatenbank Spiel',u:GZ},
  dwdsober:{n:'DWDS: Ober sticht Unter',u:'https://www.dwds.de/wb/Ober%20sticht%20Unter'},
  farbe:{n:'Wikipedia: Farbe bekennen',u:'https://de.wikipedia.org/wiki/Farbe_bekennen'},
  redew:{n:'Wikipedia: Liste deutscher Redewendungen',u:'https://de.wikipedia.org/wiki/Liste_deutscher_Redewendungen'},
  brf:{n:'BRF: Redewendungen aus dem Kartenspiel',u:'https://brf.be/kultur/1450889/'},
  wbooks:{n:'Wikibooks: Kartenspiele, Schafkopf',u:'https://de.wikibooks.org/wiki/Kartenspiele:_Schafkopf'},
  krenkl:{n:'München Wiki: Franz Xaver Krenkl',u:'https://www.muenchenwiki.de/wiki/Franz_Xaver_Krenkl'},
  bspr:{n:'deutschesprichwoerter.de: Bayerische Sprichwörter',u:'https://deutschesprichwoerter.de/blog/bayerische-sprichworter-und-redewendungen-dialekte-verstehen'},
  mitv:{n:'Mit Vergnügen München: Bayerische Redensarten',u:'https://muenchen.mitvergnuegen.com/2016/21-bayrische-redensarten-die-du-als-muenchner-kennen-solltest/'}});
const TAG_G={r:'Redewendungen aus dem Kartenspiel',t:'Sprüche am Schafkopftisch',b:'Bairische Lebensweisheiten'};
const TAG=[
  // ---------- Redewendungen aus dem Kartenspiel ----------
  {g:'r',s:'Ober sticht Unter',m:'Wer den höheren Rang hat, setzt sich durch.',w:'Am Kartentisch schlägt der Ober den Unter. Im Büro oder im Amt heißt es: Am Ende entscheidet der Chef. Zu hören ist das vor allem in Süddeutschland und Österreich.',q:['graz:n-r/ober-unter/','dwdsober']},
  {g:'r',s:'Farbe bekennen',m:'Offen sagen, was man denkt oder wo man steht.',w:'Wer die ausgespielte Farbe hat, muss sie zugeben und zeigt damit, was er auf der Hand hält. Im übertragenen Sinn sagt man das seit dem 18. Jahrhundert.',q:['graz:d-f/farbe/','farbe']},
  {g:'r',s:'Alle Trümpfe in der Hand haben',m:'In der stärkeren Position sein.',w:'Trumpf sticht jede andere Farbe. Wer alle Trümpfe hält, ist kaum zu schlagen. Die Wendung gibt es etwa seit 1800.',q:['graz:t-z/trumpf/']},
  {g:'r',s:'Einen Trumpf ausspielen',m:'Etwas einsetzen, das die Sache für einen entscheidet.',w:'Wie am Tisch: Kommt der Trumpf im richtigen Moment, haben die anderen nichts mehr entgegenzusetzen. Das kann auch ein starkes Argument sein.',q:['graz:t-z/trumpf/']},
  {g:'r',s:'Auftrumpfen',m:'Deutlich zeigen, dass man überlegen ist.',w:'Ursprünglich hieß das einfach: einen Trumpf ausspielen. Das Wort ist schon seit dem 16. Jahrhundert in Gebrauch.',q:['graz:t-z/trumpf/']},
  {g:'r',s:'Jemanden übertrumpfen',m:'Jemanden deutlich übertreffen.',w:'Im Spiel besiegt man die Karte des anderen mit einem Trumpf. Seit etwa 1700 übertrumpft man sich auch mit Worten und Leistungen.',q:['graz:t-z/trumpf/']},
  {g:'r',s:'Das ist jetzt Trumpf',m:'Darauf kommt es gerade an, das ist gefragt.',w:'Welche Farbe Trumpf ist, wechselt beim Solo von Spiel zu Spiel. Genauso wechselt, was gerade wichtig oder in Mode ist.',q:['graz:t-z/trumpf/']},
  {g:'r',s:'Ein Ass aus dem Ärmel ziehen',m:'Im richtigen Moment eine überraschende Lösung haben.',w:'Falschspieler versteckten eine gute Karte im Ärmel. In der Redewendung ist davon nur die Überraschung geblieben, nicht der Betrug. Am Schafkopftisch müsste es eigentlich „Sau“ heißen.',q:['graz:a/ass/']},
  {g:'r',s:'Das Blatt hat sich gewendet',m:'Die Lage hat sich gedreht, zum Guten oder zum Schlechten.',w:'Vermutlich vom Kartenblatt, das auf einmal schlechter oder besser wird. Eine zweite Deutung denkt an Baumblätter, die sich im Sommer drehen. Die Wendung ist etwa 500 Jahre alt.',q:['graz:b/blatt/']},
  {g:'r',s:'Ein gutes Blatt haben',m:'Mit guten Voraussetzungen starten.',w:'So reden Kartenspieler, wenn sie mit ihren Karten zufrieden sind. Ob man daraus etwas macht, ist eine andere Frage.',q:['graz:b/blatt/']},
  {g:'r',s:'Einen Stich machen',m:'Einen Erfolg landen.',w:'Wer die höchste Karte legt, bekommt den Stich. Abseits vom Kartentisch sagt man das erst seit etwa 1950.',q:['graz:s/stich/']},
  {g:'r',s:'Keinen Stich bekommen',m:'Keine Chance haben, erfolglos bleiben.',w:'Am Schafkopftisch heißt das „schwarz“ und kostet extra. Als Redewendung ist es etwa seit 1950 üblich.',q:['graz:s/stich/']},
  {g:'r',s:'Den letzten Stich machen',m:'Am Ende doch der Gewinner sein.',w:'Mit dem letzten Stich entscheidet sich manches Spiel. Darum steht er auch sonst für den, der am Schluss die Oberhand behält.',q:['graz:s/stich/']},
  {g:'r',s:'Aus dem Schneider sein',m:'Das Schlimmste überstanden haben.',w:'Beim Kartenspiel ist man Schneider, wenn man zu wenig Augen hat. Dahinter steckt wohl alter Spott: Ein Schneider wiege nicht mehr als dreißig Lot.',q:['graz:s/schneider/']},
  {g:'r',s:'Jemandem den Schwarzen Peter zuschieben',m:'Jemand anderem die Schuld geben.',w:'Im Kinderspiel „Schwarzer Peter“ verliert, wer am Ende die eine Karte übrig hat. Also will sie jeder loswerden. Als Redewendung gibt es das seit etwa 1920.',q:['graz:s/schwarzer-peter/']},
  {g:'r',s:'Die Karten auf den Tisch legen',m:'Ehrlich sagen, was man vorhat.',w:'Liegen die Karten offen da, gibt es nichts mehr zu verbergen. Die Wendung kam um 1900 auf.',q:['graz:k-m/karte/']},
  {g:'r',s:'Die Karten werden neu gemischt',m:'Alle fangen wieder von vorne an.',w:'Nach dem Mischen zählt das alte Spiel nicht mehr. Das Bild ist mindestens seit dem 16. Jahrhundert bekannt.',q:['graz:k-m/karte/','redew']},
  {g:'r',s:'Alles auf eine Karte setzen',m:'Alles riskieren.',w:'Gemeint ist ein Spieler, der seinen ganzen Einsatz auf eine einzige Karte setzt. So sagt man seit dem 19. Jahrhundert.',q:['graz:k-m/karte/']},
  {g:'r',s:'Auf die falsche Karte setzen',m:'Sich für das Falsche entscheiden und damit scheitern.',w:'Wer im Spiel die falsche Karte wählt, bekommt dafür nichts. Man sagt es, wenn sich ein Plan als Fehler herausstellt.',q:['graz:k-m/karte/']},
  {g:'r',s:'Ein abgekartetes Spiel',m:'Etwas wurde heimlich abgesprochen, damit ein anderer verliert.',w:'„Abkarten“ kommt vom Betrug beim Kartenspiel, etwa durch geheime Absprachen oder falsches Mischen. Im heutigen Sinn seit dem 18. Jahrhundert.',q:['graz:k-m/karte/']},
  {g:'r',s:'Sich nicht in die Karten schauen lassen',m:'Seine Pläne für sich behalten.',w:'Wer sein Blatt offen hält, verrät alles. Darum hält man die Karten am Tisch nah bei sich und redet nicht darüber.',q:['redew','graz:k-m/karten/']},
  {g:'r',s:'Mit offenen Karten spielen',m:'Nichts verheimlichen.',w:'In manchen Spielen legt man sein Blatt wirklich offen hin. Im Alltag heißt es: Jeder darf wissen, was ich will.',q:['redew']},
  {g:'r',s:'Mit gezinkten Karten spielen',m:'Betrügen.',w:'Falschspieler machten winzige Zeichen auf die Rückseite, die „Zinken“. So erkannten sie fremde Karten, ohne sie zu sehen.',q:['redew','brf']},
  {g:'r',s:'Wie ein Kartenhaus zusammenfallen',m:'Auf einen Schlag scheitern.',w:'Ein Haus aus Spielkarten hält nur, solange keiner hustet. So geht es auch Plänen und Lügen, die auf nichts gebaut sind.',q:['graz:k-m/kartenhaus/']},
  {g:'r',s:'Etwas in der Hinterhand haben',m:'Noch etwas in Reserve haben.',w:'In der Hinterhand sitzt, wer als Letzter dran ist. Er hat seine Karte noch, wenn die anderen ihre schon gelegt haben.',q:['graz:g-j/hinterhand/']},
  {g:'r',s:'Da muss ich passen',m:'Das weiß oder kann ich nicht.',w:'Ein Spielerwort aus dem 17. Jahrhundert: Passen die Karten nicht, setzt man aus. Beim Schafkopf sagt man dazu „weiter“.',q:['graz:n-r/passen/','pagat']},
  {g:'r',s:'Jemandem Paroli bieten',m:'Jemandem kräftig Widerstand leisten.',w:'„Paroli“ kommt aus dem Französischen und hieß beim Kartenspiel: das Doppelte des ersten Einsatzes. Wer mitging, hielt dagegen.',q:['graz:n-r/parolie/']},
  {g:'r',s:'Kontra geben',m:'Deutlich widersprechen.',w:'Am Kartentisch verdoppelt „Kontra“ den Spielwert: Ich glaube nicht, dass du gewinnst. Im Gespräch heißt es: Das sehe ich anders.',q:['brf','wbooks']},
  {g:'r',s:'Gute Miene zum bösen Spiel machen',m:'Sich den Ärger nicht anmerken lassen.',w:'Wahrscheinlich aus dem Französischen übersetzt: „faire bonne mine à mauvais jeu“. Also freundlich schauen, auch wenn die Karten schlecht sind.',q:['graz:s/spiel/','brf']},
  {g:'r',s:'Leichtes Spiel haben',m:'Etwas ohne Mühe schaffen.',w:'Vom Kartenspiel: Der bessere Spieler hat es gegen den schwächeren leicht.',q:['graz:s/spiel/']},
  {g:'r',s:'Dastehen wie Pik-Sieben',m:'Verdutzt oder hilflos herumstehen.',w:'Die Pik-Sieben zählt nichts und hilft keinem. Die Wendung kommt vom Skat und ist gut 100 Jahre alt. Im bayerischen Blatt wäre es der Gras-Siebener.',q:['graz:n-r/piksieben/','dtblatt']},
  {g:'r',s:'Etwas unter der Hand machen',m:'Etwas heimlich machen.',w:'Das Bild ist ein Falschspieler, der unter seiner Hand Karten vertauscht. Belegt ist die Wendung seit dem 17. Jahrhundert.',q:['graz:g-j/hand/']},
  {g:'r',s:'Jemandem in die Hände spielen',m:'Jemandem ungewollt oder heimlich einen Vorteil verschaffen.',w:'Vermutlich vom Falschspiel: Zwei sprechen sich ab und spielen sich gegenseitig die Karten zu.',q:['graz:g-j/hand/']},
  // ---------- Sprüche am Schafkopftisch ----------
  {g:'t',s:'Der Alte gibt die letzte Runde',m:'Bald ist Schluss für heute.',w:'So endet eine Schafkopfrunde traditionell. „Der Alte“ ist der Eichel-Ober, der höchste Trumpf im Spiel.',q:['pagat','lang']},
  {g:'t',s:'Da Oide muaß!',h:'Der Alte muss!',m:'Wer den Eichel-Ober hat, muss spielen.',w:'Das ist eine Hausregel für den Fall, dass alle „weiter“ sagen. Dann wird nicht geramscht, sondern der Alte muss ran.',q:['wbooks','pagat']},
  {g:'t',s:'Größer werden’s von selber',m:'Kleine Trümpfe darf man ruhig zuerst ausspielen.',w:'Das sagt einer, der mit einem niedrigen Trumpf herauskommt. Die großen kommen dann schon noch.',q:['lang']},
  {g:'t',s:'De erstn Pflauma san madig',h:'Die ersten Pflaumen sind madig',m:'Wer am Anfang gewinnt, verliert oft am Ende.',w:'Ein Trost für alle, bei denen der Abend schlecht anfängt. Und eine Warnung an den, der schon seine Münzen zählt.',q:['lang']},
  {g:'t',s:'Dem Kiebitz ist kein Spiel zu teuer',m:'Wer nur zuschaut, hat leicht reden.',w:'Der „Kiebitz“ ist der Zuschauer am Kartentisch. Er riskiert nichts, also soll er auch nichts dreinreden.',q:['lang']},
  {g:'t',s:'Lass die Toten ruhen!',m:'Alte Stiche schaut man nicht mehr an.',w:'Das hört, wer in den abgelegten Stichen nachsehen will. Was weg ist, muss man sich gemerkt haben.',q:['lang']},
  {g:'t',s:'Was liegt, liegt',m:'Eine gespielte Karte nimmt man nicht zurück.',w:'Den Spruch gibt es in vielen Fassungen, zum Beispiel „Was liegt, pickt“ oder aus Spaß auf Latein: „Quod lux, lux“.',q:['lang']},
  {g:'t',s:'An Keni leid’s',h:'Einen König verträgt’s',m:'Für einen König reicht es gerade noch.',w:'Gesagt wird das, wenn einer seinem Partner nur einen König in den Stich legt. Der zählt vier Augen, eine Sau wären elf.',q:['lang']},
  {g:'t',s:'Wer sagt, dass a Kuah koa Schmalz frisst?',h:'Wer sagt, dass eine Kuh kein Schmalz frisst?',m:'Da schaut ihr, was?',w:'Der Triumph-Spruch, wenn man einen Stich bekommt, mit dem keiner gerechnet hat.',q:['lang']},
  {g:'t',s:'Host koa Messa?',h:'Hast du kein Messer?',m:'Kannst du denn gar nicht stechen?',w:'Die verzweifelte Frage an den Partner, der einfach keinen Trumpf bringt. „Stechen“ wird hier wörtlich genommen.',q:['lang']},
  {g:'t',s:'Kartn in ehrliche Händ!',h:'Karten in ehrliche Hände!',m:'Du bist mit Geben dran.',w:'Die Antwort auf die Frage „Wer gibt?“, wenn der Fragende selbst an der Reihe ist.',q:['lang']},
  {g:'t',s:'Hand vom Sack, der Hafer ist schon verkauft!',m:'Finger weg, das ist nicht dein Stich.',w:'Das bekommt zu hören, wer nach dem Stich eines anderen greift.',q:['lang']},
  {g:'t',s:'Der Rote ist ein Hund',m:'Vorsicht mit dem Herz-Ober.',w:'„Der Rote“ sieht stark aus und verführt dazu, ihn unüberlegt zu spielen. Aber der Alte und der Blaue stechen ihn.',q:['lang']},
  {g:'t',s:'Verhungert vor da Haustür',h:'Verhungert vor der Haustür',m:'Ganz knapp verloren.',w:'Passt genau, wenn einer mit 60 Augen dasitzt. Zum Gewinnen braucht der Spieler 61.',q:['lang']},
  {g:'t',s:'Da hat si scho amoi oana totg’mischt',h:'Da hat sich schon mal einer totgemischt',m:'Jetzt gib endlich!',w:'Der Klassiker, wenn einer die Karten gar nicht mehr aufhören will zu mischen.',q:['lang']},
  {g:'t',s:'Mit am Unter gehst ned unter',h:'Mit einem Unter gehst du nicht unter',m:'Einen Unter auszuspielen ist selten verkehrt.',w:'Das sagt man, wenn einer mit einem Unter herauskommt. Das Wortspiel klappt auf Bairisch genauso wie auf Hochdeutsch.',q:['lang']},
  {g:'t',s:'Hast du Sau und Zehn gesehn, musst du von der Farbe gehn',m:'Sind Sau und Zehner weg, spiel diese Farbe nicht mehr an.',w:'Eine Merkregel zum Mitdenken: Die dicken Karten der Farbe sind schon gefallen, da ist nichts mehr zu holen.',q:['lang']},
  {g:'t',s:'A Herz hod a jeder',h:'Ein Herz hat jeder',m:'Gib doch Herz zu, statt zu stechen!',w:'Damit neckt man die Gegner, wenn Herz ausgespielt wird und nicht Trumpf ist, zum Beispiel beim Wenz.',q:['lang']},
  {g:'t',s:'Vo jedm Hof an Hund',h:'Von jedem Hof einen Hund',m:'Von jeder Farbe etwas auf der Hand.',w:'So ein Blatt ist lästig: Man ist in keiner Farbe frei und kann deshalb am Anfang nirgends stechen.',q:['lang']},
  {g:'t',s:'Nur Zwiebeln auf der Hand',m:'Ein richtig schlechtes Blatt.',w:'Zwiebeln sind am Schafkopftisch die Karten ohne Wert, also Neuner, Achter und Siebener. Zum Weinen eben.',q:['lang']},
  {g:'t',s:'Wasch dir d’Händ!',h:'Wasch dir die Hände!',m:'Du hast mir schlechte Karten gegeben.',w:'Der scherzhafte Vorwurf geht an den Geber. Vielleicht wird es mit sauberen Fingern beim nächsten Mal besser.',q:['lang']},
  {g:'t',s:'Ein Gipfeltreffen',m:'In einem Stich liegen mehrere Ober.',w:'Die Höchsten kommen zusammen, wie bei der Politik. Man sagt dazu auch „Bauerntreffen“.',q:['lang']},
  {g:'t',s:'Ein Omablatt',m:'So gute Karten, dass nichts schiefgehen kann.',w:'Gemeint ist: Mit diesem Blatt würde sogar die Oma gewinnen. Gegen Omas, die Schafkopf können, sollte man trotzdem vorsichtig sein.',q:['lang']},
  {g:'t',s:'Da war der Schnee-Ober im Spiel!',m:'Ein Spiel gewonnen, das schon verloren schien.',w:'Den Schnee-Ober gibt es natürlich nicht. Er ist der geheimnisvolle Trumpf, der nur in ganz besonderen Spielen auftaucht.',q:['lang']},
  {g:'t',s:'Der eine zieht, der andre schleift',m:'Zwei Partner, die gut zusammenspielen.',w:'Gesagt wird das, wenn die beiden abwechselnd die Stiche machen und die Gegner nicht mehr drankommen.',q:['lang']},
  {g:'t',s:'Mach ihn fett!',m:'Leg viele Augen in den Stich!',w:'Der Stich gehört schon dem Partner, also her mit Sau oder Zehner. Das Fachwort dafür ist „schmieren“.',q:['lang']},
  // ---------- Bairische Lebensweisheiten ----------
  {g:'b',s:'Wer ko, der ko',h:'Wer kann, der kann',m:'Wer etwas kann oder sich leisten kann, der macht es eben.',w:'Der Münchner Pferdehändler Franz Xaver Krenkl soll das Ludwig I. zugerufen haben, als er ihn verbotenerweise mit der Kutsche überholte. Ob es wirklich so war, ist nicht sicher.',q:['krenkl','bspr']},
  {g:'b',s:'Des is a gmahde Wiesn',h:'Das ist eine gemähte Wiese',m:'Das ist eine sichere Sache.',w:'Wenn die Wiese gemäht ist, ist die Arbeit getan. Beim Schafkopf passt das zum Solo mit allen vier Obern.',q:['mitv','bspr']},
  {g:'b',s:'Schaun mer mal, dann sehn mer scho',h:'Schauen wir mal, dann sehen wir schon',m:'Abwarten, es wird sich zeigen.',w:'Man sagt es, wenn man sich noch nicht festlegen will. Am Kartentisch zum Beispiel vor dem ersten Stich.',q:['bspr']},
  {g:'b',s:'Ned gschimpft is globt gnua',h:'Nicht geschimpft ist genug gelobt',m:'Wer nichts zu meckern hat, meint es gut.',w:'Bleibt der Partner nach dem Spiel still, hast du also wahrscheinlich alles richtig gemacht.',q:['bspr']},
  {g:'b',s:'Ja mei',m:'Da kann man nichts machen.',w:'Zwei Wörter, je nach Tonfall für fast alles: Mitleid, Gleichmut oder „Was soll’s“. Nach einem verlorenen Solo die kürzeste Zusammenfassung.',q:['bspr','mitv']},
  {g:'b',s:'Passt scho',h:'Passt schon',m:'Alles in Ordnung.',w:'Klingt nach wenig, kann in Bayern aber ein großes Lob sein. Es kommt darauf an, wie man es sagt.',q:['bspr']},
  {g:'b',s:'Hock di her, dann samma mehra',h:'Setz dich her, dann sind wir mehr',m:'Setz dich zu uns!',w:'Die Einladung an den Wirtshaustisch. Besonders willkommen, wenn zum Schafkopf noch der Vierte fehlt.',q:['bspr','mitv']},
  {g:'b',s:'Nur ned hudln',h:'Nur nicht hetzen',m:'Lass dir Zeit.',w:'Hochdeutsch sagt man „Eile mit Weile“. Ein guter Rat, bevor man vorschnell die falsche Karte spielt.',q:['bspr']},
  {g:'b',s:'Des is ghupft wia gsprunga',h:'Das ist gehüpft wie gesprungen',m:'Das macht keinen Unterschied.',w:'Hüpfen oder springen, es kommt aufs Gleiche heraus. So wie Achter oder Siebener: Beide zählen nichts.',q:['mitv']}
];
/* Reihenfolge: jeden Tag ein anderer, bis alle dran waren. Die Schrittweite mischt die Gruppen durch. */
const TAG_STEP=(()=>{const g=(a,b)=>b?g(b,a%b):a;let s=Math.floor(TAG.length*0.382);while(g(s,TAG.length)!==1)s++;return s;})();
function tagIndex(d){const n=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,22))/864e5),L=TAG.length;return(((n*TAG_STEP)%L)+L)%L;}
function tagSrc(q){return q.map(k=>{const [a,p]=k.split(':'),s=KQ[a];return `<a href="${s.u}${p||''}" target="_blank" rel="noopener">${s.n}</a>`;}).join(' · ');}
