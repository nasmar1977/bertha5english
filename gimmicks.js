/* =====================================================================
   gimmicks.js – die Spaß-Teile für alle Seiten des Trainers

   Konfetti (der Staubsauger räumt auf) und Schnee (der Schneeschieber räumt auf) gibt es nur als Belohnung:
   Die zwei Knöpfe sind gesperrt, bis zehn Richtige in Folge geschafft sind. Dann leuchten sie und die Punkte-Pille;
   ein Tipp auf einen der drei löst die Belohnung ein (Pille: das große Konfetti), und die Serie beginnt von vorn.
   Deshalb stehen die Knöpfe nur dort, wo es Punkte gibt: im Haupttrainer und auf den Unterseiten mit Leiste.
   Die Unterseiten mit Leiste bekommen zusätzlich, was der Haupttrainer oben zeigt: Punkte mit Serie, die Liste
   „Gerade da“ und den Nachtmodus, den man sich mit fünf Richtigen in Folge verdient.

   Einbinden (am Ende von <body>):
     <script src="gimmicks.js?v=…" data-gim="haupt"></script>     index.html: nur Regen und die zwei Knöpfe (neben der
                                                                  Punkte-Pille); Punkte, Serie, Liste, Nachtmodus hat sie
                                                                  selbst und sagt über window.gimmicksHaupt, ob die
                                                                  Belohnung frei ist ({ frei, einloesen, hinweis })
     <script src="gimmicks.js?v=…" data-gim="voll"></script>      Unterseiten mit Kopfleiste (.bar .in):
                                                                  Punkte, Knöpfe, „Gerade da“, Nachtmodus
     <script src="gimmicks.js?v=…" data-gim="knoepfe"></script>   Seiten ohne Punkte: zeigt nichts (ohne Punkte keine
                                                                  Belohnung). Bekommt eine solche Seite Aufgaben, wird sie
                                                                  „voll“ und meldet ihre Antworten.
   Im Haupttrainer sitzen die zwei Knöpfe am Handy (bis 700 px) unten links in der Ecke. Die Leiste der Unterseiten
   steht am Handy (bis 743 px) in einer eigenen Zeile unter der Kopfleiste, damit die klebende Kopfleiste nicht
   doppelt so hoch wird.
   Das v=… ist der Fingerabdruck dieser Datei: Nach jeder Änderung hier „node tools/gimmicks-check.mjs --setzen“
   aufrufen, sonst holt sich der Browser noch die alte Fassung aus dem Zwischenspeicher.
   Für die Seite:
     Gimmicks.antwort(true | false)   eine Antwort verbuchen (Punkte, Serie, Nachtmodus-Zähler) – wirkt nur, wo die
                                      Leiste steht ("voll"); mit zweiter Angabe 0: Serie ja, Punkte nein
     Gimmicks.aktiv()                 „hier wird gerade geübt“, ohne Punkte und Serie anzufassen (für die Liste „Gerade da“)
     Gimmicks.regen('konfetti' | 'schnee', { gross: true })      liefert false, wenn gerade schon ein Regen läuft
     Gimmicks.auffrischen()           Haupttrainer: Die Belohnung ist frei geworden oder verbraucht – Knöpfe neu zeichnen

   Winter-Thema (Dezember bis Februar, nur in Menüs): eigener Abschnitt weiter unten („WINTER“). Unterseiten, die ein
   Menü sind, schalten es mit data-winter="menue" (und data-winter-kacheln="…") am Skript ein.

   Speicher, mit dem Haupttrainer geteilt: punkteGesamt, vokabelVorname, vokabelGeraeteId, vokabelAnwesenheitAus.
   Fehlt diese Datei, laufen alle Seiten trotzdem – sie fragen vor jedem Aufruf nach window.Gimmicks.
   ===================================================================== */
(function () {
  'use strict';
  // Wohin ein fest stehendes Zeichenfeld rücken muss, damit es den sichtbaren Ausschnitt deckt. Der gemeldete Versatz
  // wird geklemmt: nie negativ und nie weiter, als der Ausschnitt kleiner ist als das Fenster (Zoom, offene Tastatur).
  // Anlass: iOS meldet beim Herunterziehen über den Seitenanfang hinaus (Gummiband) kurz einen verschobenen Ausschnitt
  // und danach nicht immer wieder null – der Schnee blieb dann verschoben stehen. Dort ist der Ausschnitt so groß wie
  // das Fenster, die Klemme ergibt also 0.
  const versatz = vv => { if (!vv) return [0, 0]; const d = document.documentElement;
    return [Math.min(Math.max(0, vv.offsetLeft), Math.max(0, d.clientWidth - vv.width)), Math.min(Math.max(0, vv.offsetTop), Math.max(0, d.clientHeight - vv.height))]; };
  if (window.Gimmicks) return;
  const skript = document.currentScript;
  const MODUS = (skript && skript.dataset.gim) || 'knoepfe';
  const lesen = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const schreiben = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };      // false: Speicher gesperrt oder voll – gilt dann nur für diese Seite
  const el = (tag, klasse, html) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (html) e.innerHTML = html; return e; };
  const medium = q => !!(window.matchMedia && window.matchMedia(q).matches);

  // ===================================================================
  // Stil
  // ===================================================================
  document.head.appendChild(el('style', '', `
#konfettiCanvas{position:fixed;left:0;top:0;pointer-events:none;z-index:3000}
.konfetti-sonde{position:fixed;bottom:0;height:0;padding-bottom:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none}
.gim-spass{display:flex;gap:8px;align-items:center}
.gim-k{position:relative;flex:0 0 auto;width:46px;height:46px;border-radius:50%;border:none;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center;
  font-family:inherit;font-size:22px;line-height:1;color:#fff;box-shadow:0 2px 6px rgba(0,0,0,.2);transition:transform .2s ease,box-shadow .2s ease,opacity .2s ease;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
@media (hover:hover){.gim-k:hover{transform:translateY(-2px);box-shadow:0 5px 14px rgba(0,0,0,.28)}}      /* am Tablet bliebe der Schwebe-Zustand nach dem Tippen kleben */
.gim-k:focus-visible,.gim-pill:focus-visible{outline:3px solid #5a4fcf;outline-offset:3px;box-shadow:0 0 0 3px #fff}
.gim-k.konfetti{background:linear-gradient(135deg,#f472b6 0%,#8b5cf6 100%)}
.gim-k.schnee{background:linear-gradient(135deg,#7dd3fc 0%,#2563eb 100%)}
.gim-k:disabled,.gim-k.gesperrt{opacity:.45;cursor:default;transform:none;box-shadow:0 2px 6px rgba(0,0,0,.2)}
.gim-k.gesperrt{filter:grayscale(55%)}
/* Belohnung frei: Die zwei Knöpfe leuchten und pulsieren wie die Pille „Konfetti!“ */
.gim-k.konfetti.bereit{box-shadow:0 0 14px rgba(236,72,153,.75),0 2px 6px rgba(0,0,0,.2);animation:gimPuls 1.6s ease-in-out infinite}
.gim-k.schnee.bereit{box-shadow:0 0 14px rgba(59,130,246,.8),0 2px 6px rgba(0,0,0,.2);animation:gimPuls 1.6s ease-in-out infinite}
.gim-spass.inleiste{margin-left:12px}           /* Haupttrainer: Abstand zum Abzeichen „10/10“ der Punkte-Pille, auch wenn sie pulsiert */
/* Ecke unten links: am Handy (oben ist kein Platz mehr) und auf Seiten ohne Kopfleiste. Damit die Knöpfe nichts auf
   Dauer verdecken, bekommt die Seite unten so viel Luft, dass sich alles über sie hinwegschieben lässt. */
.gim-spass.ecke{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:19;margin:0}
.gim-spass.ecke .gim-k{width:42px;height:42px;font-size:20px}
.gim-spass.ecke .gim-k:not(:disabled):not(.gesperrt){opacity:.94}      /* gesperrt bleibt blass */
html.gim-platz{padding-bottom:calc(62px + env(safe-area-inset-bottom,0px))}
/* Leiste der Unterseiten: rechts in der Kopfleiste; bis 743 px in einer eigenen Zeile darunter (.gim-zeile), die mitrollt */
.gim-leiste{position:relative;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px 8px;align-items:center;margin-left:auto;max-width:100%;font-family:Verdana,system-ui,sans-serif}
.gim-leiste .gim-k{width:40px;height:40px;font-size:19px}
.gim-zeile{display:none;max-width:860px;margin:0 auto;padding:10px max(16px,env(safe-area-inset-right,0px)) 0 max(16px,env(safe-area-inset-left,0px))}
.gim-zeile.an{display:flex}
@media (max-width:374px){.gim-leiste{gap:10px 6px}.gim-pill{margin-right:4px}}
@media (max-width:339px){.gim-leiste{gap:8px 4px}.gim-leiste .gim-k{width:36px;height:36px;font-size:17px}.gim-pill{height:36px;margin-right:2px;padding:0 10px 0 8px}}      /* 320 px: sonst bräche die Leiste um */
@media (max-width:480px){.gim-pill.bereit .gim-zahl{display:none}}      /* „Konfetti!“ braucht den Platz der Zahl */
.gim-pill{position:relative;flex:0 0 auto;height:40px;padding:0 14px 0 10px;margin-right:8px;border:none;border-radius:20px;display:flex;align-items:center;gap:6px;cursor:pointer;
  background:linear-gradient(135deg,#ffd54f 0%,#ff9800 100%);color:#4a2c00;font-family:inherit;font-size:16px;font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,.2);touch-action:manipulation}
.gim-pill svg{width:18px;height:18px;flex-shrink:0}
.gim-pill .gim-kt{display:none}
.gim-abz{position:absolute;bottom:-8px;right:-8px;background:#455a64;color:#fff;border-radius:12px;padding:1px 6px;font-size:11px;font-weight:700;line-height:1.4;box-shadow:0 1px 3px rgba(0,0,0,.3)}
.gim-pill.bereit{color:#fff;background:linear-gradient(135deg,#ec4899 0%,#8b5cf6 50%,#3b82f6 100%);box-shadow:0 0 16px rgba(236,72,153,.7),0 2px 6px rgba(0,0,0,.2);animation:gimPuls 1.6s ease-in-out infinite}
.gim-pill.bereit .gim-kt{display:inline}
.gim-pill.bereit .gim-abz{background:#be185d}
@keyframes gimPuls{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
.gim-plus{position:absolute;left:30px;top:2px;pointer-events:none;font-weight:700;color:#16a34a;text-shadow:0 1px 0 #fff;animation:gimPlus .9s ease-out forwards}
@keyframes gimPlus{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(24px)}}
@media (prefers-reduced-motion:reduce){.gim-pill.bereit,.gim-k.nacht.bereit,.gim-k.konfetti.bereit,.gim-k.schnee.bereit{animation:none}.gim-plus{animation-duration:.01s}}
/* ein Hinweis-Feld für die ganze Leiste: hängt rechts unter ihr und bleibt so auch am Handy im Bild */
.gim-tip{position:absolute;top:calc(100% + 10px);right:0;z-index:40;width:min(270px,calc(100vw - 24px));background:#263238;color:#fff;padding:9px 13px;border-radius:10px;font-size:13px;font-weight:400;line-height:1.35;text-align:left;
  border:1px solid rgba(255,255,255,.16);box-shadow:0 4px 14px rgba(0,0,0,.3);opacity:0;pointer-events:none;transform:translateY(-4px);transition:opacity .15s ease,transform .15s ease}
.gim-tip.an{opacity:1;transform:none}
.gim-k.da{background:linear-gradient(135deg,#7e8ff5 0%,#5a4fcf 100%)}
.gim-k.da.aus{background:linear-gradient(135deg,#b0bec5 0%,#546e7a 100%)}
.gim-k.nacht{background:linear-gradient(135deg,#cfd8dc 0%,#90a4ae 100%);opacity:.6;filter:grayscale(60%);cursor:not-allowed}
.gim-k.nacht.an{opacity:1;filter:none;background:linear-gradient(135deg,#3949ab 0%,#1a237e 100%)}
.gim-k.nacht.bereit{cursor:pointer;opacity:1;filter:none;background:linear-gradient(135deg,#ffd54f 0%,#ff8f00 100%);box-shadow:0 0 16px rgba(255,179,0,.8),0 2px 6px rgba(0,0,0,.2);animation:gimPuls 1.6s ease-in-out infinite}
.gim-k.nacht.bereit.an{background:linear-gradient(135deg,#7e57c2 0%,#3949ab 100%)}
.gim-k.nacht.bereit .gim-abz{background:#e65100}
/* Gerade da: breit steht die Liste links neben der Seite, sonst klappt sie unter dem Knopf auf */
.gim-da{display:none;position:fixed;left:16px;top:50%;transform:translateY(-50%);width:176px;z-index:50;background:rgba(255,255,255,.95);color:#333;border-radius:18px;padding:14px 14px 10px;
  box-shadow:0 10px 30px rgba(0,0,0,.22);font-family:Verdana,system-ui,sans-serif;font-size:15px;line-height:1.4}
.gim-da.an{display:block}
.gim-da h6{margin:0 0 10px;font-size:11px;font-weight:400;letter-spacing:.08em;text-transform:uppercase;color:#8a8a9e;text-align:center}
.gim-da .liste{max-height:60vh;overflow-y:auto}
.gim-da .zeile{display:flex;align-items:center;gap:7px;padding:5px 0}
.gim-da .punkt{flex:0 0 auto;width:9px;height:9px;border-radius:50%;background:#c8ccd6}
.gim-da .zeile.online .punkt{background:#10b981;box-shadow:0 0 0 3px rgba(16,185,129,.18)}
.gim-da .name{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gim-da .zeile.ich .name{font-weight:700;color:#5a4fcf}
.gim-da .zeile.anonym .name{font-style:italic;color:#6b7085}
.gim-da .zeile.ich.anonym .name{color:#5a4fcf}
.gim-da .zeit{flex:0 0 auto;color:#9aa0ae;font-size:12px}
.gim-da .notiz{margin-top:10px;padding-top:8px;border-top:1px solid #ececf2;font-size:11px;color:#9aa0ae;text-align:center}
.gim-da .notiz:empty{display:none}
.gim-da .ausknopf{display:none;margin:8px auto 0;padding:4px 8px;border:0;background:none;font:inherit;font-size:11px;color:#8a8a9e;text-decoration:underline;cursor:pointer}
@media (max-width:1259px){
  .gim-da.an{display:none}
  .gim-da.an.offen{display:block;top:64px;left:auto;right:12px;transform:none;width:min(230px,72vw);z-index:60}   /* top setzt das Skript unter den Knopf */
  .gim-da .ausknopf{display:block}
}
:root[data-theme="dark"] .gim-da{background:rgba(27,35,33,.96);color:#e6ecea}
:root[data-theme="dark"] .gim-da .notiz{border-top-color:#33403c}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .gim-da{background:rgba(27,35,33,.96);color:#e6ecea}:root:not([data-theme="light"]) .gim-da .notiz{border-top-color:#33403c}}
@media print{.gim-spass,.gim-leiste,.gim-zeile,.gim-da,#konfettiCanvas{display:none!important}html.gim-platz{padding-bottom:0!important}}
`));

  // ===================================================================
  // REGEN – Konfetti mit Staubsauger, Schnee mit Schneeschieber (alles gezeichnet)
  // Die Teile fallen, bleiben am Boden liegen, dann fährt das Gerät von rechts nach links durch und räumt auf.
  // Es läuft immer nur ein Regen; solange sind die Knöpfe gesperrt.
  // ===================================================================
  let laeuft = false;
  const knoepfe = [];

  function regen(art, opt) {
    opt = opt || {};
    if (laeuft || document.getElementById('konfettiCanvas')) return false;
    laeuft = true; knoepfeAuffrischen();
    const schnee = art === 'schnee';
    const ruhig = medium('(prefers-reduced-motion: reduce)');
    const c = document.createElement('canvas');
    c.id = 'konfettiCanvas';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    if (!ctx) { c.remove(); laeuft = false; knoepfeAuffrischen(); return false; }      // kein Zeichenfeld zu bekommen: dann eben kein Regen
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const sonde = el('div', 'konfetti-sonde');
    document.body.appendChild(sonde);
    let W = 0, H = 0, teile = [];
    const groesse = () => {
      // iOS: 100vh reicht hinter die Leiste – der Boden ist das, was man wirklich sieht
      const vv = window.visualViewport;
      W = Math.round(vv ? vv.width : window.innerWidth);
      H = Math.round(vv ? vv.height : window.innerHeight);
      H -= sonde.offsetHeight;               // über dem Home-Balken landen (safe-area unten)
      c.style.width = W + 'px'; c.style.height = H + 'px';
      const vs = versatz(vv); c.style.top = vs[1] + 'px'; c.style.left = vs[0] + 'px';
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Beim Drehen: was schon liegt, rutscht auf den neuen Boden
      teile.forEach(t => { if (t.liegt && !t.saug && !t.schub) t.y = H - t.abstand; });
    };
    groesse();
    window.addEventListener('resize', groesse);
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', groesse); window.visualViewport.addEventListener('scroll', groesse); }

    const FARBEN = ['#ef4444', '#f59e0b', '#facc15', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
    // Falltempo an die Höhe gekoppelt: Auf hohen Schirmen (iPad hochkant) fällt alles entsprechend schneller. So liegt
    // alles, bevor das Gerät kommt – sonst spränge der Rest in einem einzigen Bild auf den Boden.
    const fall = Math.max(1, H / (schnee ? 660 : 860));
    // Flocken: bläulich gefüllt – weiß auf einer hellen Seite oder Karte sähe aus wie Ringe. Weiß sind sie nur auf
    // wirklich dunklem Grund (Nachtmodus). Maßgeblich ist der Grund der Seite (bei einem Verlauf dessen erste Farbe).
    const dunklerGrund = (() => {
      const st = getComputedStyle(document.body), quelle = (st.backgroundImage && st.backgroundImage !== 'none' ? st.backgroundImage : st.backgroundColor) || '';
      const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(quelle);
      return !!m && (m[4] === undefined || +m[4] > 0.5) && (0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3]) < 90;
    })();
    const FLOCKE = dunklerGrund ? '#fff' : '#d6e6ff', FLOCKENRAND = dunklerGrund ? 'rgba(59,102,170,.5)' : 'rgba(37,99,235,.6)';
    const dichte = Math.round(W * H / 3200) * (opt.gross ? 1.5 : 1) * (schnee ? 1.15 : 1);
    const anzahl = ruhig ? 60 : Math.max(120, Math.min(opt.gross ? 480 : 360, Math.round(dichte)));
    for (let i = 0; i < anzahl; i++) {
      const t = schnee
        ? { x: Math.random() * W, y: -10 - Math.random() * H * 0.9, vx: (Math.random() - 0.5) * 0.6, vy: (0.5 + Math.random() * 1.1) * fall,
            r: 1.6 + Math.random() * 3.4, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.04, phase: Math.random() * Math.PI * 2,
            abstand: 1 + Math.random() * Math.random() * 16 }
        : { x: Math.random() * W, y: -10 - Math.random() * H * 0.9, vx: (Math.random() - 0.5) * 1.4, vy: (1 + Math.random() * 2) * fall,
            w: 6 + Math.random() * 6, h: 3 + Math.random() * 3, rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.25,
            farbe: FARBEN[i % FARBEN.length], rund: Math.random() < 0.25, stern: !!opt.gross && i % 9 === 0,
            phase: Math.random() * Math.PI * 2, abstand: 2 + Math.random() * 12 };
      t.liegt = false; t.weg = false; t.saug = 0; t.schub = false;
      if (schnee) t.kristall = t.r > 3.6 && Math.random() < 0.5;
      if (ruhig) { t.liegt = true; t.y = H - t.abstand; t.rot = 0; }
      teile.push(t);
    }

    const geraet = { x: 0, aktiv: false, start: 0, geschoben: 0 };
    // Tempo des Geräts (Pixel je Bild): auf breiten Schirmen schneller, damit die Fahrt überall ähnlich lange dauert
    const tempo = ruhig ? Math.max(6, W / 140) : Math.max(schnee ? 2 : 2.1, W / 420);
    let beendet = false;
    const t0 = performance.now();
    let zuletzt = t0;

    function zeichneKonfetti(t, s) {
      ctx.save();
      ctx.translate(t.x, t.y); ctx.rotate(t.rot); ctx.scale(s, s);
      ctx.fillStyle = t.stern ? '#fbbf24' : t.farbe;
      if (t.stern) {                        // kleiner Stern im großen Konfetti (nach einer vollen Serie)
        ctx.beginPath();
        for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.6 : 6.2, a = i * Math.PI / 5; ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r); }
        ctx.closePath(); ctx.fill();
      } else if (t.rund) { ctx.beginPath(); ctx.arc(0, 0, t.h, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-t.w / 2, -t.h / 2, t.w, t.h);
      ctx.restore();
    }
    // Flocke: weiß mit blauem Rand, damit man sie auf hellem wie auf dunklem Grund sieht
    function zeichneFlocke(t) {
      ctx.save();
      ctx.translate(t.x, t.y);
      if (t.kristall) {
        ctx.rotate(t.rot); ctx.lineCap = 'round';
        for (const [farbe, breite] of [[dunklerGrund ? 'rgba(59,102,170,.6)' : 'rgba(37,99,235,.7)', 2.6], [FLOCKE, 1.2]]) {
          ctx.strokeStyle = farbe; ctx.lineWidth = breite;
          for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * t.r * 1.5, Math.sin(a) * t.r * 1.5); ctx.lineTo(-Math.cos(a) * t.r * 1.5, -Math.sin(a) * t.r * 1.5); ctx.stroke(); }
        }
      } else {
        ctx.fillStyle = FLOCKE; ctx.strokeStyle = FLOCKENRAND; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(0, 0, t.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    // Das rote Gerät auf Rädern – beim Konfetti mit Schlauch und Düse, beim Schnee mit Schild davor
    function zeichneGehaeuse(x, boden) {
      ctx.fillStyle = '#e11d48';
      ctx.beginPath(); ctx.moveTo(x + 6, boden - 14);
      ctx.lineTo(x + 6, boden - 40); ctx.quadraticCurveTo(x + 8, boden - 58, x + 40, boden - 58);
      ctx.lineTo(x + 96, boden - 58); ctx.quadraticCurveTo(x + 118, boden - 58, x + 118, boden - 36);
      ctx.lineTo(x + 118, boden - 14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#9f1239'; ctx.fillRect(x + 6, boden - 22, 112, 8);
      // Griff
      ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 46, boden - 58); ctx.quadraticCurveTo(x + 64, boden - 78, x + 84, boden - 58); ctx.stroke();
      // Lüftungsschlitze
      ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + 90 + i * 7, boden - 48); ctx.lineTo(x + 90 + i * 7, boden - 30); ctx.stroke(); }
      // Räder
      [x + 28, x + 96].forEach(rx => {
        ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(rx, boden - 10, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.arc(rx, boden - 10, 3.5, 0, Math.PI * 2); ctx.fill();
      });
    }
    // Bodenstaubsauger, fährt nach links; Düse vorne, Schlauch zum Gerät
    function zeichneSauger(x, zeit, saugt) {
      const boden = H - 2, wackel = saugt ? Math.sin(zeit / 40) * 0.8 : 0;
      ctx.save();
      ctx.translate(0, wackel);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 7; ctx.lineCap = 'round';           // Schlauch
      ctx.beginPath(); ctx.moveTo(x + 8, boden - 34);
      ctx.bezierCurveTo(x - 20, boden - 70, x - 52, boden - 66, x - 62, boden - 48); ctx.stroke();
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 5;                                  // Saugrohr
      ctx.beginPath(); ctx.moveTo(x - 62, boden - 48); ctx.lineTo(x - 74, boden - 12); ctx.stroke();
      ctx.fillStyle = '#64748b';                                                       // Düse
      ctx.beginPath(); ctx.moveTo(x - 98, boden); ctx.lineTo(x - 54, boden);
      ctx.lineTo(x - 62, boden - 12); ctx.lineTo(x - 88, boden - 12); ctx.closePath(); ctx.fill();
      zeichneGehaeuse(x, boden);
      if (saugt) {                                                                     // Sog-Striche vor der Düse
        ctx.strokeStyle = 'rgba(100,116,139,0.55)'; ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          const off = ((zeit / 6) + i * 9) % 26;
          ctx.beginPath(); ctx.moveTo(x - 128 + off, boden - 6 - i * 5); ctx.lineTo(x - 116 + off, boden - 6 - i * 5); ctx.stroke();
        }
      }
      ctx.restore();
    }
    // Schneeschieber: dasselbe Gerät, vorn ein gebogenes Schild an zwei Stangen, oben ein gelbes Blinklicht.
    // Vor dem Schild wächst der Schneehaufen (breite × hoehe).
    const haufen = () => { const n = geraet.geschoben; return { b: Math.min(96, 16 + Math.sqrt(n) * 5.2), h: Math.min(50, 5 + Math.sqrt(n) * 3.1) }; };
    const SCHILD = 90;                       // so weit vor dem Gerät steht die Vorderkante des Schilds
    function zeichneSchieber(x, zeit, schiebt) {
      const boden = H - 2, wackel = schiebt ? Math.sin(zeit / 55) * 0.6 : 0, hf = haufen(), sx = x - SCHILD;
      ctx.save();
      ctx.translate(0, wackel);
      if (geraet.geschoben > 0) {                                                      // Schneehaufen
        ctx.fillStyle = FLOCKE; ctx.strokeStyle = FLOCKENRAND; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(sx + 4, boden + 3); ctx.lineTo(sx + 2, boden - hf.h);
        ctx.quadraticCurveTo(sx - hf.b * 0.45, boden - hf.h * 1.02, sx - hf.b, boden + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 5; ctx.lineCap = 'round';           // Schubstangen
      ctx.beginPath(); ctx.moveTo(x + 8, boden - 32); ctx.lineTo(sx + 12, boden - 26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 8, boden - 18); ctx.lineTo(sx + 10, boden - 8); ctx.stroke();
      ctx.fillStyle = '#2563eb';                                                       // Schild, nach vorn gebogen
      ctx.beginPath(); ctx.moveTo(sx + 14, boden); ctx.lineTo(sx + 2, boden);
      ctx.quadraticCurveTo(sx + 10, boden - 24, sx - 6, boden - 46); ctx.lineTo(sx + 3, boden - 48);
      ctx.quadraticCurveTo(sx + 21, boden - 24, sx + 14, boden); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#bfdbfe'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx + 5, boden - 4); ctx.quadraticCurveTo(sx + 12, boden - 24, sx - 2, boden - 43); ctx.stroke();
      zeichneGehaeuse(x, boden);
      const an = Math.floor(zeit / 320) % 2 === 0;                                     // Blinklicht
      ctx.fillStyle = '#374151'; ctx.fillRect(x + 20, boden - 62, 14, 4);
      ctx.fillStyle = an ? '#fbbf24' : '#b45309';
      ctx.beginPath(); ctx.moveTo(x + 21, boden - 62); ctx.quadraticCurveTo(x + 27, boden - 76, x + 33, boden - 62); ctx.closePath(); ctx.fill();
      if (an && !ruhig) { ctx.strokeStyle = 'rgba(251,191,36,.7)'; ctx.lineWidth = 2;
        [[-9, -8], [0, -12], [9, -8]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(x + 27 + dx * 0.6, boden - 70 + dy * 0.6); ctx.lineTo(x + 27 + dx, boden - 70 + dy); ctx.stroke(); }); }
      ctx.restore();
    }

    function ende() {
      if (beendet) return;
      beendet = true;
      window.removeEventListener('resize', groesse);
      if (window.visualViewport) { window.visualViewport.removeEventListener('resize', groesse); window.visualViewport.removeEventListener('scroll', groesse); }
      c.width = c.height = 0;                // gibt den Bildspeicher gleich frei (iPad: der Vorrat für Zeichenfelder ist knapp)
      sonde.remove(); c.remove();
      laeuft = false; knoepfeAuffrischen();
      if (typeof opt.fertig === 'function') opt.fertig();
    }

    function schritt(jetzt) {
      const k = Math.min(3, (jetzt - zuletzt) / 16.7);
      zuletzt = jetzt;
      ctx.clearRect(0, 0, W, H);
      let fallend = 0;
      for (const t of teile) {
        if (t.weg || t.liegt) continue;
        fallend++;
        if (schnee) {
          t.vy = Math.min(1.9 * fall, t.vy + 0.012 * fall * k);
          t.x += (t.vx + Math.sin(t.phase + t.y / (38 * fall)) * 0.9) * k;
        } else {
          t.vy = Math.min(3.4 * fall, t.vy + 0.045 * fall * k);
          t.x += (t.vx + Math.sin(t.phase + t.y / (45 * fall)) * 0.7) * k;
        }
        t.y += t.vy * k;
        t.rot += t.vr * k;
        if (t.y >= H - t.abstand) {
          t.y = H - t.abstand; t.liegt = true;
          if (!schnee) t.rot = Math.round(t.rot / Math.PI) * Math.PI + (Math.random() - 0.5) * 0.5;
        }
      }
      // Das Gerät kommt, wenn alles liegt (spätestens nach 9 s, beim langsameren Schnee nach 13 s)
      const alter = jetzt - t0;
      if (!geraet.aktiv && (fallend === 0 || alter > (schnee ? 13000 : 9000))) {
        geraet.aktiv = true; geraet.x = W + 150; geraet.start = jetzt;
        teile.forEach(t => { if (!t.liegt) { t.liegt = true; t.y = H - t.abstand; } });
      }
      let arbeitet = false;
      if (geraet.aktiv && !schnee) {
        geraet.x -= tempo * k;
        const mund = geraet.x - 76;
        for (const t of teile) {
          if (t.weg || !t.liegt) continue;
          if (t.saug > 0 || (t.x > mund - 34 && t.x < mund + 30)) {
            t.saug = Math.min(1, t.saug + 0.09 * k);
            t.x += (mund - t.x) * 0.25 * k;
            t.y += (H - 8 - t.y) * 0.25 * k;
            arbeitet = true;
            if (t.saug >= 1) t.weg = true;
          } else if (t.x > mund + 30) {
            t.saug = 0.01;                   // schon überfahren, ohne erfasst zu werden: nachträglich einsaugen
          }
        }
      }
      if (geraet.aktiv && schnee) {
        geraet.x -= tempo * k;
        const sx = geraet.x - SCHILD;
        for (const t of teile) {
          if (t.weg) continue;
          if (!t.schub && t.x >= sx - 2) {   // das Schild erreicht die Flocke: Sie wandert in den Haufen davor
            t.schub = true; geraet.geschoben++;
            t.ab = Math.random(); t.hoch = Math.random();
          }
          if (t.schub) {
            const hf = haufen(), ab = t.ab * hf.b * 0.92;
            t.x = sx - ab; t.y = H - 3 - t.hoch * hf.h * Math.pow(1 - ab / hf.b, 0.8);
            arbeitet = true;
            if (t.x < -12) t.weg = true;
          }
        }
      }
      if (schnee && geraet.aktiv) zeichneSchieber(geraet.x, jetzt - geraet.start, arbeitet);
      for (const t of teile) if (!t.weg) { if (schnee) zeichneFlocke(t); else zeichneKonfetti(t, 1 - t.saug * 0.8); }
      if (!schnee && geraet.aktiv) zeichneSauger(geraet.x, jetzt - geraet.start, arbeitet);

      if (geraet.aktiv && geraet.x < -150 - (schnee ? haufen().b : 0) && teile.every(t => t.weg)) return ende();
      if (geraet.aktiv && jetzt - geraet.start > 60000) return ende();     // Notbremse, falls etwas hängen bleibt
      requestAnimationFrame(bild);
    }
    // Ein Fehler beim Zeichnen darf nichts gesperrt zurücklassen: Dann räumt ende() auf.
    function bild(jetzt) { try { schritt(jetzt); } catch (e) { ende(); } }
    requestAnimationFrame(bild);
    return true;
  }

  // ===================================================================
  // Die zwei Knöpfe: Konfetti und Schnee – nur als Belohnung für zehn Richtige in Folge.
  // Die Serie führt im Haupttrainer index.html (window.gimmicksHaupt), auf den Unterseiten diese Datei.
  // Gesperrt bleiben sie antippbar (kein disabled): Ein Tipp erklärt, wie man sie sich verdient.
  // ===================================================================
  const haupt = () => (MODUS === 'haupt' && window.gimmicksHaupt) || null;
  const frei = () => MODUS === 'haupt' ? !!(haupt() && haupt().frei()) : konfettiBereit;
  function einloesen() {
    if (MODUS === 'haupt') { const h = haupt(); if (h) h.einloesen(); return; }
    konfettiBereit = false; serie = 0; punkteZeigen(0); standMerken();
  }
  function knoepfeAuffrischen() {
    const ok = frei();
    knoepfe.forEach(b => {
      b.disabled = laeuft;
      b.classList.toggle('gesperrt', !laeuft && !ok);
      b.classList.toggle('bereit', !laeuft && ok);
      b.setAttribute('aria-label', b.tipText());
      if (MODUS !== 'voll') b.title = b.tipText();
    });
    tipAuffrischen();
  }
  function knopf(art, zeichen, text) {
    const b = el('button', 'gim-k ' + art, zeichen);
    b.type = 'button';
    const imSchnee = () => art === 'schnee' && !!window.PaukiWinter && window.PaukiWinter.raeumbar();
    const tt = () => frei()
      ? (imSchnee() ? 'Schneeschieber rufen – er räumt den Schnee weg' : text) + '. Das löst deine Belohnung ein – danach beginnt die Serie von vorn.'
      : (art === 'schnee' ? 'Schnee' : 'Konfetti') + ' gibt es als Belohnung: Schaffe ' + SERIE_ZIEL + ' richtige Antworten in Folge' +
        (MODUS === 'voll' ? ' (im Moment ' + Math.min(serie, SERIE_ZIEL) + ' von ' + SERIE_ZIEL + ')' : '') + ' – dann leuchtet dieser Knopf.';
    if (MODUS === 'voll') tipAnbinden(b, tt); else b.tipText = tt;
    b.addEventListener('mousedown', e => e.preventDefault());           // der Klick soll einem Eingabefeld nicht den Fokus nehmen
    b.addEventListener('click', e => {
      e.stopPropagation();
      if (laeuft) return;
      if (!frei()) {                                                     // noch nicht verdient: nur erklären
        if (MODUS === 'voll') tipUmschalten(b); else { const h = haupt(); if (h && h.hinweis) h.hinweis(); }
        return;
      }
      tipWeg();
      // Winter-Thema: Im Menü liegt der Schnee schon – dann kommt nur der Schneeschieber und räumt ihn weg.
      const winter = art === 'schnee' && window.PaukiWinter;
      if (winter && winter.raeumbar() && winter.schieber(() => { laeuft = false; knoepfeAuffrischen(); })) { laeuft = true; einloesen(); knoepfeAuffrischen(); return; }
      if (regen(art)) einloesen();
      else if (MODUS === 'voll') tipKurz('Das klemmt gerade. Versuch es gleich noch einmal – deine Belohnung bleibt dir erhalten.');
    });
    knoepfe.push(b);
    return b;
  }
  function spassKnoepfe() {
    const box = el('div', 'gim-spass');
    box.appendChild(knopf('konfetti', '🎉', 'Konfetti regnen lassen – der Staubsauger räumt auf'));
    box.appendChild(knopf('schnee', '❄️', 'Schnee rieseln lassen – der Schneeschieber räumt auf'));
    return box;
  }
  // Wohin mit den zwei Knöpfen? Breit: in die Leiste der Seite. Am Handy ist dort kein Platz – dann sitzen sie unten
  // links in der Ecke (ebenso auf Seiten ohne Leiste), und die Seite bekommt unten Luft (html.gim-platz).
  // Beim Drehen des Geräts oder Verkleinern des Fensters ziehen sie um.
  const SCHMAL = '(max-width: 700px)';
  function knoepfeSetzen(leiste, klasse) {
    const box = spassKnoepfe();
    const setzen = () => {
      const ecke = !leiste || medium(SCHMAL);
      box.className = 'gim-spass ' + (ecke ? 'ecke' : klasse);
      const ziel = ecke ? document.body : leiste;
      if (box.parentNode !== ziel) ziel.appendChild(box);
      document.documentElement.classList.toggle('gim-platz', ecke);
    };
    setzen();
    if (leiste && window.matchMedia) { const m = window.matchMedia(SCHMAL); if (m.addEventListener) m.addEventListener('change', setzen); else if (m.addListener) m.addListener(setzen); }
  }

  // ===================================================================
  // Unterseiten: Punkte und Serie
  // Dieselben Punkte wie im Haupttrainer (Speicher „punkteGesamt“). Zehn Richtige in Folge: Die Pille wird bunt,
  // ein Tipp darauf lässt das große Konfetti regnen.
  // ===================================================================
  const PUNKTE_KEY = 'punkteGesamt', PUNKTE_JE_ANTWORT = 10, SERIE_ZIEL = 10, NACHT_ZIEL = 5;
  const punkteLesen = () => Math.max(0, parseInt(lesen(PUNKTE_KEY), 10) || 0);
  let punkte = punkteLesen(), serie = 0, konfettiBereit = false, pill = null, letzteAntwort = 0;
  // Serie, verdiente Belohnung und Nachtmodus gelten, solange das Fenster offen ist – auch beim Wechsel zwischen den
  // Unterseiten und nach dem Neuladen (sessionStorage). Der Haupttrainer führt seine Serie für sich.
  const STAND_KEY = 'gimStand';
  function standMerken() {
    try {
      sessionStorage.setItem(STAND_KEY, JSON.stringify({ serie: Math.min(serie, SERIE_ZIEL), bereit: konfettiBereit,
        nachtSerie: Math.min(nachtSerie, NACHT_ZIEL), nachtBereit: nachtBereit, thema: document.documentElement.getAttribute('data-theme') || '' }));
    } catch (e) { /* gesperrter Speicher: dann gilt es nur für diese Seite */ }
  }
  function standHolen() {
    try {
      const s = JSON.parse(sessionStorage.getItem(STAND_KEY) || 'null');
      if (!s || typeof s !== 'object') return;
      serie = Math.max(0, Math.min(SERIE_ZIEL, parseInt(s.serie, 10) || 0)); konfettiBereit = !!s.bereit;
      nachtSerie = Math.max(0, Math.min(NACHT_ZIEL, parseInt(s.nachtSerie, 10) || 0)); nachtBereit = !!s.nachtBereit;
      if (s.thema === 'dark' || s.thema === 'light') document.documentElement.setAttribute('data-theme', s.thema);
    } catch (e) { /* kaputter oder gesperrter Speicher: von vorn */ }
  }

  function punkteZeigen(neu) {
    if (!pill) return;
    const s = Math.min(serie, SERIE_ZIEL);
    pill.querySelector('.gim-zahl').textContent = punkte.toLocaleString('de-DE');
    pill.querySelector('.gim-abz').textContent = s + '/' + SERIE_ZIEL;
    pill.classList.toggle('bereit', konfettiBereit);
    knoepfeAuffrischen();
    pill.setAttribute('aria-label', konfettiBereit ? 'Großes Konfetti regnen lassen' : punkte + ' Punkte, Serie ' + s + ' von ' + SERIE_ZIEL);
    if (neu > 0) { const plus = el('span', 'gim-plus', '+' + neu); pill.appendChild(plus); setTimeout(() => plus.remove(), 900); }
  }
  function punkteDazu(n) {
    if (!n) return;
    punkte = Math.max(punkte, punkteLesen()) + n;        // frisch lesen: ein zweiter Tab soll nichts überschreiben
    schreiben(PUNKTE_KEY, String(punkte));
    punkteZeigen(n);
  }
  function antwort(richtig, n) {
    if (!pill) return;                       // ohne Leiste wird nichts verbucht – sonst liefen Punkte unsichtbar auf
    letzteAntwort = Date.now();
    if (richtig) {
      serie++; if (serie >= SERIE_ZIEL) konfettiBereit = true;
      nachtSerie++; if (nachtSerie >= NACHT_ZIEL) nachtBereit = true;
      punkteDazu(n === undefined ? PUNKTE_JE_ANTWORT : n);
      if (n === 0) punkteZeigen(0);
    } else {
      serie = 0; nachtSerie = 0; nachtBereit = false;
      punkteZeigen(0);
    }
    nachtZeigen(); standMerken();
  }
  const aktiv = () => { letzteAntwort = Date.now(); };
  // Hinweise: Jeder Knopf bringt seinen Text mit (b.tipText). Mit der Maus erscheint er beim Darüberfahren,
  // am Tablet nach einem Tipp für sechs Sekunden.
  let tipFeld = null, tipVon = null, tipUhr = null;
  function tipZeigen(b) { if (!tipFeld || !b.tipText) return; tipVon = b; tipFeld.textContent = b.tipText(); tipFeld.classList.add('an'); }
  function tipWeg() { tipVon = null; clearTimeout(tipUhr); if (tipFeld) tipFeld.classList.remove('an'); }
  function tipAuffrischen() { if (tipVon && tipFeld) tipFeld.textContent = tipVon.tipText(); }
  function tipKurz(text) {                   // eine Meldung statt des Hinweises eines Knopfs, vier Sekunden lang
    if (!tipFeld) return;
    tipVon = null; tipFeld.textContent = text; tipFeld.classList.add('an');
    clearTimeout(tipUhr); tipUhr = setTimeout(tipWeg, 4000);
  }
  function tipUmschalten(b) {
    if (tipVon === b) {                      // mit der Maus steht der Hinweis schon vom Darüberfahren: stehen lassen
      if (medium('(hover: hover)')) { clearTimeout(tipUhr); return; }
      tipWeg(); return;
    }
    tipZeigen(b); clearTimeout(tipUhr); tipUhr = setTimeout(tipWeg, 6000);
  }
  function tipAnbinden(b, text) {
    b.tipText = text;
    b.addEventListener('mouseenter', () => { if (medium('(hover: hover)')) { clearTimeout(tipUhr); tipZeigen(b); } });
    b.addEventListener('mouseleave', () => { if (tipVon === b && medium('(hover: hover)')) tipWeg(); });
  }
  function pillBauen() {
    pill = el('button', 'gim-pill', '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" stroke="#b45309" stroke-width="1.2" d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.1 6.1 20.3l1.3-6.5L2.5 9.3l6.6-.8z"/></svg>' +
      '<span class="gim-zahl">0</span><span class="gim-kt">Konfetti!</span><span class="gim-abz">0/10</span>');
    pill.type = 'button';
    tipAnbinden(pill, () => konfettiBereit
      ? 'Du hast ' + SERIE_ZIEL + ' richtige Antworten in Folge geschafft. Tipp drauf – das große Konfetti gehört dir! Oder such dir einen der Knöpfe 🎉 oder ❄️ aus.'
      : 'Für jede richtige Antwort gibt es ' + PUNKTE_JE_ANTWORT + ' Punkte. Sie zählen zu deinen Punkten auf der Startseite dazu. Schaffst du ' + SERIE_ZIEL +
        ' richtige in Folge, gibt es das große Konfetti – oder Konfetti oder Schnee mit den Knöpfen 🎉 und ❄️. Im Moment ' + Math.min(serie, SERIE_ZIEL) + ' von ' + SERIE_ZIEL + '. Eine falsche Antwort setzt die Serie auf null.');
    pill.addEventListener('click', e => {
      e.stopPropagation();
      if (konfettiBereit) {
        // Läuft gerade schon ein Regen, bleibt die Belohnung stehen – und die Leiste sagt, warum nichts passiert
        if (laeuft) { tipKurz('Gleich! Warte, bis alles weggeräumt ist – dann tipp noch einmal drauf.'); return; }
        tipWeg();
        if (regen('konfetti', { gross: true })) { konfettiBereit = false; serie = 0; punkteZeigen(0); standMerken(); }
        else tipKurz('Das Konfetti klemmt gerade. Versuch es gleich noch einmal – es bleibt dir erhalten.');
        return;
      }
      tipUmschalten(pill);
    });
    return pill;
  }

  // ===================================================================
  // Unterseiten: Nachtmodus – wie im Haupttrainer erst nach fünf Richtigen in Folge umschaltbar.
  // Die Unterseiten folgen sonst der Einstellung des Geräts; der Knopf schaltet auf das jeweils andere.
  // ===================================================================
  let nachtSerie = 0, nachtBereit = false, nachtKnopf = null;
  const istDunkel = () => { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : medium('(prefers-color-scheme: dark)'); };
  function nachtZeigen() {
    if (!nachtKnopf) return;
    const dunkel = istDunkel(), z = Math.min(nachtSerie, NACHT_ZIEL);
    nachtKnopf.classList.toggle('an', dunkel);
    nachtKnopf.classList.toggle('bereit', nachtBereit);
    nachtKnopf.querySelector('.gim-z').textContent = dunkel ? '☀️' : '🌙';
    nachtKnopf.querySelector('.gim-abz').textContent = z + '/' + NACHT_ZIEL;
    nachtKnopf.setAttribute('aria-label', 'Nachtmodus ' + (dunkel ? 'ausschalten' : 'einschalten') + ': ' + z + ' von ' + NACHT_ZIEL + ' richtigen Antworten in Folge');
    tipAuffrischen();
  }
  function nachtBauen() {
    nachtKnopf = el('button', 'gim-k nacht', '<span class="gim-z">🌙</span><span class="gim-abz">0/5</span>');
    nachtKnopf.type = 'button';
    tipAnbinden(nachtKnopf, () => { const dunkel = istDunkel(), z = Math.min(nachtSerie, NACHT_ZIEL);
      return nachtBereit
        ? 'Super, ' + NACHT_ZIEL + ' in Folge! Tipp drauf, um den Nachtmodus ' + (dunkel ? 'auszuschalten' : 'einzuschalten') + '. Danach steht der Zähler wieder auf 0.'
        : 'Sammle ' + NACHT_ZIEL + ' richtige Antworten in Folge, dann kannst du den Nachtmodus ' + (dunkel ? 'ausschalten' : 'einschalten') + '. Eine falsche Antwort setzt den Zähler zurück. (Im Moment ' + z + ' von ' + NACHT_ZIEL + ')'; });
    nachtKnopf.addEventListener('click', e => {
      e.stopPropagation();
      if (!nachtBereit) { tipUmschalten(nachtKnopf); return; }
      document.documentElement.setAttribute('data-theme', istDunkel() ? 'light' : 'dark');
      nachtSerie = 0; nachtBereit = false; tipWeg();
      nachtZeigen(); standMerken();
    });
    if (window.matchMedia) { const m = window.matchMedia('(prefers-color-scheme: dark)'); if (m.addEventListener) m.addEventListener('change', nachtZeigen); }
    return nachtKnopf;
  }

  // ===================================================================
  // Unterseiten: „Gerade da“ – dieselbe Liste und derselbe Server wie im Haupttrainer (worker/README.md).
  // Gesendet wird, solange dort ein Vorname oder Tiername (anonym) eingetragen ist – auch bei ausgeblendeter Liste.
  // Ausnahme: Name aus der Zeit vor 2.57.0, als „aus“ noch „nichts senden“ hieß und noch nicht neu gefragt (LISTE_NEU_KEY).
  // Schlägt die Verbindung fehl, steht unter der Liste „keine Verbindung“; die Seite läuft unverändert weiter.
  // ===================================================================
  const NAME_KEY = 'vokabelVorname', GERAET_KEY = 'vokabelGeraeteId', AUS_KEY = 'vokabelAnwesenheitAus';   // AUS = nur ausgeblendet
  // anonyme Namen (Tier + Zahl) – dieselbe Liste wie ANON_TIERE in index.html (gimmicks-check vergleicht)
  const LISTE_NEU_KEY = 'vokabelListeNeu';   // wie in index.html
  const ANON_TIERE = 'Igel:🦔,Fuchs:🦊,Eule:🦉,Biber:🦫,Otter:🦦,Dachs:🦡,Panda:🐼,Koala:🐨,Pinguin:🐧,Frosch:🐸,Hase:🐰,Wal:🐳,Delfin:🐬,Krake:🐙,Faultier:🦥,Lama:🦙,Zebra:🦓,Giraffe:🦒,Tiger:🐯,Wolf:🐺';
  const ANON_LISTE = ANON_TIERE.split(',').map(x => x.split(':'));
  const ANON_MUSTER = new RegExp('^(' + ANON_LISTE.map(x => x[0]).join('|') + ') [1-9][0-9]$');
  const anonTier = n => { const x = ANON_LISTE.find(y => (n || '').startsWith(y[0] + ' ')); return x ? x[1] : ''; };
  const DA_API = 'https://bertha-presence.marcator.workers.dev/';     // dieselbe Adresse wie PRESENCE_API in index.html
  const DA_TAKT_MS = 20000, DA_ONLINE_MS = 120000, DA_FENSTER_MS = 7 * 24 * 60 * 60 * 1000, AKTIV_MS = 90000;
  let daName = '', daAus = false, daUhr = null, daOffen = false, daZu = null, daGeradeAuf = false, daKnopf = null, daBox = null;
  let daOhneSpeicher = false;              // true, sobald sich der Schalter nicht speichern ließ: Dann gilt, was diese Seite weiß
  const daMerken = aus => { daAus = aus; schreiben(LISTE_NEU_KEY, '1'); if (!schreiben(AUS_KEY, aus ? '1' : '0')) daOhneSpeicher = true; };
  // Name zum Senden: leer, solange ein Name noch unter dem alten „aus“ steht und nicht neu gefragt wurde
  const nameLesen = () => (lesen(AUS_KEY) === '1' && lesen(LISTE_NEU_KEY) !== '1') ? '' : (lesen(NAME_KEY) || '');
  const daSchmal = () => medium('(max-width: 1259px)');
  function geraeteId() {
    let id = lesen(GERAET_KEY) || '';
    if (!id) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      schreiben(GERAET_KEY, id);
    }
    return id;
  }
  // gleiche Vornamen (Tablet und Laptop) zu einer Zeile zusammenziehen, der jüngste Zeitstempel gilt
  function buendeln(liste) {
    const nach = new Map();
    liste.forEach(e => {
      const k = (e.name || '').toLocaleLowerCase('de-DE') + (ANON_MUSTER.test(e.name || '') ? '|' + (e.id || '') : ''), da = nach.get(k);   // Tiernamen nie zusammenziehen
      if (!da) { nach.set(k, { name: e.name, lastSeen: e.lastSeen, ich: !!e.ich }); return; }
      if (e.ich) da.ich = true;
      if (e.lastSeen > da.lastSeen) { da.lastSeen = e.lastSeen; da.name = e.name; }
    });
    return [...nach.values()];
  }
  async function daHolen() {
    const id = geraeteId();
    const antw = await fetch(DA_API, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: id, name: daName, aktiv: (Date.now() - letzteAntwort) < AKTIV_MS }),
      signal: (window.AbortSignal && AbortSignal.timeout) ? AbortSignal.timeout(8000) : undefined
    });
    if (!antw.ok) throw new Error('Server antwortet ' + antw.status);
    const daten = await antw.json(), versatz = Date.now() - (daten.now || Date.now());      // falsch gestellte Uhr ausgleichen
    return buendeln((daten.liste || []).map(e => ({ name: e.name, id: e.id, lastSeen: e.lastSeen + versatz, ich: e.id === id })).filter(e => (Date.now() - e.lastSeen) < DA_FENSTER_MS));
  }
  function seit(lastSeen) {
    const sek = Math.max(0, Math.round((Date.now() - lastSeen) / 1000));
    if (sek < 45) return 'jetzt';
    const min = Math.round(sek / 60); if (min < 60) return min + 'm';
    const std = Math.round(min / 60); if (std < 24) return std + 'h';
    return Math.round(std / 24) + 'd';
  }
  function daMalen(liste) {
    const box = daBox.querySelector('.liste');
    box.textContent = '';
    liste.slice().sort((a, b) => b.lastSeen - a.lastSeen).forEach(p => {
      const anon = ANON_MUSTER.test(p.name || '');
      const zeile = el('div', 'zeile' + (Date.now() - p.lastSeen < DA_ONLINE_MS ? ' online' : '') + (p.ich ? ' ich' : '') + (anon ? ' anonym' : ''));
      const name = el('span', 'name');
      if (anon) { const tier = el('span'); tier.setAttribute('aria-hidden', 'true'); tier.textContent = anonTier(p.name) + ' '; name.append(tier, p.name); }
      else name.textContent = p.name;       // bewusst textContent
      const zeit = el('span', 'zeit'); zeit.textContent = seit(p.lastSeen);
      zeile.appendChild(el('span', 'punkt')); zeile.appendChild(name); zeile.appendChild(zeit);
      box.appendChild(zeile);
    });
  }
  // Vor jedem Senden frisch nachsehen: Die Liste kann inzwischen im Haupttrainer oder in einem zweiten Fenster aus- oder
  // eingeblendet, der Name geändert worden sein. Gesendet wird, solange ein Name (oder Tiername) da ist; „aus“ blendet
  // nur aus. Liefert true, wenn sich der Name geändert hat – dann ist schon gestoppt oder neu gestartet.
  function daAbgleichen() {
    if (!daBox || daOhneSpeicher) return false;
    const name = nameLesen(), aus = lesen(AUS_KEY) === '1';
    if (aus !== daAus) { daAus = aus; if (daAus) daOffen = false; daSicht(); }
    if (name === daName) return false;
    daName = name;
    if (!daName) daStopp(); else daStart();
    return true;
  }
  async function daAuffrischen() {
    if (daAbgleichen() || !daName) return;
    const notiz = daBox.querySelector('.notiz');
    try { daMalen(await daHolen()); notiz.textContent = ''; } catch (e) { notiz.textContent = 'keine Verbindung'; }
  }
  const daLaeuft = () => !!daName && !!daUhr;            // Herzschlag läuft (auch ausgeblendet)
  const daZeigen = () => daLaeuft() && !daAus;
  function daSicht() {
    if (!daBox) return;
    daBox.classList.toggle('an', daZeigen());
    daBox.classList.toggle('offen', daZeigen() && daOffen);
    daKnopf.classList.toggle('aus', daAus || !daName);
    daKnopf.querySelector('.gim-z').textContent = (daAus || !daName) ? '🙈' : '👥';
    // aufgeklappt sitzt die Liste unter dem Knopf (die Leiste ist am Handy zwei Zeilen hoch)
    const auf = daZeigen() && daOffen && daSchmal(), r = auf ? daKnopf.getBoundingClientRect() : null;
    daBox.style.top = auf ? Math.round(r.bottom + 10) + 'px' : '';
    daBox.style.right = auf ? Math.max(12, Math.round(window.innerWidth - r.right)) + 'px' : '';      // bündig unter dem Knopf, nicht am Fensterrand
    daKnopf.setAttribute('aria-label', 'Liste „Gerade da“ – ' + (!daName ? (lesen(NAME_KEY) ? 'erst auf der Startseite eine kurze Frage beantworten' : 'noch ohne Vornamen') : daAus ? 'ausgeblendet' : 'eingeblendet'));
    tipAuffrischen();
  }
  function daStart() {
    if (!daName) { daSicht(); return; }
    daAuffrischen();
    if (!daName) return;                     // der Abgleich darin hat gerade gestoppt
    clearInterval(daUhr);
    daUhr = setInterval(() => { if (!document.hidden) daAuffrischen(); }, DA_TAKT_MS);
    daSicht();
  }
  function daStopp() { daOffen = false; clearInterval(daUhr); daUhr = null; daSicht(); }
  function daAuf(ohneHolen) {
    daOffen = true; daGeradeAuf = true; setTimeout(() => { daGeradeAuf = false; }, 0);
    if (!ohneHolen) daAuffrischen();
    daSicht();
    clearTimeout(daZu); daZu = setTimeout(daZuklappen, 8000);           // von selbst wieder weg
  }
  function daZuklappen() { daOffen = false; clearTimeout(daZu); daSicht(); }
  function daBauen() {
    daName = nameLesen(); daAus = lesen(AUS_KEY) === '1';
    daKnopf = el('button', 'gim-k da', '<span class="gim-z">👥</span>');
    daKnopf.type = 'button'; daKnopf.setAttribute('aria-label', 'Liste „Gerade da“');
    tipAnbinden(daKnopf, () => !daName
      ? (lesen(NAME_KEY) ? 'Schau einmal auf der Startseite vorbei – dort gibt es eine kurze Frage zur Liste „Gerade da“.'
        : 'Die Liste „Gerade da“ zeigt, wer sonst gerade übt. Trag dafür einmal auf der Startseite deinen Vornamen ein – oder bleib anonym.')
      : daAus ? 'Die Liste „Gerade da“ ist ausgeblendet – die anderen sehen dich trotzdem. Tipp drauf, um sie einzublenden.'
      : daSchmal() ? 'Tipp drauf: Dann siehst du kurz, wer gerade übt.' : 'Die Liste „Gerade da“ ist an. Tipp drauf, um sie auszublenden.');
    daBox = el('div', 'gim-da', '<h6>Gerade da</h6><div class="liste"></div><div class="notiz"></div><button type="button" class="ausknopf">Liste ausblenden</button>');
    document.body.appendChild(daBox);
    daKnopf.addEventListener('click', e => {
      e.stopPropagation();
      if (!daName) { tipUmschalten(daKnopf); return; }
      tipWeg();
      if (daAus) { daMerken(false); if (daUhr) daAuffrischen(); else daStart(); daSicht(); if (daSchmal()) daAuf(true); return; }
      if (daSchmal()) { if (daOffen) daZuklappen(); else daAuf(); return; }
      daMerken(true); daOffen = false; daSicht();                      // breit: ausblenden (gesendet wird weiter)
    });
    daBox.querySelector('.ausknopf').addEventListener('click', e => { e.stopPropagation(); daMerken(true); daZuklappen(); });
    document.addEventListener('click', e => {                          // Tippen irgendwo sonst schließt das Fenster
      if (!daOffen || daGeradeAuf) return;
      if (e.target.closest('.gim-da') || e.target.closest('.gim-k.da')) return;
      daZuklappen();
    });
    window.addEventListener('resize', daSicht);
    // Bis 743 px steht die Leiste in einer Zeile, die mit dem Inhalt rollt: Das Fenster hinge sonst ohne seinen Knopf da
    window.addEventListener('scroll', () => { if (daOffen && medium('(max-width: 743px)')) daZuklappen(); }, { passive: true });
    return daKnopf;
  }

  // ===================================================================
  // Aufbau je nach Seite
  // ===================================================================
  function aufbauen() {
    if (MODUS === 'haupt') { knoepfeSetzen(document.getElementById('punkteLeiste'), 'inleiste'); knoepfeAuffrischen(); return; }   // index.html: neben die Punkte-Pille
    const kopf = document.querySelector('.bar .in');
    if (MODUS !== 'voll' || !kopf) return;          // Seite ohne Punkte: ohne Serie keine Belohnung, also auch keine Knöpfe
    const leiste = el('div', 'gim-leiste');
    leiste.appendChild(pillBauen());
    const zwei = spassKnoepfe(); [...zwei.children].forEach(b => leiste.appendChild(b));
    leiste.appendChild(daBauen());
    leiste.appendChild(nachtBauen());
    tipFeld = el('span', 'gim-tip'); tipFeld.setAttribute('role', 'status');
    leiste.appendChild(tipFeld);
    // Breit sitzt die Leiste rechts in der Kopfleiste (die Brotkrumen-Zeile weicht ihr). Bis 743 px bekommt sie eine eigene
    // Zeile darunter, die mit dem Inhalt rollt: Die klebende Kopfleiste bleibt so hoch wie vorher, und nichts springt,
    // wenn die Pille zu „Konfetti!“ wird.
    const spur = kopf.querySelector('.crumb'), zeile = el('div', 'gim-zeile'), ENG = '(max-width: 743px)';
    kopf.parentNode.parentNode.insertBefore(zeile, kopf.parentNode.nextSibling);
    const leisteSetzen = () => {
      const unten = medium(ENG);
      if (leiste.parentNode !== (unten ? zeile : kopf)) (unten ? zeile : kopf).appendChild(leiste);
      zeile.classList.toggle('an', unten);
      if (spur) spur.style.display = unten ? '' : 'none';
      if (daBox) daSicht();
    };
    leisteSetzen();
    if (window.matchMedia) { const m = window.matchMedia(ENG); if (m.addEventListener) m.addEventListener('change', leisteSetzen); else if (m.addListener) m.addListener(leisteSetzen); }
    standHolen();
    punkteZeigen(0); nachtZeigen(); daStart();
    // Punkte, Vorname und der Schalter der Liste können sich im Haupttrainer oder in einem zweiten Fenster ändern –
    // oder die Seite kommt mit „Zurück“ aus dem Seiten-Cache des Browsers wieder
    window.addEventListener('storage', e => {
      if (e.key === PUNKTE_KEY || e.key === null) { punkte = Math.max(punkte, punkteLesen()); punkteZeigen(0); }
      if (e.key === NAME_KEY || e.key === AUS_KEY || e.key === null) daAbgleichen();
    });
    window.addEventListener('pageshow', e => {
      if (!e.persisted) return;
      punkte = Math.max(punkte, punkteLesen()); standHolen(); punkteZeigen(0); nachtZeigen(); daAbgleichen();
    });
    document.addEventListener('click', tipWeg);                        // Tipp irgendwo sonst: Hinweis weg
  }
  window.Gimmicks = { regen: regen, antwort: antwort, aktiv: aktiv, auffrischen: knoepfeAuffrischen, laeuft: () => laeuft, modus: MODUS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aufbauen); else aufbauen();
})();

/* ---------------------------------------------------------------------
   WINTER – Schneetreiben in den Menüs (Dezember bis Ende Februar)
   Nur in den Menü-Ebenen, nie in den Übungen: Im Haupttrainer, solange eine der Menü-Karten (MENUES) zu sehen ist;
   auf Unterseiten nur mit data-winter="menue" am Skript (dazu data-winter-kacheln="…" für die Kacheln der Seite).
   Echtes Wetter als Hintergrund: Auftakt (dicht), dann Rieseln, Schauer, Böe, Pause im Zufallswechsel. Der Schnee
   bleibt auf den Oberkanten von Karte und Kacheln und am unteren Bildschirmrand liegen und lässt sich mit Maus oder
   Finger wegwischen (nur zuschauende, passive Listener – Tippen und Scrollen bleiben unberührt). Mit der Belohnung
   ❄️ fährt im Menü der Schneeschieber durch den Schnee, der schon liegt.
   Bis 28.12. Weihnachten (rote Mütze, Tännchen, goldene Sternflocken), 29.12.–3.1. Silvester (Partyhut, Wunderkerze,
   stilles Feuerwerk im freien Rand), danach Winter (blaue Mütze). Zum Ansehen: ?winter=weihnachten|silvester|winter|aus.
   Entwurf mit allen Zahlen: Konzept „Stilles Schneetreiben“ (README, Version 2.59.0).
   --------------------------------------------------------------------- */
(function () {
  'use strict';
  // Wohin ein fest stehendes Zeichenfeld rücken muss, damit es den sichtbaren Ausschnitt deckt. Der gemeldete Versatz
  // wird geklemmt: nie negativ und nie weiter, als der Ausschnitt kleiner ist als das Fenster (Zoom, offene Tastatur).
  // Anlass: iOS meldet beim Herunterziehen über den Seitenanfang hinaus (Gummiband) kurz einen verschobenen Ausschnitt
  // und danach nicht immer wieder null – der Schnee blieb dann verschoben stehen. Dort ist der Ausschnitt so groß wie
  // das Fenster, die Klemme ergibt also 0.
  const versatz = vv => { if (!vv) return [0, 0]; const d = document.documentElement;
    return [Math.min(Math.max(0, vv.offsetLeft), Math.max(0, d.clientWidth - vv.width)), Math.min(Math.max(0, vv.offsetTop), Math.max(0, d.clientHeight - vv.height))]; };
  if (window.PaukiWinter) return;
  const skript = document.currentScript;
  const HAUPT = !!skript && skript.dataset.gim === 'haupt', IMMER = !!skript && skript.dataset.winter === 'menue';
  if (!HAUPT && !IMMER) return;
  const MENUES = ['languageSelection', 'musikSelection', 'setSelection', 'latinChapterSelection', 'latinModuleSelection', 'englishModuleSelection', 'rocketBlockSelection', 'introPreStart'];
  const KACHELN = (skript.dataset.winterKacheln) || '.lang-card, .module-card, .set-card';
  const PHASE = (() => {
    let wunsch = null;
    try { wunsch = new URLSearchParams(location.search).get('winter'); } catch (e) { }
    if (wunsch === 'aus') return null;
    if (wunsch === 'weihnachten' || wunsch === 'silvester' || wunsch === 'winter') return wunsch;
    const d = new Date(), m = d.getMonth() + 1, t = d.getDate();
    if (m === 12) return t <= 28 ? 'weihnachten' : 'silvester';
    if (m === 1) return t <= 3 ? 'silvester' : 'winter';
    return m === 2 ? 'winter' : null;
  })();
  if (!PHASE) return;
  const RUHIG = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const NS = 'http://www.w3.org/2000/svg';

  const st = document.createElement('style');
  st.textContent =
    '#winterCanvas{position:fixed;left:0;top:0;pointer-events:none;z-index:18}' +
    '.w-haube{position:absolute;pointer-events:none;z-index:1}' +
    '.w-rel{position:relative}' +
    'svg.pk-e{overflow:visible}' +
    '@media print{#winterCanvas,.w-haube,.pk-winter{display:none!important}}';
  document.head.appendChild(st);

  // ---------- Pauki: Mütze bzw. Partyhut in jede Eule (Koordinaten der Eule, 0–200) ----------
  function paukiSchmuck() {
    document.querySelectorAll('svg.pk-e').forEach(svg => {
      if (svg.querySelector('.pk-winter')) return;
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'pk-winter');
      if (PHASE === 'silvester') {
        g.setAttribute('transform', 'translate(118 46) rotate(15)');
        g.innerHTML = '<path d="M-30 0 L2 -74 L30 0 Q0 8 -30 0Z" fill="#7c4dff"/>' +
          '<path d="M-21 -20 L-12 -30 L-2 -19 L8 -30 L17 -20 L21 -22 L13 -42 L8 -36 L-2 -25 L-12 -36 L-14 -36 Z" fill="#ffd166"/>' +
          '<circle cx="-12" cy="-8" r="3" fill="#8be9fd"/><circle cx="2" cy="-7" r="3" fill="#ff8fab"/><circle cx="15" cy="-8" r="3" fill="#8be9fd"/>' +
          '<circle cx="1" cy="-52" r="2.6" fill="#ff8fab"/>' +
          '<g transform="translate(2 -76)"><path d="M0 -11 L3 -3.5 L11 -3.5 L4.6 1.4 L7 9 L0 4.4 L-7 9 L-4.6 1.4 L-11 -3.5 L-3 -3.5Z" fill="#ffd166"/></g>';
      } else {
        const rot = PHASE === 'weihnachten';
        g.setAttribute('transform', 'translate(112 47) rotate(13)');
        g.innerHTML = '<path d="M-40 -4 C-38 -46 -8 -70 22 -62 C44 -56 58 -36 60 -10 L46 -8 C44 -24 38 -34 28 -38 C34 -26 38 -14 40 -4 Z" fill="' + (rot ? '#e5384f' : '#4a90d9') + '"/>' +
          '<path d="M28 -38 C34 -26 38 -14 40 -4 L24 -4 C26 -16 28 -28 28 -38Z" fill="' + (rot ? '#c22a41' : '#3672b5') + '"/>' +
          '<rect x="-46" y="-11" width="92" height="20" rx="10" fill="#fff" stroke="#c9d6ee" stroke-width="2"/>' +
          '<circle cx="54" cy="-4" r="12" fill="#fff" stroke="#c9d6ee" stroke-width="2"/>';
      }
      svg.appendChild(g);
    });
  }

  // ---------- Zeichenfeld (entsteht erst, wenn das erste Menü zu sehen ist) ----------
  let c = null, ctx = null, W = 0, H = 0, HANDY = false, dpr = 1;
  const SP = 4;                                            // Spaltenbreite der Höhenprofile (px)
  let MAXB = 34, MAXK = 9, MAXKARTE = 14, DECKEL = 280, bremse = 1;
  let boden = new Float32Array(1), bodenStand = RUHIG ? 0.6 : 0, kantenStand = RUHIG ? 0.6 : 0;      // anfangs liegt nichts: Der Schnee entsteht erst
  function groesse() {
    const alt = boden, altW = W, altH = H, vv = window.visualViewport;
    const w = Math.round(vv ? vv.width : window.innerWidth), h = Math.round(vv ? vv.height : window.innerHeight);
    const vs = versatz(vv), oben = vs[1] + 'px', links = vs[0] + 'px';
    if (c.style.top !== oben || c.style.left !== links) { c.style.top = oben; c.style.left = links; messen = true; schmutz = true; }
    if (w < 8 || h < 8 || (w === altW && h === altH)) return;      // nichts zu sehen oder nur verschoben: Zeichenfeld und Boden bleiben
    messen = true; schmutz = true;
    W = w; H = h;
    HANDY = W < 768;
    MAXB = HANDY ? 22 : 34; MAXK = HANDY ? 7 : 9; MAXKARTE = HANDY ? 10 : 14; DECKEL = Math.round((HANDY ? 180 : 280) * bremse);
    c.style.width = W + 'px'; c.style.height = H + 'px';
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    boden = new Float32Array(Math.ceil(W / SP) + 1);
    if (altW) for (let i = 0; i < boden.length; i++) boden[i] = Math.min(MAXB, alt[Math.min(alt.length - 1, Math.round(i * (alt.length - 1) / Math.max(1, boden.length - 1)))]);
    else { const n = rauschen(); for (let i = 0; i < boden.length; i++) boden[i] = MAXB * bodenStand * (0.5 + n(i * 0.4)); }
  }
  function feldAnlegen() {
    c = document.createElement('canvas'); c.id = 'winterCanvas'; c.setAttribute('aria-hidden', 'true');
    ctx = c.getContext('2d');
    if (!ctx) { c = null; return false; }
    document.body.appendChild(c);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    groesse();
    window.addEventListener('resize', groesse);
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', groesse); window.visualViewport.addEventListener('scroll', groesse); }
    return true;
  }

  // ---------- Farben je Untergrund ----------
  const F_TAG = { flocke: '255,255,255', schneeO: '#ffffff', schneeU: '#dbe6fa', kontur: 'rgba(104,134,196,.55)', schatten: 'rgba(40,30,90,.20)' };
  const F_NACHT = { flocke: '255,255,255', schneeO: '#f3f6ff', schneeU: '#c5d0ec', kontur: null, schatten: 'rgba(0,0,0,.35)' };
  const FH = { flocke: '150,178,234', rand: 'rgba(84,118,198,.5)' };      // Flocken über hellem Grund (weiße Karte, hellgraue Seite)
  let NACHT = false, HELL = false, F = F_TAG;
  function grundLesen() {
    const nacht = document.body.classList.contains('april-dark') || document.body.classList.contains('gim-nacht');
    const stl = getComputedStyle(document.body), quelle = (stl.backgroundImage && stl.backgroundImage !== 'none' ? stl.backgroundImage : stl.backgroundColor) || '';
    const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(quelle);
    const hell = !nacht && (!m || (m[4] !== undefined && +m[4] < 0.5) || (0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3]) > 170);
    if (nacht !== NACHT || hell !== HELL) { NACHT = nacht; HELL = hell; F = NACHT ? F_NACHT : F_TAG; menueSpur = ''; schmutz = true; }      // Kanten neu anlegen (Karten-Haube gibt es nur auf dunklem Grund)
  }

  // ---------- Wetter ----------
  const EINHEIT = () => W * H / (HANDY ? 4500 : 10000);       // am Handy dichter: Dort liegt fast überall die weiße Karte, auf der die Flocken zart sind
  const wetter = { name: '', bis: 0, dichte: 0, windZiel: 0, tempo: 1, wind: 0, zeit: 0, letzteBoe: -99, haupt: Math.random() < 0.5 ? -1 : 1, hauptBis: rnd(180, 360) };
  const Z = {
    auftakt: { dauer: [9, 12], dichte: [2.6, 2.6], wind: [5, 15], tempo: 1, nach: [['rieseln', 1]] },
    rieseln: { dauer: [25, 70], dichte: [0.6, 1.0], wind: [0, 20], tempo: 1, nach: [['schauer', 0.35], ['boe', 0.20], ['pause', 0.25], ['rieseln', 0.20]] },
    schauer: { dauer: [15, 35], dichte: [1.5, 2.0], wind: [10, 35], tempo: 1.08, nach: [['rieseln', 0.5], ['boe', 0.3], ['pause', 0.2]] },
    boe:     { dauer: [5, 11],  dichte: [2.2, 2.6], wind: [60, 110], tempo: 1.25, nach: [['rieseln', 0.45], ['schauer', 0.35], ['pause', 0.2]] },
    pause:   { dauer: [12, 40], dichte: [0, 0.1],  wind: [0, 10], tempo: 0.9, nach: [['rieseln', 0.6], ['schauer', 0.3], ['boe', 0.1]] }
  };
  function zustand(name) {
    const z = Z[name];
    wetter.name = name; wetter.bis = wetter.zeit + rnd(z.dauer[0], z.dauer[1]); wetter.dichte = rnd(z.dichte[0], z.dichte[1]); wetter.tempo = z.tempo;
    const richtung = Math.random() < (name === 'boe' ? 0.7 : 0.6) ? wetter.haupt : -wetter.haupt;
    wetter.windZiel = richtung * rnd(z.wind[0], z.wind[1]);
    if (name === 'boe') wetter.letzteBoe = wetter.zeit;
  }
  function naechster() {
    let liste = Z[wetter.name].nach;
    if (wetter.zeit - wetter.letzteBoe < 40) liste = liste.filter(n => n[0] !== 'boe');      // Böen: mindestens 40 s Abstand
    const summe = liste.reduce((s, n) => s + n[1], 0);
    let r = Math.random() * summe;
    for (const n of liste) { if ((r -= n[1]) <= 0) return zustand(n[0]); }
    zustand(liste[0][0]);
  }

  // ---------- Flocken in drei Tiefenebenen ----------
  const EBENE = [   // Radius, Fallgeschwindigkeit px/s, Deckkraft auf dunklem / hellem Grund, Windfaktor
    { r: [0.8, 1.4], v: [16, 26], a: 0.50, ah: 0.62, wind: 0.5 },
    { r: [1.5, 2.4], v: [26, 42], a: 0.75, ah: 0.75, wind: 0.8 },
    { r: [2.6, 4.2], v: [42, 64], a: 0.92, ah: 0.85, wind: 1.1 }
  ];
  let flocken = [], staub = [], funken = [], feuer = [], feuerNaechst = rnd(6, 14);
  function neueFlocke(oben) {
    const z = Math.random(), e = z < 0.5 ? 0 : z < 0.85 ? 1 : 2, E = EBENE[e];
    const f = { e: e, x: rnd(-0.3 * W, 1.3 * W), y: oben ? -8 : rnd(-10, H), r: rnd(E.r[0], E.r[1]), v: rnd(E.v[0], E.v[1]), amp: rnd(6, 14), per: rnd(3, 6), ph: rnd(0, 6.28), rot: rnd(0, 3), vr: rnd(-0.4, 0.4) };
    f.kristall = e === 2 && f.r > 3.3 && Math.random() < 0.6;
    f.gold = PHASE !== 'winter' && e === 2 && Math.random() < (PHASE === 'silvester' ? 1 / 12 : 1 / 20);
    return f;
  }

  // ---------- Kanten: jede Oberkante bekommt ein kleines eigenes Zeichenfeld, das mit ihr scrollt ----------
  let kanten = [], messen = true, menue = null, menueSpur = '';
  function rauschen() { const a = rnd(0, 6), b = rnd(0, 6), d = rnd(0, 6); return i => 0.5 + 0.22 * Math.sin(i * 0.09 + a) + 0.16 * Math.sin(i * 0.23 + b) + 0.12 * Math.sin(i * 0.51 + d); }
  const glatt = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  function huelle(k, i) {      // 0 an den runden Ecken, 1 in der Mitte; rechts bleibt Platz für Neu-Punkt oder Band (k.frei)
    const x = i * SP, a = k.rad * 0.55, b = k.rad + 14, re = k.frei;
    return glatt((x - a) / (b - a)) * glatt((k.w - re - x - a) / (b - a));
  }
  function kantenStandLesen() {
    let s = 0, n = 0;
    for (const k of kanten) { if (!k.h) continue; for (let i = 0; i < k.h.length; i++) { const m = k.max * huelle(k, i); if (m > 1) { s += k.h[i] / m; n++; } } }
    if (n) kantenStand = Math.max(0, Math.min(1, s / n));
  }
  function kantenWeg() { kantenStandLesen(); kanten.forEach(k => { k.cv.width = k.cv.height = 0; k.cv.remove(); if (k.rel) k.elm.classList.remove('w-rel'); }); kanten = []; }
  function kachelnSichtbar(wurzel) { return [...wurzel.querySelectorAll(KACHELN)].filter(e => e.getClientRects().length > 0); }
  function kantenAnlegen(wurzel, alsKarte) {
    kantenWeg();
    const teile = (alsKarte ? [[wurzel, true]] : []).concat(kachelnSichtbar(wurzel).map(e => [e, false]));
    for (const [elm, karte] of teile) {
      const rel = getComputedStyle(elm).position === 'static';
      if (rel) elm.classList.add('w-rel');
      const cv = document.createElement('canvas'); cv.className = 'w-haube'; cv.setAttribute('aria-hidden', 'true');
      const g = cv.getContext('2d'); if (!g) { if (rel) elm.classList.remove('w-rel'); continue; }
      elm.appendChild(cv);
      kanten.push({ elm: elm, cv: cv, g: g, karte: karte, rel: rel, max: 0, h: null, w: 0, rad: 0, neu: true, rect: null, frei: 0, saat: true, diff: 0 });
    }
    kantenMessen();
  }
  function kantenMessen() {
    messen = false;
    for (const k of kanten) {
      const w = k.elm.offsetWidth, max = k.karte ? MAXKARTE : MAXK;
      // was oben rechts über die Kante ragt (roter Neu-Punkt, Band „NEU HIER?“), bleibt frei von Schnee
      let frei = 0;
      for (const kind of k.elm.children) if (kind.matches('.neu-punkt, .intro-badge') && kind.offsetWidth) frei = Math.max(frei, kind.offsetWidth + 6);
      if (frei !== k.frei) { k.frei = frei; if (k.h) { for (let i = 0; i < k.h.length; i++) k.h[i] = Math.min(k.h[i], k.max * huelle(k, i)); k.neu = true; } }
      if (!k.h || k.w !== w || k.max !== max) {
        k.w = w; k.max = max; k.rad = parseFloat(getComputedStyle(k.elm).borderTopLeftRadius) || 0;
        const alt = k.h; k.h = new Float32Array(Math.ceil(w / SP) + 1);
        // neue Breite (Gerät gedreht): das Profil wie beim Boden strecken oder stauchen, die Ecken bleiben rund
        if (alt) for (let i = 0; i < k.h.length; i++) k.h[i] = Math.min(max * huelle(k, i), alt[Math.min(alt.length - 1, Math.round(i * (alt.length - 1) / Math.max(1, k.h.length - 1)))]);
        const oben = max + 4;
        k.cv.style.left = (-k.elm.clientLeft) + 'px'; k.cv.style.top = (-k.elm.clientTop - oben) + 'px';
        k.cv.style.width = w + 'px'; k.cv.style.height = (oben + 4) + 'px';
        k.cv.width = Math.round(w * dpr); k.cv.height = Math.round((oben + 4) * dpr); k.g.setTransform(dpr, 0, 0, dpr, 0, 0); k.neu = true;
      }
      if (k.saat) { k.saat = false; const n = rauschen(); for (let i = 0; i < k.h.length; i++) k.h[i] = Math.min(k.max, k.max * kantenStand * (0.45 + n(i))) * huelle(k, i); k.neu = true; }
      k.rect = k.elm.getBoundingClientRect();
    }
  }
  function ablegen(h, i, menge, max, k) {
    const kern = [0.1, 0.3, 0.6, 1, 0.6, 0.3, 0.1];
    for (let j = -3; j <= 3; j++) {
      const q = i + j; if (q < 0 || q >= h.length) continue;
      const m = max * (k ? huelle(k, q) : 1);
      h[q] = Math.min(m, h[q] + menge * kern[j + 3] * (1 - h[q] / (m + 0.01)));
    }
  }
  function haubeZeichnen(k) {
    const g = k.g, oben = k.max + 4, y0 = oben + 2.5;      // die Unterkante liegt 2,5 px in der Kachel (im Rand, nicht im Inhalt)
    g.clearRect(0, 0, k.w, oben + 4);
    let i = 0;
    const n = k.h.length;
    while (i < n) {                                         // zusammenhängende Stücke einzeln
      while (i < n && k.h[i] <= 0.6) i++;
      const s = i; while (i < n && k.h[i] > 0.6) i++;
      const e = i - 1; if (e - s < 1) continue;
      g.beginPath(); g.moveTo(s * SP - 3, y0);
      g.quadraticCurveTo(s * SP - 3, y0 - k.h[s] - 2, s * SP, y0 - k.h[s] - 2.5);
      for (let j = s; j < e; j++) g.quadraticCurveTo(j * SP, y0 - k.h[j] - 2.5, (j + 0.5) * SP, y0 - (k.h[j] + k.h[j + 1]) / 2 - 2.5);
      g.quadraticCurveTo(e * SP + 3, y0 - k.h[e] - 2, e * SP + 3, y0);
      g.closePath();
      const gr = g.createLinearGradient(0, 0, 0, y0); gr.addColorStop(0, F.schneeO); gr.addColorStop(1, F.schneeU);
      g.fillStyle = gr; g.shadowColor = F.schatten; g.shadowBlur = 3; g.shadowOffsetY = 1; g.fill(); g.shadowColor = 'transparent';
      if (F.kontur && (!k.karte || HELL)) { g.strokeStyle = F.kontur; g.lineWidth = 1; g.stroke(); }
    }
  }

  // ---------- Boden, Schneeschieber (dieselbe Zeichnung wie beim Belohnungs-Schnee), Bodendeko ----------
  const geraet = { aktiv: false, x: 0, vol: 0, zeit: 0, fertig: null };
  const bodenY = x => H - (boden[Math.max(0, Math.min(boden.length - 1, Math.round(x / SP)))] || 0);
  const bodenMittel = () => { let s = 0; for (let i = 0; i < boden.length; i++) s += boden[i]; return s / boden.length; };
  function bodenZeichnen() {
    ctx.beginPath(); ctx.moveTo(-5, H + 5); ctx.lineTo(-5, H - boden[0]);
    for (let j = 0; j < boden.length - 1; j++) ctx.quadraticCurveTo(j * SP, H - boden[j], (j + 0.5) * SP, H - (boden[j] + boden[j + 1]) / 2);
    ctx.lineTo(W + 5, H - boden[boden.length - 1]); ctx.lineTo(W + 5, H + 5); ctx.closePath();
    const gr = ctx.createLinearGradient(0, H - MAXB, 0, H); gr.addColorStop(0, F.schneeO); gr.addColorStop(1, F.schneeU);
    ctx.fillStyle = gr; ctx.fill();                       // ohne Schatten: über die volle Breite in jedem Bild wäre er das Teuerste hier
    ctx.strokeStyle = F.kontur || 'rgba(0,0,0,.28)'; ctx.lineWidth = 1; ctx.stroke();
  }
  function gehaeuse(x, b) {
    ctx.fillStyle = '#e11d48'; ctx.beginPath(); ctx.moveTo(x + 6, b - 14); ctx.lineTo(x + 6, b - 40); ctx.quadraticCurveTo(x + 8, b - 58, x + 40, b - 58);
    ctx.lineTo(x + 96, b - 58); ctx.quadraticCurveTo(x + 118, b - 58, x + 118, b - 36); ctx.lineTo(x + 118, b - 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9f1239'; ctx.fillRect(x + 6, b - 22, 112, 8);
    ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 46, b - 58); ctx.quadraticCurveTo(x + 64, b - 78, x + 84, b - 58); ctx.stroke();
    ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + 90 + i * 7, b - 48); ctx.lineTo(x + 90 + i * 7, b - 30); ctx.stroke(); }
    [x + 28, x + 96].forEach(rx => { ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(rx, b - 10, 10, 0, 6.3); ctx.fill(); ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.arc(rx, b - 10, 3.5, 0, 6.3); ctx.fill(); });
  }
  function schieberZeichnen() {
    const x = geraet.x, b = H - 2, sx = x - 90, zeit = geraet.zeit * 1000;
    const hb = Math.min(110, 14 + Math.sqrt(geraet.vol) * 2.2), hh = Math.min(54, 4 + Math.sqrt(geraet.vol) * 1.25);
    ctx.save(); ctx.translate(0, RUHIG ? 0 : Math.sin(zeit / 55) * 0.6);
    if (geraet.vol > 0) {                                                              // Schneehaufen vor dem Schild
      ctx.fillStyle = F.schneeO; ctx.strokeStyle = F.kontur || 'rgba(59,102,170,.5)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(sx + 4, b + 3); ctx.lineTo(sx + 2, b - hh); ctx.quadraticCurveTo(sx - hb * 0.45, b - hh * 1.02, sx - hb, b + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 8, b - 32); ctx.lineTo(sx + 12, b - 26); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 8, b - 18); ctx.lineTo(sx + 10, b - 8); ctx.stroke();
    ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.moveTo(sx + 14, b); ctx.lineTo(sx + 2, b); ctx.quadraticCurveTo(sx + 10, b - 24, sx - 6, b - 46); ctx.lineTo(sx + 3, b - 48); ctx.quadraticCurveTo(sx + 21, b - 24, sx + 14, b); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#bfdbfe'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx + 5, b - 4); ctx.quadraticCurveTo(sx + 12, b - 24, sx - 2, b - 43); ctx.stroke();
    gehaeuse(x, b);
    const an = Math.floor(zeit / 320) % 2 === 0; ctx.fillStyle = '#374151'; ctx.fillRect(x + 20, b - 62, 14, 4);
    ctx.fillStyle = an ? '#fbbf24' : '#b45309'; ctx.beginPath(); ctx.moveTo(x + 21, b - 62); ctx.quadraticCurveTo(x + 27, b - 76, x + 33, b - 62); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const REST = 1.5;                                        // so viel Schnee bleibt nach Wischen oder Schieber als Film liegen
  function schieberEnde() { if (!geraet.aktiv) return; geraet.aktiv = false; const f = geraet.fertig; geraet.fertig = null; if (typeof f === 'function') f(); }
  function schieberSchritt(dt) {
    geraet.zeit += dt; geraet.x -= (RUHIG ? Math.max(360, W / 2.3) : Math.max(120, W / 7)) * dt;
    const sx = geraet.x - 90;
    for (let i = Math.max(0, Math.ceil(sx / SP)); i < boden.length; i++) if (boden[i] > REST) { geraet.vol += (boden[i] - REST) * SP / 4; boden[i] = REST; }
    if (geraet.x < -270 || geraet.zeit > 60) schieberEnde();
  }
  function stern(x, y, r, farbe) { ctx.fillStyle = farbe; ctx.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, a = i * Math.PI / 5; ctx.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } ctx.closePath(); ctx.fill(); }
  // Tännchen (Weihnachten) bzw. Wunderkerze (Silvester): rechts unten im Schnee
  function taennchen(t) {
    const s = HANDY ? 0.8 : 1, x = W - (HANDY ? 44 : 78), y = bodenY(x) + 3;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#8d5a3b'; ctx.fillRect(-4, -10, 8, 10);
    [[26, -8, -30], [21, -24, -46], [15, -40, -60]].forEach(([b, u, o], i) => {
      ctx.fillStyle = i % 2 ? '#2a8f63' : '#237a55'; ctx.beginPath(); ctx.moveTo(-b, u); ctx.quadraticCurveTo(0, u + 5, b, u); ctx.lineTo(0, o); ctx.closePath(); ctx.fill();
      ctx.fillStyle = F.schneeO; ctx.beginPath(); ctx.moveTo(-b * 0.42, u - (u - o) * 0.52); ctx.lineTo(0, o); ctx.lineTo(b * 0.42, u - (u - o) * 0.52);
      ctx.quadraticCurveTo(b * 0.2, u - (u - o) * 0.40, 0, u - (u - o) * 0.5); ctx.quadraticCurveTo(-b * 0.2, u - (u - o) * 0.40, -b * 0.42, u - (u - o) * 0.52); ctx.fill();
    });
    [[-14, -13, '#ffd166'], [9, -16, '#ef476f'], [-6, -29, '#74c0fc'], [10, -31, '#ffd166'], [-1, -44, '#ef476f']].forEach(([lx, ly, f], i) => {
      const a = RUHIG ? 1 : 0.55 + 0.45 * Math.sin(t * (1.3 + i * 0.17) + i * 2.1);
      ctx.globalAlpha = a; ctx.fillStyle = f; ctx.shadowColor = f; ctx.shadowBlur = 6 * a; ctx.beginPath(); ctx.arc(lx, ly, 2.6, 0, 6.3); ctx.fill();
    });
    ctx.globalAlpha = 1; ctx.shadowColor = 'transparent'; stern(0, -63, 6.5, '#ffc93c');
    ctx.restore();
  }
  let kerzeSaat = -1, kerzeStrahlen = [];
  function wunderkerze(t) {
    const x = W - (HANDY ? 40 : 76), y = bodenY(x) + 4, L = HANDY ? 46 : 58, w = -0.2;
    const ox = x + Math.sin(w) * L, oy = y - Math.cos(w) * L, mx = x + Math.sin(w) * L * 0.55, my = y - Math.cos(w) * L * 0.55;
    ctx.lineCap = 'round'; ctx.strokeStyle = '#9aa0b4'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(mx, my); ctx.stroke();
    ctx.strokeStyle = '#5b5f73'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(ox, oy); ctx.stroke();
    const takt = RUHIG ? 0 : Math.floor(t / 0.09);
    if (takt !== kerzeSaat || !kerzeStrahlen.length) {
      kerzeSaat = takt; kerzeStrahlen = Array.from({ length: 11 }, () => [rnd(0, 6.28), rnd(6, 17)]);
      if (!RUHIG && Math.random() < 0.5 && funken.length < 40) funken.push({ x: ox, y: oy, vx: rnd(-26, 26), vy: rnd(-40, -5), l: rnd(0.5, 0.9) });
    }
    ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 8;
    kerzeStrahlen.forEach(([a, l], i) => { ctx.strokeStyle = i % 3 ? '#ffd166' : '#fff6d6'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(ox + Math.cos(a) * 2, oy + Math.sin(a) * 2); ctx.lineTo(ox + Math.cos(a) * l, oy + Math.sin(a) * l); ctx.stroke(); });
    ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.arc(ox, oy, 2.6, 0, 6.3); ctx.fill(); ctx.shadowColor = 'transparent';
  }
  // Stilles Feuerwerk: nur im freien Rand neben der Karte (am Handy ist dort kein Platz – dann entfällt es)
  function feuerStart(karte) {
    const frei = []; if (karte.left > 130) frei.push([30, karte.left - 40]); if (W - karte.right > 130) frei.push([karte.right + 40, W - 30]);
    if (!frei.length) return;
    const ab = frei[Math.floor(Math.random() * frei.length)], x = rnd(ab[0] + 20, ab[1] - 20), y = rnd(H * 0.18, H * 0.5);
    const farbe = ['#ffd166', '#ff8fab', '#8be9fd', '#ffffff'][Math.floor(rnd(0, 4))], R = rnd(38, 60);
    for (let i = 0; i < 22; i++) { const w = i / 22 * 6.283 + rnd(-0.08, 0.08), v = R * rnd(0.75, 1.05); feuer.push({ x: x, y: y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, l: 1.7, farbe: farbe }); }
  }

  // ---------- Wegwischen: nur zuschauen (passive Listener, nie preventDefault) ----------
  const RADIUS = 20;
  let zLetzt = null;
  function stauben(x, y, dx, dy) {
    if (RUHIG || staub.length > 90) return;
    const n = Math.hypot(dx, dy) || 1;
    staub.push({ x: x, y: y, vx: dx / n * rnd(30, 80) + rnd(-20, 20), vy: -rnd(20, 70), l: rnd(0.45, 0.8), r: rnd(1, 2.4) });
  }
  function wischen(x, y, dx, dy) {
    if (!laeuft || Math.hypot(dx, dy) < 2) return;
    schmutz = true;
    for (const k of kanten) {
      const r = k.rect; if (!r || x < r.left - RADIUS || x > r.right + RADIUS || y < r.top - k.max - RADIUS || y > r.top + RADIUS * 0.7) continue;
      const m = Math.round((x - r.left) / SP);
      for (let i = m - 6; i <= m + 6; i++) {
        if (i < 0 || i >= k.h.length || k.h[i] < 0.5) continue;
        const d = Math.abs(i - m) / 6, weg = k.h[i] * (1 - d * d); k.h[i] -= weg; k.neu = true;
        if (weg > 1 && Math.random() < 0.5) stauben(r.left + i * SP, r.top - 2, dx, dy);
      }
    }
    if (y > H - MAXB - RADIUS) {
      const m = Math.round(x / SP);
      for (let i = m - 6; i <= m + 6; i++) {
        if (i < 0 || i >= boden.length) continue;
        const tiefe = Math.max(REST, (H - y) - RADIUS * 0.2), d = Math.abs(i - m) / 6, ziel = tiefe + (boden[i] - tiefe) * d * d;
        if (boden[i] > ziel + 0.3) { if (Math.random() < 0.5) stauben(i * SP, H - boden[i], dx, dy); boden[i] = Math.max(REST, ziel); }
      }
    }
  }
  const ort = t => { const vs = versatz(window.visualViewport); return [t.clientX - vs[0], t.clientY - vs[1]]; };
  window.addEventListener('mousemove', e => { const p = ort(e); if (zLetzt) wischen(p[0], p[1], p[0] - zLetzt[0], p[1] - zLetzt[1]); zLetzt = p; }, { passive: true });
  window.addEventListener('touchstart', e => { zLetzt = e.touches[0] ? ort(e.touches[0]) : null; }, { passive: true });
  window.addEventListener('touchmove', e => { if (!e.touches[0]) return; const p = ort(e.touches[0]); if (zLetzt) wischen(p[0], p[1], p[0] - zLetzt[0], p[1] - zLetzt[1]); zLetzt = p; }, { passive: true });
  window.addEventListener('touchend', () => { zLetzt = null; }, { passive: true });
  window.addEventListener('scroll', () => { messen = true; if (c && laeuft) groesse(); }, { passive: true, capture: true });      // groesse: Lage nachziehen, falls ein Ereignis des Ausschnitts ausblieb

  // ---------- Schritt und Bild ----------
  function schritt(dt) {
    wetter.zeit += dt;
    const t = wetter.zeit;
    if (!RUHIG) {
      if (t > wetter.bis) naechster();
      if (t > wetter.hauptBis) { wetter.haupt = -wetter.haupt; wetter.hauptBis = t + rnd(180, 360); }
      const ziel = wetter.windZiel + 8 * Math.sin(t / 7) + 5 * Math.sin(t / 2.3 + 1);
      wetter.wind += (ziel - wetter.wind) * Math.min(1, dt / 2.5);
      // Nachschub oben: Zielzahl / mittlere Lebensdauer. Flocken werden nie gelöscht – die Dichte ändert sich als Front von oben.
      const zielN = Math.min(DECKEL, wetter.dichte * EINHEIT());
      let neu = zielN / (H / 34) * dt; if (flocken.length < zielN * 0.5 && wetter.name === 'boe') neu *= 2.5;
      while (neu > 0 && flocken.length < DECKEL) { if (neu >= 1 || Math.random() < neu) flocken.push(neueFlocke(true)); neu--; }
      for (let n = flocken.length - 1; n >= 0; n--) {
        const f = flocken[n], E = EBENE[f.e], y0 = f.y;
        f.y += f.v * wetter.tempo * dt;
        f.x += (wetter.wind * E.wind + Math.cos(t * 6.283 / f.per + f.ph) * f.amp * 6.283 / f.per) * dt;
        f.rot += f.vr * dt;
        if (f.x < -0.3 * W) f.x += 1.6 * W; else if (f.x > 1.3 * W) f.x -= 1.6 * W;
        let weg = false;
        for (const k of kanten) {          // Landung auf einer Oberkante: Karte alle Ebenen, Kacheln nur mittel und nah
          const r = k.rect; if (!r || (!k.karte && f.e === 0) || r.top < 0 || r.top > H) continue;
          if (y0 < r.top && f.y >= r.top && f.x > r.left + k.rad * 0.6 && f.x < r.right - k.rad * 0.6 && Math.random() < (k.karte ? 0.35 : 0.5)) {
            ablegen(k.h, Math.round((f.x - r.left) / SP), 0.35 + f.r * 0.12, k.max, k); k.neu = true; weg = true; break;
          }
        }
        if (!weg && f.y >= bodenY(f.x) - 1) { if (f.x > 0 && f.x < W) ablegen(boden, Math.round(f.x / SP), 0.3 + f.r * 0.12, MAXB); weg = true; }
        if (weg) { flocken[n] = flocken[flocken.length - 1]; flocken.pop(); }
      }
      // Grundwachstum (statistisch) und Verwehen in der Böe
      const wachs = 0.06 * wetter.dichte * dt, weht = Math.abs(wetter.wind) > 55 ? 0.25 * dt : 0;
      if (wachs + weht > 0) {
        for (const k of kanten) {
          let d = false;
          for (let i = 0; i < k.h.length; i++) {
            const m = k.max * huelle(k, i); if (m < 0.5) continue;
            const v = k.h[i] + wachs * (1 - k.h[i] / m) - (k.h[i] > m * 0.5 ? weht : 0);
            if (Math.abs(v - k.h[i]) > 1e-4) { k.h[i] = Math.max(0, Math.min(m, v)); d = true; }
          }
          if (d && (k.diff += wachs + weht) > 0.25) { k.diff = 0; k.neu = true; }      // erst neu zeichnen, wenn man es sähe
          if (weht && k.rect && Math.random() < dt * 3 && staub.length < 90) {
            const i = Math.floor(rnd(0, k.h.length));
            if (k.h[i] > k.max * 0.5) staub.push({ x: k.rect.left + i * SP, y: k.rect.top - k.h[i], vx: wetter.wind * 1.2, vy: -rnd(4, 18), l: rnd(0.5, 0.9), r: rnd(0.8, 1.8) });
          }
        }
        for (let i = 0; i < boden.length; i++) boden[i] += wachs * 1.6 * (1 - boden[i] / MAXB);
      }
      if (PHASE === 'silvester' && (feuerNaechst -= dt) < 0) { const karte = kanten.find(k => k.karte); if (karte && karte.rect) feuerStart(karte.rect); feuerNaechst = rnd(18, 40); }
    }
    // steile Stufen am Boden sacken nach (Wischkanten)
    for (let i = 1; i < boden.length - 1; i++) { const m = (boden[i - 1] + boden[i + 1]) / 2; if (Math.abs(boden[i] - m) > 2.2) boden[i] += (m - boden[i]) * Math.min(1, dt * 4); }
    if (geraet.aktiv) schieberSchritt(dt);
    for (const s of staub) { s.l -= dt; s.vy += 160 * dt; s.x += s.vx * dt; s.y += s.vy * dt; } staub = staub.filter(s => s.l > 0);
    for (const s of funken) { s.l -= dt; s.vy += 120 * dt; s.x += s.vx * dt; s.y += s.vy * dt; } funken = funken.filter(s => s.l > 0);
    for (const s of feuer) { s.l -= dt; s.vx *= 1 - 1.6 * dt; s.vy = s.vy * (1 - 1.6 * dt) + 14 * dt; s.x += s.vx * dt; s.y += s.vy * dt; } feuer = feuer.filter(s => s.l > 0);
  }
  function arme(r) { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5); ctx.lineTo(-Math.cos(a) * r * 1.5, -Math.sin(a) * r * 1.5); ctx.stroke(); } }
  let haubenTakt = 0;
  const imBild = k => !!k.rect && k.rect.top > -40 && k.rect.top < H + 40;
  function zeichnen(jetzt) {
    ctx.clearRect(0, 0, W, H);
    const karte = kanten.find(k => k.karte), kr = karte && karte.rect, t = wetter.zeit;
    ctx.lineCap = 'round';
    for (const s of feuer) { ctx.globalAlpha = Math.min(0.85, s.l * 0.7); ctx.strokeStyle = s.farbe; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.12, s.y - s.vy * 0.12); ctx.stroke(); }
    for (const f of flocken) {
      const E = EBENE[f.e], hell = HELL || (!NACHT && kr && f.x > kr.left && f.x < kr.right && f.y > kr.top && f.y < kr.bottom);
      if (f.gold) { ctx.globalAlpha = hell ? 0.8 : 0.95; stern(f.x, f.y, f.r * 1.25, PHASE === 'silvester' && f.r > 3.4 ? '#ff8fab' : '#ffc93c'); continue; }
      ctx.globalAlpha = hell ? E.ah : E.a;
      if (f.kristall) {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
        if (hell) { ctx.strokeStyle = 'rgba(84,118,198,.8)'; ctx.lineWidth = 2.4; arme(f.r); }
        ctx.strokeStyle = hell ? 'rgb(214,230,255)' : 'rgb(255,255,255)'; ctx.lineWidth = 1.2; arme(f.r); ctx.restore();
      } else {
        ctx.fillStyle = 'rgb(' + (hell ? FH.flocke : F.flocke) + ')'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.3); ctx.fill();
        if (hell && f.e > 1) { ctx.strokeStyle = FH.rand; ctx.lineWidth = 0.8; ctx.stroke(); }
      }
    }
    ctx.globalAlpha = 1;
    if (PHASE === 'weihnachten') taennchen(t); else if (PHASE === 'silvester') wunderkerze(t);
    bodenZeichnen();
    if (geraet.aktiv) schieberZeichnen();
    for (const s of staub) { ctx.globalAlpha = Math.min(1, s.l * 2) * 0.85; ctx.fillStyle = NACHT ? '#fff' : '#eaf1ff'; ctx.strokeStyle = 'rgba(104,134,196,.5)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.3); ctx.fill(); if (!NACHT) ctx.stroke(); }
    for (const s of funken) { ctx.globalAlpha = Math.min(1, s.l * 2); ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(s.x, s.y, 1.2, 0, 6.3); ctx.fill(); }
    ctx.globalAlpha = 1;
    const takt = jetzt - haubenTakt > 200; if (takt) haubenTakt = jetzt;
    // höchstens fünfmal je Sekunde – außer eine Haube kommt zum ersten Mal ins Bild, die soll nicht nachklappen
    for (const k of kanten) if (k.neu && imBild(k) && (takt || !k.gemalt)) { haubeZeichnen(k); k.neu = false; k.gemalt = true; }
  }

  // ---------- An und aus: nur solange ein Menü zu sehen ist ----------
  let laeuft = false, zuletzt = 0, gestartet = false, lahm = 0, lahmSeit = 0, bilder = 0, rafId = 0, schmutz = true, abstand = 0, kantenLage = '', warRaeumbar = null;
  const MERK = 'paukiWinter';
  function merken() {
    if (!gestartet) return;
    kantenStandLesen();
    try { sessionStorage.setItem(MERK, JSON.stringify({ b: Math.min(1, bodenMittel() / MAXB), k: kantenStand, t: auftaktUm })); } catch (e) { }
  }
  let auftaktUm = 0;
  function erststart() {
    gestartet = true;
    let alt = null;
    try { alt = JSON.parse(sessionStorage.getItem(MERK) || 'null'); } catch (e) { }
    const frisch = alt && typeof alt === 'object' && Date.now() - alt.t < 10 * 60000 && Date.now() >= alt.t;
    if (frisch && !RUHIG) {                // gerade erst da gewesen (z. B. zurück aus einer Übung): kein neuer Auftakt, der Schnee liegt wie vorher
      if (alt.b >= 0 && alt.b <= 1) bodenStand = alt.b;
      if (alt.k >= 0 && alt.k <= 1) kantenStand = alt.k;
      auftaktUm = alt.t;
    } else auftaktUm = Date.now();
    if (!feldAnlegen()) return false;
    if (RUHIG) { zustand('pause'); wetter.bis = 1e12; wetter.dichte = 0; return true; }
    zustand(frisch ? 'rieseln' : 'auftakt');
    const n = Math.min(DECKEL, wetter.dichte * EINHEIT()) * (frisch ? 1 : 0.7);
    for (let i = 0; i < n; i++) { const f = neueFlocke(false); if (!frisch) f.y = rnd(-H * 0.6, H * 0.55); flocken.push(f); }
    return true;
  }
  function bild(jetzt) {
    if (!laeuft) return;
    try {
      const roh = (jetzt - zuletzt) / 1000, dt = Math.min(0.05, Math.max(0, roh)); zuletzt = jetzt;
      if (messen) { kantenMessen(); const lage = kanten.map(k => k.rect ? Math.round(k.rect.left) + ',' + Math.round(k.rect.top) + ',' + k.w : '').join(';'); if (lage !== kantenLage) { kantenLage = lage; schmutz = true; } }
      // Ohne Bewegung (reduced motion) steht das Bild: nur zeichnen, wenn gewischt wurde oder der Schieber fährt
      if (!RUHIG || schmutz || geraet.aktiv || kanten.some(k => k.neu && imBild(k))) {
        schmutz = false;
        const vor = performance.now();
        schritt(dt); zeichnen(jetzt);
        // Notbremse für langsame Geräte: Kostet ein Bild zwei Sekunden lang im Mittel über 10 ms Rechenzeit → halb so viele
        // Flocken. Gemessen wird die Arbeit, nicht der Bildabstand (iOS im Stromsparmodus zeigt ohnehin nur 30 Bilder).
        // Dazu der Bildabstand, aber erst ab 45 ms: Das Rastern kostet auf schwachen Geräten mehr als das Rechnen.
        lahm += performance.now() - vor; abstand += roh; bilder++;
        if (jetzt - lahmSeit > 2000) { const zaeh = bilder > 10 && (lahm / bilder > 4 || (!RUHIG && abstand / bilder > 0.045 && abstand / bilder < 0.2)); abstand = 0; if (zaeh && bremse > 0.3) { bremse /= 2; DECKEL = Math.round((HANDY ? 180 : 280) * bremse); } lahm = 0; bilder = 0; lahmSeit = jetzt; }
      }
    } catch (e) { aus(); kaputt = true; return; }
    rafId = requestAnimationFrame(bild);
  }
  let kaputt = false;
  function an(wurzel, alsKarte, spur) {
    if (kaputt) return;
    if (!gestartet && !erststart()) { kaputt = true; return; }
    grundLesen();
    const lose = kanten.some(k => !k.cv.isConnected || !k.elm.isConnected);      // die Seite hat Kacheln neu gebaut
    if (menue !== wurzel || menueSpur !== spur || lose) { menue = wurzel; menueSpur = spur; kantenAnlegen(wurzel, alsKarte && !HELL); schmutz = true; }
    else messen = true;
    if (laeuft) return;
    laeuft = true; c.style.display = ''; schmutz = true;
    zuletzt = performance.now(); lahm = 0; bilder = 0; lahmSeit = zuletzt;
    cancelAnimationFrame(rafId); rafId = requestAnimationFrame(bild);
    knoepfeMelden();
  }
  function aus() {
    if (!laeuft) return;
    laeuft = false; cancelAnimationFrame(rafId); schieberEnde(); merken();
    kantenWeg(); menue = null; menueSpur = '';
    staub = []; funken = []; feuer = []; zLetzt = null;
    if (c) { ctx.clearRect(0, 0, W, H); c.style.display = 'none'; }
    knoepfeMelden();
  }
  // der ❄️-Knopf sagt im Menü etwas anderes als in der Übung
  function knoepfeMelden() { try { if (window.Gimmicks && !window.Gimmicks.laeuft()) window.Gimmicks.auffrischen(); } catch (e) { } }
  function abgleich() { try { abgleichen(); } catch (e) { aus(); kaputt = true; } }
  function abgleichen() {
    paukiSchmuck();
    if (document.hidden || kaputt) return;
    if (c && laeuft) groesse();      // heilt sich selbst: Lage und Größe alle 350 ms nachprüfen
    // weggewischt oder nachgewachsen: Der ❄️-Knopf sagt wieder das Richtige
    const rb = !!(laeuft && window.PaukiWinter && window.PaukiWinter.raeumbar());
    if (rb !== warRaeumbar && !(window.Gimmicks && window.Gimmicks.laeuft())) { warRaeumbar = rb; knoepfeMelden(); }
    let wurzel = null, alsKarte = false;
    const start = document.getElementById('paukiStart');
    if (!(start && !start.hidden && start.getClientRects().length)) {     // die Startanimation liegt noch über allem
      if (IMMER) wurzel = document.querySelector('main') || document.body;
      else { wurzel = MENUES.map(id => document.getElementById(id)).find(e => e && e.style.display !== 'none' && e.getClientRects().length > 0) || null; alsKarte = true; }
    }
    if (!wurzel) return aus();
    an(wurzel, alsKarte, (wurzel.id || 'seite') + ':' + kachelnSichtbar(wurzel).length);
  }
  function los() { abgleich(); setInterval(abgleich, 350); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
  window.addEventListener('pagehide', merken);
  document.addEventListener('visibilitychange', () => { if (document.hidden) merken(); else zuletzt = performance.now(); });

  window.PaukiWinter = {
    phase: PHASE,
    laeuft: () => laeuft,
    // Liegt im Menü genug Schnee, dass sich der Schneeschieber lohnt?
    raeumbar: () => laeuft && !geraet.aktiv && bodenMittel() >= (HANDY ? 4 : 6),
    // Schneeschieber durch den liegenden Schnee schicken; fertig() kommt, wenn er durch ist (oder das Menü verlassen wird)
    schieber: fertig => {
      if (!laeuft || geraet.aktiv) return false;
      geraet.aktiv = true; geraet.x = W + 150; geraet.vol = 0; geraet.zeit = 0; geraet.fertig = fertig || null;
      return true;
    },
    stand: () => ({ wetter: wetter.name, flocken: flocken.length, boden: bodenMittel(), kanten: kanten.length, wind: wetter.wind, nacht: NACHT, hell: HELL }),
    wetter: name => { if (Z[name] && gestartet && !RUHIG) zustand(name); }
  };
})();

/* ---------------------------------------------------------------------
   Pauki zwinkert: wenn die Maus über eine Pauki-Eule fährt und bei jedem Tipp auf eine Kachel.
   Gilt auf allen Seiten, in jeder Betriebsart. Die Eule (svg.pk-e) ist überall dieselbe Zeichnung:
   rechtes Auge = die zwei Kreise mit cx=130. Beim ersten Zwinkern bekommt jede Eule einen Lidstrich
   (der gleiche Bogen wie in der Startanimation), das rechte Auge wird dafür kurz ausgeblendet.
   --------------------------------------------------------------------- */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const KACHEL = '.lang-card, .module-card, .set-card, .tile';
  const KEINE_KACHEL = '.tile[data-otile], .tile[data-oplaced], .tile[data-spell-tile], .ghost-tile';   // Wort- und Buchstaben-Bausteine in klassenarbeit.html
  const EULE_ORT = 'a.pauki, .pauki-oben, .pauki-neben, .pauki-kopf';
  const st = document.createElement('style');
  st.textContent =
    'svg.pk-e .pk-zw{opacity:0}' +
    'svg.pk-e.zwinkert .pk-ra{opacity:0}' +
    'svg.pk-e.zwinkert .pk-zw{opacity:1}';
  document.head.appendChild(st);

  function vorbereiten(svg) {
    if (svg.querySelector('.pk-zw')) return;
    svg.querySelectorAll('circle[cx="130"]').forEach(c => c.classList.add('pk-ra'));
    const lid = document.createElementNS(NS, 'path');
    lid.setAttribute('class', 'pk-zw');
    lid.setAttribute('d', 'M106 104 Q130 80 154 104');
    lid.setAttribute('fill', 'none');
    lid.setAttribute('stroke', '#1B2470');
    lid.setAttribute('stroke-width', '8');
    lid.setAttribute('stroke-linecap', 'round');
    svg.appendChild(lid);
  }
  function zwinkern(eulen) {
    eulen.forEach(svg => {
      if (svg.classList.contains('zwinkert')) return;
      vorbereiten(svg);
      svg.classList.add('zwinkert');
      setTimeout(() => svg.classList.remove('zwinkert'), 380);
    });
  }
  const sichtbar = svg => svg.getClientRects().length > 0;

  // Maus über einer Eule (nicht bei jeder Bewegung darin – nur beim Hineinfahren)
  document.addEventListener('mouseover', e => {
    // nur über der Zeichnung selbst (Eule oder Schriftzug) – die Überschrift der Startseite ist viel breiter
    const bild = e.target.closest && e.target.closest('svg');
    const ort = bild && bild.closest(EULE_ORT);
    if (!ort || (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('svg') && ort.contains(e.relatedTarget))) return;
    zwinkern([...ort.querySelectorAll('svg.pk-e')]);
  });
  // Tipp auf eine Kachel: alle sichtbaren Eulen zwinkern (die Seite wechselt oft gleich – die Eule oben bleibt)
  document.addEventListener('click', e => {
    const k = e.target.closest && e.target.closest(KACHEL);
    if (!k || k.matches(KEINE_KACHEL)) return;
    requestAnimationFrame(() => zwinkern([...document.querySelectorAll('svg.pk-e')].filter(sichtbar)));
  }, true);
  window.paukiZwinkern = () => zwinkern([...document.querySelectorAll('svg.pk-e')].filter(sichtbar));
})();

/* ============================================================================
   NAMENS-UMFRAGE: „Wie soll Pauki heißen?“
   ============================================================================
   Nur im Haupttrainer (data-gim="haupt") und nur, solange das Startmenü zu sehen ist. Breit (ab 1260 px) steht der
   Kasten rechts neben der Seite – das Gegenstück zur Liste „Gerade da“ links. Schmal klappt er über einen runden
   Knopf unten rechts auf; beim allerersten Mal von selbst.
   Kinder schlagen einen Namen vor (dazu, wenn sie mögen, eine Zeile „Warum?“) und tippen an, was ihnen gefällt.
   Daraus wird eine Namenswolke: je mehr Stimmen, desto größer. Ein neuer Vorschlag ist erst nur für das eigene Gerät
   sichtbar („wartet auf Freigabe“); freigegeben wird auf namen-admin.html. Server: Route /namen des Workers
   (worker/src/worker.js). Antwortet er nicht oder kennt er die Route noch nicht, erscheint gar nichts.
   Die beiden Eingabefelder tragen data-vorschlag-ok: Die Sperre „selbst tippen“ aus index.html (keine
   Tastatur-Vorschläge, kein Einfügen) gilt für Vokabeln, nicht für Namensideen.
   Speicher: namenGesehen (die Erklärung wurde schon einmal gezeigt), namenGeraeteId (eigene Zufalls-Kennung nur für die
   Umfrage – bewusst nicht vokabelGeraeteId: Die steht in der Antwort der Anwesenheitsliste und wäre für alle lesbar). */
(function () {
  'use strict';
  const skript = document.currentScript;
  if (!skript || skript.dataset.gim !== 'haupt' || !window.fetch) return;
  const API = 'https://bertha-presence.marcator.workers.dev/namen', GERAET_KEY = 'namenGeraeteId', GESEHEN_KEY = 'namenGesehen';
  const lesen = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const schreiben = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const schmal = () => window.matchMedia && window.matchMedia('(max-width: 1259px)').matches;
  function geraet() {
    let id = lesen(GERAET_KEY);
    if (!/^[A-Za-z0-9_-]{8,40}$/.test(id)) { id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36); schreiben(GERAET_KEY, id); }
    return id;
  }

  const css = document.createElement('style');
  css.textContent = `
.gim-namen{display:none;position:fixed;right:16px;top:max(84px,calc(50% - 290px));width:210px;max-height:calc(100vh - max(84px,calc(50vh - 290px)) - 16px);overflow-y:auto;z-index:50;background:rgba(255,255,255,.96);color:#333;border-radius:18px;padding:14px 14px 12px;
  box-shadow:0 10px 30px rgba(0,0,0,.22);font-family:Verdana,system-ui,sans-serif;font-size:14px;line-height:1.4;text-align:center}
.gim-namen.an{display:block}
.gim-namen h6{margin:0 0 6px;font-size:15px;font-weight:700;color:#4c3fb5}
.gim-namen .erkl{margin:0 0 10px;font-size:12.5px;color:#555;overflow-wrap:anywhere}
.gim-namen form{display:grid;gap:6px;margin:0 0 8px}
.gim-namen input{font:inherit;font-size:16px;width:100%;box-sizing:border-box;padding:7px 9px;border:1.5px solid #d0d3e2;border-radius:10px;background:#fff;color:#222}
.gim-namen input.warum::placeholder{font-size:13px}
.gim-namen button.los{font:inherit;font-weight:700;border:0;border-radius:10px;padding:8px 10px;min-height:40px;background:linear-gradient(135deg,#667eea,#764ba2);color:#fff;cursor:pointer}
.gim-namen button.los:disabled{opacity:.5;cursor:default}
.gim-namen .hinweis{margin:6px 0 8px;font-size:11.5px;color:#6b6f85}
.gim-namen .meldung{margin:0 0 8px;font-size:12px;color:#1b7f4b;min-height:0}
.gim-namen .meldung.fehl{color:#b3372e}
.gim-namen .meldung:empty{display:none}
.gim-namen .wolke{display:flex;flex-wrap:wrap;gap:6px 8px;justify-content:center;align-items:center;padding:4px 0}
.gim-namen .wolke:empty::before{content:"Noch kein Name da – mach den Anfang!";font-size:12px;color:#8a8a9e}
.gim-namen .nw{font:inherit;line-height:1.15;border:1.5px solid transparent;border-radius:999px;padding:3px 9px;background:#eef0fb;color:#3a3f6b;cursor:pointer;font-weight:700;max-width:100%;overflow-wrap:anywhere;min-height:30px}
.gim-namen .nw.ich{background:linear-gradient(135deg,#ffd54f,#ffb74d);color:#4a3200;border-color:#ffb300}
.gim-namen .nw.wartet{background:#fff;border:1.5px dashed #9a9fb8;color:#6b6f85;font-weight:400}
.gim-namen .nw sup{font-size:10px;font-weight:400;margin-left:3px;opacity:.75}
.gim-namen .warumzeile{margin:8px 0 0;padding-top:8px;border-top:1px solid #ececf2;font-size:12px;color:#555;text-align:left;overflow-wrap:anywhere}
.gim-namen .warumzeile:empty{display:none}
.gim-namen .zu{display:none;margin:8px auto 0;padding:4px 8px;border:0;background:none;font:inherit;font-size:12px;color:#6b6f85;text-decoration:underline;cursor:pointer;min-height:32px}
.gim-nk{display:none;position:fixed;right:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:21;width:52px;height:52px;border-radius:50%;border:0;cursor:pointer;font-size:24px;line-height:1;
  background:linear-gradient(135deg,#667eea,#764ba2);box-shadow:0 4px 14px rgba(0,0,0,.3)}
.gim-nk .neu{position:absolute;top:-2px;right:-2px;width:14px;height:14px;border-radius:50%;background:#ff3b30;border:2px solid #fff;display:none}
.gim-nk.frisch .neu{display:block}
@media (max-width:1259px){
  .gim-namen.an{display:none}
  .gim-namen.an.offen{display:block;top:auto;bottom:calc(76px + env(safe-area-inset-bottom,0px));right:12px;width:min(320px,calc(100vw - 24px));max-height:min(70vh,560px);z-index:60}
  .gim-namen .zu{display:block}
  .gim-nk.an{display:block}
}
body.april-dark .gim-namen{background:rgba(27,29,46,.97);color:#e8eaf6}
body.april-dark .gim-namen h6{color:#b9b3ff}
body.april-dark .gim-namen .erkl,body.april-dark .gim-namen .warumzeile{color:#c5c9e0}
body.april-dark .gim-namen input{background:#12141f;color:#e8eaf6;border-color:#3b3f5c}
body.april-dark .gim-namen .nw:not(.ich):not(.wartet){background:#2d3142;color:#dfe2ff}
body.april-dark .gim-namen .hinweis,body.april-dark .gim-namen .zu{color:#a9aec8}
body.april-dark .gim-namen .meldung{color:#7be495}
body.april-dark .gim-namen .meldung.fehl{color:#ff9d94}
body.april-dark .gim-namen .nw.wartet{background:transparent;color:#9aa0b4;border-color:#4a4f6a}
body.april-dark .gim-namen .warumzeile{border-top-color:#33374f}
@media print{.gim-namen,.gim-nk{display:none!important}}`;
  document.head.appendChild(css);

  let box = null, knopf = null, liste = null, offen = false, gewaehlt = '', uhr = 0, beschaeftigt = false, offeneStimmen = 0, kette = Promise.resolve();
  const gesehen = () => lesen(GESEHEN_KEY) === '1';
  const merkeGesehen = () => { if (!gesehen()) { schreiben(GESEHEN_KEY, '1'); if (knopf) knopf.classList.remove('frisch'); } };

  async function ruf(daten) {
    const ctl = window.AbortController ? new AbortController() : null, t = setTimeout(() => { if (ctl) ctl.abort(); }, 8000);
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ id: geraet() }, daten)), signal: ctl ? ctl.signal : undefined });
      const d = await r.json().catch(() => ({}));
      const namen = Array.isArray(d.namen) ? d.namen.filter(x => x && typeof x.name === 'string') : null;      // nur brauchbare Einträge
      return { ok: r.ok && !!namen, fehler: d.fehler || (r.ok ? '' : 'netz'), namen: namen, schonDa: d.schonDa === true };
    } catch (e) { return { ok: false, fehler: 'netz', namen: null }; } finally { clearTimeout(t); }
  }

  function bauen() {
    knopf = document.createElement('button'); knopf.type = 'button'; knopf.className = 'gim-nk' + (gesehen() ? '' : ' frisch');
    knopf.setAttribute('aria-label', 'Umfrage: Wie soll Pauki heißen?'); knopf.innerHTML = '🏷️<span class="neu"></span>';
    box = document.createElement('div'); box.className = 'gim-namen'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Umfrage: Wie soll Pauki heißen?');
    box.innerHTML = `<h6>Wie soll Pauki heißen?</h6>
      <p class="erkl">Den Namen <b>Pauki</b> gibt es leider schon. Darum denken wir uns zusammen einen neuen, kurzen Namen aus. Was fällt dir ein?</p>
      <form><input class="name" type="text" data-vorschlag-ok maxlength="15" placeholder="Dein Vorschlag" aria-label="Dein Namensvorschlag" autocomplete="off" autocapitalize="words" spellcheck="false">
        <input class="warum" type="text" data-vorschlag-ok maxlength="90" placeholder="Warum? (wenn du magst)" aria-label="Warum dieser Name? (freiwillig)" autocomplete="off">
        <button class="los" type="submit">Vorschlagen</button></form>
      <p class="meldung" role="status"></p>
      <p class="hinweis">Tippe auf die Namen, die dir gefallen. Je mehr Stimmen, desto größer.</p>
      <div class="wolke"></div><p class="warumzeile" aria-live="polite"></p>
      <button type="button" class="zu">schließen</button>`;
    document.body.appendChild(box); document.body.appendChild(knopf);
    knopf.onclick = () => { offen = !offen; merkeGesehen(); sicht(); if (offen) holen(); };
    box.querySelector('.zu').onclick = () => { offen = false; merkeGesehen(); sicht(); };      // auch wer nur schließt, hat sie gesehen
    box.querySelector('form').onsubmit = async e => {
      e.preventDefault(); if (beschaeftigt) return;
      const n = box.querySelector('input.name'), w = box.querySelector('input.warum'), name = n.value.replace(/\s+/g, ' ').trim();
      if (!/^[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß' -]{1,13}[A-Za-zÄÖÜäöüß]$/.test(name)) return melde(NUR, true);
      beschaeftigt = true; box.querySelector('.los').disabled = true; merkeGesehen();
      const a = await ruf({ aktion: 'vorschlag', name: name, warum: w.value });
      beschaeftigt = false; box.querySelector('.los').disabled = false;
      if (a.ok) { const neu = a.namen.find(x => x.name.toLowerCase() === name.toLowerCase()); n.value = ''; w.value = ''; liste = a.namen; gewaehlt = neu ? neu.name : ''; malen();
        melde(a.schonDa ? 'Den Namen hat schon jemand vorgeschlagen. Probier einen anderen!' : neu && neu.wartet ? 'Danke! Dein Vorschlag wartet auf Freigabe – dann sehen ihn alle.' : 'Den Namen gab es schon – deine Stimme zählt jetzt dafür.'); }
      else melde(a.fehler === 'genug' ? 'Du hast schon sechs Namen vorgeschlagen – stimm jetzt ab!' : a.fehler === 'name' ? NUR : a.fehler === 'voll' ? 'Es warten schon sehr viele Vorschläge – stimm jetzt ab!' : a.fehler === 'pause' ? PAUSE : 'Das hat gerade nicht geklappt. Versuch es gleich noch einmal.', true);
    };
    box.querySelector('.wolke').onclick = e => {
      const b = e.target.closest && e.target.closest('.nw'); if (!b) return;
      const eintrag = (liste || []).find(x => x.name === b.dataset.n); if (!eintrag) return;
      merkeGesehen(); gewaehlt = eintrag.name; melde('');
      // gleich zeigen, dann den Server fragen. Schnelle Tipps laufen der Reihe nach; erst die letzte Antwort ersetzt die Liste.
      const an = !eintrag.ich; eintrag.ich = an; eintrag.stimmen += an ? 1 : -1; malen();
      offeneStimmen++;
      kette = kette.then(() => ruf({ aktion: 'stimme', name: eintrag.name, an: an })).then(a => {
        offeneStimmen = Math.max(0, offeneStimmen - 1);
        if (a.ok) { if (!offeneStimmen) { liste = a.namen; malen(); } return; }
        // nicht angekommen: die vorschnelle Anzeige zurücknehmen und es sagen
        const x = (liste || []).find(y => y.name === eintrag.name);
        if (x && x.ich === an) { x.ich = !an; x.stimmen += an ? -1 : 1; malen(); }
        melde(a.fehler === 'pause' ? PAUSE : 'Deine Stimme ist gerade nicht angekommen. Versuch es gleich noch einmal.', true);
        if (!offeneStimmen) holen();
      }).catch(() => { offeneStimmen = 0; });      // was auch schiefgeht: Die Kette läuft weiter
    };
    window.addEventListener('resize', sicht);
    // Tipp daneben schließt – aber nicht der Tipp auf einen Namen, dessen Knopf beim Neuzeichnen gerade ersetzt wurde
    document.addEventListener('click', e => { if (offen && schmal() && document.contains(e.target) && !e.target.closest('.gim-namen') && !e.target.closest('.gim-nk')) { offen = false; merkeGesehen(); sicht(); } });
  }
  const NUR = 'Nur Buchstaben von a bis z (auch ä, ö, ü, ß), 3 bis 15 Zeichen.', PAUSE = 'Für heute ist hier Pause – morgen geht es weiter.';
  function melde(text, fehl) { const m = box.querySelector('.meldung'); m.textContent = text || ''; m.classList.toggle('fehl', !!fehl); }
  function malen() {
    if (!box || !liste) return;
    const st = liste.map(x => x.stimmen), min = Math.min.apply(null, st.concat([0])), max = Math.max.apply(null, st.concat([1]));
    // Reihenfolge fürs Auge mischen (immer gleich je Name), damit nicht alle großen oben stehen
    const wert = n => { let h = 7; for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 9973; return h; };
    const wolke = box.querySelector('.wolke'), fokus = document.activeElement && wolke.contains(document.activeElement) ? document.activeElement.dataset.n : null;
    wolke.innerHTML = liste.slice().sort((a, b) => wert(a.name) - wert(b.name)).map(x => {
      const gr = Math.round(13 + 15 * (max > min ? (x.stimmen - min) / (max - min) : 0));
      return `<button type="button" class="nw${x.ich ? ' ich' : ''}${x.wartet ? ' wartet' : ''}" data-n="${esc(x.name)}" style="font-size:${gr}px" aria-pressed="${x.ich ? 'true' : 'false'}" aria-label="${esc(x.name + ', ' + (x.wartet ? 'wartet auf Freigabe' : Number(x.stimmen) + (x.stimmen === 1 ? ' Stimme' : ' Stimmen')))}" title="${esc(x.wartet ? 'wartet auf Freigabe' : Number(x.stimmen) + (x.stimmen === 1 ? ' Stimme' : ' Stimmen'))}">${esc(x.name)}<sup aria-hidden="true">${x.wartet ? '⏳' : Number(x.stimmen)}</sup></button>`;
    }).join('');
    // Tastatur: der Fokus bleibt auf dem Namen, auf dem er war
    if (fokus) { const b = Array.prototype.find.call(wolke.querySelectorAll('.nw'), x => x.dataset.n === fokus); if (b) b.focus({ preventScroll: true }); }
    const g = liste.find(x => x.name === gewaehlt);
    box.querySelector('.warumzeile').innerHTML = g ? `<b>${esc(g.name)}</b>${g.warum ? ' – ' + esc(g.warum) : ''}${g.wartet ? ' <i>(wartet auf Freigabe)</i>' : ''}` : '';
  }
  async function holen() {
    const a = await ruf({ aktion: 'liste' });
    if (!a.ok) { if (!liste) aus(); return false; }      // Server kennt die Umfrage (noch) nicht: nichts zeigen
    if (!beschaeftigt && !offeneStimmen) { liste = a.namen; malen(); }
    return true;
  }
  let aktiv = false, bereit = false;
  function aus() { bereit = false; if (box) { box.classList.remove('an', 'offen'); knopf.classList.remove('an'); } }
  function sicht() {
    if (!box) return;
    const zeigen = aktiv && bereit;
    box.classList.toggle('an', zeigen); knopf.classList.toggle('an', zeigen);
    box.classList.toggle('offen', zeigen && offen);
    knopf.setAttribute('aria-expanded', offen ? 'true' : 'false');
  }
  // Nur im Startmenü, nicht während Startanimation, „Was ist neu?“ oder Namensfrage
  function imMenue() {
    const sichtbar = id => { const e = document.getElementById(id); return !!e && e.style.display !== 'none' && e.getClientRects().length > 0; };
    return sichtbar('languageSelection') && !sichtbar('paukiStart') && !sichtbar('changelogSplash') && !sichtbar('nameSplash');
  }
  let gestartet = false;
  async function abgleich() {
    const soll = imMenue() && !document.hidden;
    if (soll && !gestartet) {
      gestartet = true; if (!box) bauen();
      bereit = await holen();
      if (bereit && !gesehen() && schmal()) { offen = true; }      // beim allerersten Mal klappt die Umfrage am Handy von selbst auf
      clearInterval(uhr); uhr = setInterval(() => { if (aktiv && bereit && !document.hidden && (!schmal() || offen)) holen(); }, 45000);
    }
    if (soll !== aktiv) { aktiv = soll; if (!aktiv) offen = false; sicht(); if (aktiv && bereit) holen(); }
    else if (aktiv) sicht();
  }
  const los = () => { abgleich(); setInterval(abgleich, 600); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
  window.PaukiNamen = { holen: holen, stand: () => ({ aktiv: aktiv, bereit: bereit, offen: offen, namen: liste }) };
})();
