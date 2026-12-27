#!/usr/bin/env node
// =====================================================================
// Fehlerfinder für englisch-arbeit.html (Klassenarbeit 2: much/many, going to, E-Mail, Hören)
//
//   node tools/englisch-arbeit-check.mjs
//
// Liest den Daten-Block der Seite (zwischen // DATEN-ANFANG und // DATEN-ENDE) und prüft, ob er in sich stimmt.
// Exit-Code 0 = sauber, 1 = mindestens ein FEHLER.
// =====================================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SEITE = fs.readFileSync(path.join(ROOT, 'englisch-arbeit.html'), 'utf8');
const block = SEITE.match(/\/\/ DATEN-ANFANG[^\n]*\n([\s\S]*?)\/\/ DATEN-ENDE/);
if (!block) { console.error('Daten-Block nicht gefunden'); process.exit(1); }
const D = new Function(block[1] + '\nreturn { NOMEN, PAARE, MENGE, LUECKEN, BE, BEFORM, GRUND, BAU, SCHREIB, norm, schreibTipp, TEILE, PUNKTE, SAETZE, ORDNEN, MAILS, mailPruefen, GAST, HOEREN };')();
const found = [];
const err = (c, m) => found.push(['FEHLER', c, m]), warn = (c, m) => found.push(['WARNUNG', c, m]);
const doppelt = (a, was, c) => { const s = new Set(); for (const x of a) { if (s.has(x)) err(c, `${was} doppelt: ${x}`); s.add(x); } };

// 1  Nomen und Lückensätze: Die Lösung muss zur Zählbarkeit des Nomens und zum deutschen Hinweis passen
doppelt(D.NOMEN.map(n => n[0]), 'Nomen', 'menge');
doppelt(D.LUECKEN.map(l => l[0]), 'Lückensatz', 'menge');
for (const [satz, de, ok, wort] of D.LUECKEN) {
  const n = D.NOMEN.find(x => x[0] === wort);
  if (!n) { err('menge', `„${satz}“: Nomen „${wort}“ steht nicht in NOMEN`); continue; }
  if ((satz.match(/___/g) || []).length !== 1) err('menge', `„${satz}“: genau eine Lücke erwartet`);
  if (!new RegExp(`___ (\\w+ )?${wort}\\b`).test(satz)) warn('menge', `„${satz}“: das Nomen „${wort}“ steht nicht direkt hinter der Lücke`);
  const zaehlbar = ok === 1 || ok === 3, viel = ok === 0 || ok === 1;
  if (zaehlbar !== !!n[1]) err('menge', `„${satz}“: ${D.MENGE[ok]} passt nicht zu „${wort}“ (${n[1] ? 'zählbar' : 'nicht zählbar'})`);
  const deViel = /viel/.test(de), deViele = /viele/.test(de), deWenig = /ein paar|ein bisschen/.test(de);
  if (viel !== deViel || deViel === deWenig) err('menge', `„${satz}“: Hinweis „${de}“ passt nicht zu ${D.MENGE[ok]}`);
  if (viel && deViele !== zaehlbar) err('menge', `„${satz}“: „${de}“ – viel/viele passt nicht zu ${D.MENGE[ok]}`);
  if (!viel && /ein paar/.test(de) !== zaehlbar) err('menge', `„${satz}“: „${de}“ – ein paar/ein bisschen passt nicht zu ${D.MENGE[ok]}`);
}
for (const k of [0, 1, 2, 3]) if (D.LUECKEN.filter(l => l[2] === k).length < 4) err('menge', `zu wenige Sätze mit ${D.MENGE[k]}`);

// Wortpaare Stoff ↔ Stücke
for (const [stoff, stueck, sStoff, sStueck] of D.PAARE) {
  const a = D.NOMEN.find(x => x[0] === stoff), b = D.NOMEN.find(x => x[0] === stueck);
  if (!a || a[1]) err('paare', `${stoff}: muss in NOMEN als nicht zählbar stehen`);
  if (!b || !b[1]) err('paare', `${stueck}: muss in NOMEN als zählbar stehen`);
  if (!/\b(much|a little) ___/.test(sStoff)) err('paare', `„${sStoff}“: much oder a little direkt vor der Lücke erwartet`);
  if (!/\b(many|a few) ___/.test(sStueck)) err('paare', `„${sStueck}“: many oder a few direkt vor der Lücke erwartet`);
  if (/\b(is|isn’t|was) (only |so )?(many|a few)|\b(are|aren’t|were) (only |so )?(much|a little)/.test(sStoff + ' ' + sStueck)) err('paare', `${stoff}/${stueck}: is/are passt nicht zur Menge`);
}

// 2  going to: Form von be, Grundform, Satzbau, Selbstschreiben
const PERSON = [[/^I /, 0], [/^(We|You|They) /, 2], [/^(He|She|It|Mum|Dad|Everybody|My sister) /, 1], [/ and |^The children|^My friends/, 2]];
for (const [satz, ok, why] of D.BEFORM) {
  if (!/___ going to [a-z]+/.test(satz)) err('going', `„${satz}“: Muster „___ going to + Verb“ erwartet`);
  const p = PERSON.filter(([re]) => re.test(satz)).pop();
  if (!p) warn('going', `„${satz}“: Person nicht erkannt – von Hand prüfen`); else if (p[1] !== ok) err('going', `„${satz}“: ${D.BE[ok]} passt nicht zur Person`);
  if (!why.includes(D.BE[ok])) err('going', `„${satz}“: Die Begründung nennt nicht ${D.BE[ok]}`);
}
for (const [satz, formen, ok] of D.GRUND) {
  if (formen.length !== 4 || new Set(formen).size !== 4) err('going', `„${satz}“: vier verschiedene Formen erwartet`);
  if ((/(s|ing|ed)$/.test(formen[ok]) && formen[ok] !== 'bring') || !/going to ___/.test(satz)) err('going', `„${satz}“: Lösung „${formen[ok]}“ sieht nicht nach Grundform aus`);
}
const GT = /\b(am|is|are)\b( \w+){0,3}? going to [a-z]+/i;
for (const [satz, end, art] of D.BAU) {
  if (!GT.test(satz)) err('going', `Satzbau „${satz}“: kein going to-future`);
  if ((end === '?') !== /^Frage/.test(art)) err('going', `Satzbau „${satz}“: Art „${art}“ passt nicht zum Schlusszeichen`);
  if ((art === 'Verneinung') !== (/ not /.test(satz) && end === '.')) err('going', `Satzbau „${satz}“: Art „${art}“ passt nicht zu not`);
  const w = satz.toLowerCase().split(' '); if (new Set(w).size !== w.length) warn('going', `Satzbau „${satz}“: ein Wort kommt doppelt vor (geht, aber prüfen)`);
}
doppelt(D.SCHREIB.map(s => s[2]), 'Schreibsatz', 'going');
for (const [art, cue, ok] of D.SCHREIB) {
  if (!GT.test(ok)) err('going', `Schreiben „${ok}“: kein going to-future`);
  if ((art === '?') !== ok.endsWith('?')) err('going', `Schreiben „${ok}“: Art ${art} passt nicht zum Schlusszeichen`);
  if ((art === '–') !== / not /.test(ok)) err('going', `Schreiben „${ok}“: Art ${art} passt nicht zu not`);
  for (const teil of cue.split(' • ')) if (!D.norm(ok).includes(D.norm(teil))) err('going', `Schreiben „${ok}“: Stichwort „${teil}“ kommt in der Lösung nicht vor`);
  // Kurzformen müssen als richtig gelten
  const kurz = ok.replace(/\bI am\b/, "I'm").replace(/\b(is|are) not\b/, "$1n't").replace(/^(We|They|You) are\b/, "$1're").replace(/^It is\b/, "It's");
  if (D.norm(kurz) !== D.norm(ok)) err('going', `Schreiben: Kurzform „${kurz}“ wird nicht als „${ok}“ erkannt`);
  if (D.schreibTipp(ok.replace(/\b(am|is|are)\b ?/i, ''), ok, art).indexOf('fehlt') < 0) err('going', `Schreiben „${ok}“: Tipp erkennt fehlendes am/is/are nicht`);
}
for (const a of ['+', '–', '?']) if (D.SCHREIB.filter(s => s[0] === a).length < 3) err('going', `zu wenige Schreibsätze der Art ${a}`);

// 3  E-Mail: Checkliste, Sätze, Ordnen, Musterantworten
if (D.PUNKTE.length !== 11) err('mail', `Checkliste hat ${D.PUNKTE.length} statt 11 Punkte`);
const keys = new Set(D.PUNKTE.map(p => p.k));
for (const [satz, k] of D.SAETZE) {
  if (!keys.has(k)) { err('mail', `Satz „${satz}“: unbekannter Punkt ${k}`); continue; }
  const p = D.PUNKTE.find(x => x.k === k); if (p.teil < 0) err('mail', `Satz „${satz}“: Punkt ${k} hat keinen Teil`);
}
for (const p of D.PUNKTE.filter(x => x.teil >= 0)) if (D.SAETZE.filter(s => s[1] === p.k).length < 2) err('mail', `Punkt ${p.k}: weniger als zwei Sätze zum Zuordnen`);
// jeder Beispielsatz muss von der Prüfung als sein eigener Punkt erkannt werden (sonst rät das Kind vergeblich)
const rahmen = (mitte, k) => k === 'hello' ? mitte + '\nabc' : k === 'bye' ? 'Hi Tom,\n' + 'x '.repeat(40) + '\n' + mitte.replace(', ', ',\n') : k === 'ende' ? 'Hi Tom,\n' + 'x '.repeat(40) + '\n' + mitte : 'Hi Tom,\n' + mitte + '\n' + 'x '.repeat(10);
for (const p of D.PUNKTE.filter(x => !x.selbst && x.k !== 'going')) for (const b of [...p.bsp, ...D.SAETZE.filter(s => s[1] === p.k).map(s => s[0])])
  if (!D.mailPruefen(rahmen(b, p.k)).f[p.k]) err('mail', `Beispiel „${b}“ wird nicht als „${p.k}“ erkannt`);
for (const o of D.ORDNEN) if (o.z.length !== 9) err('mail', `Ordnen „${o.titel}“: 9 Zeilen erwartet`);
for (const m of D.MAILS) {
  const e = D.mailPruefen(m.muster), fehlt = D.PUNKTE.filter(p => !p.selbst && !e.f[p.k]).map(p => p.k);
  if (fehlt.length) err('mail', `Musterantwort „${m.k}“ erfüllt nicht: ${fehlt.join(', ')}`);
  if (e.woerter < 80 || e.woerter > 125) err('mail', `Musterantwort „${m.k}“ hat ${e.woerter} Wörter (80–125 erwartet)`);
  if (e.hinweise.length) err('mail', `Musterantwort „${m.k}“ löst Hinweise aus: ${e.hinweise.join(' | ')}`);
  if (!m.muster.startsWith(`Hi ${m.von},`) && !m.muster.startsWith(`Hello ${m.von},`)) err('mail', `Musterantwort „${m.k}“ grüßt nicht ${m.von}`);
  if (!m.muster.trim().endsWith(m.an)) err('mail', `Musterantwort „${m.k}“ endet nicht mit ${m.an}`);
  const ein = D.mailPruefen(m.text.join('\n'));
  if (ein.woerter < 70 || ein.woerter > 140) warn('mail', `E-Mail „${m.k}“ hat ${ein.woerter} Wörter`);
  if (ein.hinweise.length) err('mail', `E-Mail „${m.k}“ löst Hinweise aus: ${ein.hinweise.join(' | ')}`);
}
// ein leerer oder fremder Text darf nichts erfüllen
const leer = D.mailPruefen('Das ist kein englischer Text.');
if (Object.values(leer.f).some(v => v === true)) err('mail', 'Die Prüfung findet in einem deutschen Satz Bausteine');

// Kindertexte: was erkannt werden muss (ohne Apostroph, andere Formulierung) und was nicht abgehakt werden darf
const kind = (t, k) => D.mailPruefen(rahmen(t, k)).f[k];
for (const [t, k] of [['Thanks for the email.', 'start'], ['Im writing because of the party.', 'why'], ['I write because of the party.', 'why'], ['I was very exited.', 'felt'],
  ['I love it!', 'plan'], ['My friends and I are going to come.', 'do'], ['Can we meet at three?', 'vorschlag'], ['Lets meet on Friday.', 'vorschlag'], ['Why dont we go together?', 'vorschlag'],
  ['See you soon!', 'ende'], ['I cant wait!', 'ende'], ['Bye, Jamie :)', 'bye'], ['Your friend, Jamie', 'bye'], ['Love,\nTom Miller', 'bye']])
  if (!kind(t, k)) err('mail', `Kindertext „${t.replace(/\n/g, ' / ')}“ wird nicht als „${k}“ erkannt`);
for (const [t, k] of [['You can’t swim with a bad leg.', 'vorschlag'], ['We can’t come.', 'vorschlag'], ['I think it is going to rain.', 'plan'], ['I love hot dogs', 'bye'], ['You are my best friend', 'bye'], ['See you on saturday', 'bye']])
  if (kind(t, k)) err('mail', `„${t}“ wird zu Unrecht als „${k}“ abgehakt`);
for (const t of ['Are you going to come?', 'What are we going to do?', 'Is he going to help?', 'I am going to bring something nice.'])
  if (D.mailPruefen(t).hinweise.length) err('mail', `„${t}“ löst zu Unrecht einen Hinweis aus`);
if (!D.mailPruefen('I going to come.').hinweise.length) err('mail', '„I going to come.“ löst keinen Hinweis aus');
// die abgetippte Aufgaben-E-Mail zählt nicht: als abgeschrieben erkannt, kein Punkt
for (const m of D.MAILS) { const e = D.mailPruefen(m.text.join('\n'), m.text.join('\n')), n = Object.values(e.f).filter(v => v === true).length; if (!e.abgeschrieben || n) err('mail', `abgetippte E-Mail „${m.k}“: abgeschrieben=${e.abgeschrieben}, ${n} Punkte`); }
// die Musterantwort ist eigener Text: Der Abzug darf ihr nichts nehmen
for (const m of D.MAILS) { const e = D.mailPruefen(m.muster, m.text.join('\n')), fehlt = D.PUNKTE.filter(p => !p.selbst && !e.f[p.k]).map(p => p.k); if (fehlt.length || e.abgeschrieben) err('mail', `Musterantwort „${m.k}“ verliert durch den Abzug: ${fehlt.join(', ')}`); }
// Formeln, die auch in der Aufgabe stehen, darf das Kind benutzen
for (const [t, k] of [['That’s why I’m writing to you.', 'why'], ['Please write back soon.', 'ende'], ['How are you?', 'start']]) if (!D.mailPruefen(rahmen(t, k), D.MAILS[0].text.join('\n')).f[k]) err('mail', `Formel „${t}“ wird nach dem Abzug nicht mehr als „${k}“ erkannt`);
for (const [t, k] of [['We were so happy.', 'felt'], ['Bye Tom', 'bye'], ['Love Jamie', 'bye'], ['👋 Hi Olivia,', 'hello']]) if (!kind(t, k)) err('mail', `Kindertext „${t}“ wird nicht als „${k}“ erkannt`);
if (D.mailPruefen('Were you going to come?').hinweise.length) err('mail', '„Were you going to come?“ löst zu Unrecht einen Hinweis aus');
if (D.mailPruefen(rahmen('My mum lets me come.', 'vorschlag')).f.vorschlag) err('mail', '„My mum lets me come.“ gilt zu Unrecht als Vorschlag');
if (/\(\?<[=!]/.test(block[1])) err('mail', 'Lookbehind im Daten-Block – Safari vor 16.4 kann die Seite dann nicht laden');

// 4  Hören: Fragen, Lösungen, Belege
for (const h of D.HOEREN) {
  const text = h.z.map(z => z[1]).join(' ');
  for (const [wer] of h.z) if (wer >= h.wer.length) err('hoeren', `${h.k}: Sprecher ${wer} gibt es nicht`);
  if (h.f.length < 6) err('hoeren', `${h.k}: weniger als 6 Fragen`);
  const w = text.split(/\s+/).length; if (w < 120 || w > 230) warn('hoeren', `${h.k}: ${w} Wörter`);
  for (const f of h.f) {
    if (f.o.length !== 3 || new Set(f.o).size !== 3) err('hoeren', `${h.k} „${f.q}“: drei verschiedene Antworten erwartet`);
    if (!(f.ok >= 0 && f.ok < 3)) err('hoeren', `${h.k} „${f.q}“: Lösung außerhalb`);
    for (const stueck of f.b.split(' – ')) if (!text.includes(stueck)) err('hoeren', `${h.k} „${f.q}“: Beleg „${stueck}“ steht nicht wörtlich im Text`);
  }
  // die richtige Antwort soll nicht immer an derselben Stelle stehen
  const frei = h.f.filter(f => f.o !== D.GAST), stellen = new Set(frei.map(f => f.ok));
  if (frei.length >= 5 && stellen.size < 3) warn('hoeren', `${h.k}: Die richtige Antwort steht nur an ${stellen.size} verschiedenen Stellen`);
}

// 5  Das Aufnahme-Skript für den Mac trägt eine Kopie der Hörtexte – sie muss zur Seite passen
const pyPfad = path.join(ROOT, 'tools', 'hoertexte-aufnehmen.py');
if (!fs.existsSync(pyPfad)) err('aufnahme', 'tools/hoertexte-aufnehmen.py fehlt');
else {
  const m = fs.readFileSync(pyPfad, 'utf8').match(/TEXTE = json\.loads\(r'''([\s\S]*?)'''\)/);
  const soll = JSON.stringify(D.HOEREN.map(h => ({ k: h.k, titel: h.titel, st: h.st, z: h.z.map(([w, s]) => [w, s.replace(/[’‘]/g, "'")]) })));
  if (!m) err('aufnahme', 'TEXTE im Aufnahme-Skript nicht gefunden');
  else if (m[1] !== soll) err('aufnahme', 'Die Hörtexte im Aufnahme-Skript weichen von der Seite ab – tools/hoer-gen.mjs neu laufen lassen und die Aufnahmen erneuern');
}
for (const h of D.HOEREN) if (!Array.isArray(h.st) || h.st.length !== h.wer.length || h.st.some(x => x !== 'w' && x !== 'm')) err('aufnahme', `${h.k}: st muss je Sprecher w oder m nennen`);

for (const [art, c, m] of found) console.log(`${art.padEnd(8)} [${c}] ${m}`);
const f = found.filter(x => x[0] === 'FEHLER').length, w = found.length - f;
console.log(`${f} Fehler, ${w} Warnungen`);
process.exit(f ? 1 : 0);
