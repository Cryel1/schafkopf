# Ausbau-Plan Schafkopf-Trainer

Stand: 18.12.2026. Jeder Schritt wird erst abgehakt, wenn der Testautomat
(`node tests/e2e.cjs .`) am Computer und im Handy-Format durchläuft und
Adventskalender, Challenge und gespeicherte Spielstände unverändert funktionieren.

- [x] **1. Aufräumen:** Hover-Hervorhebung der Handkarten komplett entfernt.
      Code aufgeteilt in `index.html`, `css/style.css`, `js/engine.js` (Regeln, Bots,
      Bewertung, feste Blätter), `js/cards-comic.js` (Comic-Karten), `js/app.js`
      (Oberfläche, Rangliste, Online-Tisch). Verhalten unverändert (gleiche Ergebnisse,
      pixelgleiche Ansichten).
- [x] **2. Verdeckte Ansage:** Jeder sagt nur „I dad spuin“ / „Weiter“. Erst wenn alle
      dran waren, nennen die Spieler ihr Spiel (später Sitzende brauchen ein höheres Spiel,
      Vordere dürfen gleichwertig nachziehen). Training und Online-Tisch; Logik in
      `js/engine.js` (`auNew` …). Adventskalender und Challenge haben feste Spiele und
      bleiben unverändert.
- [ ] **3. Klassisches bayerisches Blatt** – PAUSIERT (Jason, 18.12.). Comic-Karten bleiben Standard; bestehende Blätter und Spielstände dürfen nicht verschwinden.
      Selbst gezeichneter Entwurf (`js/cards-classic.js`) von Jason abgelehnt. Neue Vorlage:
      gemeinfreier Scan „Bayerisches Bild“ (J. N. Valter, Regensburg, ab 1826, Wikimedia
      Commons SPKW-Q10943) mit Eck-Zeichen (7–10, U, O, K, A). Schellen-Zehner fehlt im Scan.
      Bis dahin bleibt Comic Standard. Kartenblatt-Auswahl ist schon da (`DECKS` in app.js).
- [x] **4. Spielercode:** Fortschritt geräteübergreifend über Firebase (`/sync/<code>`, nur Name
      und Ergebnisse). Firebase-Regel `sync` am 18.12. veröffentlicht und live geprüft.
- [x] **5. Eigenes Blatt:** Bilder pro Karte oder mehrere auf einmal, lokal gespeichert,
      als Datei speichern/laden (`js/deck-custom.js`). Handkarten am Handy nicht mehr verzerrt.
- [x] **6. Wissens-Schalter** Geschichte / Sprache / Mathe, standardmäßig AUS.
- [x] **7. Anfänger-Lernpfad** als Level-Karte, von null bis „spielfähig“. Umbau 18.12. nach Jasons Feedback: 24 Level, 6 Stationen (Stube→Festzelt), Erklärfolien, Stich per Karte, erst ausgegraut spielen, dann ohne.
- [x] **8. Installierbare App (PWA):** Manifest, Service Worker, offline spielbar.

## 26.12.2026: Neue Funktionen

- Ansage in zwei Schritten (`bidButtons`, `bidSel`), Runde wiederholen (`replayFrom`, nur Training), Trümpfe-Übersicht (`goneHTML`),
  Tagesaufgabe (`#aufgabe`, `dailyGame` in engine.js: `DAILY_KINDS` und Salz `sk-tag` nicht ändern, sonst wechseln die Blätter),
  Statistik (`#statistik`), Punkteschreiber (`#punkte`, `js/punkte.js`), Reaktionen am Online-Tisch (`REAKT`), Bot-Stärken (`botPlayLv`).
- Adventskalender: aus Menü und Startseite genommen, Ansicht `#advent`, Blätter und Ergebnisse (`sk-prog`) bleiben. Für nächstes Jahr:
  `YEAR`/`SALT` prüfen (SALT gilt auch für Challenge und Lernpfad, dort nicht ändern) und die Links in index.html wieder einblenden.

## Testen

```
node tests/e2e.cjs .            # Playwright muss installiert sein, ca. 7 Min
node tests/handy.cjs .          # Handy-Ansichten, ca. 2 Min
node tests/neu.cjs              # Funktionen vom 26.12., ca. 30 s
```

Der Test spielt Training (alle Spielarten), Adventskalender 1–3, Challenge 1 und eine
Runde am Online-Tisch (Testmodus `?nettest`, ohne Internet) in Desktop- und
Handy-Größe und prüft auf JS-Fehler und seitliches Verrutschen.

## Veröffentlichen

Vor jedem Push auf `main` die Versionsnummer `?v=…` an CSS/JS in `index.html` hochzählen,
sonst mischt der Browser-Cache alte und neue Dateien.

## App (Schritt 8)
- manifest.webmanifest + icons/ (192, 512, Apple 180) + sw.js.
- sw.js: eigene Dateien „erst Netz, sonst Speicher“ → Updates kommen sofort an, offline läuft der Stand vom letzten Besuch. Firebase wird nicht angefasst.
- Für den Play Store später: PWA per „Trusted Web Activity“ (z. B. Bubblewrap/PWABuilder) verpacken.

## Spielregeln-Erweiterungen (19.12.)
- Kontra/Retour (bis zur eigenen ersten Karte) und Schneider/Schwarz überall außer Advent/Challenge.
- Zusatz-Spiele nur per Schalter (Standard aus, LS `sk-extra`, Online `cfg.x`): Bettel (keine Trümpfe, Sau-König-Ober-Unter-10-9-8-7, über Sauspiel, unter Wenz/Solo, Tarif wie Sauspiel), Farbwenz/Farbgeier (Rang Solo), Tout (doppelt), Hochzeit (genau 1 Trumpf, erster der „mog“ nimmt ihn und gibt eine Karte zurück, wie Sauspiel), Laufende (ab 3, bei Wenz/Geier ab 2, je Laufender + Schneider-Tarif).
- Test Online-Hochzeit: /tmp/onhz.cjs-Muster (window.deal im Gastgeber-Tab überschreiben).
- Lernpfad „Zusatz-Spiele“ (Umschalter oben: Lernweg | Zusatz-Spiele): 7 Kacheln frei wählbar (Ramsch, Laufende, Davonlaufen, Hochzeit, Bettel, Farbwenz/-geier, Tout), Daten LPX in lernpfad.js, Fortschritt LERN.x1…x7 (zählt nicht zum Lernweg 24), Knopf „Im Training ausprobieren“ schaltet den Schalter ein.

## Bereich „Für Schüler“ (#schueler, 26.12.2026)

- `js/schule.js` (Oberfläche), `js/schule-mathe.js` (Rechnung), `css/schule.css`. Zwei Fragen (Vorwissen, Klassenstufe) setzen die
  Einstellungen über `window.SK_SET` (app.js); die alten stehen in LS `sk-sch` (`prev`) und kommen beim Beenden zurück.
- Mathe: Stufe a = Klasse 5–7, b = 8–10, c = 11–13. Neue Schätzfragen in `EST` (mit genauem Wert `p`), neue Aufgaben in `GEN`.
- Wörter-Album nutzt nur belegte Texte aus `KNOW` und `TAG`. Drucken läuft über `#scPrint`.
- Test: `node tests/schule.cjs [Bilder-Ordner]`, ca. 40 s.
