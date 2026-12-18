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
- [ ] **3. Klassisches bayerisches Blatt** (selbst gezeichnet) als Standard,
      Comic-Karten als wählbares Deck.
- [ ] **4. Spielercode:** Fortschritt geräteübergreifend über Firebase, ohne persönliche Daten.
- [ ] **5. Eigenes Deck importieren** (Bilder den Karten zuordnen), z. B. für ein Schüler-Deck.
- [ ] **6. Wissens-Schalter** Geschichte / Sprache / Mathe, standardmäßig AUS.
- [ ] **7. Anfänger-Lernpfad** als Level-Karte, von null bis „spielfähig“.
- [ ] **8. Installierbare App (PWA):** Manifest, Service Worker, offline spielbar.

## Testen

```
node tests/e2e.cjs .            # Playwright muss installiert sein
```

Der Test spielt Training (alle Spielarten), Adventskalender 1–3, Challenge 1 und eine
Runde am Online-Tisch (Testmodus `?nettest`, ohne Internet) in Desktop- und
Handy-Größe und prüft auf JS-Fehler und seitliches Verrutschen.
