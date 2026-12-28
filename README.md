# 🦉 Pauki

Lern-App für die 5./6. Klasse Gymnasium – Vokabeltrainer für Englisch und Latein, dazu Module für Latein,
Deutsch, GEWI, NAWI und Musik. Bis Version 2.49 hieß sie „Vokabel-Abenteuer“.

## 📚 Features

### Allgemein
- ✅ Sprachauswahl: Englisch oder Latein
- ✅ Taler-Belohnungssystem (50 Taler = Tagesziel!)
- ✅ Intelligentes Wiederholungssystem (falsche/langsame Wörter werden wiederholt)
- ✅ 15 Vokabeln pro Runde, gewichtet nach Lernfortschritt (schwächere Wörter kommen häufiger)
- ✅ Emoji-Vorhang: bereits gekonnte Vokabeln werden verhüllt, Vorhang öffnet sich bei Antwort
- ✅ Fortschritt pro Übersetzungsrichtung (DE→EN separat von EN→DE)
- ✅ Automatische Tipps nach 15 Sekunden (nur Spelling-Modus)
- ✅ Fortschritt wird sitzungsübergreifend gespeichert (localStorage)
- ✅ Mobilfreundlich & Tastatur-Steuerung
- ✅ Emoji-Schalter oben rechts: Bilder über den Vokabeln lassen sich ausblenden (bleibt gespeichert)
- ✅ 🎯 **Knackpunkte-Schalter** (Latein): übt ausschließlich die im Vokabelheft markierten Vokabeln
- ✅ 👥 **Anwesenheitsliste** links neben der App: Vorname + „zuletzt gesehen" der anderen
  — Vorname wird beim ersten Start abgefragt, Schalter oben rechts blendet die Liste aus/ein.
  Gegenstelle: Cloudflare Worker + D1, siehe [`worker/README.md`](worker/README.md).
- ✅ 🎉 **Konfetti-Knopf** und ❄️ **Schnee-Knopf** als Belohnung für 10 Richtige in Folge – im Vokabeltrainer und auf
  den Latein-Unterseiten, dort auch Punkte und Serie – siehe „Spaß-Teile“.

### ✅ Fächer ohne aktuelle Inhalte
Karten auf der Startseite mit der Klasse `erledigt` (zurzeit Musik, Deutsch, GEWI, NAWI) bekommen einen grauen
Schleier, aus dem ein Haken ausgeschnitten ist (`::after` mit zwei Masken, `mask-composite: exclude` bzw.
`-webkit-mask-composite: xor`). Die Karte bleibt anklickbar. Gibt es wieder etwas Neues, die Klasse einfach entfernen.

### 🦉 Name und Logo
- **Pauki**, eine orange Eule mit Schriftzug. Original: `pauki-logo.svg` (Quer-Logo, durchsichtig). Daraus erzeugt
  `tools/pauki-assets.py` die Eule allein (`pauki-eule.svg`, Favicon), `favicon-32.png`, `apple-touch-icon.png`
  (180 px auf Creme) und `icon-192.png`/`icon-512.png` für `manifest.webmanifest`.
- **Startseite:** Eule und Schriftzug als Inline-SVG statt der alten Überschrift, darunter „Was üben wir heute?“.
- **Unterseiten:** oben links die Eule mit „Pauki“ als Link zur Startseite (`<a class="pauki">`, Stil im eigenen
  `<style>` am Ende von `<head>`). Er ersetzt „← Zurück zum Vokabeltrainer“; eigene Zurück-Links („← Latein“,
  „← NAWI-Auswahl“, „← Klassenarbeit“) bleiben daneben. Unter 360 px nur die Eule – auf den Seiten mit zwei Knöpfen
  daneben (Perfekt-Baukasten, AcI und Übersetzen, NAWI-Mission) schon bis 420 px, sonst bräche die Leiste um. In
  „AcI und Übersetzen“ fragt auch die Eule nach, bevor eine angefangene Runde verloren geht.
- **Farben:** Schriftzug Marineblau `#1B2470`, im Nachtmodus Creme `#FFF4E6`; die Eule bleibt immer gleich.
- **Startanimation** (`#paukiStart` ganz vorn in `<body>` von index.html): Die Eule springt herein, schaut kurz zur
  Seite, zwinkert und fliegt ins Logo der Startseite, zusammen etwa 1,7 s. Hintergrund nach Tageszeit des Geräts:
  5–12 Uhr Creme, 12–18 Uhr Orange (Eule etwas heller), sonst Nachtblau. Einmal je Sitzung (`sessionStorage`
  `paukiStartGesehen`), damit die Rückkehr aus einem Modul sie nicht wiederholt. Ist das Logo gerade nicht zu sehen
  („Was ist neu?“, Namensfrage, Sprung in ein Untermenü), blendet sie nur aus. Ein Tipp überspringt sie; bei
  „Bewegung reduzieren“ nur ein kurzes Ausblenden; nach spätestens 6 s ist sie in jedem Fall weg. „Gesehen“ merkt sie
  sich erst am Ende und nicht, solange „Was ist neu?“ oder die Namensfrage davor stehen – dann kommt der Flug beim
  nächsten Öffnen (nach „Weiter“ bzw. dem Namen gilt sie dann für diese Sitzung als gesehen). Escape, Enter und
  Leertaste überspringen ebenfalls. Nachmittags wird die hellere Eule im Flug so
  orange wie das Logo.
- **Pauki oben** (`#paukiOben`): auf jedem Bildschirm des Trainers außer der Startseite oben in der Mitte, Schriftzug
  weiß auf Lila. Schmal (bis 767 px) ist der Streifen oben voll; dort steht die Eule allein in der Karte gleich
  neben jedem „← Zurück“ (`.pauki-neben`, beim Laden angelegt). Ein Tipp führt zur Startseite – aus einem Menü ohne
  Neuladen; mitten in einer Runde (Spiele, Funkzentrale/Sätze/Hör-Detektiv beim Spielen, Mittlere Spalte, Vokabelheft
  beim Abdecken) erst nach einer Rückfrage. Auf der Startseite, der Namensfrage und „Was ist neu?“ ist es ausgeblendet
  (Klasse `weg`, per MutationObserver – nicht mit `:has()`, das ältere iPads nicht kennen).
- **„Was ist neu?“** öffnet sich jederzeit über den Knopf unten auf der Startseite (mit der aktuellen Version).
- **Seitentitel:** Startseite „Pauki“, Unterseiten „… · Pauki“; auf dem Home-Bildschirm heißt jede Seite „Pauki“
  (`apple-mobile-web-app-title`).
- **Nicht umbenannt**, damit nichts verloren geht: Speicher-Schlüssel (`vocabProgress`, `punkteGesamt`,
  `latein-perfekt-v1` …), der Worker `bertha-presence` und der Pfad `…/bertha5english/`.

### 🎉 Spaß-Teile (`gimmicks.js`)
Eine gemeinsame Datei für alle elf Seiten. Jede bindet sie am Ende von `<body>` ein und sagt mit `data-gim`, was sie
braucht: `haupt` (Haupttrainer), `voll` (Latein-Unterseiten mit Leiste), `knoepfe` (Seiten ohne Punkte – dort zeigt
sie nichts).

**Regel für jede neue Iteration, in jedem Fach:** Neue Module bekommen die Spaß-Teile gleich mit – `data-gim="voll"`,
Kopfleiste `.bar .in`, und jede einzelne Aufgabe meldet sich bei `Gimmicks.antwort` (je Aufgabe, nicht je Schritt).
Die Zahl der Melde-Stellen gehört in `HAKEN` in `tools/gimmicks-check.mjs`.

- **🎉 Konfetti und ❄️ Schnee nur als Belohnung.** Die zwei Knöpfe sind blass und gesperrt, bis 10 Richtige in Folge
  geschafft sind; ein Tipp auf einen gesperrten Knopf erklärt das. Dann leuchten und pulsieren sie zusammen mit der
  Punkte-Pille („Konfetti!“). Ein Tipp auf einen der drei löst die Belohnung ein – Pille: das große Konfetti,
  Knöpfe: Konfetti oder Schnee –, die Serie beginnt von vorn. Im Haupttrainer führt `index.html` die Serie und sagt
  `gimmicks.js` über `window.gimmicksHaupt` (`frei`, `einloesen`, `hinweis`) und `Gimmicks.auffrischen()` Bescheid.
  Seiten ohne Punkte (Deutsch, GeWi, NAWI, Musik, Englisch-Probearbeit) haben deshalb keine Knöpfe. Konfetti fällt und bleibt liegen, dann fährt der Staubsauger durch.
  Schnee fällt langsamer, dann kommt der Schneeschieber: dasselbe rote Gerät, vorn ein blaues Schild, oben ein
  Blinklicht – vor dem Schild wächst der Schneehaufen. Es läuft immer nur ein Regen (14 bis 22 Sekunden), so lange
  sind beide Knöpfe gesperrt und blass. Der Regen liegt über der Seite, ohne sie zu sperren: Man kann währenddessen
  weiterarbeiten. Falltempo und Fahrt richten sich nach Höhe und Breite des Bildschirms – alles liegt, bevor das
  Gerät kommt, und die Fahrt dauert überall ähnlich lange. Die Flocken sind bläulich, nur im Nachtmodus weiß.
- **Wo die zwei Knöpfe sitzen:** im Haupttrainer neben der Punkte-Pille, am Handy (bis 700 px) unten links in der
  Ecke; die Seite bekommt dann unten Luft, damit sich jeder Inhalt über die Knöpfe hinwegschieben lässt. Auf den
  Latein-Unterseiten in der Leiste.
- **Leiste der Latein-Unterseiten** (Perfekt-Baukasten, AcI und Übersetzen): Punkte-Pille mit Serie, die zwei
  Knöpfe, 👥 „Gerade da“, 🌙 Nachtmodus. Breit sitzt sie rechts in der Kopfleiste. Bis 743 px steht sie in einer
  eigenen Zeile darunter, die mit dem Inhalt rollt – die klebende Kopfleiste bleibt so hoch wie vorher.
  - **Punkte:** derselbe Speicher wie im Haupttrainer (`punkteGesamt`), 10 je richtiger Antwort. Als Antwort zählt:
    jede einzelne Aufgabe einer Station oder Übungsfolge ohne Fehlgriff – auch wenn ein Schritt mehrere stellt
    (jedes Wort beim Sortieren, jede Endung, jedes Paar, jede Lücke im Merksatz, jeder der sechs Schritte eines
    Satzes) –, gemeldet sofort beim Antippen; eine Aufgabe einer Übungsrunde, eine Frage im Kurz-Check; beim Übersetzen „Stimmt“ nur dann, wenn die Prüfung alle Bausteine gefunden hat. Reine Lese-Schritte
    zählen nicht. Serie, aber keine Punkte bringt, was wiederholt wird: Aufgaben am Rundenende, der Durchgang „nur
    die Sätze mit Fehlern“, dieselbe Kurz-Check-Frage ein zweites Mal (solange die Seite offen ist).
  - **Serie:** 10 Richtige in Folge machen die Pille zum Knopf „Konfetti!“ – das große Konfetti mit goldenen Sternen.
    Ein Fehler setzt die Serie auf null, und zwar sofort beim ersten Fehlgriff eines Schritts (nicht erst bei
    „Weiter“ – sonst ließe er sich mit „Beenden“ wegklicken); beim Übersetzen ist „Nochmal üben“ der Fehler.
    Läuft gerade schon ein Regen, bleibt die Belohnung stehen, und die Leiste sagt kurz Bescheid.
  - **„Gerade da“:** dieselbe Liste und derselbe Server wie im Haupttrainer. Gesendet wird, solange dort ein Vorname
    oder ein Tiername (anonym, „Igel 23“) eingetragen ist – seit 2.57.0 auch bei ausgeblendeter Liste (👥/🙈 blendet nur
    aus); die Unterseiten fragen nie selbst nach einem Namen. Vor jedem Senden sehen Unterseiten und Haupttrainer frisch
    nach: Ändert sich der Name oder wird er gelöscht, gilt das sofort auf jeder offenen Seite. Breit steht die Liste links neben der Seite, sonst
    klappt sie unter dem Knopf auf.
  - **Nachtmodus:** nach 5 Richtigen in Folge umschaltbar, wie im Haupttrainer.
  - **Was sich die Leiste merkt:** Serie, verdiente Belohnung und Nachtmodus gelten, solange das Fenster offen ist –
    auch beim Wechsel zwischen den zwei Latein-Seiten und nach dem Neuladen (`sessionStorage`, Schlüssel `gimStand`).
    Der Haupttrainer führt seine Serie weiter für sich. Damit der gemerkte Nachtmodus beim Seitenwechsel nicht hell
    aufblitzt, setzt ihn eine Zeile im `<head>` der zwei Seiten sofort.
  - **Nicht übernommen:** 🎯 Knackpunkte und 😀 Emoji-Schalter – beide schalten nur etwas an den Vokabelspielen.
- **Fehlt die Datei** (nicht geladen), laufen alle Seiten trotzdem – sie fragen vor jedem Aufruf nach
  `window.Gimmicks`. Im Haupttrainer bleibt dann die volle Serie stehen, bis die Datei wieder da ist.
- **Bekannte Grenzen:** Eine Station mit festem Inhalt bringt bei jedem Durchgang wieder Punkte (wie jede wiederholte
  Runde im Haupttrainer). Eine Aufgabe, die erst nach einem Fehlgriff gelöst wird, bringt nichts (der Fehlgriff hat die
  Serie schon zurückgesetzt). Im Haupttrainer macht am Handy die Luft unter den Eck-Knöpfen die Seite 62 px länger. Bis 743 px rollt die Leiste der Latein-Seiten
  mit dem Inhalt weg – „+10“ und der Wechsel zu „Konfetti!“ sind dann erst wieder oben zu sehen. Getestet ist alles
  nur im simulierten Browser, nicht am echten iPad.
- **Nach jeder Änderung an `gimmicks.js`:** `node tools/gimmicks-check.mjs --setzen`. Das trägt den Fingerabdruck der
  Datei in alle Seiten ein (`gimmicks.js?v=…`); sonst holt der Browser noch die alte Fassung aus dem Zwischenspeicher.
  Dasselbe Skript vergleicht, was die Datei aus `index.html` wiederholt (Speicher-Schlüssel, Server-Adresse, Punkte je
  Antwort, Länge der Serie).

### 🇬🇧 Englisch
- **📝 Klassenarbeit üben** (`klassenarbeit.html`, Kachel unter den Themen): Probe-Arbeit zu Theme 1 nach den
  Themen der echten Arbeit — Wortschatz, Simple past (Verbraster, Lücken, Verneinung, Fragen, Short answers,
  Übersetzen mit Wortstellung), Satzbau-Puzzle, Lesetext (connectives, true/false, adjectives, direct speech),
  Geschichte nach der Buch-Checkliste. Punkte und Übungsnote; Startmenü mit Arbeit A–E (feste Aufgaben, die sich
  nicht mit A überschneiden, je eigener Lesetext und eigene Schreibaufgabe) und Zufallsarbeit. Abgabe mit Rückfrage;
  Writing lässt sich wieder öffnen, komplett leer abgegebene Teile auch (Lösungen bleiben dann verborgen). KI über
  den Worker (`/pruefen`, `/text`, `/lernplan`), Knöpfe nur, wenn der Worker die Routen kennt. Speicher pro Arbeit:
  A `klassenarbeit-camden-v1` (der alte Schlüssel), B–E und Zufall `klassenarbeit-camden-v1-B` … `-Z`, dazu
  `klassenarbeit-camden-v1-meta` (zuletzt geöffnete Arbeit), `-T` (Training), `-verlauf` (frühere Durchgänge und
  Trainings für den Lernstand) und `-gesamtplan` (zuletzt geschriebener Gesamt-Lernplan); gleiche Geräte-ID wie der
  Trainer. Im Menü zeigt „📈 Mein Lernstand“ alle Arbeiten zusammen, „🎯 Training“ übt die hartnäckigen Fehler.
- Spelling-Modus (DE→EN): Buchstaben-Tiles zum englischen Wort zusammensetzen
- Multiple-Choice-Modus (EN→DE): 5 Optionen mit kuratierten Distraktoren
- Zufällige Modus-Zuweisung pro Wort in jeder Runde — außer bei Einträgen mit Klammern,
  Punkten oder Apostroph (`What a/an ...!`), die taugen nicht als Buchstaben-Puzzle und
  kommen nur im Multiple-Choice (`mcOnly`)
- **Vokabelheft (Theme 1)**: acht Päckchen A–H mit den 66 aktiven Vokabeln, dreispaltig —
  Wort · Formen (`simple past: sent`) · Bedeutung mit Beispielsatz. Abdeckblatt und Markieren wie
  in Latein. Heft und Übungsset enthalten dasselbe
- Beim Spelling steht bei Verben das `to ` fest in den Feldern — gelegt wird nur das Verb dahinter
- **🎯 Knackpunkte** gilt auch für Englisch, solange Theme 1 der Bezug ist (Übung oder Heft);
  Theme 2/3 und April haben kein Heft und blenden den Schalter aus
- **🎧 Hör-Detektiv (Theme 1)**: 45 Beispielsätze aus dem Vokabelheft hören (auch in Zeitlupe),
  aus Wortkärtchen nachlegen, nachsprechen. Unter den Kärtchen liegen Ohr-Fallen aus der Grammatik
  von Theme 1 (send/sent, were/where, can/can't, bored/board) mit eigener Erklärung. 6 Sätze pro Runde,
  2 auf Anhieb richtig = 1 Taler, Knackpunkte kommen zuerst dran
  - **ohne Cloud**: vorgelesen wird nur mit Stimmen, die auf dem Gerät rechnen (`localService`) —
    Chromes „Google UK English“ geht über Google-Server und bleibt draußen. Ohne eine solche Stimme
    bleibt der Start gesperrt, mit Hinweis, wo man auf dem iPad eine lädt
  - **Stimmenwahl** über den runden 🗣️-Schalter oben rechts (neben 🎯 👥 😀), sichtbar im
    Hör-Detektiv und in der Funkzentrale: ein Tipp wechselt die Stimme und spricht eine Probe,
    das Abzeichen zeigt 1/2 bzw. 2/2. Gemerkt in `hoerDetektivStimme`.
    Zur Wahl stehen nur die **zwei besten**, zwei verschiedene Sprecher (`HD_VOICE_MAX`).
    Vorausgewählt wird nach Rang: Premium vor Erweitert vor einfach, Britisch vor anderem Englisch,
    Spaß- und Eloquence-Stimmen von macOS (Bubbles, Grandpa, Rocko …) ganz unten.
    Siri-Stimmen gibt Apple nicht an Webseiten heraus
  - **Premium-Stimmen kommen im Browser nicht an:** Safari auf dem Mac meldet trotz geladener
    „Serena (Premium)“ nur `compact`-, `super-compact`-, Eloquence- und Spaßstimmen (geprüft am
    10.10.2026 mit der echten Liste). Eine Anleitung zum Herunterladen bringt also nichts.
    **Chrome auf dem Mac** gibt sie heraus (Serena, dazu Arthur, Martha, Catherine, Gordon …),
    nennt aber weder „Premium“ noch eine sprechende `voiceURI` (= Name). Darum gibt es eine feste
    Rangfolge bekannter Sprecher (`HD_GOOD_ORDER`, Serena vorn — die gibt es nur als Download).
    In Chrome spricht damit Serena, in Safari Daniel
  - **„Klingt die Stimme blechern?“** — Link unter der Stimmenzeile, nur am Mac: in Safari klappt er
    einen Kasten auf mit „in Chrome öffnen“ + Anleitung, Serena (Premium) zu laden; in Chrome ohne
    Serena nur die Anleitung. iPad und andere Systeme bekommen keinen, dort ist nicht geprüft, was hilft
  - **Diagnose:** `…/bertha5english/#stimmen` listet im Hör-Detektiv alle englischen Stimmen, die
    der Browser meldet (✅ gewählt, 🤖 aussortiert, ☁️ Cloud) — für Geräte ohne Konsole
  - Nachsprechen ist ein Selbstvergleich: Aufnahme per `MediaRecorder`, bleibt im Browser.
    Keine Spracherkennung — die schickt Audio an Apple bzw. Google
- **📻 Funkzentrale Camden (Theme 1)**: 18 Notrufe von der Klassenfahrt, auf Englisch aus dem
  Theme-1-Wortschatz gebaut (51 der 66 Vokabeln kommen vor). Das Kind schickt Hilfe (ambulance,
  minibus, group leader, head teacher) an einen Ort (rocks, hospital, station, camp, classroom,
  office). Jeder Notruf hat eine eingebaute Falle (*wasn't hurt*, *weren't on the train*, *at first*)
  mit eigener Erklärung; die entscheidenden Wörter leuchten nach dem Schicken gelb
  - 6 Notrufe pro Schicht, 45 s Uhr pro Notruf, Wörterbuch per Antippen (Bedeutung aus dem Heft)
    kostet 5 s. 2 auf Anhieb richtig = 1 Taler, die Uhr zählt nur für die ⚡-Statistik
  - Wörter, die gebremst haben, lassen sich am Schichtende per Knopf als Knackpunkte markieren —
    nicht automatisch, die Markierungen im Heft gehören dem Kind
  - Unter dem Anrufer steht eine Handynummer aus dem britischen Fiktionsbereich (07700 900xxx),
    **nicht der Ort** — den muss der Notruftext selbst hergeben
  - Markup im Text: `{Wort im Text|Vokabel im Heft}`; Vorlesen mit derselben lokalen Stimme wie
    der Hör-Detektiv
- **✍️ Sätze schreiben (Theme 1)**: 50 deutsche Sätze (Klassenfahrt, Handy im Unterricht,
  Präsentation), die das Kind frei ins Englische übersetzt. Drin stecken alle 66 Vokabeln und die
  Grammatik von Theme 1 (simple past, was/were, wasn't/weren't, didn't); Hilfswörter aus der 5. Klasse
  - **zuerst geprüft wird auf dem Gerät, ohne Netz**: Jeder Satz hat eine Musterlösung mit
    erlaubten Varianten (`(a|b|)` in `SS_SENTENCES`, ergibt 160 Fassungen). Satzzeichen und
    Groß-/Kleinschreibung zählen nicht, Kurz- und Langform gelten gleich (`didn't` = `did not`)
  - Vergleich Wort für Wort (Editierdistanz über Wörter, `ssAlign`). Tippfehler gehen durch, aber
    **nicht, wenn daraus eine andere Form wird**: send/sent, fall/fell, planed/planned, bored/boring,
    in/on, was/were (`ssGrammarPair`). Hinweise nennen das Wort („Statt *send* gehört hier *sent* –
    Vergangenheit!“), vertauschte Wörter heißen „Reihenfolge“
  - Großschreibung, Namen, „I“ und fehlender Apostroph werden erwähnt, gelten aber nicht als Fehler
  - Ablauf: ein Versuch, bei Fehlern Hinweise + Grammatik-Tipp und **einmal verbessern** (oder Lösung
    zeigen). Danach die Lösung mit markierten Stellen, 🔊 mit der Stimme des Hör-Detektivs
  - **🤖 KI-Zweitmeinung** (ab 2.27.0): Passt der Satz zu keiner Variante, fragt die App den Worker
    (`POST …/korrektur`, siehe [`worker/README.md`](worker/README.md)), der Google Gemini fragt.
    Hin gehen deutscher Satz, Musterlösung und Antwort, die Geräte-ID nur fürs Tageslimit
    (40 pro Gerät, 400 insgesamt). Ein „ok“ der KI zählt wie ein richtiger Satz, **außer** die eigene
    Prüfung hat eine falsche Form desselben Worts gefunden (send/sent, want/wanted — `ssFormSlip`).
    Sagt die KI „falsch“, ersetzt ihre Erklärung die Wortvergleich-Hinweise; beim zweiten Fehlversuch
    kommt ihr verbesserter Satz dazu. Das Kind wartet höchstens 4 s (`SS_KI_SOFT`): Ist die KI bis
    dahin nicht da, erscheint das eigene Urteil mit der Zeile „🤖 Ich schaue noch genauer hin“; eine
    Antwort bis 20 s (`SS_KI_TIMEOUT`) wird nachgetragen — „ok“ macht daraus „Richtig“ (solange der
    Satz unverändert ist), „falsch“ setzt die Erklärung an die Stelle der Zeile. Nach „Verbessern“ oder
    „Lösung zeigen“ wird sie verworfen. Kein Netz, Limit, Fehler oder mehr als 20 s → alles wie ohne KI. Von der KI akzeptierte Sätze landen mit `von: 'ki'` in `saetzeEigene`
  - **„🙋 Meiner stimmt auch“**: wenn die eigene Fassung anders, aber richtig ist — nur angeboten, wenn die KI nicht „falsch“ gesagt hat. Zählt weder als Fehler
    noch als Taler; der Satz wird mit `von: 'kind'` in `localStorage.saetzeEigene` gemerkt (höchstens 100),
    damit ein Erwachsener ihn ansehen und als Variante nachtragen kann
  - **Drei Stufen** (`lv` in `SS_SENTENCES`): 1 = kurz, Gegenwart, ein Heftwort (14 Sätze);
    2 = simple past, ein Satz (23); 3 = zwei Satzteile und Stolperstellen (13). Die Mischung je Runde
    hängt davon ab, wie viele Sätze schon einmal gelöst sind (`SS_MIX`): anfangs 1-1-1-1-2-2, ab 6
    gelösten 1-1-1-2-2-3, ab 15 1-1-2-2-3-3, ab 30 1-2-2-3-3-3. Jede Runde läuft von leicht nach schwer.
  - 6 Sätze pro Runde, 2 auf Anhieb richtig = 1 Taler, Knackpunkte zuerst. Deutsche Heftwörter sind
    antippbar (Bedeutung aus dem Heft); nachgeschlagene und verfehlte Wörter lassen sich am Ende als
    Knackpunkte markieren. Unter jeder Lösung steht, welche Theme-1-Wörter das Kind benutzt hat
- 2 Vokabel-Sets: Theme 2 (At School, 70 Wörter) + Theme 3 (Hobbies, 70 Wörter)

### 🏛️ Latein
- **Vokabeln**: 34 Einzelwort-Vokabeln + 7 Mehrwort-Ausdrücke (Lektion 3)
  - Einzelwörter: Spelling (DE→Latein) oder MC (Latein→DE)
  - Mehrwörter: MC in beide Richtungen (Latein↔Deutsch)
- **Verb-Formen**: 32 Verben – Infinitiv ↔ 1. Person, Präsens Indikativ Aktiv (alle 6 Personen), Imperativ Sg/Pl
- **Substantive**: 62 Nomen deklinieren – Nom/Gen/Dat/Akk/Abl × Singular/Plural
  (a-Deklination, o-Deklination und – ab Lektion 7 – konsonantische Deklination)
- **Konjug.- & Deklinationsssschlange**: Verb- & Nomen-Endungen spielerisch üben
  - Verben und Nomen werden zufällig gemischt aus dem Kapitel gezogen
  - Verb-Schlange: Personen×Numerus-Grid (4×2), endet mit Imperativ
  - Nomen-Schlange: Kasus×Numerus-Grid (5×2), deutsche Kasusformen (der/des/dem/den)
  - Beispielsätze bei jedem Schritt, nur die Endung eingeben
- **Tabellentraining**: Komplette Konjugations-/Deklinationstabellen im Terminal-Stil (nur Desktop)
  - Große Übersichtstabellen mit allen Verben/Nomen eines Kapitels
  - Zufällige Lücken ausfüllen, 3-5 pro Tabelle, dann Wechsel
- **Beispielsätze**: 21 Lückentexte – lateinischer Satz + deutsche Übersetzung mit Lücke
- **Vokabelheft**: alle Vokabeln zum Nachlesen, päckchenweise wählbar, dreispaltig wie im Buch
  (Wort · Formen/Grammatik · Bedeutung inkl. Beispielsätze) – 304 Einträge über Lektion 1/3/4/5/6/7/8
  – eigene Markierung für schwierige Vokabeln per Klick auf die Zeile
  - **Abdeckblatt**: ein liniertes Blatt fährt über Spalte 2 und 3, die Lücken (`___`) füllt das Kind
    selbst aus – mit Tab/Enter von Lücke zu Lücke
  - **Danebenziehen**: das Blatt gleitet zur Seite (auf schmalen Geräten nach unten), eigenes Blatt
    und Heft stehen nebeneinander; grün = getroffen, orange = nur vertippt, fehlende Bedeutungen
    sind im Heft gelb markiert
- **🎯 Knackpunkte** (Schalter oben rechts, nur Latein): übt ausschließlich die im Vokabelheft
  markierten Vokabeln — Vokabeln, Verb-Formen, Substantive, Perfekt, Schlange, Rakete,
  Profi-Rakete und „Alles gemischt"
  - unter 10 markierten Vokabeln füllt die Runde mit anderen auf; die markierten sind alle dabei
  - 3× richtig legt eine Vokabel für den Tag schlafen (Punkt im Heft verblasst), nach 3 solchen
    Tagen verschwindet die Markierung; gezählt wird über alle Module, auch bei ausgeschaltetem Schalter
  - unberührt bleiben Beispielsätze, Tabellentraining und „0 → 100"
- **Alles gemischt**: Kombination aller Module (ohne Tabellentraining)
- Makron-Unterstützung: Tiles zeigen ā/ē/ī/ō/ū, Tastatur-Eingabe 'a' passt zu 'ā'

### 📕 Deutsch
- **Letzter Tag vor der Arbeit** (`deutsch.html`, Karte im Hauptmenü): Klasse 6, Satzglieder/Wortarten und der Roman
  „Wolf“ (Saša Stanišić). Plan in acht Schritten (etwa 90 min): Aufwärmen „Wortart und Satzglied“, Check mit zwei
  Aufgaben je Station, die zwei schwächsten Stationen aus A–C (fertig nach mindestens sechs Karten mit drei Richtigen in Folge), Pause, „Wolf“, Generalprobe,
  Spickzettel. Stationen: A Satzglieder (Frageproben, Dativ- und Präpositionalobjekt, Grenzen mit der Umstellprobe), B Der-die-das-Detektiv
  (Pronomenarten, Bezugswort), C Kleine Wörter (Präposition/Konjunktion/Adjektiv/Adverb, Adverbarten, neben-/unterordnend),
  D Zeichen (Kommas antippen und begründen, Zeichen der wörtlichen Rede selbst setzen), E Groß/klein. Gewichtet nach den Fehlern der korrigierten
  Übungsarbeit; eigene Sätze, nichts aus dem Arbeitsblatt der Lehrerin übernommen.
- „Wolf“: nur die Textstellen vom Arbeitsblatt „Kemi und Jörg – Freunde?“ (S. 34, S. 49, Kletterwald). „Welcher Beleg ist besser?“ (konkrete Szene, Seite, passt zur Behauptung),
  Musterabsatz zerlegen (Behauptung – Beleg – Erklärung), Formulierungshilfen (M 2), eigener Belege-Sammler, Stellungnahme
  mit Aufbau-Checkliste und Musterlösung. Ohne KI.
- Generalprobe im Aufbau der Übungsarbeit (9 Aufgaben, 90 Punkte, Uhr, Note nach demselben Schlüssel wie Englisch);
  Lösungen erst nach dem Abgeben. Speicher: `deutsch-6b-wolf-v1`.

### 🧩 Latein: Mittlere Spalte
Das lateinische Wort und die Bedeutung stehen da, gefragt ist die mittlere Spalte des Vokabelhefts, zusammengesetzt
aus Bausteinen (Genitiv, Geschlecht, 1. Person, Perfekt, Femininum/Neutrum, Angaben). Nach dem Prüfen erscheint die
Heftzeile. Daten kommen direkt aus `vokabelheftData`, neue Lektionen sind also automatisch dabei.

### 🎯 Latein: Klassenarbeit Dezember
Erste Karte in der Latein-Lektionsauswahl: alles für die Arbeit im Dezember 2026 an einem Ort. Grundlage ist das
Wortschatz-Blatt der Klasse („ROMA. Ausgabe A. Textlexika. Lektion 9. Text erschließen, S. 67“, 121 Einträge) und die
Arbeitsblätter „Grammatik I, L 9“ (AcI: Wiederholung, Erweiterungen, Zeitverhältnisse, Anleitung in sechs Schritten).
- **Set `ka1226` in `index.html`** – eine Lektion ohne Lektionsnummer. Die Modulauswahl zeigt dafür drei Zeilen:
  Wortschatz (0 → 100, Vokabeln, Vokabelheft, Mittlere Spalte, Rakete, Profi-Rakete), Perfekt (Perfekt-Übung,
  Perfekt-Baukasten) und „AcI und Übersetzen“ (zwei Karten zur eigenen Seite). Verb-Formen, Substantive, Tabellen,
  Schlange, Sätze und „Alles gemischt“ sind ausgeblendet – dafür hat das Set keine Daten.
  - **Vokabeln**: 105 Wörter in neun Abschnitten (Verben aus Lektion 9, neues Perfekt, Lektion 9: 3. Deklination,
    Lektion 9: a-/o-Deklination und kleine Wörter, Verben aus früheren Lektionen, Substantive & Adjektive,
    Präpositionen & Pronomen, Adverbien, Bindewörter). „Neu“ heißt nur das Perfekt der Verben aus früheren
    Lektionen – alles andere kam schon in Lektion 9 oder früher vor. Bild, Tipp und
    falsche Antworten kommen aus der Lektion, in der das Wort zuerst vorkam; elf Wörter aus Lektion 2 sind neu angelegt.
    Der Lernstand je Wort ist derselbe wie in der Lektion (gleiche ID).
  - **Vokabelheft**: alle 121 Einträge in zehn Päckchen mit Namen statt nach dem Alphabet; Päckchen 10 „Nur im Text“
    sind die Wörter mit hochgestellter 0 (kein Lernwortschatz, nicht in den Übungen). Markieren, Abdeckblatt und
    Knackpunkte wie in den Lektionen.
  - **Perfekt-Übung**: die 34 Verben, die auf dem Blatt mit Perfekt stehen. Bei accidere und occurrere entfällt die
    Typ-Frage (`ohneTypFrage`).
- **Eigene Seite `latein-arbeit.html`** (Speicher `latein-arbeit-v1`, Rücksprung `index.html#latein-arbeit`):
  - **AcI-Werkstatt** – sechs Stationen (Was ist ein AcI? · Kopfverben · Die Klammer · Gleichzeitig oder vorzeitig? ·
    Die Faustregel · Die sechs Schritte), sechs Übungsarten (AcI oder nicht? · GZ oder VZ? · Klammer setzen · Welche
    Zeit? · Welche Übersetzung stimmt? · Sechs Schritte) und ein Kurz-Check mit acht Fragen, der sich einmal am Tag
    meldet. Zeichen wie auf dem Arbeitsblatt: Infinitiv unterstrichen, GZ/VZ darüber, A über dem Akkusativ, Klammer um
    den AcI, Kopfverb gelb. Zwölf Satzfamilien ergeben Sätze in vier Fällen (Haupthandlung Präsens/Vergangenheit ×
    Infinitiv Präsens/Perfekt) und in gemischter Wortstellung (Kopfverb am Ende oder vor dem AcI, manchmal tum/subitō
    vorn), dazu acht Sätze mit Infinitiv, aber ohne AcI (posse, contendere, properāre).
  - **Übersetzen: Pompeji** – zwei eigene Texte (8 Sätze im Präsens zum Aufwärmen, 14 Sätze in der Vergangenheit „wie
    in der Arbeit“ mit sieben AcI und einem Satz für Sprachkünstler). Maßstab für das Niveau ist die Übersetzungsübung
    der Lehrerin („Snoopy und sein Haus“). Beide Texte benutzen nur Wörter vom Wortschatz-Blatt – die Klassenlehrerin
    hat zugesagt, dass der Text der Arbeit diesen Wortschatz hat. Satz für Satz: Wort antippen = nachschlagen (wird gezählt), „Steckt hier ein AcI?“ als Hilfe in zwei Stufen,
    Eingabe prüfen (sucht Bausteine wie „dass“, „weggegangen waren“; ae/oe/ue gelten als Umlaute) oder auf Papier
    übersetzen, dann Musterlösung und
    Selbstbewertung (2/1/0 Punkte). Nachgeschlagene Wörter lassen sich im Vokabelheft des Sets markieren (derselbe
    Speicher `vokabelheftSchwierig`). Die Texte stehen wie die Arbeitsblätter ohne Längenstriche da; ein Knopf blendet
    sie ein.
  - **Blätter**: Spickzettel AcI, je Text ein Arbeitsblatt und eine Lösung – am Bildschirm, im Druck und als
    `latein-arbeit-blaetter.pdf` (fünf Seiten, `python3 tools/arbeit-pdf.py`).
- Das Lehrwerk ist damit bestätigt: **ROMA, Ausgabe A** (C.C. Buchner).
- Datenprüfung: `node tools/arbeit-check.mjs` (Wortliste gegen das Vokabelheft des Sets, Verben gegen die Perfekt-Übung
  und den Baukasten, Satzfamilien, Texte, Bausteine gegen die Musterlösungen).

### 🧱 Latein: Perfekt-Baukasten
Eigene Seite (`latein-perfekt.html`), zweite Karte in der Latein-Lektionsauswahl. Lehrt das Perfekt Aktiv als System und
führt alle 124 Verben aus Lektion 1–10 in sieben Tabellen. Begriffe wie im Buch (Grammatik Lektion 8 B und 9 B).
- **Leitbild Stammbaum**: Verb → Präsensstamm / Perfektstamm → Präsens, Imperfekt / Perfekt → sechs Personen. Die
  Konjugation zählt nur auf dem linken Ast; rechts gelten für alle Verben dieselben sechs Endungen.
- **Verstehen** – sechs Stationen (je etwa fünf Minuten), vom Einfachen zum Schwierigen: zwei Stämme, sechs Endungen,
  drei Zeiten auseinanderhalten, die einfachen Wege (Stamm bleibt gleich, v, u), die kniffligen Wege (s, Dehnung,
  Reduplikation), Faustregel und die sieben besonderen Verben. Jede Station endet mit einem Merksatz zum Zusammenbauen.
  Sterne nach Fehlern (bis 1 / 3 / 6); mit mehr als sechs Fehlern gilt die Station als noch nicht verstanden.
- **Kurz-Check**: Eine geschaffte Station merkt sich der Browser mit Datum. Am nächsten Tag (danach im Abstand von 3, 7,
  14, 30 Tagen) fragt die Übersicht mit zwei Fragen je Station nach; in jeder Übungsrunde steckt eine Zwischenfrage.
  Eine falsche Antwort wird sofort gespeichert (morgen wieder, eine Stufe zurück).
- **Üben** – sechs Übungsarten: Stammformen, Umformen (Präsens → Perfekt), Bestimmen (Zeit und Person), Endungen-Blitz,
  Welcher Weg?, Zurück zum Verb. Die Übungsart wählt man nur über die Kacheln der Übersicht; die Seite danach fragt
  nur noch „Welcher Weg?“ (alle gemischt, Kopfkissen-Verben oder einer der sechs Wege) und „Welche Verben?“, „Andere
  Übung wählen“ springt zurück zu den Kacheln. Auswahl nach Weg und Umfang; voreingestellt ist **🎯 Für die Arbeit** (die
  34 Verben, die auf dem Wortschatz-Blatt der Klassenarbeit mit Perfekt stehen, Konstante `ARBEIT.blatt`). Falsches
  kommt am Rundenende einmal wieder.
  Längenstriche dürfen beim Tippen fehlen – außer wenn nur der Strich Präsens und Perfekt unterscheidet (fugit/fūgit).
  Die Strich-Knöpfe über dem Feld machen den letzten passenden Vokal lang. Trennstriche (rogā-v-ī) und fremde Akzente
  werden verziehen.
- **Tipp-Sperre**: Nach jedem Neuzeichnen nimmt die Seite 400 ms lang keine Klicks an. Ein Doppeltipp auf „Weiter“ traf
  sonst am Handy „Runde beenden“ oder eine Antwort der nächsten Aufgabe. `?ohnesperre` schaltet das für Testläufe ab.
- **Tabellen** – zwölf Blätter zum Nachschlagen und Drucken (auch als `latein-perfekt-tabellen.pdf`): Bauplan,
  Endungen-Blatt für den Kühlschrank, **Klassenarbeit** (die 34 Verben nach ihrem Weg), sieben Lerntabellen,
  Einzelfälle mit allen Formen, alle Verben A–Z. Das Menü hat drei beschriftete Zeilen: Überblick · die sechs Wege
  zum Perfektstamm (ohne Nummern, jeder Knopf in der Farbe seines Wegs: ohne-Änderung-Perfekt, v-, u-, s-Perfekt,
  Dehnungs-, Reduplikationsperfekt) · Auswendig lernen und nachschlagen (Kopfkissen-Verben, Einzelfälle, A–Z). Auf den
  Blättern selbst stehen weiter die Nummern „Tabelle 1–7“. Arbeits-Verben tragen in allen Tabellen ein 🎯. Jede Tabelle
  besteht aus Untergruppen, in denen für **alle** Verben genau eine Regel gilt; was in keine Regel passt, steht als
  Einzelfall darunter. Reihenfolge vom Einfachen zum Schwierigen: 1 ohne Stammveränderung, 2 v, 3 u, 4 s, 5 Dehnung,
  6 Reduplikation, 7 besondere Verben. Ein Verb antippen zeigt seinen Weg zum Perfektstamm Schritt für Schritt.
- **Drei Lernstufen**: 1 (fett) = Perfekt steht im Vokabelheft von Lektion 8/9 oder auf dem Wortschatz-Blatt
  (40 Verben), 2 (normal) = Verb aus Lektion 1–9, Perfekt hier ergänzt (77), 3 (grau) = neu in Lektion 10 (7). Tooltip
  und Spalte „Lektion“ zeigen, woher ein Verb stammt (`L5→9` = kam in Lektion 5 vor, Perfekt im Heft von Lektion 9).
- **posse, velle, nōlle** bilden ein u-Perfekt (pot-u-ī, vol-u-ī, nōl-u-ī): Bei „Welcher Weg?“, in den Rückmeldungen
  und auf dem Klassenarbeits-Blatt zählen sie als u-Perfekt (`v.weg`). Mit allen Formen stehen sie weiter in Tabelle 7,
  weil ihr Präsens unregelmäßig ist (`v.t`).
- Lektion 2 fehlt in `index.html`; ihre 17 Verben sind von den Heft-Fotos (S. 6–8) abgeschrieben. Nicht geübt werden
  gaudēre, audēre, incipere und dēsinere (Perfekt anders gebaut bzw. im Heft nicht genannt) – sie stehen als
  „Wird später gelernt“ auf dem Blatt zu Tabelle 7.
- Speicher: `latein-perfekt-v1`. Datenprüfung `node tools/perfekt-check.mjs`, PDF `python3 tools/perfekt-pdf.py`
  (siehe `tools/README.md`).

### 🗳️ GEWI
- **Wiederholung Demokratie** (`gewi.html`, Karte im Hauptmenü): Klasse 6, LEK zu Buch S. 196–199 und Heft. Plan in
  sieben Schritten (etwa 60 min): Begriffe-Blitz, Check (zwei Aufgaben je Thema), Station „Demokratie in Athen“ (immer,
  mit Zusatzwissen über das Buch hinaus: Pnyx, Los als gerechtes Verfahren, Richtersold, Ostrakon), die schwächste
  der übrigen Stationen, Definitionen-Baukasten, Generalprobe, Karteikarten.
- Stationen: A Antike und Polis, B Demokratie in Athen (Schaubild M3 zum Ausfüllen, Wer durfte mitbestimmen?,
  Beurteilen dafür/dagegen), C Demokratie heute (Wahlen, Partei, Parlament, Abgeordnetenhaus, Koalition, Opposition,
  Kompromiss, Grundgesetz), D Gewaltenteilung, E Definitionen-Baukasten (18 Begriffe, jede Lücke mit drei Bausteinen;
  die Lösung ist der Mustersatz für die Arbeit; fertig, wenn alle einmal richtig sind). Nur Antippen und Auswählen.
- Gewichtet nach der korrigierten Übungs-LEK (Definitionen Demokratie, Politik, Koalition, Kompromiss,
  Gewaltenteilung; Abgeordnetenhaus ≠ Reichstag). Beim Pfeil zu den Richtern steht im Buch „Wahl“, im Heft „Los“ –
  die Seite nimmt „Los“ (historisch richtig) und sagt das dazu.
- Generalprobe (11 Aufgaben, 51 Punkte, 15 Minuten, Note), Karteikarten mit Selbsteinschätzung, Druck aller
  Definitionen auf ein Blatt. Speicher: `gewi-6-athen-v1`.

### ⚖️ NAWI
- **Mission Kräfte** (`nawi-mission.html`, Karte oben im NAWI-Training): derselbe Stoff als fünf kurze Missionen
  (Tipp → Experiment → Spiel → Merksatz) mit Blitzrunde, Endgegnern und Spickzettel. Speicher: `nawi-6-mission-v1`.
- **Kräfte, Hebel, Rollen** (`nawi.html`, Karte im Hauptmenü): Klasse 6, Klassenarbeit nach Themenliste, Heft und
  Arbeitsblättern (eigene Formulierungen und Zahlen). Plan in 13 Schritten, verteilt auf mehrere Tage.
- Stationen: Kraft und ihre Wirkungen (mit Beschleunigung, Trägheit, Kraftpfeil mit Maßstab), Gewichtskraft und Masse,
  Federkraftmesser (Hookesches Gesetz, Skalen ablesen), Hebel und Hebelgesetz, Rollen und Flaschenzug. Geschafft bei
  mindestens sechs Aufgaben und drei richtigen in Folge.
- Rechenwerkstatt: Generatoren mit immer neuen Zahlen und Zwischenschritten (Masse ↔ Gewichtskraft, Umrechnen,
  Hooke, Wippe, Gleichgewicht prüfen, Nussknacker, Schubkarre mit cm/m-Falle, Kraftarm über eine Differenz,
  Hebebaum mit Wasser und Gesamtlänge, Leiter, Flaschenzug, Seilstücke zählen). Falsch Beantwortetes kommt drei
  Karten später mit neuen Zahlen wieder.
- Labore: Feder und Gummiband (Messtabelle, Mond), Hebel (zweiseitig Gewichte anhängen, einseitig Kraftmesser
  einhaken), Rollen und Flaschenzug (Seil ziehen, Hand sinkt um n · h), Trägheitswaage (Masse im Weltall,
  Rätselkörper). Jedes Labor hat Aufträge, die sich selbst abhaken.
- Zwei Probearbeiten (A 12 Aufgaben/40 Punkte, B 12 Aufgaben/43 Punkte, 45 Minuten, Note), auch als Papierfassung mit
  gemischten Antworten und Lösungsblatt. Speicher: `nawi-6-kraft-v1`.

## 🎯 Aktueller Stand

**Version:** 2.54.1
**Datum:** 25.11.2026
**Englisch:** 265 Vokabeln (6. Kl. Theme 1: 66 + 5. Kl. Theme 2: 77 + Theme 3: 98 +
Vokabeln April: 24) + 27 Redewendungen
**Latein:** Lektion 1 + 3 + 4 + 5 + 6 + 7 + 8 + 9 + 10 – 239 Vokabeln (bis L7) + 31 Mehrwort-Ausdrücke,
71 Verb-Formen, 62 Substantive, 57 Beispielsätze

| Lektion | Thema | Vokabeln | Verben | Substantive | Sätze | Module |
|---|---|---:|---:|---:|---:|---|
| 1 | Davus & Syrus | 37 | – | – | – | Vokabeln, Vokabelheft, Rakete, Profi-Rakete |
| 3 | Circus Maximus | 35 (+7) | 18 | 9 | 12 | alle |
| 4 | Diana & Verwandlung | 39 (+4) | 14 | 9 | 9 | alle |
| 5 | Prometheus & Minerva | 45 (+4) | 16 | 20 | 12 | alle |
| 6 | Merkur & Apollon | 42 (+8) | 7 | 11 | 12 | alle |
| 7 | Forum & Händler | 41 (+8) | 16 | 13 | 12 | alle |
| 8 | Amphitheater & Gladiatoren | 47 (+8) | 15 | 11 | 12 | alle + Perfekt |
| 9 | Vesuv & Pompeji | 45 (+9) | 22 | 11 | 14 | alle + Perfekt |
| 10 | Romulus & Remus | 50 (+5) | 14 | 12 | 14 | alle + Perfekt |
| Klassenarbeit Dezember | Wortschatz-Blatt (Text von Lektion 9) | 105 (+2) | 34 (nur Perfekt) | – | – | 0 → 100, Vokabeln, Vokabelheft, Mittlere Spalte, Perfekt, Rakete, Profi-Rakete; AcI und Übersetzen auf eigener Seite |

(Zahl in Klammern = Mehrwort-Ausdrücke)

## 🗂️ Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html` | der Haupttrainer — eine Datei; holt sich nur `gimmicks.js` und die Logo-Bilder dazu, sonst nichts aus dem Netz |
| `pauki-logo.svg`, `pauki-eule.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `manifest.webmanifest` | Logo und App-Symbole, erzeugt von `tools/pauki-assets.py` (außer dem Original-Logo und dem Manifest) |
| `gimmicks.js` | Spaß-Teile für alle Seiten: Konfetti mit Staubsauger, Schnee mit Schneeschieber, die zwei Knöpfe dafür; für die Latein-Unterseiten Punkte, Serie, „Gerade da“, Nachtmodus. Eingebunden mit Fingerabdruck (`tools/gimmicks-check.mjs --setzen`) |
| `klassenarbeit.html` | Probe-Klassenarbeit Englisch (Theme 1), eigene Seite, verlinkt aus der Themenauswahl |
| `latein-arbeit.html` | Latein: Klassenarbeit Dezember – AcI-Werkstatt und Übersetzen (Pompeji), erreichbar über das Set „Klassenarbeit Dezember“ in der Latein-Lektionsauswahl |
| `latein-arbeit-blaetter.pdf` | Spickzettel AcI, Arbeitsblätter und Lösungen der beiden Texte als PDF, erzeugt von `tools/arbeit-pdf.py` |
| `latein-perfekt.html` | Latein: Perfekt-Baukasten (Verstehen, Üben, Tabellen), zweite Karte in der Latein-Lektionsauswahl |
| `latein-perfekt-tabellen.pdf` | die zwölf Tabellenblätter des Perfekt-Baukastens als PDF, erzeugt von `tools/perfekt-pdf.py` |
| `deutsch.html` | Deutsch Kl. 6: letzter Tag vor der Arbeit (Satzglieder/Wortarten, „Wolf“), Karte im Hauptmenü |
| `gewi.html` | GEWI Kl. 6: Wiederholung Demokratie (Athen und heute, Definitionen), Karte im Hauptmenü |
| `nawi-menu.html` | NAWI-Zwischenmenü (Ziel der NAWI-Karte im Hauptmenü): vorn die neueste Fassung, daneben Version 1; zeigt den Stand beider Speicher |
| `nawi.html` | NAWI Kl. 6, Version 1: Kräfte, Hebel, Rollen – Stationen, Labore, Rechenwerkstatt, zwei Probearbeiten |
| `nawi-mission.html` | NAWI Kl. 6, zweite Fassung „Mission Kräfte“ – derselbe Stoff, kurz: Tipp → Experiment → Spiel → Merksatz; Blitzrunde, Endgegner, Spickzettel. Erreichbar über `nawi-menu.html` |
| `moldau-1.html`, `moldau.html` | Musik-Probearbeiten Runde 1 und 2, über die Karte „Musik“ |
| `worker/` | Cloudflare Worker + D1: Liste „Gerade da“ und KI-Korrektur für „Sätze schreiben“ |
| `tools/` | Hilfsskripte rund um die Vokabeldaten, den Perfekt-Baukasten, die Klassenarbeits-Seite und die Spaß-Datei |

## 🚀 Wie benutzen?

Einfach die Seite öffnen und loslegen!
Live: [https://nasmar1977.github.io/bertha5english/](https://nasmar1977.github.io/bertha5english/)

### Spielregeln:
- Pro Runde werden 15 zufällige Aufgaben abgefragt
- Für jede 2 richtig beantworteten Aufgaben (beim ersten Versuch) = 1 Taler
- Ziel: 50 Taler erreichen!

### Steuerung:
- **Maus:** Buchstaben anklicken
- **Tastatur:** Buchstaben einfach eintippen
- **1-5:** Multiple-Choice-Auswahl
- **Backspace:** Letzten Buchstaben löschen
- **ESC:** Alles löschen
- **Enter/Space:** Antwort prüfen / Weiter

## 📝 Changelog

### Version 2.61.0 (28.12.2026)
- **Namens-Umfrage „Wie soll Pauki heißen?“** – Anlass: Unter pauki.at/.eu gibt es eine gleichnamige Lern-App; die Kinder
  suchen den neuen Namen mit aus.
  - **App** (`gimmicks.js`, Abschnitt NAMENS-UMFRAGE, nur `data-gim="haupt"`, nur im Startmenü): Kasten rechts neben der
    Seite (ab 1260 px, Gegenstück zu „Gerade da“ links); schmal über den runden Knopf 🏷️ unten rechts, beim ersten Mal
    klappt er von selbst auf. Name vorschlagen (3–15 Buchstaben) mit freiwilliger Zeile „Warum?“, Namen antippen =
    Stimme geben oder zurücknehmen, Namenswolke (13–28 px nach Stimmen). Antwortet der Server nicht oder kennt er die
    Route nicht, erscheint nichts. Die Eingabefelder tragen `data-vorschlag-ok` (keine „Selbst tippen“-Sperre).
  - **Server** (`worker/src/worker.js`, Route `POST /namen`, Tabellen `namen`, `namen_stimmen`, `namen_ip`, siehe
    `worker/schema.sql`): Ein Vorschlag ist zunächst nur für die Kennung sichtbar, die ihn gemacht hat (`frei` 0 =
    wartet, 1 = sichtbar, −1 = abgelehnt und gesperrt). Die Umfrage hat eine **eigene Zufalls-Kennung**
    (`namenGeraeteId`) – nicht die der Anwesenheitsliste, denn die steht in deren Antwort. Grenzen: 6 Vorschläge je
    Kennung, 60 wartende Namen insgesamt, 300 Stimmen je Name; je Internet-Adresse und Tag 600 Schreibzugriffe, 40 neue
    Namen, 20 falsche Schlüssel (gespeichert wird ein Tages-Hash der Adresse, nach zwei Tagen gelöscht). Erklärung
    höchstens 90 Zeichen, ohne spitze Klammern, Richtungs- und unsichtbare Zeichen.
  - **Freigabe** (`namen-admin.html`, nirgends verlinkt, `noindex`): alles sehen, freigeben, ablehnen, selbst anlegen
    (dabei gelten eigene Schreibweise und Erklärung, nie fremder ungesehener Text), alles Wartende leeren. Geschützt
    durch das Geheimnis `NAMEN_ADMIN` im Worker – lang und zufällig wählen (mindestens 24 Zeichen); ohne gesetztes
    Geheimnis gibt es keinen Admin-Zugang. Der Schlüssel wird nur für die Sitzung gemerkt.
  - Einrichten im Cloudflare-Dashboard: die drei `CREATE TABLE`-Zeilen in der D1-Konsole einzeln ausführen, den
    Worker-Code einsetzen, `NAMEN_ADMIN` als Geheimnis anlegen.
  - **Datenschutz:** `datenschutz.html` (noch nicht online) kennt die Umfrage nicht und sagt, die IP werde nicht
    gespeichert – vor dem Onlinegehen anpassen (Vorschlag, Erklärungszeile, Stimmen, Zufalls-Kennung, Tages-Hash der
    Adresse; Freigabe durch den Betreiber; Löschung der drei Tabellen nach Ende der Umfrage).
  - Nach zwei Prüfern korrigiert: eigene Kennung, Warteschlangen- statt Gesamtgrenze, Bremsen je Adresse, kein
    fremder Text bei `admin-neu`, Ablehnen statt Löschen; am Handy schloss ein Tipp auf einen Namen den Kasten, im
    Nachtmodus war der eigene Name unlesbar, Stimmen bei Serverfehler bleiben nicht fälschlich stehen, schnelle Tipps
    laufen der Reihe nach, Fokus bleibt beim Neuzeichnen.
  - Getestet: Worker-Route gegen SQLite (rund 50 Fälle), App und Eltern-Seite mit nachgebautem Server im Test-Browser.
    Gegen den echten Worker erst nach dem Einrichten im Dashboard prüfbar.

### Version 2.60.3 (28.12.2026)
- **Player für die Aufnahmen** (`englisch-arbeit.html`, `playerZeichnen`, `welleLaden`, `welleMalen`): Wellenform auf
  einem Canvas (120 Ausschläge, einmal je Datei per `fetch` + `decodeAudioData` berechnet; klappt das nicht, bleibt ein
  schlichter Balken), Abspielmarke, Zeit, Pause mit Weiterhören an derselben Stelle, ⏪ / ⏩ 5 s, ⏮ von vorn, Tippen
  und Ziehen in der Welle, Pfeiltasten. Das Tempo lässt sich jetzt auch während des Abspielens umschalten. „Ganz
  gehört“ zählt weiterhin erst, wenn die Aufnahme bis zum Ende lief. Die Geräte-Stimme behält den einfachen Abspieler.
  Getestet mit einer WAV-Attrappe über einen lokalen Server mit Teilabrufen; die echten AAC-Dateien spielt der
  Test-Browser hier nicht – auf dem iPad gegenprüfen.

### Version 2.60.2 (27.12.2026)
- **Aufnahmen der vier Hörtexte** in `audio/ka2-*.m4a` (AAC, je rund eine Minute, zusammen 1,8 MB), vom User am Mac mit
  `tools/hoertexte-aufnehmen.py` erzeugt (Stimmen laut Absprache: Stephanie, Jamie, Daniel, Serena). Der Abspieler nimmt
  sie, sobald sie ladbar sind; die Geräte-Stimme bleibt Notlösung. Der Test-Browser hier (Chromium ohne AAC) kann sie
  nicht abspielen – geprüft sind Dateiformat und Dauer, nicht der Klang. Ändert sich ein Hörtext, müssen die Aufnahmen
  neu gemacht werden (der Check meldet Abweichungen zwischen Seite und Skript).

### Version 2.60.1 (27.12.2026)
- **Geräte-Stimme nach Rolle** (`englisch-arbeit.html`, `rollenStimme`): Bisher bekam Sprecher 0 die beste, Sprecher 1
  die zweitbeste Stimme – ohne Blick auf Frau oder Mann; auf dem Gerät des Users sprach ein Mann die Mia („Dad, the
  party is on Saturday“). Jetzt entscheidet `st` (w/m) je Sprecher über Namenslisten bekannter Stimmen; fehlt das
  passende Geschlecht, spricht die beste Stimme höher (1,35) bzw. tiefer (0,75).
- **Aufnahme-Skript** (`tools/hoertexte-aufnehmen.py`): eigene Stimme je Rolle (`ROLLEN`), `--tempo` (Vorgabe 150 Wörter
  pro Minute statt 165), Pause 0,6 s, `--einheitlich` für eine Frauen- und eine Männerstimme.

### Version 2.60.0 (27.12.2026)
- **Englisch: Klassenarbeit 2** (`englisch-arbeit.html`, `data-gim="voll"`; Kachel in der Englisch-Auswahl ersetzt
  „kommt bald“, Neu-Punkt `en-ka2`; Rücksprung `index.html#englisch`). Themen laut Ansage: much / many / a little /
  a few, going to-future, E-Mail schreiben, Hörverstehen mit Ankreuz-Fragen. Grundlage: Hefteintrag und Tabelle der
  Klasse, Buch S. 32–38, Checkliste des Arbeitsblatts (elf Punkte, Wortlaut übernommen), Klassenarbeit 1 als Maß für
  Niveau und Aufgabenstil. Alle Sätze, Hörtexte und E-Mails sind eigene.
  - **Verstehen:** drei Stationen (Kernidee zuerst: „Kann man es zählen?“; Bauplan am/is/are + going to + Grundform;
    Bauplan einer E-Mail). Sind alle geschafft, erscheint ein täglicher Kurz-Check.
  - **„Aber Geld kann man doch zählen!“** (Einwand des Kindes): Die Leitfrage heißt „Passt eine Zahl direkt vor das
    Wort?“ statt „Kann man es zählen?“. Wortpaare `PAARE` stellen den Stoff (money, lemonade, time …) den Stücken
    gegenüber, in denen man ihn zählt (coins/pounds, bottles, minutes …) – als Tafel, in der Rückmeldung beim
    Sortieren und als eigene Übung „Stoff oder Stücke?“.
  - **Üben:** Zählbar oder nicht · Stoff oder Stücke? · much/many/a little/a few (Lücken mit deutschem Hinweis, damit genau eine Antwort
    passt) · am/is/are + Grundform · Sätze bauen (Wortkarten) · Sätze selbst schreiben (Stichwörter wie in der Arbeit,
    Kurzformen gelten) · Was tut der Satz? · E-Mail ordnen.
  - **Zurückblättern:** Jede Karte mit Rückmeldung wird beim Wegklicken als abgeschaltetes Abbild gemerkt
    (`merkeKarte`, `blaettern`); „← Zurückblättern“ zeigt sie, ohne die laufende Aufgabe anzufassen. Am Rundenende
    klappt „Meine Fehler noch einmal ansehen“ die falsch gelösten Karten auf. Gezählt wird dabei nichts.
  - **Aufnahmen:** Liegt `audio/ka2-<text>.m4a` vor, spielt der Abspieler die Aufnahme (Tempo über `playbackRate`
    0,8 / 1 / 1,15); sonst liest die Geräte-Stimme. Die Aufnahmen entstehen am Mac mit den Premium-Stimmen:
    `python3 tools/hoertexte-aufnehmen.py` (braucht nur `say` und `afconvert`; wählt Premium vor Erweitert, Frau und
    Mann getrennt nach `st` je Sprecher). Das Skript trägt eine Kopie der Texte – nach Textänderungen
    `node tools/hoer-gen.mjs` laufen lassen und neu aufnehmen; der Check meldet Abweichungen.
  - **Hören:** vier eigene Texte, vorgelesen über Web Speech (nur Stimmen des Geräts; zwei Sprecher = zwei Stimmen,
    sonst höhere Tonlage; die im Hör-Detektiv gewählte Stimme steht vorn). Alle Äußerungen gehen im Tipp in die
    Warteschlange (iOS). Ohne englische Stimme: Text lesen. Nach dem Abgeben Beleg-Stelle und Text.
  - **E-Mail schreiben:** drei Aufgaben mit Musterantwort. `mailPruefen` sucht die Bausteine der Checkliste im Text
    (Muster, keine KI) und gibt drei Sprachhinweise (fehlendes am/is/are, -ing nach going to, kleines i). „Use the
    phrases from A8 b and A8 c“ hakt das Kind selbst ab – die Wendungen aus A8 lagen nicht vor.
  - **Generalprobe:** Hören 6–7, much/many 8, going to 6, E-Mail 11 Punkte; Stand bleibt gespeichert; ungefähre Note.
  - **Merkblatt** zum Drucken. Speicher: localStorage `englisch-arbeit2-v1`.
  - **Motto der Übersicht: Silvester.** Kopf als Nachthimmel mit Feuerwerk (CSS, steht still bei reduzierter Bewegung),
    Pauki mit Partyhut, fünf Raketen als Fortschritt: Verstehen (alle Stationen), Üben (jede Übung ≥ 75 %), Hören (jeder
    Text höchstens ein Fehler), E-Mail (eine mit ≥ 9 von 11), Probe (≥ 67 %). Die Aufgaben selbst bleiben ungeschmückt.
  - **Vorlese-Tempo** langsam / normal / schnell (0,72 / 0,9 / 1,05), gemerkt in `tempo`. Ein Wächter bricht ab, wenn die
    Sprachausgabe 4 s kein Lebenszeichen gibt; Stimmen werden nach 0,5 / 1,5 / 3,5 s noch einmal gesucht.
  - Nach zwei Prüfern eingearbeitet: zwei unlogische Musterantworten, „viele Hausaufgaben → much homework“ als Ausnahme
    der Probe mit Deutsch, Hinweis auf a lot of, eindeutigere Sätze beim Zuordnen und Ordnen; `mailPruefen` erkennt
    Texte ohne Apostroph und mehr Formulierungen, hakt „We can't …“, „I think it is going to rain“ und Schlusssätze
    ohne Grußformel nicht mehr ab, wertet abgeschriebene Sätze der Aufgaben-E-Mail nicht (nur Sätze über 30 Zeichen;
    ist mehr als die Hälfte abgeschrieben, zählt nichts) und meldet bei Fragen kein fehlendes am/is/are mehr. Kein
    Lookbehind in regulären Ausdrücken – Safari vor 16.4 lädt die Seite sonst gar nicht (der Check achtet darauf); Punkte beim Hören nur für Zuwachs; Doppel-Enter beim Schreiben verbraucht keinen Versuch.
- **Wort-Rotation im Vokabeltrainer** (`rundeZiehen`, Englisch und Latein, normale Auswahl): je Wortliste ein Beutel
  (localStorage `vokabelBeutel`) mit den im laufenden Durchgang noch nicht beantworteten Wörtern, zufällig gemischt –
  auf jedem Gerät anders. Zwei Drittel der 15 Plätze kommen aus dem Beutel; erst wenn er leer ist, beginnt ein neuer
  Durchgang. Ein Drittel ist Zugabe: Wörter mit Fehlerlast und im Heft markierte (Gewicht 2 × Last + 3 für die
  Markierung, mal 1 + Tage seit der letzten Abfrage, höchstens 3; nach der Prüfung: Markierung zählt 11 und liegt
  damit über jeder Fehlerlast, und ein einzelner Fehler der letzten 10 Minuten wird nicht nachgereicht). Ein Wort
  verlässt den Beutel erst mit einer Antwort. Der Beutel führt Rotations-Schlüssel ohne Richtung, Person und Fall
  (`basisSchluessel`) – in Latein würfelt jede Runde die Form neu, und erst so erkennt er das Wort wieder (gemessen:
  48 Verben nach 4 Runden alle dran, vorher nie). An der Grenze zweier Durchgänge bleiben die Wörter, die noch aus
  dem alten Beutel kamen, im neuen. Neu in eine Liste gekommene Wörter kommen sofort in den Beutel.
  Beim ersten Durchgang kommt zuerst, was noch nie dran war. Gemessen (71 Wörter, 10 dauerhaft schwere): alle gesehen
  nach 6–7 Runden (vorher nach 10 Runden noch 2–3 offen), schwere etwa doppelt so oft wie leichte.
  - **Fehlerlast** `f` je Fortschritts-Eintrag: Fehler +1 (höchstens 5), die erste richtige Antwort eines Tages halbiert
    (`ld` = Tag). `vocabProgress` behält `correct`, `wrong`, `lastSeen` unverändert; alte Einträge ohne `f` werden aus
    den Zählern geschätzt (Fehler − Richtige / 3). Ältere Seitenversionen ignorieren die neuen Felder.
  - Der Knackpunkte-Modus (🎯) arbeitet wie bisher mit `weightedSample`; Redewendungen ebenso.
- **Rückmeldung am Rundenende:** statt „x / y gelernt“ vier Stufen mit Balken (sitzt = 3× richtig, 2×, 1×, noch offen),
  dazu „in dieser Runde aufgestiegen“ und die Zahl der schweren Wörter. Das Ergebnis-Fenster hat am Handy jetzt eine
  feste Breite (vorher schrumpfte es auf die halbe Bildschirmbreite).
- **Winter:** Der Versatz des Schnee-Zeichenfelds wird geklemmt (`versatz`: nie negativ, nie weiter als der Ausschnitt
  kleiner ist als das Fenster – also 0 ohne Zoom und Tastatur), und Lage und Größe werden alle 350 ms nachgeprüft. Anlass: Nach dem Herunterziehen über den Seitenanfang (iOS-Gummiband) blieb
  der Schnee verschoben stehen. Auf einem echten Gerät noch nicht nachgeprüft.
  - `tools/englisch-arbeit-check.mjs` prüft den Daten-Block: Lösung passt zu Zählbarkeit und deutschem Hinweis, Form
    von be zur Person, Kurzformen werden erkannt, jede Musterantwort erfüllt die Checkliste, jeder Beleg steht
    wörtlich im Hörtext.

### Version 2.59.2 (23.12.2026)
- **Weißer Text auf weißer Karte:** `.game-container` setzt jetzt selbst `color: #000`. Bisher erbte Text ohne eigene
  Farbe (z. B. die Punkte in „Was ist neu?“) die Standard-Textfarbe des Browsers; in einem dunkel gestellten Rahmen
  (gemeldet aus der Artefakt-Vorschau in der Claude-App) ist die weiß. Hier nicht nachstellbar – Ursache aus dem
  Stylesheet geschlossen. Der Nachtmodus überschreibt die Farbe wie bisher (`body.april-dark .game-container`).

### Version 2.59.1 (23.12.2026)
- **Winter-Thema: Der Schnee entsteht erst.** Boden und Hauben beginnen bei 0 statt bei 45 % (`bodenStand`, `kantenStand`);
  die Grundrate ist dafür fünfmal so hoch (0,06 px/s je Dichte, Boden doppelt). Gemessen am Desktop: nach dem Auftakt
  ein dünner Saum (Boden ~3 px), nach 1 min ~9 px, nach 4 min ~20 px. Innerhalb von 10 Minuten (zurück aus einer Übung,
  neu geladen) liegt der Schnee weiter wie zuvor. Folge: Der Schneeschieber kommt über ❄️ erst, wenn genug liegt.
  Bei reduzierter Bewegung liegt der Schnee wie bisher von Anfang an (dort fällt keiner).

### Version 2.59.0 (23.12.2026)
- **Winter-Thema „Stilles Schneetreiben“** (gimmicks.js, Abschnitt WINTER; 1.12. bis Ende Februar, Gerätedatum):
  Schnee nur in den Menü-Ebenen – in index.html, solange eine der Menü-Karten zu sehen ist (`MENUES`), auf
  Unterseiten nur mit `data-winter="menue"` am Skript (bisher nawi-menu.html, Kacheln über `data-winter-kacheln`).
  In den Übungen ist das Zeichenfeld aus; nur Paukis Mütze bleibt. Die Übersichten der übrigen Unterseiten
  (deutsch, gewi, nawi …) schneien nicht – sie zeichnen sich bei jedem Schritt neu und gehören zum Lernteil.
  - Wetter als Zustandsmaschine: Auftakt (9–12 s, dicht) → Rieseln / Schauer / Böe / Pause im Zufallswechsel, Böen
    frühestens alle 40 s, Hauptwindrichtung wechselt alle 3–6 min. Drei Tiefenebenen (16–64 px/s), höchstens 280
    Flocken (Handy 180, dort dichter gesät, weil fast überall die weiße Karte liegt); kostet ein Bild im Mittel über
    4 ms Rechenzeit oder liegen die Bilder über 45 ms auseinander, halbiert sich die Zahl. Über der weißen Karte und auf
    hellem Seitengrund sind die Flocken bläulich, sonst weiß.
  - Liegender Schnee: Höhenprofile in 4-px-Spalten – je Oberkante (Karte bis 14 px, Kachel bis 9 px; eigenes kleines
    Zeichenfeld `.w-haube` als Kind der Kachel, scrollt mit) und am unteren Bildschirmrand (bis 34 px). Wächst durch
    echte Landungen und eine Grundrate, verweht in Böen. Roter Neu-Punkt und das Band „NEU HIER?“ bleiben frei.
  - Wegwischen: nur zuschauende, passive Listener (`mousemove`, `touchmove`) – kein `preventDefault`, Tippen und
    Scrollen bleiben unberührt. Der Schnee stäubt weg.
  - ❄️ bleibt Belohnung: Liegt im Menü genug Schnee (`PaukiWinter.raeumbar()`), fährt nur der Schneeschieber durch den
    liegenden Schnee; sonst und in den Übungen wie bisher `regen('schnee')`.
  - Deko nach Datum: bis 28.12. Weihnachten (rote Mütze, Tännchen mit Lichtern, goldene Sternflocken), 29.12.–3.1.
    Silvester (Partyhut, Wunderkerze, stilles Feuerwerk nur im freien Rand neben der Karte), danach blaue Mütze.
  - `prefers-reduced-motion`: keine Flocken, kein Wind, kein Feuerwerk – Schnee liegt fest, Wischen geht.
  - Zum Ansehen: `?winter=weihnachten|silvester|winter|aus`. Stand des Schnees und „Auftakt schon gesehen“ (10 min)
    liegen in `sessionStorage` (`paukiWinter`). Entwurf und Prototyp des Design-Agenten: Konzept A von dreien.

### Version 2.58.0 (21.12.2026)
- **Englisch: Theme 2: Celebrations neu festgelegt** (Stand Klassenarbeit): alle fett gesetzten Einträge von S. 227–230,
  „celebration“ bis „to think of“ – 71 Vokabeln, Päckchen A–H à 9 (H: 8), Vokabelheft `en-k6t2` mit den Beispielsätzen.
  Die 29 Wörter danach (ab „annoying“) sind raus; der Gegensätze-Kasten auf S. 228 bleibt draußen.
- Neu-Punkte: Theme 2 trägt neue IDs (`en-k6t2/vokabeln@2`, `…/heft@2`), damit der Punkt auch bei Kindern
  wiederkommt, die die alte Liste schon geöffnet hatten. Der Klick-Merker sucht die ID über Gruppe + Übung.
- `vhMigriereMarken('en-k6t2')` beim Laden: Marken weggefallener Wörter fallen weg (zählten sonst ewig bei den
  Knackpunkten), „to think of“ zieht von Päckchen A nach H um. Quiz-Deutsch bei „event“ ohne „Event“ (verriet die Lösung).

### Version 2.57.0 (20.12.2026)
- **„Gerade da“ anonym:** Die Namensfrage bietet „🦔 Lieber anonym bleiben“ statt „Lieber nicht anzeigen“: Der Name wird
  ein Tier mit Zahl („Igel 23“, `ANON_TIERE`, 20 Tiere × 10–99), bei jedem erneuten Wählen ein neuer – so wird daraus
  keine feste Zuordnung. Ein echter Vorname ersetzt ihn wieder (eigene Zeile antippen). Alle Seiten erkennen anonyme
  Namen am Muster und zeigen sie kursiv mit Tier. `ANON_TIERE` steht in index.html und gimmicks.js (gimmicks-check
  vergleicht). Der Worker braucht keine Änderung.
- **Der Schalter 👥/🙈 blendet nur noch aus** (`vokabelAnwesenheitAus`): Gesendet wird, solange ein Name oder Tiername da
  ist. Bisher hieß „aus“: nichts senden. Geräte, die früher „Lieber nicht anzeigen“ gewählt haben (ausgeblendet und ohne
  Namen), senden weiterhin nichts und werden nicht erneut gefragt, bis sie 👥 antippen.
- Geräte, die mit Namen „aus“ gewählt hatten (damals: nichts senden), werden auf der Startseite einmal neu gefragt
  (Hinweis über der Namensfrage) und senden bis dahin nirgends (`vokabelListeNeu`, auch in gimmicks.js).
- Anonyme Tiernamen werden in der Liste nie mit gleichnamigen zusammengezogen (Schlüssel mit Geräte-ID); das Tier-Emoji
  ist für Screenreader ausgeblendet. „Liste ausschalten“ heißt jetzt „Liste ausblenden“. Namensfrage mit „oder“ und
  „Zurück – so lassen“.
- **Ganz raus:** In der Namensfrage steht klein „Gar nicht in der Liste stehen“ (`garNichtInDerListe`): löscht den Namen,
  blendet aus – dann wird nichts gesendet, auch keine Übungszeit. Über 👥 jederzeit wieder rein (die Namensfrage kommt).
  Das ist der Widerruf für die Datenschutzerklärung.

### Version 2.56.0 (20.12.2026)
- **Neu-Punkte** (`NEU_DINGE`, `neuAuffrischen`, localStorage `paukiNeuGesehen`), drei Ebenen, jede zählt nur ihre
  direkten Kinder: Fachkachel (`data-fach`) = Zahl der neuen Kacheln im Untermenü; Kachel im Untermenü
  (`data-neu-gruppe`) = Zahl der neuen Übungen darin; Übung im Modulmenü (`data-neu-modul`, nur für das offene Thema)
  und Kachel ohne Unterebene (`data-neu`) = nur ein Punkt. Gesehen wird nur, was man anklickt. Ein ganz neuer Browser
  (keine Spuren wie `changelog_seen_version`, `vocabProgress`, Name, Punkte, Taler) startet ohne Punkte.
  Eingetragen: Theme 2 mit „Vokabeln üben“ und „Vokabelheft“ (`en-k6t2/…`) und die angekündigte Klassenarbeit 2
  (`en-ka2-bald`; beim Freischalten neue ID vergeben, damit der Punkt wiederkommt).
  Ersetzt die feste „2“ und das grüne „neu“-Schild aus 2.54.3/2.55.0.
- **Pauki in den Fach-Menüs** (zweite Ebene: Englisch, Latein, Musik): dasselbe große Logo wie auf der Startseite oben
  im Kasten (`PAUKI_EBENE2`, beim Laden aus `#languageSelection h1.pauki-kopf` kopiert, Link zur Startseite); dort
  entfallen die Eule im lila Streifen und die kleine Eule neben „Zurück“.
- Alle Karten beginnen oben (`body { align-items: flex-start }` statt mittig): kurze Menüs schweben nicht mehr mitten
  im Fenster, und beim Wechsel Startseite ↔ Menü springt nichts.
- **Pauki zwinkert** (gimmicks.js, alle Seiten): beim Darüberfahren mit der Maus und bei jedem Tipp auf eine Kachel
  (`.lang-card, .module-card, .set-card, .tile`, ohne die Wort- und Buchstaben-Bausteine in klassenarbeit.html), beim
  Darüberfahren nur über Eule oder Schriftzug; rechtes Auge = die
  Kreise mit `cx=130`, der Lidstrich wird beim ersten Zwinkern eingesetzt.

### Version 2.55.0 (20.12.2026)
- **Englisch: 6. Klasse · Theme 2: Celebrations** (`k6t2`): 30 fett gesetzte Vokabeln von S. 230–231 ab A9
  (`vocabularyK6T2`, Päckchen A–C à 10), Vokabelheft `en-k6t2` mit den Beispielsätzen des Buchs. Die Kästen
  „Wortfelder“ und „Say it in English“ sind nicht drin; A1–A8 (S. 229) fehlen noch.
- `ENGLISH_THEMES[...].heft` nennt jetzt den Heft-Schlüssel, `dvContextKey()` liest ihn; Hör-Detektiv,
  Funkzentrale und Sätze schreiben bleiben bei Theme 1 (`spiele: true`).
- „Alle Vokabeln“ ohne doppelte Wörter (`alleVokabeln()`), die Anzahl auf der Kachel wird gezählt.
- Fix: Runde hing bei englischen Einträgen mit Großbuchstaben („What's wrong?“, schon vorher „(Great) Britain“) –
  `initGame` schlüsselt `wordStats` jetzt klein wie `loadWord`. Die Vokabelheft-Kachel zählt ihre Einträge (ohne nb).
- Platzhalter „6. Klasse · Theme 2“ durch die echte Kachel ersetzt (grünes „neu“), „Klassenarbeit 2“ bleibt angekündigt.

### Version 2.54.3 (20.12.2026)
- Ankündigung in Englisch: roter Zählpunkt (`.neu-punkt`, „2“) an der Englisch-Kachel wie bei iOS-Apps, im Untermenü
  zwei schattierte, nicht anklickbare Kacheln (`.module-card.bald`) „6. Klasse · Theme 2“ und „Klassenarbeit 2“.
  Beim Freischalten die Kachel ersetzen und die Zahl im Punkt herunterzählen bzw. den Punkt entfernen.

### Version 2.54.2 (20.12.2026)
- Platzhalter-Kachel „Mathe · Bruchrechnung – kommt bald“ von der Startseite entfernt (wird nicht gebaut),
  samt CSS `.lang-card.mathe` und `.lang-card.inaktiv`.

### Version 2.54.1 (25.11.2026)
- Anlass: Gesamtprüfung von v2.50.0–v2.54.0 durch zwei Prüfer, danach eine Nachprüfung der Korrekturen.
- **Perfekt-Baukasten:**
  - Hover-Listen per JS (`vpopAuf`, Schließen nach 350 ms, damit die Maus über die Lücke in die Liste kommt;
    Klick hält, zweiter Klick schließt, Escape und Scrollen schließen); lange Listen zweispaltig in `.vpop-g`
    (schmal einspaltig), rollen in sich; `aria-describedby`, `.balken` ohne `role=img`.
  - Sprungreiter vor der Karte (verschwand ab der 2. Aufgabe eines Tipp-/Sortier-Schritts); Sterne nur, wenn jeder
    Schritt erledigt ist (`R.erledigt`, sonst eigener Hinweis); Rückfrage vor dem Wechsel in die andere Station.
  - „Mit Bestimmung“: eigene Fehlertabelle auf der Ergebnis-Seite, Bestwert getrennt (`bestKey` → `grund-best`, auch
    auf der Übersichtskachel), Wiederholungen neu gemischt, `aria-pressed`; īnstāre → bedrängen, convenīre → besuchen.
- **index.html:**
  - „Was ist neu?“ im Nachtmodus lesbar; der Nachtmodus übersteht das Neuladen durch Pauki (`paukiNacht`).
  - Enter während der Startanimation löst nichts mehr darunter aus (stopPropagation, `checkAnswer` ohne Wort).
  - Nach „Weiter“/Name gilt die Startanimation für die Sitzung als gesehen.
  - Rakete unter 360 px einspaltig; Startanimation im Querformat nach der Höhe begrenzt.

### Version 2.54.0 (25.11.2026)
- **Zurück zum Verb, Stufe „Mit Bestimmung“** (`S.cfg.gstufe`, Standard `best`; „Nur das Verb“ wie bisher): Präsens- und
  Perfektformen gemischt (nie eine Person, in der beide gleich aussehen). Das Kind wählt Verb, Person (Klicktabelle
  Sg/Pl × 1.–3. Person), Zeit (Präsens/Perfekt) und eine von vier Übersetzungen (zwei Personen × zwei Zeiten, damit weder
  Pronomen noch Zeit allein verraten); `grundBestimmen` prüft alles zusammen. Deutsche Formen in `DE_FORM` (123 Verben,
  ohne accidere – „geschehen“ nur in der 3. Person), `deForm(v, z, p)`. Verben mit derselben Form (volō: velle/volāre)
  werden nicht zusammen angeboten; unterscheidet nur der Längenstrich Präsens und Perfekt, sagt das Feedback es dazu.
  Zwei Prüfer: deutsche Formen (alle 1476 gegengelesen, drei Bedeutungen näher am Buch) und Verhalten (220 Aufgaben).
- **Verbliste unter der Übungsauswahl** (`uebListe`): alle Verben der aktuellen Auswahl, Infinitiv (Übersetzung per
  Hover bzw. Antippen) und 1. Person Perfekt in Bausteinen (`bauPf`); wechselt mit jeder Auswahl.
- **Hover-Listen im Bauplan** (`verbPop`, `verbTabPop`): über jeder Verbzahl der Tabelle „Sieben Tabellen“ und jedem
  Feld der Faustregel-Balken „3 × Reduplikation:“ mit Verb – Perfekt; über den Konjugations-Überschriften eine Tabelle
  Verb · Übersetzung · sechs Perfektformen. Lage wird beim Öffnen berechnet (`vpopLage`: oben oder unten, nie unter der
  Kopfleiste, nie seitlich aus dem Bild, sonst scrollbar); am Tablet per Antippen. `.balken` ohne `overflow:hidden`.
  PDF neu erzeugt (im Druck keine Listen).

### Version 2.53.0 (25.11.2026)
- **Perfekt-Baukasten, Stationen 4 und 5:** Sprungreiter „Weg 1 … Weg 6“ oben in jeder Karte (`wegReiter`, springt zur
  Erklärung des Wegs, auch in die andere Station; hervorgehoben ist der aktuelle Weg). Die sechs Erklärungs-Schritte
  tragen dafür `weg: 'o' … 'r'`. Unter jeder Erklärung stehen alle Verben dieser Tabelle untereinander (`wegListe`:
  Infinitiv, 1. Person Präsens → Perfekt, Bedeutung; breit zweispaltig).

### Version 2.52.1 (25.11.2026)
- **Latein-Lektionsauswahl:** Die Kacheln (`.set-card`) waren deutlich größer als die Themen-Kacheln im Englischen
  (`.module-card`). Unter `#latinChapterSelection` jetzt dieselbe Polsterung und dieselben Schriftgrößen;
  „Klassenarbeit Dezember“ und „Perfekt-Baukasten“ stehen als normale Kacheln im Raster statt über die ganze Breite.

### Version 2.52.0 (25.11.2026)
- **Erledigte Fächer:** Musik, Deutsch, GEWI und NAWI tragen auf der Startseite einen grauen Schleier mit
  ausgeschnittenem Haken (Abschnitt „Fächer ohne aktuelle Inhalte“).

### Version 2.51.1 (25.11.2026)
- **Rakete bei 320 px:** Die Antwortspalte lief rechts aus der Karte (Grid-Spalte `1fr` wuchs mit dem längsten Wort).
  Jetzt `minmax(0, 1fr)`, Antworten brechen um, unter 360 px schmalere Raketenspalte.
- **🎯-Knopf (Knackpunkte)** blieb nach einem Latein-Kapitel auf der Startseite und in der Kapitelauswahl stehen:
  `backToLanguage()` und `backToLatinChapters()` setzen jetzt `currentLatinChapterKey` zurück.

### Version 2.51.0 (25.11.2026)
- **Startanimation** beim Öffnen (Abschnitt „Name und Logo“), Hintergrund nach Tageszeit, wie mit dem User anhand
  einer Vorschau abgestimmt (Tempo 1,7 s). Zwei Prüfer: „gesehen“ erst am Ende, Sicherheitsnetz auch bei „Bewegung
  reduzieren“, Tasten, kein Farbsprung, Zwinkern ohne Rest-Strich, Doppeltipp geht nicht durch.
- **Pauki oben** in allen Menüs und Spielen des Trainers, am Handy neben „← Zurück“.
- **„Was ist neu?“** jederzeit über einen Knopf unten auf der Startseite.
- **Klassenarbeit Dezember:** Die Karten heißen dort „Klassenarbeit: Vokabeln“ und „Klassenarbeit: Vokabelheft“.

### Version 2.50.0 (25.11.2026)
- **Neuer Name und Logo: Pauki** (Abschnitt „Name und Logo“). Startseite mit Logo statt „🎮 Vokabel-Abenteuer“,
  Eule als Link zur Startseite in allen Unterseiten (statt „← Zurück zum Vokabeltrainer“), Seitentitel, Favicon,
  Home-Bildschirm-Symbol und Manifest. Ein Designer-Agent hat die Stellen vorher gesucht; die Eule an den
  Belohnungsmomenten und eine Startanimation folgen getrennt.
- `gimmicks.js` und die Stimmen-Hilfe sagen „Startseite“ bzw. „Pauki“ statt „Vokabeltrainer“, wo die ganze App gemeint ist.

### Version 2.49.1 (25.11.2026)
- Anlass: Nach dem Umbau ließen sich Konfetti und Schnee immer auslösen, und im Perfekt-Baukasten zählten die Punkte
  teilweise nicht hoch. Dazu: Die Wörter aus Lektion 9 hießen in der Klassenarbeit „neu“, obwohl sie schon gelernt
  sind, und ātram war nicht erklärt.
- **Konfetti und Schnee nur als Belohnung** (Abschnitt „Spaß-Teile“): Die zwei Knöpfe sind gesperrt, bis die Serie
  voll ist, und leuchten dann mit der Punkte-Pille; einer der drei löst die Belohnung ein. Auf Seiten ohne Punkte
  gibt es die Knöpfe nicht mehr (`data-gim="knoepfe"` zeigt nichts; der feste Platz auf der Englisch-Probearbeit
  ist weg).
- **Punkte je Aufgabe**: Perfekt-Baukasten und AcI-Werkstatt meldeten einen Schritt mit mehreren Aufgaben (z. B. acht
  Wörter sortieren) als eine Antwort und nach einem Fehler gar nicht. Jetzt zählt jede Aufgabe ohne Fehlgriff, sofort
  beim Antippen (`treffer`), jeder Fehlgriff setzt die Serie zurück (`fehlgriff`).
- **Hinweis mit der Maus**: Ein Klick auf einen Knopf der Leiste ließ seinen Hinweis verschwinden, der vom
  Darüberfahren schon stand – er bleibt jetzt stehen.
- **Klassenarbeit Dezember, Vokabeln**: Abschnitte neu benannt und die Substantive nach Deklination geteilt (siehe
  oben). Das Vokabelheft heißt in den Päckchen 1, 3, 4, 5 entsprechend.
- **ātram**: Fußnote, Wortliste und Vokabelheft erklären jetzt *āter, ātra, ātrum* – schwarz, dunkel. PDF neu erzeugt.
- **Perfekt-Baukasten, Menüs**: Die Übungsart stand doppelt (Kacheln der Übersicht und Auswahlleiste beim Üben) –
  die Leiste ist weg. Die Tabellen-Auswahl hat drei Zeilen; die sechs Wege stehen ohne Nummern und farbig für sich
  (Abschnitt „Perfekt-Baukasten“). Beim Üben dieselbe Weg-Auswahl.
- `tools/gimmicks-check.mjs` prüft die Brücke `window.gimmicksHaupt` und den Aufruf `Gimmicks.auffrischen()`.
- Von zwei Prüfern gegengelesen. Behoben: reperīre stand unter „Neues Perfekt“, kam aber erst in Lektion 9 dazu (jetzt
  bei den Verben aus Lektion 9); bei „Paare finden“ setzte ein zweiter Fehlgriff mit demselben Verb die Serie nicht
  zurück; der Hinweis am bereiten Knopf klang, als sei die Belohnung schon eingelöst; „die Knöpfe daneben“ stimmte am
  Handy nicht; startet der Regen auf einer Latein-Seite nicht, sagt die Leiste jetzt Bescheid. Aufgeräumt: der
  ungenutzte feste Platz für die Knöpfe in `gimmicks.js`. Das Vokabelheft ordnet die Substantive aus Lektion 9 erst
  nach 3., dann nach a-/o-Deklination. Bewusst so gelassen: Eine verdiente Belohnung bleibt nach einer falschen
  Antwort stehen (wie bisher); die Serie füllt sich je Aufgabe schneller als vorher je Schritt.
- Nachprüfung der Korrekturen, eingearbeitet: „Andere Übung wählen“ landete unter der klebenden Kopfleiste; die Auswahl
  auf der Üben-Seite hieß wie die Übung „Welcher Weg?“ (jetzt „Welche Tabelle?“, in jener Übung gar keine Auswahl);
  am Handy stehen die sechs Wege in zwei gleich breiten Spalten, der gewählte Weg hat einen hellen Innenrand, die
  Kopfkissen-Verben ihren Ocker-Strich. Marken „schwierig“ im Vokabelheft wandern mit, wenn ein Wort das Päckchen
  wechselt (`vhMigriereMarken`, jetzt auch für `ka1226`: reperīre). Bei den zehn Verben „Neues Perfekt“ zeigt der
  Tipp im Vokabeltrainer das Perfekt. Gelassen: Auf den Blättern stehen weiter „Tabelle 1–7“ mit Namen.

### Version 2.49.0 (25.11.2026)
- Anlass: Die Spaß-Teile der Hauptseite sollen auch auf die Unterseiten – zuerst auf die zwei jüngsten
  (Perfekt-Baukasten, AcI und Übersetzen) –, dazu ein Konfetti- und ein Schnee-Knopf für alle Seiten; beim Schnee wird
  der Staubsauger zum Schneeschieber.
- **Neu: `gimmicks.js`** – eine gemeinsame Datei für alle elf Seiten (Abschnitt „Spaß-Teile auf allen Seiten“).
  Konfetti mit Staubsauger und Schnee mit Schneeschieber, je ein Knopf auf jeder Seite.
- **Latein-Unterseiten mit Leiste**: Punkte (derselbe Speicher wie im Haupttrainer), Serie mit großem Konfetti,
  „Gerade da“, Nachtmodus. `latein-arbeit.html` und `latein-perfekt.html` melden dafür jede Antwort
  (`Gimmicks.antwort`).
- **Haupttrainer**: Der eingebaute Konfetti-Code ist ausgezogen (rund 150 Zeilen weniger), die volle Serie ruft jetzt
  das große Konfetti aus `gimmicks.js` – neu mit goldenen Sternen. Die Punkte-Pille liest ihren Stand neu, wenn man
  von einer Unterseite zurückkommt oder in einem zweiten Fenster übt.
- **Liste „Gerade da“**: Haupttrainer und Unterseiten sehen vor jedem Senden nach, ob die Liste noch an ist – auch
  dann, wenn sie in einem anderen Fenster oder auf einer anderen Seite ausgeschaltet wurde (`presenceAbgleichen`).
- **Neu: `tools/gimmicks-check.mjs`** – prüft Einbindung (Fingerabdruck, Betriebsart) und den Abgleich mit `index.html`.
- Von zwei unabhängigen Prüfern gegengelesen.
  - **Logik** – ein Fehler, behoben: Eine schon offene Unterseite sendete weiter an die Liste „Gerade da“, nachdem
    die Liste anderswo ausgeschaltet oder der Vorname gelöscht worden war. Dazu eingearbeitet: Der erste Fehlgriff
    eines Schritts setzt die Serie sofort zurück (vorher ließ er sich mit „Beenden“ wegklicken); dieselbe
    Kurz-Check-Frage bringt nur einmal Punkte; Serie, Belohnung und Nachtmodus überstehen den Wechsel zwischen den
    Latein-Seiten; ein Fehler beim Zeichnen lässt keinen gesperrten Knopf zurück, das Zeichenfeld gibt seinen
    Speicher sofort frei; „Nochmal üben“ beim Übersetzen zählt als Fehler; ein Tipp auf „Konfetti!“ während eines
    Regens erklärt sich; das Einschalten der Liste am Handy schickt eine Anfrage statt zwei; ein Klick auf die
    Spaß-Knöpfe nimmt dem Eingabefeld nicht mehr den Fokus; die Fahrt des Geräts dauert auf breiten Bildschirmen
    nicht mehr länger. `gimmicks-check.mjs` zählt Kommentare nicht mehr mit, erkennt doppelte Einbindungen in
    anderer Schreibweise, kennt die Zahl der Melde-Stellen je Seite und vergleicht auch das 90-Sekunden-Fenster.
  - **Darstellung** – ein Fehler, behoben: In der Ecke sahen gesperrte Knöpfe nicht gesperrt aus. Dazu eingearbeitet:
    Auf der Englisch-Probearbeit lagen die zwei Knöpfe am iPad hochkant über Aufgaben und Feldern – sie sitzen
    jetzt fest oben neben dem Zurück-Link; Schnee und Konfetti sprangen auf hohen Bildschirmen in einem Bild auf
    den Boden, wenn das Gerät losfuhr – das Falltempo richtet sich jetzt nach der Höhe; in mittelbreiten Fenstern
    sprang der Inhalt, wenn die Pille zu „Konfetti!“ wurde – die Leiste hat bis 743 px ihre eigene Zeile; der
    gemerkte Nachtmodus blitzte beim Seitenwechsel hell auf; die Hinweise sagen „Vokabeltrainer“ statt
    „Haupttrainer“ und überall „das große Konfetti“; die zwei Knöpfe kamen nicht aus der Ecke zurück, wenn die
    Brotkrumen-Zeile wieder kürzer wurde. Kleineres: Flocken auf hellem Grund bläulich, Fokus-Rahmen auf weißer
    Leiste sichtbar, kein klebender Schwebe-Zustand am Tablet, Fenster „Gerade da“ bündig unter dem Knopf.
  - Eine Nachprüfung der Korrekturen fand noch zwei Fehler darin, beide behoben: Auf der weißen Karte der
    Hauptseite waren die Flocken nur Ringe (sie sind jetzt überall bläulich, außer im Nachtmodus); auf der
    Englisch-Probearbeit quetschte der Platz der Knöpfe am Handy den Kopf zusammen (Zurück-Link und Knöpfe stehen
    jetzt in einer gemeinsamen Zeile). Dazu: mehr Abstand zwischen Abzeichen und Konfetti-Knopf, engere Leiste bei
    320 px, das Fenster „Gerade da“ klappt beim Rollen zu. Aus der Nachprüfung der Logik (kein Fehler): Lässt sich
    der Schalter der Liste nicht speichern, gilt auf den Unterseiten wie im Haupttrainer, was die Seite weiß;
    „dieselbe Kurz-Check-Frage“ heißt gleicher Text und gleiche richtige Antwort; die Tipp-Sperre der Latein-Seiten
    gilt am Handy auch für die Leiste (dort rollt sie mit dem Inhalt); der Schalter der Liste fragt nach dem
    Vornamen, wenn der inzwischen fehlt; `gimmicks-check.mjs` prüft die Kopf-Zeile ohne Kommentare.
  - Nicht geändert: Die Eck-Knöpfe am Handy sitzen links (rechts lägen sie öfter auf leeren Zeilenenden, auf den
    Musik-Seiten aber auf den Auswahlfeldern); Tippflächen von 40 bis 46 px; nach Enter auf einen Spaß-Knopf fällt
    der Tastatur-Fokus auf die Seite. Bestand, bei der Prüfung aufgefallen: `moldau-1.html` rollt bei 820 px um 8 px
    waagerecht; bei gesperrtem Speicher wirft der Haupttrainer beim Start zwei Fehler.

### Version 2.48.1 (25.11.2026)
- Anlass: Die Klassenlehrerin hat zugesagt, dass der Text der Arbeit den Wortschatz der zwei Wortschatz-Seiten hat. Und
  das Niveau-Beispiel ist die Übersetzungsübung „Snoopy und sein Haus“ (lag schon vor).
- **Übersetzungstexte nur noch mit Wörtern vom Blatt**: Text 1, letzter Satz mit posse statt dēbēre; Text 2 ohne
  posteā und mit Vidēmus statt Scīmus. `tools/arbeit-check.mjs` meldet jetzt jedes Textwort, das nicht auf dem Blatt
  steht (`wortschatz`).
- **Text 2** hat 14 Sätze mit sieben AcI (wie das Arbeitsblatt der Lehrerin) und endet mit einem Satz für
  Sprachkünstler nach dem Muster von dessen Satz 9: AcI mit posse im Infinitiv Perfekt (perdere nōn potuisse sēnsit).
- **Sätze ohne AcI** (Übungen „AcI oder nicht?“, „Sechs Schritte“): nur noch posse, contendere, properāre – ohne dēbēre.
- Von zwei unabhängigen Prüfern gegengelesen, beide ohne Fehlerbefund.
  - **Latein:** eingearbeitet – der Schluss-Satz von Text 1 passt jetzt zur Geschichte (rūrsus statt in urbe); die
    Sätze ohne AcI haben eindeutige Formen (Multī hominēs …, contendunt statt contendit); „meinte“ für sēnsit und
    „seine Familie“ gelten als richtig; der Hinweis zum Sprachkünstler-Satz nennt die deutsche Wortstellung.
  - **Bedienung:** eingearbeitet – die Baustein-Prüfung der neuen Sätze achtet auf die Reihenfolge der Rollen; bei den
    beiden Sätzen mit Infinitiv ohne AcI geht kein dass-Satz mehr durch; die Hilfe nennt beim Sprachkünstler-Satz die
    zwei Infinitive; die Marken (A, GZ/VZ) sitzen nicht mehr auf dem Rand der Wort-Kästen, Satzzeichen stehen hinter
    der Klammer; im Lösungsdruck sind die Erklär-Zeilen kleiner als die Sätze. `arbeit-check.mjs` prüft jetzt auch, ob
    Form und Stichwort zusammenpassen und ob in den Sätzen ohne AcI an der Stelle des Prädikats das genannte Verb steht.
  - Nicht geändert: Ein Bestwert aus v2.48.0 (26 Punkte) steht bei Text 2 jetzt als „26 von 28“ da.

### Version 2.48.0 (24.11.2026)
- **Neu: Latein „Klassenarbeit Dezember“** – erste Karte in der Latein-Lektionsauswahl, vor dem Perfekt-Baukasten.
  Quelle ist das Wortschatz-Blatt der Klasse (Textlexikon Lektion 9, ROMA Ausgabe A, 121 Einträge) und die
  Arbeitsblätter zum AcI.
- **Set `ka1226`** in `index.html`: 105 Vokabeln in zehn Abschnitten, Vokabelheft mit 121 Zeilen in zehn benannten
  Päckchen, Perfekt-Übung mit den 34 Verben des Blatts. Die Modulauswahl zeigt für dieses Set drei Zeilen (Wortschatz ·
  Perfekt · AcI und Übersetzen) und blendet Module ohne Daten aus. Päckchen dürfen jetzt einen Namen tragen
  (`title`, Funktion `vhPacketName`). Neues Sprungziel `index.html#latein-arbeit`; `#latein…` wirkt jetzt auch, wenn
  die Seite schon offen ist (`hashchange`).
- **Neue Seite `latein-arbeit.html`**: AcI-Werkstatt (sechs Stationen, sechs Übungsarten, Kurz-Check, Spickzettel) und
  Übersetzen (zwei eigene Texte über Pompeji, Satz für Satz, mit Nachschlagen, Baustein-Prüfung, Musterlösung und
  Selbstbewertung). Fünf Druckblätter, auch als `latein-arbeit-blaetter.pdf`. Neue Werkzeuge
  `tools/arbeit-check.mjs` und `tools/arbeit-pdf.py`.
- **Perfekt-Baukasten**: „🎯 Für die Arbeit“ richtet sich nach dem Wortschatz-Blatt (34 Verben) statt nach „Lektion 9
  und die wiederholte Lektion 4“. Neues Blatt „Klassenarbeit“ (zwölf Blätter, zwölf PDF-Seiten), 🎯-Marke in allen
  Tabellen, Lernstufe 1 jetzt 40 Verben (das Blatt nennt auch audīvī, clāmāvī, properāvī, spectāvī, terruī).
  `?von=arbeit` führt zurück in das Klassenarbeits-Set.
- **posse, velle, nōlle sind u-Perfekt** (Entscheidung vom 24.11.): Die Typ-Frage in Lektion 8 erwartet bei potuī
  jetzt „u-Perfekt“ statt „unregelmäßig“; im Baukasten zählen die drei bei „Welcher Weg?“ als u-Perfekt (`v.weg`),
  bleiben aber mit allen Formen in Tabelle 7.
- Lektion 10: cōnstituī hat in der Perfekt-Übung einen eigenen Hinweis (das u gehört zum Stamm).
- Annahme: Die Übersetzungstexte stehen ohne Längenstriche da, weil die Arbeitsblätter der Klasse so gesetzt sind
  (am 25.11. als „gute Variante“ bestätigt; ob die Arbeit selbst Längenstriche hat, ist offen). Die Texte sind Daten
  (`TEXTE`) und lassen sich austauschen.
- Vor der Freigabe von zwei unabhängigen Prüfern gegengelesen.
  - **Latein und Inhalt:** Abschrift des Blatts (alle 121 Einträge gegen die Fotos) und das Latein aller Sätze und
    Texte ohne Fehler. Eingearbeitet: velle gilt nicht mehr als „kein Kopfverb“ (bei verschiedenem Subjekt steht auch
    nach velle ein AcI) – die Sätze ohne AcI benutzen posse, dēbēre, contendere, properāre; zwei doppeldeutige Sätze
    ersetzt (Parentēs und Hominēs sind auch Akkusativ); Schritt 5 der sechs Schritte berichtigt; Begriffe an das
    Arbeitsblatt angeglichen (Adverbiale, „Wenn ja: …“, Präteritum/Imperfekt); Text 2 näher am Niveau des
    Lehrer-Arbeitsblatts (ein Genitiv, ein Kopfverb im Imperfekt vor dem AcI, ein Satz mit Scīmus im Präsens) und
    ohne die Präposition cum (ohne Längenstriche mit cum „als“ verwechselbar); Hinweis zu posse genauer (besonders
    sind Präsens und Imperfekt); die Typ-Frage bietet „unregelmäßig“ bei potuī/voluī/nōluī und „u-Perfekt“ bei
    fuī/adfuī/dēfuī nicht mehr als falsche Antwort an; Blatt „Klassenarbeit“ im Baukasten mit den vollen Bedeutungen
    vom Wortschatz-Blatt.
  - **Bedienung und Logik:** 169 Folgen mit echten Klicks ohne Absturz oder Sackgasse. Eingearbeitet: Die Klammer
    reichte in 78–91 % der Übungssätze vom zweiten bis zum vorletzten Wort – mit gemischter Wortstellung sind es 31 %;
    „Welche Zeit?“ ist nicht mehr abzählbar, „AcI oder nicht?“ hat 2–4 Sätze ohne AcI, „Welche Übersetzung“ immer
    drei Antworten; Baustein-Prüfung mit Wortgrenzen, Verbots-Mustern und Gegenproben im Prüfskript (falsche Zeit,
    vertauschte Rollen und fehlendes „dass“ gehen nicht mehr durch); Doppeltipps zählen keinen Fehler doppelt; Hilfe
    beim Übersetzen in zwei Stufen; „← Klassenarbeit“ fragt mitten in einer Runde nach; die Faustregel-Tafel passt
    aufs Handy; Sterne in den Kacheln sind wieder gold.
  - **Dabei im Haupttrainer berichtigt** (galt schon vorher): Stand ein Wort im selben Vokabelheft-Päckchen zweimal
    (nōs in Lektion 9; im neuen Set auch in), teilten sich beide Zeilen Eingabefeld und Marke. Die Rakete zählte
    Wörter mit zwei Einträgen (in) nie als abgedeckt (Lektion 4: 37 von 39). 0 → 100 bot bei „in“ die zweite
    Bedeutung als einzige falsche Antwort an. Lektion 1: falsche Antwort „außerdem“ bei etiam ersetzt (zu nah an
    „auch“). Marken im Vokabelheft werden neu gelesen, wenn eine andere Seite sie ändert.
  - **Nicht behoben:** Der Stand einer laufenden Runde übersteht kein Neuladen. Verneinungen erkennt die
    Baustein-Prüfung nicht. Eine Prüfung auf dem echten iPad (Bildschirmtastatur, Druck) steht aus. Im Haupttrainer
    unverändert: Kartentitel im Nachtmodus der Lektionsauswahl, Doppeltipp auf „Prüfen“ beim Buchstabenlegen.

### Version 2.47.0 (24.11.2026)
- **Neu: Latein „Perfekt-Baukasten“** (`latein-perfekt.html`), erste Karte in der Latein-Lektionsauswahl; Rücksprung
  über `index.html#latein` direkt in die Lektionsauswahl. Eigener Speicher `latein-perfekt-v1`.
- Aufbau: **Verstehen** (sechs Stationen: Stammbaum „ein Verb, zwei Stämme“, sechs Endungen, drei Zeiten, einfache
  Wege, knifflige Wege, Faustregel und besondere Verben), **Üben** (sechs Übungsarten, Auswahl nach Tabelle und
  Lernstufe), **Tabellen** (elf Blätter, Druck und `latein-perfekt-tabellen.pdf`).
- Nach Rückmeldung zur vorab erklärten Systematik umgebaut: Einstieg mit den Verben ohne Stammveränderung, jede Tabelle
  in **Untergruppen mit genau einer Regel** plus Einzelfälle, Wege zum Perfektstamm Schritt für Schritt (auch bei
  Reduplikation erst currere, dann die mit Vokalwechsel), **Kurz-Check** an späteren Tagen und Zwischenfragen beim
  Üben, **drei Lernstufen** (Heft-Perfekt L8/9 · ergänzt · Lektion 10) mit Herkunft je Verb, Endungen-Blatt für den
  Kühlschrank, „Die 7 fürs Kopfkissen“.
- Daten: 124 Verben aus Lektion 1–10. Lektion 2 (17 Verben) von den Heft-Fotos abgeschrieben, weil sie in `index.html`
  fehlt. 76 Perfektformen nennt das Heft bis Lektion 10 gar nicht, sie sind von Hand ergänzt; vier Verben bleiben als
  „wird später gelernt“ draußen (gaudēre, audēre, incipere, dēsinere).
- Stoff der Arbeit (Rückmeldung vom 24.11.: Lektion 9, dazu wird Lektion 4 wiederholt): Auswahl „🎯 Für die Arbeit“
  beim Üben voreingestellt, 🎯-Marke hinter der Lektion in den Tabellen.
- Neu `tools/perfekt-check.mjs` (Verbdaten gegen Vokabelheft, Gruppenregeln, erzeugte Präsensformen gegen
  `latinData`) und `tools/perfekt-pdf.py` (PDF der Tabellenblätter, meldet Höhe je Blatt).
- accidere und occurrere stehen **wie im Buch** beim Reduplikationsperfekt (Tabelle 6), zusammen mit attingere in der
  Gruppe „cadere, currere, tangere mit Vorsilbe: ohne Verdopplung“ (Entscheidung des Users vom 24.11.; zuerst standen
  sie in Tabelle 1). Tabelle 1 weist auf die gleich aussehenden Formen hin; „Welcher Weg?“ fragt diese Verben nicht ab.
  Dazu passend in `index.html`: occurrere ist im Perfekt-Modul von Lektion 9 jetzt als Reduplikation geführt, die
  Typ-Frage entfällt dort für dieses Verb (`ohneTypFrage`). Auch diese Umstellung haben zwei Prüfer gegengelesen
  (Latein: kein sachlicher Fehler, Formulierungen geschärft; Logik: Tabellen, Zählungen, Übungsrunden, Druck und das
  Lektions-Modul in Ordnung).
- **Berichtigt in `index.html`:** deesse hatte in den Verb-Formen von Lektion 3 und 8 falsche Längen (dēes, dēest,
  dēestis). Richtig ist dees, deest, deestis – vor Vokal ist das e kurz, so druckt es auch das Heft.
- **Zwei Prüfer vor der Freigabe.** Latein-Fachprüfung: alle 2480 erzeugten Formen gelesen, die 76 ergänzten
  Perfektformen stimmen samt Längenstrichen; falsch waren nur die Formen von deesse, dazu zwei Erklärsätze (Imperfekt
  von esse/posse „mit -ba-“, Zwischenüberschrift „-buī“). „Stamm“ heißt jetzt überall, was das Buch so nennt
  (Präsensstamm dīc-, capi-; Perfektstamm als Klammer um Stamm und Zeichen). Logik- und Bedienprüfung: Doppeltipp auf
  „Weiter“ brach am Handy 28 von 30 Runden ab (jetzt Tipp-Sperre und Rückfrage), Endungs-Knöpfe standen abzählbar in
  Tabellenreihenfolge (jetzt gemischt), eine Station galt auch mit lauter Fehlern als verstanden (jetzt Mindestleistung,
  im Merksatz zählt jeder Fehlgriff), farbige Kennzeichen verschwanden im Druck ohne Hintergrundgrafik
  (`print-color-adjust`), beschädigter Speicher ließ die Seite leer (wird beim Laden bereinigt). Außerdem: Sortierfolgen
  nicht mehr gleichmäßig verteilt, kein Formenpaar doppelt in einer Folge, Kurz-Check-Antworten ohne Längen- und
  Form-Hinweis, Stammbaum am Handy schiebbar, Druck in Arial-Maßen wie das PDF.
- Nicht geprüft: echtes iPad (Bildschirmtastatur, Druckdialog). Offen bleibt aus der Prüfung: „Zurück zum Verb“ ist
  bei regelmäßigen Verben über den Wortanfang lösbar; auf sehr kleinen Handys (375 × 667) liegt „Weiter“ teils unter
  dem Bildrand.

### Version 2.46.2 (16.11.2026)
- NAWI-Hebel (`nawi.html` Labor zwei- und einseitig, `nawi-mission.html` Wippen-Duell): Die Rechenzeile
  „F · l = … Ncm“ unter der Zeichnung ist standardmäßig ausgeblendet und per Knopf „🧮 Rechnung zeigen“ einblendbar.
  Nach dem Abgeben bzw. beim Treffer erscheint sie automatisch. Sichtbar bleiben Stückzahl, Kraftmesser-Anzeige und Ziel.

### Version 2.46.1 (15.11.2026)
- Neues Zwischenmenü `nawi-menu.html`: Die NAWI-Karte im Hauptmenü führt dorthin. Erste, hervorgehobene Kachel ist
  die zuletzt entwickelte Fassung (Mission Kräfte), daneben Version 1 (`nawi.html`). Die Seite liest nur den Stand
  beider Speicher (Sterne bzw. Plan-Schritte). „Zurück“ in beiden NAWI-Seiten führt ins Zwischenmenü; die Karte zur
  Mission oben in `nawi.html` ist dadurch entfallen.
- Mission Kräfte: Blitzer-Challenge als „⭐ Plus-Wissen“ gekennzeichnet (Rechnen mit m/s liegt über dem KA-Stoff).

### Version 2.46.0 (15.11.2026)
- Neue Seite `nawi-mission.html` („Mission Kräfte“): das NAWI-Thema didaktisch neu aufgebaut, das bisherige
  `nawi.html` bleibt unverändert daneben (dort oben eine Karte zur Mission; im Hauptmenü weiter eine NAWI-Kachel).
  Eigener Speicher `nawi-6-mission-v1`.
- Aufbau: fünf Missionen (Kraft/Trägheit, Masse/Gewichtskraft, Feder/Hooke, Hebel, Rollen), je drei Schritte:
  „Tipp ab“ (Vorhersage, dann Animation; ein falscher Tipp kostet nichts), ein Spiel mit bis zu drei Sternen
  (Blitzer-Challenge, Ansage!, Rätselsteine, Wippen-Duell, Kran-Chef) und „Merksatz bauen“ (Lücken mit Wort-Chips).
  Faktenwissen läuft in der Blitzrunde (45 s, Treffer +1, Fehler −1, am Ende nur die Fehler), Rechnen bei elf
  „Endgegnern“ (die Aufgabengeneratoren aus `nawi.html`; ein Typ gilt nach einer richtigen Lösung als geschafft,
  bei Fehler Rechenweg und Rückkehr mit neuen Zahlen). Der Spickzettel füllt sich mit jeder Mission und ist druckbar.
- Antwortfelder, Zeichenfunktionen und Generatoren sind aus `nawi.html` kopiert (keine gemeinsame Datei –
  Änderungen dort wirken hier nicht automatisch).
- Von zwei Prüfern gelesen (Fach/Didaktik, Technik). Daraufhin u. a.: Regler-Startwert und Kran-Aufträge verraten
  die Lösung nicht mehr (auch die feste Rolle kann richtig sein), Blitzrunde belohnt Raten nicht, Einheiten cN/kN
  als Endgegner, Begriffe Schwingwaage und Kraftwandler im Spickzettel, Kraftpfeil setzt am Wagen an,
  Enter überspringt keine Rückmeldung, große Knöpfe „rechts bei 10 … 50 cm“ für die Wippe auf dem Handy.
  Das Blitzer-Spiel rechnet mit Tempo = Kraft : Masse – ausdrücklich als Spielregel gekennzeichnet, im Heft steht
  das nur qualitativ.

### Version 2.45.0 (13.11.2026)
- NAWI-Labor Hebel, zweiseitig: Spiel über 5 Runden. Links 2–3 Löcher mit gemischten Gewichten (Moment 8–40),
  rechts mit möglichst wenigen 1-N-Stücken ausgleichen; Bestlösung ⌈M : 5⌉ Stücke. Punkte 10/7/5/3 je nach
  Abstand zur Bestlösung, Spiegeln der linken Seite −3 (mind. 1 Punkt; der Generator sorgt dafür, dass Spiegeln
  nie die Bestlösung ist). Nach jeder Runde eine Bestlösung zum Nachvollziehen, am Ende Urteil und Rekord
  (`rekord.labH` im Speicher). Höchstens 9 Stücke pro Loch.
- Beschriftung: Gewichtsstücke tragen „1 N“, beide Hebel zeigen Abstände in cm statt Lochnummern, die Last am
  einseitigen Hebel ist ein beschrifteter Block.
- Von zwei Prüfern gelesen (Technik, Didaktik); Regeln stehen jetzt vorab in der Anleitung, Abzug wird mit dem
  tatsächlichen Wert und ohne roten Fehlerkasten gezeigt.

### Version 2.44.3 (13.11.2026)
- NAWI-Labor Feder/Gummiband: Schalter Feder–Gummiband und Erde–Mond unabhängig (vorher erzwang Gummiband die Erde
  und Mond die Feder, was wie ein Defekt wirkte). Gummiband auf dem Mond: Beispielwerte linear zwischen den
  Stützstellen abgelesen, eigene Messreihe „Gummiband (Mond)“.
- NAWI-Labor Hebel: Die Neige-Animation ersetzte pro Bild das ganze SVG samt Tippflächen, schnelle Tipps gingen
  dadurch verloren. Jetzt wird einmal gezeichnet und nur der Balken gedreht.

### Version 2.44.2 (13.11.2026)
- NAWI: Knobelaufgabe „Mann auf dem Boot“ aus 2.44.1 wieder entfernt (`nawi.html` auf Stand 2.44.0). Für die
  Klassenarbeit gilt die Ebene des Arbeitsblatts: feste Rolle = Umlenkrolle, keine Kraftersparnis.

### Version 2.44.1 (13.11.2026)
- NAWI, Station Rollen: Knobelaufgabe „Mann auf dem Boot“ (Seil vom Rumpf um eine feste Rolle an der Wand zurück
  in seine Hand) als Auswahl- und Zahlenkarte mit eigener Zeichnung, dazu ein Merksatz. Steht der Ziehende auf der
  Last, ziehen zwei Seilstücke an ihr: halbe Kraft, doppelter Seilweg. Anlass: Auf dem Klett-Blatt „Feste und lose
  Rollen“ stand im Heft „Kraftersparnis 0“.

### Version 2.44.0 (13.11.2026)
- Neue Seite `nawi.html`: NAWI Kl. 6 „Kräfte, Hebel, Rollen“, eigene Kachel im Hauptmenü, eigener Speicher. Ein
  gemeinsames Feldmodell (Zahl, Auswahl, Mehrfachauswahl, Zuordnen) für Übungskarten, Laborfragen und Probearbeiten;
  Zahleingabe nimmt Komma, Tausenderpunkt und eine angehängte Einheit („30 N“).
- Vor der Freigabe von zwei Prüfern gelesen (Fach gegen Heft/Arbeitsblätter, Technik im Browser). Daraufhin u. a.:
  Flaschenzug-Zeichnung mit durchgehendem Seil (n/2 feste, n/2 lose Rollen), Skalen mit höchstens 25 Strichen,
  „Kraftwandler“ nach Heft (feste Rolle ist keiner), Beschleunigung als eigener Merksatz und in beiden
  Probearbeiten, Probearbeiten mit neuen Beispielen statt der Übungsaufgaben und ohne vorgegebenen Rechenweg bei je
  einer Aufgabe, Massen als Klötze statt kg an Kraftpfeilen, Dunkelmodus der Nebenknöpfe, Druck immer hell,
  Doppeltipp-Sperre nach „Weiter“, größere Tippziele im Hebel-Labor, robusteres `load()`.
- Abweichungen im Heft, die die Seite nicht übernimmt: „1 kg ≙ 100 N“ (richtig 10 N), Gummi „gleichmäßig“ (dehnt
  sich ungleichmäßig), Bruch F₁/F₂ = l₁/l₂ (richtig l₂/l₁; der Faktor im Heft stimmt).

### Version 2.43.3 (12.11.2026)
- Touchscreens: `:hover` blieb auf iOS am zuletzt angetippten Platz hängen. Die nächste Aufgabe zeigte das Feld an
  derselben Stelle dunkler (0→100 Stufe 2, auch MC, Rakete, Mittlere Spalte). Hover-Regeln dieser Antwortknöpfe
  stehen jetzt in `@media (hover: hover)`.

### Version 2.43.2 (12.11.2026)
- Konfetti auf iOS: Das Canvas war per CSS `100vh` hoch, auf iOS reicht das hinter die Browserleiste, der Boden lag
  damit unter dem sichtbaren Rand (Konfetti flog hinaus, Sauger unsichtbar). Jetzt Größe aus `visualViewport`,
  abzüglich `env(safe-area-inset-bottom)` (gemessen über ein unsichtbares Element), Größe in px gesetzt, Neuberechnung
  bei `visualViewport`-resize/scroll. Getestet in Chromium-Emulation, nicht auf einem echten iPhone.

### Version 2.43.1 (12.11.2026)
- „Letzte Vokabel“ wich still auf eine ältere Vokabel aus, wenn die zuletzt beantwortete noch einmal drankommt
  (falsch beantwortet → Wiederholung). Das sah aus wie eine falsche Vokabel. Jetzt zeigt der Dialog immer die zuletzt
  beantwortete; ihre Lösung war nach der Antwort ohnehin zu sehen, ein Hinweis sagt, dass sie wiederkommt.

### Version 2.43.0 (12.11.2026)
- Eine Stelle für jede verbuchte Antwort: `antwortVerbucht(richtig, info)`, aufgerufen am Ende von `recordAnswer`,
  in 0→100 Stufe 2 und in der Mittleren Spalte. Daran hängen:
  - **Punkte** (10 je richtige Antwort, Vokabelheft 5 je ganz richtiger Zelle einmal pro Sitzung), dauerhaft in
    localStorage `punkteGesamt`, angezeigt oben links in `#punkteLeiste`. Der alte Rundenzähler im Scoreboard ist
    ausgeblendet. Keine Punkte in der Wiederholungsrunde; dieselbe Aufgabe zählt innerhalb von 4 s nur einmal
    (vorher brachte mehrfaches Enter mehrfach Punkte).
  - **Serie** bis 10 (falsch → 0). Dann wird die Punkte-Pille zum Konfetti-Knopf (`konfettiRegen`: Canvas, Konfetti
    bleibt am Boden liegen, ein gezeichneter Bodenstaubsauger saugt es weg, keine Emojis; reduzierte Bewegung:
    ohne Regen).
  - **Letzte Vokabel** (`#letzteBtn`, `#letzteDialog`): zeigt nur Aufgaben, die vorbei sind und in dieser Übung nicht
    noch einmal drankommen (Abgleich über die Wort-ID ohne Richtung und die Warteschlangen). Die Rakete hält an,
    solange der Dialog offen ist.
- `body` oben mit Platz für die festen Schalter (vorher verdeckte die Leiste auf dem Handy „← Zurück“).
- 0→100 Stufe 1: „← Voriges Wort“ statt eines zweiten „← Zurück“. Mittlere Spalte: „nur Pl.“ statt „Pl.“
  (parēns, „Pl. die Eltern“, wurde als Nur-Plural-Wort missverstanden).
- Zwei Prüfer (Logik: Punkte farmen, Lösung verraten, Rakete; Darstellung: Überlappungen 375–1200 px, Konfetti).

### Version 2.42.0 (12.11.2026)
- Neue Latein-Kachel „🧩 Mittlere Spalte“ (`openMittlereSpalte`, Screen `#mitteScreen`), alle Lektionen, Päckchen
  wie im Vokabelheft oder „Alle“. Aus jeder Heftzeile mit mittlerer Spalte (358) baut `msAufgabe` Bausteine:
  Genitiv, Geschlecht (m/f/n/Pl., auch mehrere), 1. Pers. Sg., Perfekt, Femininum/Neutrum, Angabe (Wortart, Kasus,
  Person, Stellung) und Anschluss (m. Akk./Dat./Abl./Inf.). Falsche Formen nach typischen Fehlern (vōxis, agerī,
  pulchera, dūceō, dūcī statt dūxī), Sonderfälle fest (`MS_UNREGELMAESSIG`, `MS_PERFEKT_FALSCH`, `MS_ANGABE_TAUSCH`).
  Falsch Gelöstes kommt drei Wörter später wieder, am Ende „Die schwierigen nochmal“.
- Zwei Prüfer: Latein (gültige Nebenformen superum, līberum, reperī und doppelt richtige Angaben bei postquam, -ne,
  quoque, prope entfernt) und Bedienung (Optionen gemischt statt alphabetisch – sortiert hätte die Position 44 % der
  Aufgaben verraten; leeres Päckchen, doppelte ID bei nōs, Nachtmodus, Tastatur).

### Version 2.41.1 (12.11.2026)
- Latein-Distraktoren (Multiple Choice und Rakete) in allen Lektionen überarbeitet, 157 Vokabel- und 12 Wendungslisten.
  Anlass: Das Kind hatte gemerkt, dass die Antwort mit Klammer immer richtig war (26 von 36 Klammer-Lösungen ohne
  einen einzigen Klammer-Distraktor) und dass oft die längste Antwort mit den meisten Bedeutungen stimmte (48 %).
  Jetzt haben Lösungen mit Klammer mindestens zwei Distraktoren mit Klammer (die Rakete zieht 3 von 4), Klammern
  stehen auch bei falschen Antworten (22 % der Klammer-Antworten sind richtig), die längste Antwort stimmt in 26 %.
- Dabei Distraktoren ersetzt, die eine echte Nebenbedeutung trafen (cum: „weil/obwohl/nachdem“, causa: „Schuld“,
  nēscīre: „nicht können“, autem: „ferner“, in + Akk.: „gegenüber“, arma: „Kampf/Rüstung“) und „Diana“ statt „Davus“
  bei Dāvus Symmachō resistit.
- `tools/latein-check.mjs`: neue Prüfung `verraeter-klammer` (Fehler) sowie `verraeter-bedeutungen` und
  `verraeter-laenge` (Warnungen). Zwei Prüfer (Latein-Fachprüfung, Rate-Strategien gemessen) vor der Freigabe.

### Version 2.41.0 (10.11.2026)
- Neue Seite `gewi.html`: Wiederholung für die GEWI-LEK Kl. 6 „Demokratie“, eigene Kachel im Hauptmenü, eigener
  Speicher. Kartentypen aus `deutsch.html` übernommen (Auswahl mit Tipps, Stationen mit drei in Folge) und drei neue:
  Zuordnen (`cardMulti`, mehrere Zeilen mit gemeinsamer Antwortgruppe), Definitions-Baukasten (`cardBau`, Lücken im
  Mustersatz) und Schaubild Athen (`sbHtml`, in der Generalprobe ohne Hinweise). Karteikarten (im Baukasten
  Verpatztes zuerst) und Druck aller Definitionen.
- Vor der Freigabe von zwei Prüfern gelesen (Inhalt gegen Buch und Heft, Code/Bedienung): Antworten nicht mehr an der
  Länge oder Reihenfolge erkennbar, Tipps verraten nichts, Buch-Formulierungen (Perikles „Regierungschef“, Ansehen
  und Vermögen beim Scherbengericht) übernommen, Schaubild auf dem Handy untereinander.

### Version 2.40.0 (08.11.2026)
- Deutsch: zwei neue Kartentypen. Wörtliche Rede selbst setzen (`cardRede`, `parseRede`: Lücke antippen, Zeichen aus
  der Leiste `REDE_O`), ersetzt die Auswahlaufgaben in Station D; Satzgliedgrenzen antippen (`cardGrenzen`,
  `parseGrenzen`, Lösung als „Teil | Teil“) in Station A, mit Merkregel zur Umstellprobe.
- Generalprobe Nr. 4 jetzt „Zeichen der wörtlichen Rede einsetzen“ (Typ `rede`), ein Punkt pro Zeichen, falsche oder
  überzählige Zeichen kosten einen (90 Punkte). Nur der zuletzt angetippte Satz zeigt Auswahl und Zeichenleiste.
- Auswertung überall klarer: fehlendes Zeichen grün gestrichelt mit Lösung (eigene falsche Eingabe durchgestrichen),
  überzähliges rot mit ✗; „Prüfen“ erst nach der ersten Eingabe.

### Version 2.39.0 (08.11.2026)
- Deutsch, nach zweitem Review (Didaktik + Code):
  - Merkregeln ohne Aufgabensätze (vorher erkannte das Kind Sätze wieder, statt die Regel anzuwenden); Tipps zu
    Groß/klein („… und kein Nomen folgt“) und Artikel (auch gebeugt) genauer.
  - Aufwärmen mit „kein eigenes Satzglied“ (Nachdem, und); Darum und Nachdem immer dabei.
  - Plan-Stationen nur aus A–C; Station erst nach mindestens 6 Karten mit 3 richtigen in Folge geschafft, sonst
    „Noch nicht ganz“ und der Schritt bleibt offen. Plan etwa 90 min („Wolf“ 25 min).
  - „Wolf“: Musterabsatz auf ein Argument gekürzt, dazu eine Erklärung selbst schreiben; FORM 4 gestrichen; zweite
    Deutung im Muster; „Nochmal“ je Teil; Checkliste genauer (Einleitung, Urteil im letzten Drittel, Hilfen einmal
    gezählt, Eigenschaften auch gebeugt/mit Umlaut) plus zwei Punkte zum Selbstabhaken.
  - Generalprobe: Nr. 2 mit Dativverb (helfen) und neuem Präpositionalobjekt (81 Punkte); Lösung in Nr. 9 nicht
    mehr im aria-label; Warnung zählt alle leeren Felder; Uhr-Leck behoben; nach über 3 h „weitermachen oder neu“;
    danach „Kurz nachüben“ für die schwächste Station.
  - Robust: `load()` prüft jedes Feld, `render()` fängt Fehler ab („Speicher zurücksetzen“). Beleg löschen mit
    Rückfrage, Spickzettel auch über Cmd+P, Tap-Ziele ≥ 40 px, Selects 16 px (kein iOS-Zoom).

### Version 2.38.3 (08.11.2026)
- Deutsch, „Wolf“: Teil 1 „Was ist ein Beleg?“ (Pro/Contra/kein Beleg sortieren – die Sätze kannte das Kind schon vom
  Arbeitsblatt) ersetzt durch „Welcher Beleg ist besser?“ (`BESSER`, gespeichert in `wolf.besser`): starke gegen
  schwache Fassung – vage, Deutung statt Textstelle, passt nicht zur Behauptung.

### Version 2.38.2 (08.11.2026)
- Deutsch: Tipps auf allen Übungskarten. Groß/klein über die Schreibweise (`tippText`), wörtliche Rede und Bezugswort
  mit Karten-Tipp (`h`, Beispiel mit anderem Satz). Tipps bleiben nach dem Antworten sichtbar.

### Version 2.38.1 (08.11.2026)
- Deutsch: Tipps zu den Antwortknöpfen (`TIPP`, `tippsAn`): Frageprobe plus Beispielsatz, der in keiner Aufgabe
  vorkommt. Hover/Fokus zeigt den Tipp in einer Zeile, „💡 Tipps“ klappt alle auf (iPad). Nach dem Beantworten
  verschwinden sie; in der Generalprobe gibt es keine.

### Version 2.38.0 (08.11.2026)
- Deutsch: neue Seite `deutsch.html` (letzter Tag vor der Deutscharbeit Kl. 6: Satzglieder/Wortarten und „Wolf“),
  Karte `.lang-card.deutsch` im Hauptmenü, verlinkt wie `klassenarbeit.html`. Eigener Speicher `deutsch-6b-wolf-v1`.

### Version 2.37.0 (04.11.2026)
- Musik: Runde 1 als `moldau-1.html` (aus dem Claude-Artefakt „Moldau & Holzbläser“, gleich umgewandelt wie
  `moldau.html`). Die Karte „Musik“ im Hauptmenü öffnet jetzt `#musikSelection` mit Runde 1 und Runde 2
  (`selectLanguage('musik')`, in `hideAllScreens`).

### Version 2.36.0 (04.11.2026)
- Musik: neue Seite `moldau.html` (Probearbeit „Die Moldau, Programmmusik & Holzbläser“, Runde 2), übernommen aus dem
  eigenen Claude-Artefakt „Moldau Runde 2“. Ohne Speicher, ohne KI, ohne Google-Schriften (Ersatzschriften), mit Link
  zurück. Im Hauptmenü (`#languageSelection`) neue Karte `.lang-card.musik`.

### Version 2.35.0 (30.10.2026)
- Klassenarbeit: Arbeit F (`TESTS.F`, `satz: true`, Speicher `STORE + '-F'`, Farbe `--line-f`). Lesetext „The school
  concert“ (`STORIES.F`). Auswahl aus dem ganzen Vorrat, fest gemischt (`hash('arbeit-f-…')`), Aufgaben von A zuletzt;
  eingefroren in `S.pick` wie B–E. Andere Aufgabenformen: Words als Lückensätze (`SATZ_F`, Grundform, Deutsch in
  Klammern, bewertet wie die Vokabel), Reading C2 mit right / wrong / not in the text (`tf3`, `a: 'ni'`), Writing mit
  vorgegebenem Anfangssatz. Leak-Prüfung auch über die Lückensätze. `TEST_ORDER`: F hinten, damit die Reihenfolge
  alter Stände ohne Zeitstempel gleich bleibt. Worker: `TEXT_AUFGABEN.F`, `aufgabe()` nimmt A–F.

### Version 2.34.9 (29.10.2026)
- Klassenarbeit: 🔧 Wörter-Werkstatt (`VIEW = 'werkstatt'`, Speicher `STORE + '-werkstatt'`, zählt nicht für Noten und
  Lernstand). `WERK`: alle 66 fett gedruckten Theme-1-Wörter (`w` = Vokabelheft-Eintrag, `vid` = Vokabel im Teil Words)
  mit Vokabel- und Lückensatz-Aufgabe; `WERK_SELTEN`: die 16 Wörter, die in den Arbeiten nie oder nur als Vokabel
  vorkommen (around, go online, Britain, present + 12). Fehlerwörter aus Words in Arbeiten/Training (zuletzt falsch),
  aus dem Vokabeltrainer (`vocabProgress` öfter falsch als richtig, ab 2×; Heft-Markierung `en-theme1|…`) und aus der
  Werkstatt. Ein Wort sitzt, wenn es nach dem letzten Fehler einmal als Vokabel und einmal im Satz richtig war.
  Runde: bis 10 Wörter, Fehlerwörter zuerst, dann seltene; unter 6 aufgefüllt (angefangen, nie geübt, am längsten
  her). Leak-Prüfung zwischen den Aufgaben einer Runde; Wortlisten erst nach dem Prüfen sichtbar. Artefakt ohne
  Vokabeltrainer-Quelle.
- Selbst tippen (Klassenarbeit, Artefakt, Vokabeltrainer): `beforeinput` (Capture) bricht alles ab, was mehr als ein
  Zeichen auf einmal einsetzt – `insertReplacementText` (Vorschlagsleiste/Autokorrektur), `insertText` mit mehr als
  einem Zeichen, Einfügen, Hineinziehen; Rückfall im `input`-Event setzt den alten Text zurück, bevor die Seite
  speichert. Android-`insertCompositionText` bleibt unberührt. Ausgenommen: Felder mit `data-vorschlag-ok`
  (Vorname). Writing-Feld und Tippfelder zusätzlich mit `autocorrect="off"`, `spellcheck="false"`.

### Version 2.34.8 (28.10.2026)
- Klassenarbeit: Lernplan (Ergebnis einer Arbeit und Gesamt-Lernplan im Lernstand) als Karten. Der Worker liefert
  `{ lob, punkte: [{ thema, titel, regel, beispiel }] }` (Schema mit `PLAN_THEMEN`, höchstens 3 Punkte, geprüft von
  `planKarten()` – wörtlich gleich in Worker, Seite und Artefakt) und zusätzlich `plan` als Text für ältere Seiten.
  Fehlerzeilen und Lernstand-Übersicht tragen `[thema]`-Schlüssel. „🎯 Jetzt üben“ startet `startTraining(fokus)`:
  8 Aufgaben nur dieser Art bzw. nur die Wörter; Lesen/Satzbau/Geschichte führen im Ergebnis per „👀 Nochmal ansehen“
  zum Teil. Gespeichert als `answers.plan` = JSON mit `v: 3` bzw. Gesamtplan `{ karten, v: 3 }`; alte Text-Pläne
  bleiben als Text sichtbar. **Worker-Update nötig für die Karten**; ohne Update zeigt die Seite weiter den Text-Plan. Kartentext zählt im
  Fokus-Training als sichtbar (Leak-Prüfung); ohne passende Aufgaben wird es ein normales Training.

### Version 2.34.7 (27.10.2026)
- Klassenarbeit: g10 (cry) und g20 (land) nach `RETIRED` – regelmäßige Verben, die nicht im Wortschatz stehen. Ersatz
  g28–g31 (prepare, jump, pull, show: Wortschatz-Verben, die sonst selten auf dem Blatt stehen, damit B2 voll bleibt).
  Früher gemischte Arbeit A (seed ≠ 0) mischt weiter aus `GAPS_EXTRA_V1` (alte Reihenfolge mit g10) und nimmt
  Ausgemustertes erst danach heraus – alle anderen Listen bleiben gleich.
  In schon abgegebener Grammatik rückt dort nichts nach (ℹ️-Hinweis über `wegHinweis`). `rtWeg` wird addiert.
  Zwei Prüfberichte (Inhalt: keine Befunde; Logik: gemischte A mit abgegebener Grammatik).

### Version 2.34.6 (27.10.2026)
- Klassenarbeit: RETIRED-Aufgaben verschwinden auch aus angefangenen Arbeiten (Wunsch: „sollen NICHT mehr auftauchen“).
  `ausgemustertErsetzen()` jetzt pro Aufgabe: offener Teil → Ersatz derselben Art ohne neues Leck (`verrateneLoesungen()`),
  sonst/abgegebener Teil → Zeile fällt weg (MAX sinkt, keine Strafe für Ungesehenes). Antworten in alten Zeilen gehen
  verloren. `pick.rt` markiert bereinigt; leere Listen dann erlaubt, leere Grammatik-Abschnitte ausgeblendet (nicht beim
  Trocken-Rendern, `TROCKEN`), ℹ️-Hinweis `wegHinweis()` mit `pick.rtWeg`. Unberührte Teile mit Ausgemustertem ganz neu,
  Ersatz für B–E aus dem eigenen Vorrats-Slot (`split`). Menü speichert die bereinigte Auswahl einmal (`PICK_NEU`),
  „Neu beginnen“ wählt nach Bereinigung ganz neu, alter Gesamt-Lernplan mit ausgemusterten Formen wird verworfen.
  Training und Lernstand-Verlauf filtern RETIRED-IDs. Zwei Prüfberichte (Logik: Regex-Klammerung/Trocken-Rendern,
  Laufzeit Menü, Reset; UX: Hinweis, Changelog).

### Version 2.34.5 (27.10.2026)
- Klassenarbeit: Aufgaben nur noch mit den 25 unregelmäßigen Verben der Heftliste. 28 Aufgaben mit anderen Verben
  (come, write, eat, swim, drive, sleep, win, leave …) stehen in `RETIRED`: nie mehr gewählt, aber per ID auffindbar,
  und ihre Formen zählen in der Geschichte weiter als Vergangenheit (`PAST`). Ersatz: g23–g27, s22–s24, r16–r19, o19–o20.
- Schon geöffnete Arbeiten: `ausgemustertErsetzen()` wählt nur in unberührten Teilen neu (ganz unberührt → wie neu);
  Gegenprobe `verrateneLoesungen()` – verrät danach eine Aufgabe eine andere, bleibt die alte Auswahl (`pick.alt`).
- Zwei Prüfberichte (Inhalt, Logik); Leck-Test 1224 Fälle, beide Fassungen: 0 Lecks, begonnene Teile unverändert.

### Version 2.34.4 (25.10.2026)
- Zwei Delta-Prüfberichte zu 2.34.3. **Logik**: Neu abgegeben, während die Bewertung noch läuft (`writeAgain`) →
  danach genau eine Bewertung des neuen Texts. Artefakt fragt bei `aiCurrent()` nicht (Knopf ausgeblendet wie online).
  Online nach Tageslimit/„weg“ kein Wiederholen-Knopf, nur bei belegt, Zeit und Fehler (`kiErr` mit Typ). `kurzText`
  zerschneidet kein Surrogatpaar.
- **Anzeige**: „(vorläufig)“ nur bei ≥ 30 Wörtern und grundsätzlich verfügbarer KI – in Abgabezeile, Ergebnisseite
  (mit Hinweis unter der Note) und Menü-Kachel; ohne KI „(Selbsteinschätzung)“. Punktesprung-Satz nach der KI-Bewertung
  einer abgegebenen Geschichte. Nach „Ja, abgeben“ mit Auto-Bewertung Scroll zum Warte-Kasten. Online Fehler- und
  Bewertungskasten zusammen. Artefakt: eigene Meldung, wenn Claude nicht bewerten konnte. „🤖 Nochmal versuchen“.
  Rückfrage, wenn die KI da, aber gerade nicht erreichbar ist. Neues Kindersprache-Beispiel in der ED-Regel.

### Version 2.34.3 (25.10.2026)
- **KI-Bewertung bei der Abgabe** (Wunsch des Vaters): „Ja, abgeben“ bei Writing startet die KI-Bewertung
  automatisch, wenn KI verfügbar ist (online Worker an, im Artefakt `sample`), der Text mindestens 30 Wörter hat und
  noch nicht bewertet ist (`aiCurrent()`, Vergleich nach trim). Der Teil ist sofort abgegeben, die eingefrorenen
  `selfPts` gelten bis zur Antwort „(vorläufig)“. Scheitert die KI, bleiben sie, dazu „🤖 Später nochmal bewerten
  lassen“; alte abgegebene Geschichten ohne Bewertung bekommen „🤖 Jetzt von der KI bewerten lassen“ – beides bewertet
  den abgegebenen Text, ohne ihn zu öffnen. Keine doppelte Bewertung desselben Texts, auch nicht nach Weiterschreiben
  ohne Änderung. „Weiterschreiben“ mit geändertem Text während der Anfrage verwirft die Antwort.
- **Bewertung**: ED-Regel mit stummem e (like → liked), höchstens 2 kurzen Sätzen nach „Fast richtig“ und neuem
  Kindersprache-Beispiel; „Nacherzählung heißt …“ wieder bei thema_verfehlt; thema_teilweise nur, wenn das Thema bloß am
  Rand vorkommt. `kurzText` kürzt an der Wortgrenze mit „…“.

### Version 2.34.2 (25.10.2026)
- **Selbstpunkte eingefroren**: Bei der Abgabe von Writing speichert die Seite `S.selfPts`; ohne gültige KI-Bewertung
  gilt dieser Wert. Schon abgegebene Geschichten ohne `selfPts` werden einmalig mit der Zählung bis 2.33.5
  (`writingStatsV1`) eingefroren – ihre Punkte ändern sich nicht. „Weiterschreiben“ verwirft den Wert.
- **Lernstand**: geschafft = letzter Durchgang fehlerfrei und (≥ 3 Aufgaben oder die letzten zwei fehlerfrei);
  hartnäckig = nicht geschafft, Fehler in ≥ 2 Durchgängen und (Quote der letzten 3 unter 80 % oder Fehler in 2 der
  letzten 3) – für Fertigkeiten und Muster gleich. Lesen-connectives ab 3 Punkten richtig. Leer abgegebene Teile zählen
  nicht. irreg_ed nicht mehr bei bloßer Grundform. „Wörter zum Üben“ zählt jedes Wort einmal.
- **Bewertung**: `thema_teilweise` (wwww ≤ 2), ED-Regel mit Ausnahmen (paid, said, laid) und Verdopplung über
  Buchstaben, Kindersprache im warum (≤ 2 Sätze; bei „Fast richtig“ bis 280 Zeichen), Rechtschreib-Satz aus demselben
  Schalter (`ED_RS`), Tipp zu richtigen englischen Wörtern bei gedeckeltem adjektive.

### Version 2.34.1 (25.10.2026)
- Zwei Prüfberichte zu 2.33.6/2.34.0 und ein Claude-Lauf mit 5 Probetexten (alle im Sollbereich) eingearbeitet.
- **Lernstand**: Geschichte nur mit KI-Kriterien vollständig, sonst nur connectives (unter 2 = Fehler, wie im
  Deckel) und direkte Rede – keine Selbst-Haken. Hartnäckig zusätzlich nur bei Quote unter 80 % oder Fehlern in 2 der
  letzten 3 Durchgänge; geschafft nur, wenn der letzte Durchgang fehlerfrei war (Feinschliff der Schwellen in 2.34.2). Muster: did + Vergangenheit auch in W-Fragen; Zeitangabe nur, wenn sie am Ende/Anfang richtig wäre;
  „did/didn't + be – richtig: was/were“ (nicht nach „to“). Rechtschreibung als „📝 Wörter zum Üben“.
- **Bewertung**: -ed-Schreibfehler eigener Fehler-Eintrag, nur dort „Fast richtig – guter Versuch!“; genauere
  Verdopplungs-/y-Regel; Tippfehler in richtigen Verbformen und amerikanische Schreibung als Rechtschreibung bzw.
  kein Fehler; adjektive-Grenze im Prompt; teilweise passendes Thema nur bei wwww; Thema C erweitert. Tipps als
  {kriterium, text}, Tipps zu Kriterien mit 3 Punkten verwirft der Code (außer alle 3).
- **Rechtschreib-Kasten** „In der Schule würde sich das auswirken: N Fehler“ (ab 10: „10 oder mehr“); geübt werden
  nur Wörter ab 2 Zeichen; 300 ms Sperre nach dem Prüfen; nach Neuladen läuft „anschauen“ weiter.
- **Gesamt-Lernplan**: Übersicht in `<uebersicht>` (maskiert), Rechtschreibung höchstens ein Punkt, -ed freundlich;
  Worker verlangt einen Text.

### Version 2.34.0 (25.10.2026)
- **📈 Mein Lernstand** (Klassenarbeit, nur im Browser): Ergebnisse aller abgegebenen Teile aus A–E, Zufallsarbeit,
  früheren Durchgängen (`…-verlauf`, beim Neubeginn archiviert) und Trainings, je Fertigkeit (Wörter, unregelmäßige
  Verben, Sätze, Verneinung, Fragen, Kurzantworten, Satzbau, Übersetzen, Lesen ×4, Geschichte ×6, Rechtschreibung)
  mit Markern pro Arbeit und Quote. Abgabe-Zeitstempel `S.doneAt` (alte Stände nach Arbeitsreihenfolge).
  „Hartnäckig“ = Fehler in ≥ 2 Arbeiten/Durchgängen; „Geschafft“ = früher falsch, zuletzt alles richtig.
- **Fehlermuster ohne KI** (`muster()`): didn't + Vergangenheit, did + Vergangenheit (nur wenn die Form aus dem
  vorgegebenen Satz stammt bzw. echt unregelmäßig ist), was/were statt did, unregelmäßiges Verb mit -ed (je Verb),
  Zeitangabe zwischen Verb und Objekt, Kurzantwort mit falschem Hilfsverb/Pronomen, Rechtschreibwort mehrfach,
  Geschichten-Kriterium ≤ 1 mehrfach. Lieber unerkannt als falsch erkannt.
- **🤖 Gesamt-Lernplan**: verdichtete Übersicht (≤ 2500 Zeichen, keine Einzelantworten außer ≤ 2 Beispielen je Baustelle) an
  den Worker (`/lernplan` mit `modus: 'gesamt'`, gleiche Zählung) bzw. an Claude; gespeichert mit Datenstand,
  „aktualisieren“ bei neuen Abgaben.
- **🎯 Training**: 8–12 Aufgaben zu den hartnäckigen Fertigkeiten, bevorzugt aus keiner Arbeit, sonst früher
  falsche, plus Rechtschreibwörter; Verrat-Filter wie B–E; zählt nicht für Noten, fließt als „Training“ in den
  Lernstand. Bestehende Stände, Punkte, Auswahl und Markierungen bleiben unverändert.

### Version 2.33.6 (25.10.2026)
- **Strukturierte Bewertung** (Anlass: echter Gemini-Lauf, Flash-Lite hielt Regeln nicht ein). Schema mit
  `thema_verfehlt`, `falsche_verbformen`, `falsche_woerter`, `rechtschreibung[{falsch, richtig}]`,
  `lob[{kriterium, text}]`; `bewertung()` – wörtlich gleich in Worker und Artefakt – setzt past aus der Zahl der
  Verbfehler (0–1 → 3, 2–3 → 2, > 3 → 1, nie über den KI-Wert), adjektive ≤ 2 ab 3 / ≤ 1 ab 6 falschen Wörtern,
  bei Thema verfehlt alle ≤ 1 und den „Thema verfehlt“-Eintrag, verwirft Lob zu Kriterien ≤ 1 und setzt die
  Längen-Tipps selbst (< 80 / > 150 Wörter). Fehlen die Felder, gilt das alte Verhalten.
- **-ed-Schreibung** (stoped, tryed) zählt als Verbform, freundlich formuliert (`ED_SCHREIBUNG_IST_VERBFEHLER`).
- **Rechtschreibung sichtbar und übbar**: Kasten nach der KI-Bewertung (zählt nicht), Übung mit Buchstabenkacheln
  (anschauen 3 s, legen, Tastatur, Lösung zeigen, „Nochmal die falschen“), Stand in `S.spell`. Der Lernplan nennt
  die Wörter.
- **Regelblock**: Thema je Aufgabe (`thema`), Nacherzählung = Figurennamen und gleicher Ablauf, „in the holiday“
  nur als Zeitangabe falsch, Injection nur bei Sätzen, die die Bewertung beeinflussen wollen, speech ohne
  Satzzeichen-Abzug; Lernplan: Wortstellung/Satzzeichen kein Übungspunkt.
- **Zählregeln** (`textZahlen()`, wörtlich gleich an allen drei Stellen): einfache Anführungszeichen mit Apostroph,
  Wortzahl mit Apostroph-Wörtern, „so Mum/so Tim“ als Verbinder, neue connectives (after, before, while, at last,
  one day, that's why) – kann bei der Selbsteinschätzung nur mehr Punkte geben.
- Nachprüfung der Vokabeln auch im Zweig „Liste fehlt im Vorrat“.

### Version 2.33.5 (25.10.2026)
- **Regelblock nach Probetext-Lauf und Prüfbericht** (wörtlich gleich in Worker `textAnweisung` und Artefakt):
  Themenregel (besonderes Erlebnis in Ferien/Reise/Ausflug; gewöhnlicher Tag zu Hause verfehlt das Thema),
  Nacherzählung nur bei weitgehend übernommenen Figuren und Handlung – dazu je Arbeit eine Kurzzeile zum Lesetext
  (`TEXT_AUFGABEN[x].lesetext` = `STORIES[x].lesetext`); Anker für wwww, rahmen, past (Verbformfehler vs.
  Rechtschreibung), adjektive/connectives („kleine Fehler“ = falsch eingesetzt; mehrere deutsche/falsche Wörter → ≤ 2),
  speech 2 = einmal eingesetzt; „in the holiday“ → „in the holidays“/„on holiday“, Sommer-/Osterferien sind konkret;
  Fehler-Reihenfolge mit „gehört nicht zur Geschichte“ vor „Thema verfehlt“ und Präpositionen/Artikeln an Platz 2;
  Hinweis zur Wortstellung (Verb vor Subjekt) vor Satzzeichen; Tipps: schwächstes, zweitschwächstes Kriterium, bei
  18/18 genau ein Tipp; Figurenrede gilt nicht als Anweisung.
- **Die Seite zählt mit**: Anzahl verschiedener connectives und ob Anführungszeichen vorkommen gehen mit an die KI.
  Einfache ASCII-Anführungszeichen zählen als direkte Rede, „so we/the/…“ als Verbinder (Seite, Artefakt, Worker).
- **Lernplan** nennt den Titel der Schreibaufgabe der Arbeit (Worker: `story`, `planAnweisung`).
- **Schon geöffnete Arbeiten (2.33.4)**: Ihre Vokabelauswahl wird einmal nachgeprüft, solange der Vokabelteil offen
  ist (`pick.v` 1 → 2); nur Vokabeln, die sich verraten, werden ersetzt. Die Menütitel (z. B. „A day to remember“)
  zählen jetzt mit. Markierungen im Lesetext tragen eine Textversion (`tv`); Stände ohne Marke stammen aus 2.33.4.
- `applyFiltered(t, seed, keep)` wählt nur die fehlenden Listen neu; feste ids für die KI-Knöpfe (Fokus bleibt).

### Version 2.33.4 (25.10.2026)
- **Schreib-Bewertung nach Schul-Maßstab** (Vorgabe: nicht zu streng bei Satzzeichen und Reihenfolge). Ein Regelblock,
  wörtlich gleich im Worker (`textAnweisung`) und im Artefakt (`askWriting`): Satzzeichen bei direkter Rede kosten
  keine Punkte (speech: 3 lebendig/mehrfach, 2 einmal sauber, 1 ansatzweise, 0 fehlt); ungewöhnliche, verständliche
  Wortstellung in der Geschichte kostet nichts (B6 und Satzbau bleiben streng); Fehler-Reihenfolge Verbformen →
  deutsche Wörter → fehlende Wörter → Rechtschreibung → höchstens ein Satzzeichen-Hinweis am Ende; present perfect in
  der Erzählung ist ein Fehler, in direkter Rede jede passende Zeitform richtig; past ≤ 1 erst bei > 3 falschen
  Formen oder Präsens-Erzählung; rahmen ohne Titel ≤ 2; nur „in the holidays“ → wwww ≤ 2; Thema verfehlt bzw. nur
  Lesetext nacherzählt → je ≤ 1; Längen-Tipp ab 150 Wörtern.
- **Aufgabe pro Arbeit an den Worker**: Die Seite schickt `story` (A–E), der Worker hat die fünf Aufgabentexte selbst
  (`TEXT_AUFGABEN`, kein Freitext, unbekannt → A). Aufgabe C: „…an exciting camping trip in the holidays…“.
- **Schutz im Prompt**: Trennlinien aus `-`/`=` entfernt, Text in `<kindertext>…</kindertext>`, `<`/`>` maskiert
  (`kinderText()`, gleich in Worker und Artefakt). Verlangt der Text Punkte oder neue Regeln: erster Fehler
  „gehört nicht zur Geschichte“, rahmen ≤ 1.
- **„so“** zählt an allen drei Stellen (Seite, Artefakt, Worker) als Verbinder jetzt auch nach Doppelpunkt,
  Zeilenanfang oder Anführungszeichen – das kann nur mehr Punkte geben.
- **Verräter, B–E und Zufall**: Vokabeln werden jetzt auch gegen Endungen am ersten Wort einer Wendung (switched off,
  went wrong), gegen unregelmäßige Vergangenheit (fell, sent, went) und gegen alle nach einer Abgabe sichtbaren
  Lösungen geprüft. Gemessen für neu geöffnete Arbeiten: B–E und 5000 Zufallsarbeiten ohne Fund, auch gegen die
  Lösungen nach Teilabgabe (schon geöffnete Arbeiten prüft erst 2.33.5 nach).
  Überschneidung zwischen B–E: BC 21, BD 21, BE 24, CD 24, CE 13, DE 19; mit A jeweils 0. Arbeit A bleibt unverändert.
- Artefakt: `kriterienPunkte()` nimmt nur echte Zahlen und denselben Text (max. 4000 Zeichen) wie der Worker – auf 40
  Zufallseingaben gleich. Laufende Anfragen sind pro Runde gesperrt (`busyKey` mit `runTag`), auch der Lernplan.
  Fehlt eine Aufgaben-ID im Vorrat, wird nur diese Liste neu gewählt. Lesetext E Absatz 3 umgestellt.

### Version 2.33.3 (25.10.2026)
- **Schreib-Bewertung nach Testlauf nachgeschärft** (5 Probetexte von stark bis Thema verfehlt, je 2× durch Gemini
  und die Artefakt-Anweisung durch Claude, verglichen mit einer Lehrer-Erwartung): `TEXT_ANWEISUNG` nennt
  Stufen-Grenzen (When konkret, ohne Titel ≤ 1, mehrere Verbfehler ≤ 1, Doppelpunkt nach Sprechverb ≤ 2),
  „Thema verfehlt“ als ersten Fehler, nur echte Fehler in fester Reihenfolge, gleiche Fehlerart zusammengefasst,
  Lob nur mit Zitat und nicht aus schwachen Kriterien, Tipps zum schwächsten Kriterium mit englischem Beispiel.
  Die Wortzahl wird mitgegeben (die KI zählt nicht selbst; > 150 Wörter → Tipp).
- **„so“ zählt nur als Verbinder** (Satzanfang, nach Komma oder „and“), nicht in „not so bad“ – in `writingStats()`
  und im Worker (`textZahlen`). Ohne KI-Bewertung kann die vorläufige Schreib-Punktzahl schon abgegebener Texte
  dadurch um 1 sinken.

### Version 2.33.2 (25.10.2026)
- Zwei weitere Prüfberichte eingearbeitet.
- **In den Arbeiten B–E und der Zufallsarbeit verrät keine Aufgabe die Lösung einer anderen.** Erst werden Lesetext,
  Sätze, Kurzantworten und Bausteine gewählt; dann Übersetzungen, Verbraster, Lücken und Vokabeln gegen den
  gerenderten Text aller Stationen (inkl. Merkhilfen, Hilfe-Kästen, Checkliste, Aufgabentexten, `renderedText()`).
  Vokabeln mit Endung (agreed, punished), aber nicht als Wortanfang (rocket). Geprüft: B–E und 5000 Zufallsarbeiten
  ohne Fund. **Arbeit A bleibt bewusst unverändert** (laufende Stände, auch früher gemischte Seeds).
- **Auswahl eingefroren**: B–E und Zufall speichern beim ersten Öffnen ihre Aufgaben-IDs und den Lesetext (`S.pick`);
  spätere Vorratsänderungen verschieben nichts mehr.
- Überschneidung zwischen B–E (von 49 Aufgaben): BC 21, BD 20, BE 23, CD 25, CE 12, DE 17; mit A jeweils 0.
- **KI-Races**: Antworten tragen ein Kennzeichen der Runde (`runTag`) und landen nie in einem Neubeginn; „Warum?“ und
  „lies meine Geschichte“ sind während der Anfrage gesperrt (`kiBusy`, `writeBusy`); eine ältere Text-Antwort
  überschreibt keine gültige Bewertung des aktuellen Texts; Fokus und Cursor bleiben beim Neuzeichnen. Artefakt:
  `plausibel()` wie online.
- **Uhr** wird bei jedem Neuzeichnen angezeigt und beim Wegklicken/Schließen gespeichert.
- Inhalt: C „Mia wasn't sure about that!“ (statt „didn't agree“, das v46 verriet), E „helped him to row“, Varianten
  (railway station, in a tent, the kids, breaktime, dumb), Schreibaufgabe C „…camping trip in the holidays…“.

### Version 2.33.1 (25.10.2026)
- Zwei Prüfberichte zu 2.33.0 eingearbeitet.
- **KI-Antworten ohne Datenverlust**: `applyFor(arbeit, fn)` spielt nur die Änderung ein – in die offene Arbeit
  oder in den gespeicherten Stand einer anderen (auch bei offenem Menü). `writeWait` gilt pro Arbeit.
- **Verräter gefiltert, erster Schritt** (nur B–E und Zufall): Vokabeln gegen Raster, Lücken, Sätze, Bausteine und
  Lesetext; kein Verb in Raster und Lücke zugleich. Vollständig erst mit 2.33.2.
- **Neu beginnen** nur nach kompletter Abgabe, mit Hinweis auf die bekannten Lösungen; im Menü „2. Durchgang“.
- **Alte Stände**: schon abgegebene Teile gelten als gesehen (`revealed`), kein Zurücknehmen; Writing bleibt offen.
- **Uhr** zählt nur bei offener, sichtbarer Arbeit (`elapsed`). Rückfrage verschwindet beim Stationswechsel.
- Inhalt: 8 Kurzantworten und 4 Übersetzungen mehr (jede Arbeit B–E hat eigene), Varianten ergänzt, Texte B/C/D/E
  geschärft (Hut weggeweht, Strandregel, Schwimmwesten, Ruder), C ac4 neu, Schreibaufgabe D „The day I got lost“,
  überall „Write your own story – don't retell the text.“

### Version 2.33.0 (25.10.2026)
- **Klassenarbeit – Menü mit Arbeit A–E und Zufallsarbeit.** A bleibt die bisherige Arbeit (Speicher
  `klassenarbeit-camden-v1`, auch eine früher gemischte A mit Seed behält ihre Aufgaben). B–E haben feste Aufgaben:
  Der Vorrat ohne A wird fest gemischt und reihum verteilt (`split()`), A kommt in B–E nicht vor; zwischen B–E
  überschneiden sich 9–13 von 49 Aufgaben. Vorrat aufgestockt (`*_MORE`, die alten `*_EXTRA` bleiben unverändert).
  Neue Lesetexte mit TF/ADJ/SPEECH und Schreibaufgabe: B Brighton, C Zeltlager, D Camden Market, E Sturm (`STORIES`).
  Z mischt aus allem und wählt einen der fünf Texte. Eigener Stand pro Arbeit (`-B` … `-Z`), dazu `-meta` mit der
  zuletzt geöffneten Arbeit. KI-Antworten landen in der Arbeit, aus der gefragt wurde (`saveFor`).
- **Abgabe mit Rückfrage** („Wirklich abgeben?“, leere Aufgaben bzw. Wortzahl werden genannt). **Writing** lässt sich
  mit „✏️ Weiterschreiben“ wieder öffnen (auch bei schon abgegebenen Ständen). Ein komplett leer abgegebener Teil
  zeigt keine Lösungen und bietet „Abgabe zurücknehmen“ an. Andere Teile bleiben nach der Abgabe endgültig.
- Online geht an `/text` weiterhin nur der Text: Alle fünf Schreibaufgaben sind Ferienabenteuer und passen zur
  festen Aufgabe in `TEXT_ANWEISUNG`; ein vorangestellter Aufgabensatz würde mitgezählt (Wortzahl, Titel).

### Version 2.32.3 (25.10.2026)
- **Worker**: Antwortet `gemini-3.1-flash-lite` mit 503/500/504 oder 429, fragt `frageGemini` einmal das Ersatzmodell
  `gemini-flash-latest` (überschreibbar mit `GEMINI_FALLBACK`, leer = aus). Gezählt wird einmal. Scheitern beide,
  kommt 503 `ki-belegt` („gleich nochmal“). `/korrektur` läuft jetzt auch über `frageGemini`. Anlass: Google meldete
  am 25.10. dauerhaft 503 für Flash-Lite.

### Version 2.32.2 (25.10.2026)
- **Klassenarbeit, Satzbau**: Jede Zeile trägt die Satzart („❓ Frage“, „🚫 Verneinung“, „💬 Aussage“, aus `end`
  bzw. `n't` abgeleitet). Fragen haben eine gelbe Zeile und ein großes „?“, das schon vor dem ersten Baustein steht.

### Version 2.32.1 (25.10.2026)
- Zwei unabhängige Prüfberichte zu 2.32.0 eingearbeitet.
- **Worker `/pruefen`**: Eingabe als JSON (`aufgabe, musterloesung, antwort_des_kindes`). Andere korrekte Wortstellung
  gilt als richtig. Jeder Rechtschreibfehler macht die Antwort falsch, auch `didnt`. Erklärung kommt vor dem Urteil
  (`propertyOrdering`). Danach greift die Plausibilitätssperre `plausibel()`, ebenso auf der Seite: zu lang,
  Steuerwörter oder unter 50 % Wortüberlappung (außer bei Lösungen mit 1–3 Wörtern) → kein „richtig“.
- **Worker `/text`**: Gemini gibt sechs Kriterien je 0–3 mit Stufenankern. Der Worker summiert, kappt (ohne
  Anführungszeichen speech ≤ 1, unter 2 connectives connectives ≤ 1) und zieht unter 80 Wörtern ¼ ab, wie die Seite.
  Rechtschreibung kostet keine Kriteriumspunkte. Ungültige Zahlen → 502.
- **Worker allgemein**: Ein 429 von Gemini (Minutenlimit) wird zu 503 `ki-belegt`, auch bei `/korrektur`; die App
  schaltet die KI dann nicht für den Tag ab. Body, der kein Objekt ist → 400.
- **Seite**: „Stimmt meins auch?“ einmal pro Aufgabe (`S.ai`). KI-Fehlermeldungen nur in der Sitzung (`kiErr`).
  Derselbe Text wird nicht zweimal bewertet. Lernplan mit gekürzten Zeilen (≤ 5 je Teil) und den ersten drei
  Textfehlern. `ki-belegt` → „gleich nochmal“. Beim Wechsel auf online wird die KI-Probe wiederholt.
  Keine Google Fonts mehr.

### Version 2.32.0 (25.10.2026)
- **Klassenarbeit üben** als eigene Seite `klassenarbeit.html`, Kachel in der Englisch-Themenauswahl.
  Inhalt aus dem geprüften Claude-Artefakt (drei Prüfrunden mit je zwei unabhängigen Agenten);
  die Claude-Aufrufe sind durch den Worker ersetzt.
- **Worker**: neue Routen `/pruefen` (stimmt diese Antwort auch?), `/text` (Geschichte, 6×3-Raster der
  Buch-Checkliste) und `/lernplan`. Gleiche Zähltabelle und Tageslimits wie `/korrektur`.
  Der neue Worker-Code muss im Cloudflare-Dashboard eingesetzt werden; bis dahin läuft die Seite ohne KI.

### Version 2.31.4 (20.10.2026)
- **„Lösung zeigen“ erklärt statt zu wiederholen**: Das Wort steht schon in den Feldern, darunter kommt jetzt
  (`solutionNote`) eine Erklärung (`item.explain`), sonst die Form mit Längenzeichen, wenn die Felder sie ohne zeigen,
  sonst „Schau es dir gut an – das Wort kommt gleich noch einmal.“
- **Perfekt**: Erklärung „Präsens → Perfekt // Bildungstyp – wie“. Standardtext pro Typ (`WIE`), dazu bei 35 Verben
  aus L8–L10 ein eigener Text (`perfectNote` in `verbForms`), wo der Standard nicht passt (mīsī, iussī, vīcī, repperī …).
  Alle 48 Texte von zwei unabhängigen Agenten gegengeprüft, Befunde eingearbeitet.

### Version 2.31.3 (20.10.2026)
- **„Überspringen“ heißt jetzt „💡 Lösung zeigen“** (Spelling Englisch/Latein, Beispielsätze, Tabellen).
  Die Lösung kam schon vorher, aber der Name klang nach „weiter ohne Antwort“. Jetzt steht das Wort
  zusätzlich in den Feldern (`.letter-slot.solution`, lila), nicht nur als Zeile darunter.
  Zählt weiter als Fehler, das Wort kommt in die Wiederholung. Tabelle: Lösung 2,5 s statt 1,5 s sichtbar.
- **Konjugationsschlange**: neuer Knopf „💡 Lösung zeigen“ neben „Prüfen“ (`snakeReveal`). Er zeigt die Endung
  ohne „Falsch!“, danach wird sie abgetippt wie nach einem Fehlversuch.

### Version 2.31.2 (19.10.2026)
- **Perfekt → Infinitiv**: Tipp „Präsens: occurrō“ statt „Zurück zum Infinitiv“ — wie im Heft
  (occurrō, occurrī). Erscheint nach 15 s und, neu, sofort nach einem Fehlversuch (`hintOnWrong`).
  Der Stamm wird bewusst nicht vorgegeben: ihn zu finden (vīcī → vinc-ere) ist die Übung.

### Version 2.31.1 (19.10.2026)
- **„🙋 Meiner stimmt auch“** erscheint nicht mehr, wenn die KI den Satz geprüft und für falsch
  gehalten hat (`ssKiNein`, auch bei nachgereichter Antwort). Gedacht ist der Knopf für Sätze, die
  niemand außer dem Kind beurteilen konnte. Nach dem Klick kurz „🙋 Gemerkt!“ statt sofort weiter.

### Version 2.31.0 (19.10.2026)
- **KI-Korrektur wartet nicht mehr bis zu 12 s.** Live gemessen: meist 1–3 s, aber etwa jede dritte
  Anfrage 8–15 s (Gemini-Gratis-Stufe). Jetzt zeigt die App nach 4 s ihr eigenes Urteil, die KI darf
  bis 20 s nachliefern und ergänzt es dann: „Doch richtig“ inkl. Taler, oder ihre Erklärung.
  `ssCheck` aufgeteilt; die Darstellung steht jetzt in `ssRespond`.

### Version 2.30.1 (19.10.2026)
- **Buchstabieren (Englisch und Latein)**: Ein Klick auf ein früheres Feld nimmt alle Buchstaben ab
  dort weg, gab aber nur die Kachel des angeklickten Felds im Pool wieder frei. Die übrigen blieben
  blass und ließen sich nicht mehr antippen. `removeLetterFromSlot` gibt jetzt jede weggenommene
  Kachel frei.

### Version 2.30.0 (19.10.2026)
- **Latein Lektion 9** (Vesuv & Pompeji): 45 Vokabeln in 4 Päckchen, 9 Mehrwort-Ausdrücke
  (cōnsilium capere, alius … alius und die sieben Beispielsätze des Hefts), 22 Verb-Formen mit
  Perfekt, 11 Substantive, 14 Beispielsätze — voller Modulumfang inkl. Profi-Rakete und
  Nachtmodus. Seite 27 nachfotografiert (IMG_4417), liegt bei den Fotos vom 19.10.
- Abschrift von S. 27 dreimal unabhängig (zwei Agenten blind + von Hand), gleich bis auf eine
  Kursiv-Markierung. Umsetzung von zwei unabhängigen Prüf-Agenten gegengelesen: drei Wörter erst
  aus Lektion 10 (fīlia, nēmō, ante) ersetzt, Distraktoren mit Kommaliste ergänzt, damit die
  richtige Antwort nicht an ihrer Form erkennbar ist; dūcere in die Verben aufgenommen.
- **Gen. Pl. -ium** (urbs, mōns, pars): Deklinationsangabe `kons. Deklination (Gen. Pl. -ium)`,
  das Prüfskript erwartet dann `-ium`.
- **Deutsche Konjugation**: „wir verliern“ → „wir verlieren“. Die Kurzendung -n gilt nur, wenn der
  Infinitiv selbst auf -n endet (ändern, sammeln). Neue Prüfung: 1./3. Plural = Infinitiv.
- **Schwache Maskulina ohne -e** über das Feld `germanWeak` (der Mensch → des/dem/den Menschen),
  Prüfung 8b deckt es mit ab.

### Version 2.29.0 (19.10.2026)
- **Latein Lektion 10** (Romulus & Remus): 50 Vokabeln in 5 Päckchen, 5 Mehrwort-Ausdrücke,
  14 Verb-Formen (alle mit Perfekt), 12 Substantive, 14 Beispielsätze — voller Modulumfang inkl.
  Profi-Rakete und Nachtmodus. Fotos S. 28–32 unter `new vocabulary/latein/_fotos_2026-10-19/`.
- Abschrift dreimal unabhängig (zwei Agenten blind + von Hand), Zeichen für Zeichen gleich;
  Umsetzung und Distraktoren von zwei unabhängigen Prüf-Agenten gegengelesen (schwache Hinweise
  und vier zu nahe Distraktoren ersetzt).
- **Perfekt-Typen** erweitert: s, dehn (Dehnungsperfekt), red (Reduplikation), ohne (ohne
  Stammveränderung). Die Typ-Frage zeigt weiter fünf Antworten (vier zufällige Fehltypen).
- **Schwache Maskulina** in der Nomen-Schlange: Dativ/Akkusativ/Ablativ Singular jetzt mit -n
  (dem Löwen, den Jungen, dem Gefährten, dem Buchstaben, dem Gatten). Neue Prüfung in
  `tools/latein-check.mjs`; `herrschen` als untrennbar eingetragen.
- `stem` am Substantiv überschreibt die Stammberechnung (ager → agr-).
- **Lektion 9 fehlt noch**: Seite 27 (Päckchen 1, Anfang 2) ist nicht fotografiert.

### Version 2.28.0 (13.10.2026)
- **„Sätze schreiben“ fängt leichter an**: Rückmeldung war, die Sätze seien zu schwer. 14 neue
  Sätze der Stufe 1 (kurz, Gegenwart: *Rachel is very strong.*), alle 50 Sätze in drei Stufen
  eingeteilt. Die erste Runde ist 1-1-1-1-2-2, mit wachsender Zahl gelöster Sätze kommen mehr
  schwere dazu (`SS_MIX`). Jede Runde ist von leicht nach schwer sortiert statt gemischt.

### Version 2.27.1 (13.10.2026)
- KI-Korrektur live geprüft: Gemini 3.1 Flash-Lite brauchte 5–8 s. Der Worker setzt jetzt
  `thinkingLevel: 'minimal'` (nur bei `gemini-3*`), die App wartet 12 statt 9 s.
- Wartekasten mit hüpfenden Punkten, damit die Wartezeit nicht wie Hängen aussieht.
- Worker-Anweisung: Was in der Musterlösung steht (z. B. „to hospital“ ohne „the“), ist nie ein Fehler.
- Standardmodell `gemini-3.1-flash-lite`: `gemini-2.5-flash-lite` gibt neuen Projekten nur 404.

### Version 2.27.0 (12.10.2026)
- **KI-Zweitmeinung für „Sätze schreiben“** über einen neuen Pfad im vorhandenen Worker
  (`POST /korrektur`) → Google Gemini (`gemini-3.1-flash-lite`, per `GEMINI_MODEL` tauschbar).
  Der Schlüssel liegt als Secret `GEMINI_KEY` im Worker, nicht im Link wie im Klassenarbeit-Trainer.
  Tageslimit in D1 (Tabelle `korrektur`, 40 pro Gerät, 400 gesamt), gezählt **vor** der Anfrage.
- Die App fragt nur, wenn die eigene Prüfung den Satz nicht kennt. Ein „ok“ der KI wird verworfen,
  wenn der Wortvergleich eine falsche Form desselben Worts gefunden hat.
- Ohne eingerichteten Worker (503), ohne Netz oder beim Limit: unverändertes Verhalten wie in 2.26.0.
  App und Worker lassen sich also in beliebiger Reihenfolge ausliefern.

### Version 2.26.0 (12.10.2026)
- **Neues Modul „✍️ Sätze schreiben“ (Theme 1)**: deutscher Satz vorgegeben, englisch frei
  übersetzen. 36 Sätze mit allen 66 Vokabeln, geprüft rein auf dem Gerät gegen Musterlösungen mit Varianten.
  Tippfehlertoleranz, außer wo der Tippfehler eine andere Grammatikform ergäbe. Ein Verbesserungsversuch,
  Selbsteinschätzung „Meiner stimmt auch“ (gemerkt in `saetzeEigene`).
- Bewusst **ohne KI-Korrektur** für den Anfang. Der Weg über den Klassenarbeit-Trainer hieße:
  Gemini-Schlüssel im Link. Besser wäre später ein eigener Pfad im Cloudflare-Worker mit dem
  Schlüssel als Secret.

### Version 2.25.4 (10.10.2026)
- **Tipp für eine bessere Stimme, diesmal auf Nachfrage und mit dem Weg, der wirklich hilft:**
  „Klingt die Stimme blechern?“ öffnet am Mac einen Kasten. In Safari empfiehlt er Chrome (Safari
  gibt Premium-Stimmen nicht weiter) und erklärt, wie man Serena (Premium) lädt; in Chrome ohne
  Serena nur Letzteres. Menüpfade vom echten Mac abgeschrieben.
- Diagnose `#stimmen` für das iPad-Testen ohne Konsole.

### Version 2.25.3 (10.10.2026)
- **Chrome auf dem Mac gibt die geladene „Serena (Premium)“ heraus** — Safari nicht. Chrome meldet
  sie aber nur als „Serena“, ohne Hinweis auf Premium. Neue feste Rangfolge bekannter Sprecher
  (`HD_GOOD_ORDER`): Serena, Daniel, Arthur, Martha … Mit der echten Chrome-Liste ergibt das
  Serena + Daniel, ohne Serena Daniel + Arthur; in Safari bleibt es Daniel + Karen.
- Chrome übersetzt die Spaßstimmen anders als erwartet: „Gute/Schlechte Neuigkeiten“, „Katrin“,
  „Monster“, „Seifenblasen“, „Spaßvogel“ sind nachgetragen. Erkannt werden jetzt alle 35.
- Anzeige ohne Chromes Sprachzusatz: „Daniel (en-GB)“ statt „Daniel (Englisch (Vereinigtes
  Königreich)) (en-GB)“.

### Version 2.25.2 (10.10.2026)
- **Gelben Stimmen-Kasten aus v2.23.2 wieder entfernt.** Er riet, eine Premium-Stimme zu laden.
  Am Mac ist „Serena (Premium)“ geladen, Safari gibt sie der Seite aber nicht heraus —
  `getVoices()` liefert nur `compact`, `super-compact`, Eloquence und Spaßstimmen. Die Anleitung
  versprach also etwas, das nicht eintritt.
- `super-compact` rangiert jetzt hinter `compact` derselben Stimme. Mit der echten Liste des Macs
  ergibt die Auswahl Daniel (en-GB) und Karen (en-AU).

### Version 2.25.1 (10.10.2026)
- **„Flüstern“ stand als zweitbeste Stimme zur Wahl.** Die Spaßstimmen-Liste kannte nur englische
  Namen; macOS übersetzt sie aber („Whisper“ → „Flüstern“). Bei Gleichstand entschied dann das
  Alphabet — „Flüstern“ vor „Samantha“.
- Erkennung jetzt doppelt: deutsche und englische Namen, dazu die `voiceURI`
  (`com.apple.speech.synthesis.voice.*` außer Alex, `com.apple.eloquence.*`). Roboterstimmen fliegen
  ganz raus, solange es irgendeine andere gibt. Bekannte gute Sprecher (Daniel, Serena, Karen,
  Samantha …) bekommen einen Bonus vor Unbekannten.

### Version 2.25.0 (10.10.2026)
- **Stimmenwechsel als runder Schalter oben rechts** (`#voiceToggle`, 🗣️), in der Reihe mit 🎯 👥 😀
  und genauso gebaut. Sichtbar nur im Hör-Detektiv und in der Funkzentrale
  (`hdUpdateVoiceToggle`, läuft bei jedem Bildschirmwechsel mit). Ein Tipp schaltet zwischen den
  zwei besten Stimmen um und spricht sofort eine Probe; eine Meldung unten nennt die neue Stimme.
- Die Auswahlliste mit „Probe hören“ auf dem Startbildschirm ist dafür weg; dort steht nur noch,
  welche Stimme spricht.

### Version 2.24.1 (10.10.2026)
- **Funkzentrale: Die Absenderzeile verriet den Einsatzort** („The rocks, Lulworth“ unter dem
  Namen) — damit war die halbe Aufgabe gelöst, ohne den Text zu lesen. Die `where`-Felder sind
  raus, stattdessen steht eine Handynummer da (`fzNumber`, 07700 900xxx ist im UK für Fiktion
  reserviert).
- Fünf Notrufe nannten den Ort bis dahin nur in dieser Zeile; ihre Texte sagen ihn jetzt selbst
  (*I'm in my tent now*, *We are still at the station*, *They are all still in the classroom* …).

### Version 2.24.0 (10.10.2026)
- **Neues Modul „Funkzentrale Camden“ für Theme 1** — Platz 4 der Pitch-Runde, auf Wunsch doch
  gebaut. Gegenüber dem Prototyp: 18 statt 6 Notrufe (das größte Risiko war, dass das Kind sie
  nach drei Schichten auswendig kennt), Taler nach der App-Regel statt 5+2 pro Notruf, und die
  Knackpunkte nur auf Knopfdruck.
- Die Notrufe stehen in `FZ_CALLS`; jedes `{…|…}` verweist auf eine Heftvokabel, das Wörterbuch
  liest Bedeutung und Formen aus `vokabelheftData['en-theme1']`. Fortschritt unter `en:fz:<id>`,
  mit 🎯 kommen Notrufe mit markierten Wörtern zuerst.

### Version 2.23.3 (10.10.2026)
- **Hör-Detektiv: nur noch die zwei besten Stimmen in der Auswahl** — macOS meldet Dutzende, und
  Kinder verlieren sich im lustigen Ausprobieren. Pro Sprecher zählt nur die beste Fassung, damit
  nicht zweimal „Daniel“ dasteht. Eine gemerkte Wahl außerhalb der zwei fällt auf die beste zurück.

### Version 2.23.2 (10.10.2026)
- **Hör-Detektiv: deutlicher Kasten statt Fußnote**, wenn das Gerät nur einfache Stimmen hat. Er
  sagt, warum es sich lohnt (das -ed in *planned*, das n in *didn't*), richtet sich mit „Frag deine
  Eltern“ an die Richtigen und listet die Schritte nummeriert für genau das Gerät. Das iPad meldet
  sich in Safari als „Macintosh“; erkannt wird es an `maxTouchPoints > 1`.
- Ist eine gute Stimme vorhanden, aber nicht gewählt, steht nur ein kurzer Tipp unter der Auswahl.

### Version 2.23.1 (10.10.2026)
- **Hör-Detektiv: Stimme wählbar.** Auf dem MacBook klang die automatisch gewählte Stimme schlimm —
  genommen wurde einfach die erste britische, die das System meldet. Jetzt gibt es eine Rangfolge
  (`hdVoiceScore`), eine Auswahlliste mit „Probe hören“ und, solange keine Premium-/Erweitert-Stimme
  gewählt ist, den Weg zum Herunterladen einer besseren.
- Safari meldet die Premium-Fassung unter demselben Namen wie die einfache („Daniel“); unterscheiden
  lässt sie sich nur an der `voiceURI` (`com.apple.voice.premium.…`). `hdVoiceQuality` prüft beides.

### Version 2.23.0 (10.10.2026)
- **Neues Modul „Hör-Detektiv“ für Theme 1** — Sieger einer Pitch-Runde mit vier Ideen
  (Funkzentrale, Satzbaustelle, Camden Story, Hör-Detektiv). Grund: die App war bis dahin stumm,
  und die Sätze stehen schon im Vokabelheft; neu ist pro Satz nur eine Ohr-Falle mit Erklärsatz.
- 45 Sätze in `HD_SENTENCES`, jeder wörtlich aus `vokabelheftData['en-theme1']` und über `w` an
  seine Heftvokabel gebunden. Damit zählt ein Treffer auch für die Knackpunkte (`dvIndexKey`).
  Fortschritt unter `en:hd:<Satz>`; die Rundenauswahl gewichtet wie bei den Vokabeln.
- Kein Netz, keine Cloud: nur lokale Stimmen, keine `SpeechRecognition`, Aufnahme nur im Browser.
  Kachel nur bei Theme 1 sichtbar; Ton und Mikrofon gehen bei jedem Bildschirmwechsel aus.

### Version 2.22.1 (10.10.2026)
- **Die nicht fetten Einträge sind aus dem Vokabelheft entfernt** — es enthält jetzt genau die
  66 Vokabeln, die auch geübt werden. Damit entfallen `nb: true`, die Klasse `.vh-passive` und
  die Legende unter dem Blatt. Zum Nachschlagen beim Lesen eines Textes fehlen sie nun; das war
  der ursprüngliche Grund, sie mitzuführen.
- **Päckchen neu geschnitten**: acht statt neun, Größen 10/9/10/7/6/6/9/9 statt bis hinunter zu 3.
  Die Reihenfolge des Buchs bleibt, die Buchstaben verschieben sich. Weil der Schlüssel einer
  Markierung den Buchstaben enthält (`en-theme1|B|rock`), hängt `vhMigriereMarken('en-theme1')` sie
  beim Laden einmalig um und wirft Marken zu entfernten Wörtern weg.
- **Zwei Robustheitslöcher nebenbei geschlossen**, beide vom Prüflauf gefunden:
  `renderVokabelheft` stürzte bei einem Päckchen-Index jenseits der Liste ab (möglich nach einem
  Neuschnitt oder zwischen Heften unterschiedlicher Länge) — der Index wird jetzt geklemmt.
  Und die Antwortfelder einer Multiple-Choice-Frage blieben beim Wechsel in den Spelling-Modus
  unsichtbar im DOM stehen; `loadSpellingMode` räumt `#mcOptions` jetzt leer, und
  `selectMCOption` steigt aus, wenn es zum Wort keinen Zustand gibt.

### Version 2.22.0 (10.10.2026)
- **Englisch-Menü zweistufig wie Latein**: `setSelection` zeigt nur noch die Themen,
  die neue `englishModuleSelection` darunter die Lernkacheln des gewählten Themas
  (Vokabeln üben + Vokabelheft, letzteres nur bei Theme 1). „Say it in English" und
  „Alle Vokabeln" starten weiterhin direkt — sie gehören zu keinem Thema.
- `currentEnglishTheme` steuert, wohin „Zurück" führt: aus einer Runde in die Modulauswahl
  des Themas, aus den themenlosen Sonderfällen auf die Themenauswahl. `selectEnglishTheme`
  setzt zugleich `englishDvActive`, womit der 🎯-Schalter ab der Theme-1-Modulauswahl erscheint.
- `englishModuleSelection` ist in `hideAllScreens` und im Nachtmodus-Zweig berücksichtigt.

### Version 2.21.0 (10.10.2026)
- **Theme 1 „Back to Camden Town" (6. Klasse)**: die Buchseite von `welcome` bis `serious`.
  Geübt wird nur der aktive Wortschatz — im Buch die fett gesetzten Einträge, 66 von 96. Mit Emoji,
  Tipp und vier kuratierten Distraktoren je Eintrag; in „Alle Vokabeln" mit drin (jetzt 265).
- **Das `to` bleibt am Eintrag** — es zeigt an, dass es ein Verb ist. Beim Spelling steht es als
  feste Vorgabe in den ersten Feldern (`spellPrefix`, Slot-Klasse `fixed`, id `-2`); Pool und
  Füllbuchstaben lassen es aus, `clearAnswer` löscht es nicht, Klicks darauf laufen ins Leere.
  Nebeneffekt: `break` (Pause) und `to break` (verstoßen gegen) sind damit zwei verschiedene
  Lernwörter — im Multiple-Choice gibt es keine zweideutige Frage.
- **Keine Lautschrift im Heft.** Sie stand erst drin, machte die Seite aber unruhig.
- **Anwesenheitsliste jetzt auch auf schmalen Geräten**: Der 👥-Schalter ist dort sichtbar und
  klappt die Liste als kleines Fenster unter sich auf (`.presence-panel.mobil-offen`). Sie schließt
  sich nach 8 s, bei Tippen daneben oder erneutem Druck; der Herzschlag läuft die ganze Zeit
  weiter, damit man für die anderen sichtbar bleibt. Im Fenster steht ein „Liste ausschalten".
  `presenceGeradeAuf` verhindert, dass der öffnende Klick beim Weiterlaufen zum Dokument das
  Fenster sofort wieder schließt — genau das passierte nach der Namenseingabe.
- Die 30 nicht fetten Einträge der Buchseite waren zunächst blass im Heft mitgeführt; seit
  v2.22.1 sind sie ganz draußen (siehe dort).
- **8 Einträge sind `mcOnly`** — Klammern oder Punkte machen sie als Buchstaben-Puzzle unzumutbar
  (`didn't (= did not)`, `(Great) Britain`, `present (sth to sb)` …). `roundModes` erzwingt dort
  Multiple-Choice, in beiden Rundenaufbauten.
- **Englisches Vokabelheft** als `vokabelheftData['en-theme1']`, neun Päckchen A–I. Neue Zeilen-
  eigenschaft `ph` (Lautschrift) steht klein unter dem Wort und wird nie abgedeckt; Spalte 2 führt
  nur Formen wie `simple past: sent`. Beispielsätze ohne Übersetzung rendern einzeilig.
- **Knackpunkte sprachübergreifend**: `dvContextKey()` ersetzt den direkten Zugriff auf
  `currentLatinChapterKey` in `dvActiveWords`, `dvMarkKeysForWord`, `dvUpdateToggle` und beim
  Bau der Markierungsschlüssel. Englische Marken heißen `en-theme1|A|welcome`.
- Die englische Runde läuft über `dvSampleRound` statt `weightedSample`; `dvIndexItems` hinterlegt
  vorher die Zuordnung Fortschrittsschlüssel → Heftvokabel.
- Menü-Kacheln tragen jetzt die Klassenstufe (6. Klasse Theme 1, 5. Klasse Theme 2/3/April).
- Acht englische Wörter kommen in mehreren Sets vor (`group`, `quite`, `both`, `suddenly`,
  `break`, `message`, `stupid`, `another`) und teilen sich damit den Lernfortschritt — das war
  schon vorher so und bleibt gewollt.

### Version 2.20.1 (10.10.2026)
- **Gleiche Vornamen werden in der Liste gebündelt** (`buendleNachName` in `index.html`):
  wer auf mehreren Geräten übt, steht einmal da, mit dem jüngsten Zeitstempel und der
  jüngsten Schreibweise. Groß-/Kleinschreibung spielt keine Rolle; ist eines der Geräte
  das eigene, gilt die Zeile als eigene. Rein clientseitig — der Worker bleibt unberührt.
- Die Auswertungen in [`worker/README.md`](worker/README.md) gruppieren entsprechend nach
  `lower(name)` statt nach `id`, sonst zählte der Monatsbericht weiter Geräte statt Kinder.
- **Changelog der Versionen 2.19.0 und 2.20.0 eingedampft.** Die ausführliche Beschreibung
  der Anwesenheitsfunktion las sich beim ersten Mal wie eine Überwachungsankündigung. Dass
  die Übezeit mitgezählt wird, steht weiterhin drin — in einem Satz.

### Version 2.20.0 (04.10.2026)
- **Nutzungszählung im Worker**: zweite D1-Tabelle `nutzung`, eine Zeile pro Gerät und Tag.
  `takte` zählt alle Herzschläge (App offen), `aktive` nur die mit einer Antwort in den
  letzten 90 Sekunden (tatsächlich geübt). Übezeit = `aktive` × 20 s.
- Die App schickt dafür ein zusätzliches Feld `aktiv` im Herzschlag; gespeist wird es aus
  `recordAnswer`, gilt also modulübergreifend. Keine zusätzlichen Anfragen, kein Fremdskript —
  die Seite bleibt eine Datei und offline benutzbar.
- Die Zählung ist im Worker in `try/catch` gekapselt: fehlt die Tabelle oder scheitert der
  Schreibvorgang, liefert die Anwesenheitsliste trotzdem. Zeilen verfallen nach 400 Tagen.
- Fertige Auswertungen (kumulativ, pro Tag/Woche/Monat, pro Kind) in
  [`worker/README.md`](worker/README.md) — samt dem, was die Zahlen *nicht* sagen.
- **Die Liste reicht sieben Tage zurück** statt einer Stunde (`FENSTER_MS` im Worker =
  `VERFALL_MS`); wie weit tatsächlich angezeigt wird, entscheidet `PRESENCE_FENSTER_MS` in
  der App. Grün bleibt die Anzeige für die letzten zwei Minuten. Die Liste scrollt ab 60 vh.
- Gezählt wird nur bei eingeschalteter Liste. Wer 👥 ausschaltet, taucht nirgends auf.

### Version 2.19.0 (04.10.2026)
- **Anwesenheitsliste „Gerade da"** als fixierte Spalte links neben dem App-Container
  (`.presence-panel`): Vorname, grüner Punkt bei Aktivität in den letzten 2 Minuten, Zeit seit
  dem letzten Lebenszeichen (`jetzt` / `4m` / `2h` / `3d`). Unter 1180 px Fensterbreite
  ausgeblendet — dort ist neben der App kein Platz.
- **Vornamen-Abfrage** als eigene Vorschaltseite nach dem Changelog, einmalig beim ersten Start
  (`vokabelVorname`). „Lieber nicht anzeigen" schaltet die Liste ab (`vokabelAnwesenheitAus`).
- **Schalter 👥 oben rechts** (`.presence-toggle`, rechts neben dem Emoji-Schalter) blendet die
  Liste jederzeit aus und wieder ein; ist noch kein Vorname hinterlegt, fragt das Einschalten
  danach. Klick auf die eigene Zeile der Liste öffnet dieselbe Frage zum Ändern. Die Vorschaltseite
  merkt sich dabei den gerade sichtbaren Bildschirm und stellt ihn danach wieder her — die Frage
  darf also auch mitten in einer Übung kommen. Der Knackpunkte-Schalter rückt dafür von
  `right: 146px` auf `210px`, damit die immer sichtbaren Schalter beieinanderstehen.
- **Offline unverändert benutzbar**: Die App lädt weiterhin nichts aus dem Netz. Scheitert
  `fetchPresence()`, steht unter der Liste `keine Verbindung`, alles andere läuft weiter —
  deshalb fiel die Wahl auf einen `fetch()`-Endpunkt statt eines CDN-SDK.
- **Gegenstelle** (`worker/`): Cloudflare Worker + D1, ~90 Zeilen, eine Route `POST /` mit
  `{id, name}` — Herzschlag und Abfrage in einem Aufruf, Takt 20 s. Läuft unter
  `https://bertha-presence.marcator.workers.dev/`, eingetragen in `PRESENCE_API`. Ist die
  Konstante leer, zeigt die Liste stattdessen Beispielnamen. Einrichtung Schritt für Schritt in
  [`worker/README.md`](worker/README.md).
- **Übertragen werden nur Vorname, eine im Browser erzeugte Geräte-ID und ein Zeitstempel** —
  kein Lernfortschritt, keine Taler, keine IP. Zeilen ohne Lebenszeichen verfallen nach 7 Tagen.
- **Nur die Oberfläche — es gibt keinen Server.** `fetchPresence()` liefert drei feste
  Beispielnamen; die Kinder sehen sich noch nicht gegenseitig. Das steht als Hinweis unter der
  Liste. `fetchPresence()` ist bewusst die einzige Stelle, die eine spätere Gegenstelle ersetzt —
  Rückgabeform `[{ name, lastSeen, self }]`, der Rest der Oberfläche bleibt unberührt.
- Namen werden per `textContent` gesetzt, nicht per `innerHTML` — fremde Eingaben landen später
  ungeprüft in dieser Liste.
- Ein **Klassencode** ist bewusst noch nicht eingebaut; er kommt, sobald die Kinder
  miteinander kommunizieren können.

### Version 2.18.0 (16.09.2026)
- **Neues Modul-übergreifendes Feature „🎯 Knackpunkte"**: Schalter oben rechts (links neben dem
  Emoji-Schalter), sichtbar sobald eine Latein-Lektion gewählt ist. Die Zahl am Schalter nennt
  die Zahl der gerade fälligen markierten Vokabeln.
- Gefiltert werden Vokabeln, Verb-Formen, Substantive, Perfekt, Schlange, Rakete, Profi-Rakete
  und „Alles gemischt"; ab 10 markierten Vokabeln ausschließlich diese, darunter vollständig
  plus Auffüllung. Die Überschrift der Runde sagt, was gerade gilt.
- **Markierungen tragen jetzt Fortschritt**: 3× richtig → Vokabel ruht bis zum nächsten Tag
  (Punkt im Vokabelheft verblasst); 3 solche Tage → Markierung wird entfernt. Gezählt wird in
  `recordAnswer`, also über alle Module hinweg und unabhängig vom Schalter.
- Datenformat von `vokabelheftSchwierig` erweitert (`1` → `{h, d, r}`); alte Markierungen werden
  beim Lesen übernommen, manuelles Setzen/Löschen im Vokabelheft bleibt unverändert.

### Version 2.17.1 (15.09.2026)
- Abdeckblatt: **fehlende Trennzeichen** werden verkraftet — „das Forum der Marktplatz die
  Öffentlichkeit" zählt wie die Kommaschreibweise, ebenso „und" oder „/"
- Abdeckblatt: **Zeilenumbruch und nachgestellte Kursivangabe trennen** ebenfalls. `cibī _m_`
  und `fugiō\n_m. Akk._` sind je zwei Angaben, einzeln bewertet und einzeln markiert
- Abdeckblatt: ein **falsches Geschlecht** (n statt m) ist kein Tippfehler mehr; ein
  **fehlendes** bleibt nachsichtig behandelt
- Auswertungsreihenfolge: wörtlicher Fund schlägt Tippfehler-Distanz (sonst wurde „vītae f"
  als Tippfehler statt als Treffer gewertet)

### Version 2.17.0 (15.09.2026)
- **Abdeckblatt im Vokabelheft**: ein liniertes Blatt fährt über die mittlere und die rechte Spalte;
  Formen und Bedeutung füllt das Kind selbst in Lücken (`___`) aus, Tab/Enter springt weiter
- **Blatt danebenziehen**: zum Vergleichen gleitet das Blatt zur Seite (≤600 px: nach unten),
  eigenes Blatt und Heft stehen nebeneinander
- **Rückmeldung ohne Rotstift**: grün = getroffen, orange = nur vertippt (inhaltlich richtig),
  Nichtgetipptes bleibt unkommentiert. Nicht genannte Bedeutungen werden im **Heft** gelb markiert,
  nicht auf dem Blatt des Kindes angestrichen. Zusammenfassung in ermutigendem Ton.
- Auswertung ist absichtlich nachsichtig: Artikel dürfen fehlen („der Sklave" = „Sklave"),
  Klammerzusätze sind optional, Makronen egal, ein Tippfehler zählt als gewusst

### Version 2.16.0 (08.09.2026)
- **Neues Modul „Perfekt"** (nur Lektion 8): Infinitiv ↔ Perfekt und Bildungstyp bestimmen
  (v-Perfekt, u-Perfekt, unregelmäßig) — 12 Verben, 36 Aufgaben
- **Tabellentraining**: i-Erweiterung als eigene Konjugationsgruppe (capere, incipere, fugere, facere)
- Keine Aufgaben mehr, deren Antwort im Prompt steht; vier Übungssätze berichtigt;
  acht Plural-Bedeutungen und sechs doppelte Emojis bereinigt

### Version 2.15.0 (08.09.2026)
- **Latein Lektion 8** (Amphitheater & Gladiatoren): 47 Vokabeln in 5 Päckchen, 8 Mehrwort-Ausdrücke,
  15 Verb-Formen, 11 Substantive, 12 Beispielsätze — voller Modulumfang inkl. Profi-Rakete und Nachtmodus
- **Perfekt** als neue Stammform im Vokabelheft (12 Verben mit hinterlegter Perfektform)
- Nebensatz-Konjunktionen (cum, quia, nisī, quamquam, postquam) und Pronomen (vōs, nōbīs, sēcum)
- Konsonantische Deklination auf -x (vōx, pāx) und auf -ō (leō)
- Deutsche Konjugation: Zischlaut-Stämme (du entreißt) und -el/-er-Stämme (wir ändern)

### Version 2.14.0 (08.09.2026)
- **Schlange**: Wortstämme aus den echten Formen abgeleitet (3. Konjugation, konsonantische
  Deklination); endungslose Formen (arbor, puer, vir) mit leerem Feld lösbar; unregelmäßige
  Nominative werden übersprungen; Hinweistext stimmt mit der akzeptierten Antwort überein
- **Deutsche Hilfssätze**: Doppel-n, trennbare Präfixe, Kommalisten, starke Verben, Genitiv auf -es
- **Pluralia tantum** (līberī, superī) mit eigenem Anzeigenamen statt „null"
- **Vokabelabgleich gegen das gedruckte Heft** für Lektion 1–7 anhand neuer Fotos
- Neu: `tools/latein-check.mjs` — Fehlerfinder für die Latein-Daten, siehe `tools/README.md`

### Version 2.13.1 (07.09.2026)
- Legende im Vokabelheft korrigiert: roter Stern = **grammatikalische Besonderheit**
  (in 2.13.0 stand dort eine falsche Erklärung; an den Vokabeldaten ändert sich nichts)

### Version 2.13.0 (07.09.2026)
- **Emojis abschaltbar**: grüner Schalter oben rechts blendet die Bilder über den Vokabeln aus
  (Vokabel-Runden, „0 → 100", Rakete). Einstellung wird in localStorage gespeichert.
- **Neues Latein-Modul „Vokabelheft"**: Vokabeln kapitelweise, Auswahl päckchenweise (oder „Alle"),
  dreispaltig wie im gedruckten Heft – Wort · Formen/Grammatik · Bedeutung, mit Beispielsätzen
- **Schwierige Vokabeln markieren**: Zeile im Vokabelheft antippen → oranger Punkt davor,
  Zeile hervorgehoben; nochmal antippen hebt es auf. Wird in localStorage gespeichert
- Vokabelheft für Lektion 1, 3, 4, 5, 6 und 7 – 255 Einträge, Reihenfolge und Wortlaut wie im Buch;
  roter Stern = grammatikalische Besonderheit
- **Bug-Fix Modulauswahl**: „Alles gemischt" wurde in Lektion 1 angezeigt, obwohl das Kapitel keine
  Verben/Substantive/Sätze hat; gleichzeitig verschwand danach im englischen Menü „Alle Vokabeln".
  Ursache: `.module-card.mixed` traf die englische Kachel – die Suche ist jetzt auf die Latein-Modulauswahl begrenzt.

### Version 2.12.0 (06.09.2026)
- **Latein Lektion 6** (Merkur & Apollon): 43 Vokabeln, 7 Verb-Formen, 11 Substantive, 12 Beispielsätze, 8 Mehrwort-Ausdrücke
- **Latein Lektion 7** (Forum & Händler): 41 Vokabeln, 16 Verb-Formen, 13 Substantive, 12 Beispielsätze, 8 Mehrwort-Ausdrücke
- **Konsonantische Deklination** als dritter Nomen-Typ (mercātor, clāmor, labor, amor, arbor, lībertās, celeritās) – Tabellentraining und Schlange erkennen sie automatisch
- Voller Modulumfang in beiden neuen Lektionen inkl. 0 → 100, Tabellentraining, Schlange und Profi-Rakete
- 0 → 100 mit Sub-Sektionen jetzt auch für Lektion 6 und 7 (je 5 Abschnitte)
- Nachtmodus auch in Lektion 6 und 7 freischaltbar
- `abesse` und `posse` als unregelmäßige Verben (Präsens vollständig, ohne Imperativ)

### Version 2.11.7 (26.04.2026)
- Neues Latein-Hauptmodul „0 → 100": dreistufiger Aufwärm-Pfad (Schauen → Wiedererkennen → Rakete)
- Modul „🚀 Rakete" (Multiple-Choice unter Zeitdruck) mit Block-System und Schwerkraft-Slider
- Profi-Rakete (🚪): Bild und Erklärsatz von Anfang an aus
- Latein Lektion 1 (Davus & Syrus): 37 Vokabeln
- Anti-Cheat: Distraktoren mit und ohne Komma-Bedeutungen gemischt
- Nachtmodus in Latein Lektion 5; Bug-Fix Antwort-Feedback im Nachtmodus

### Version 2.7.0 (27.02.2026)
- Substantiv-Schlange: Nomen deklinieren durch Kasus×Numerus-Grid (5×2)
- Gemischte Auswahl: Verben und Nomen zufällig im Schlangen-Modul
- Deutsche Kasusformen (der/des/dem/den) bei jedem Deklinationsschritt
- Diāna (nur Singular) wird automatisch herausgefiltert

### Version 2.6.0 (27.02.2026)
- Neues Modul: Konjugationsschlange – Verb-Endungen spielerisch üben
- Schlange wächst durchs Personen×Numerus-Grid, nur Endung tippen
- Beispielsätze (Latein + Deutsch) bei jedem Schritt
- Jede Schlange endet mit dem Imperativ

### Version 2.5.0 (27.02.2026)
- Tabellentraining: Deutsche Spalte hinzugefügt, Infinitiv & Deutsch auch als Lücke
- Tabellen nach Konjugationsklasse (ā/ē/ī/unregelmäßig) und Deklination (a/o) getrennt
- Progressionssystem: Erst einzelne Typen üben, bei gutem Übungsstand → kombinierte Tabelle

### Version 2.4.0 (27.02.2026)
- Tabellentraining: Konjugations- & Deklinationstabellen im Terminal-Stil
- Komplette Kapitel-Übersichtstabellen mit zufälligen Lücken zum Ausfüllen
- Abwechselnd Verben- und Nomen-Tabellen (3-5 Felder pro Tabelle)
- Nur für Desktop / Tablet (Hinweis auf Modulkarte)

### Version 2.3.0 (27.02.2026)
- Verb-Formen erweitert: Präsens Indikativ Aktiv (alle 6 Personen) + Imperativ (Sg/Pl) für 32 Verben
- Neues Modul "Substantive": 18 Nomen deklinieren (Nom/Gen/Dat/Akk/Abl × Sg/Pl)
- a-Deklination (15 Nomen) + o-Deklination (4 Nomen) inkl. Diāna (nur Singular)

### Version 2.2.0 (25.02.2026)
- Lernhorizont: gewichtete Vokabelauswahl priorisiert schwächere Wörter
- Emoji-Vorhang: bereits gekonnte Vokabeln werden theatralisch enthüllt
- Fortschritt wird pro Übersetzungsrichtung getrackt (DE→EN / EN→DE / DE→LA / LA→DE)
- Lernstatistik pro Kapitel auf der Ergebnis-Seite (3× richtig = gelernt)
- Button "Lernfortschritt zurücksetzen" auf der Startseite

### Version 2.1.0 (25.02.2026)
- Latein Lektion 4 hinzugefügt: 42 Vokabeln (Diana & Verwandlung)
- 14 Verb-Formen + 9 Beispielsätze für Lektion 4
- Changelog-Vorschaltseite (wird einmalig pro neuer Version angezeigt)

### Version 2.0.0 (25.02.2026)
- Latein als zweite Sprache hinzugefügt (Lektion 3)
- Neue Navigation: Sprachauswahl → Kapitel → Modul
- 4 Latein-Module: Vokabeln, Verb-Formen, Beispielsätze, Alles gemischt
- Makron-Support für lateinische Buchstaben (ā, ē, ī, ō, ū)
- Mehrwort-Ausdrücke als MC in beide Richtungen
- Lückentext-Modus für Beispielsätze
- "Zurück"-Navigation auf jeder Ebene

### Version 1.1.0 (22.02.2026)
- Multiple-Choice-Modus (EN→DE) für Englisch
- Kuratierte Distraktoren für alle 140 Vokabeln
- "Weiter"-Button bei falscher MC-Antwort
- Theme 2 (At School) hinzugefügt (70 Wörter)
- Wiederholungsphase für MC-Fehler korrigiert

### Version 1.0.0 (21.02.2026)
- Initial Release
- Theme 3: Hobbies and activities
- 91 Vokabeln aus dem Englischbuch
- Taler-System implementiert
- Intelligente Wiederholungen

---

Erstellt für die 5. Klasse Gymnasium
