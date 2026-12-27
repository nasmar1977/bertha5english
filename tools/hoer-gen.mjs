// Erzeugt tools/hoertexte-aufnehmen.py aus dem Daten-Block von englisch-arbeit.html
import fs from 'node:fs';
const ROOT = process.argv[2] || new URL('..', import.meta.url).pathname;
const SEITE = fs.readFileSync(ROOT + '/englisch-arbeit.html', 'utf8');
const D = new Function(SEITE.match(/\/\/ DATEN-ANFANG[^\n]*\n([\s\S]*?)\/\/ DATEN-ENDE/)[1] + '\nreturn { HOEREN };')();
const texte = D.HOEREN.map(h => ({ k: h.k, titel: h.titel, st: h.st, z: h.z.map(([w, s]) => [w, s.replace(/[’‘]/g, "'")]) }));
const py = `#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Nimmt die vier Hoertexte der Englisch-Klassenarbeit 2 mit den Stimmen des Macs auf.

    python3 hoertexte-aufnehmen.py                 # sucht die besten britischen Stimmen selbst
    python3 hoertexte-aufnehmen.py --stimmen       # zeigt nur, welche Stimmen gefunden wurden
    python3 hoertexte-aufnehmen.py --probe         # nur der erste Text, zum Reinhoeren
    python3 hoertexte-aufnehmen.py --tempo 140     # langsamer sprechen (Vorgabe 150 Woerter pro Minute)
    python3 hoertexte-aufnehmen.py --einheitlich --frau "Serena (Premium)" --mann "Daniel (Enhanced)"
                                                   # eine Frauen- und eine Maennerstimme fuer alle Texte

Ohne --einheitlich bekommt jede Rolle ihre eigene Stimme (ROLLEN unten); fehlt eine davon auf dem Mac,
springt die beste Frauen- bzw. Maennerstimme ein.

Laeuft nur auf macOS (benutzt say und afconvert, beides gehoert zum System). Ergebnis: je Text eine Datei
ka2-<name>.m4a. Liegt das Skript im Projekt unter tools/, landen sie gleich in bertha5english/audio/;
sonst in einem Ordner "pauki-audio" neben dem Skript - von dort gehoeren sie nach bertha5english/audio/.

Die Texte unten sind eine Kopie aus englisch-arbeit.html (Block HOEREN) und werden von
tools/hoer-gen.mjs erzeugt - nicht von Hand aendern. tools/englisch-arbeit-check.mjs prueft, ob beide
noch uebereinstimmen.
"""
import argparse, json, os, re, subprocess, sys, tempfile, wave

TEXTE = json.loads(r'''${JSON.stringify(texte)}''')

# Reihenfolge = Vorliebe. Britische Stimmen zuerst, dann andere englische.
FRAUEN = ['Serena', 'Kate', 'Stephanie', 'Martha', 'Fiona', 'Moira', 'Karen', 'Catherine', 'Samantha', 'Ava', 'Allison', 'Susan', 'Zoe', 'Tessa', 'Nicky', 'Joelle', 'Noelle']
MAENNER = ['Daniel', 'Oliver', 'Arthur', 'Jamie', 'Malcolm', 'Gordon', 'Lee', 'Tom', 'Evan', 'Nathan', 'Alex', 'Aaron', 'Rishi']
# Wunschstimme je Rolle (Grundname, die beste geladene Fassung wird genommen): Reihenfolge wie die Sprecher im Text
ROLLEN = {
    'einkauf': ['Stephanie', 'Jamie'],      # Mia, Dad
    'gaeste': ['Daniel', 'Stephanie'],      # Tom, Lily
    'diwali': ['Serena', 'Jamie'],          # Priya, Sam
    'schule': ['Serena'],                   # Mrs Hill
}
TEMPO = 150
RATE = 150          # Woerter pro Minute (--tempo); in der App laesst sich das Tempo zusaetzlich umschalten
PAUSE = 0.6         # Sekunden Stille zwischen zwei Zeilen
HZ = 44100          # bei dieser Abtastrate nimmt Apples AAC-Encoder 64 kbit/s sicher an


def stimmen_des_macs():
    """Alle englischen Stimmen, die say kennt: [(voller Name, Grundname, Sprache, Guete 0-2)]"""
    aus = subprocess.run(['say', '-v', '?'], capture_output=True, text=True).stdout
    liste = []
    for zeile in aus.splitlines():
        m = re.match(r'^(.*?)\\s+([a-z]{2}_[A-Z]{2})\\s+#', zeile)
        if not m or not m.group(2).startswith('en_'):
            continue
        voll = m.group(1).strip()
        grund = re.sub(r'\\s*\\(.*\\)\\s*$', '', voll)
        guete = 2 if re.search(r'premium', voll, re.I) else 1 if re.search(r'enhanced|erweitert|verbessert', voll, re.I) else 0
        liste.append((voll, grund, m.group(2), guete))
    return liste


def beste(liste, namen):
    kandidaten = [s for s in liste if s[1] in namen]
    # britisch vor allem anderen, dann Premium vor Erweitert vor einfach, dann die Vorliebe aus der Liste
    kandidaten.sort(key=lambda s: (0 if s[2] == 'en_GB' else 1, -s[3], namen.index(s[1])))
    return kandidaten[0] if kandidaten else None


def sprich(text, stimme, ziel):
    subprocess.run(['say', '-v', stimme, '-r', str(TEMPO), '-o', ziel, '--data-format=LEI16@%d' % HZ, text], check=True)


def besetzung(t, liste, frau, mann, einheitlich):
    """Stimme je Sprecher: die Wunschstimme der Rolle in ihrer besten Fassung, sonst die beste Frauen-/Maennerstimme"""
    aus = []
    for i, geschlecht in enumerate(t['st']):
        ersatz = frau if geschlecht == 'w' else mann
        wunsch = None if einheitlich else beste(liste, [ROLLEN.get(t['k'], [])[i]] if i < len(ROLLEN.get(t['k'], [])) else [])
        aus.append(wunsch[0] if wunsch else ersatz)
    return aus


def aufnehmen(t, stimmen, ordner):
    stille = b'\\x00\\x00' * int(HZ * PAUSE)
    daten = bytearray(b'\\x00\\x00' * int(HZ * 0.3))
    with tempfile.TemporaryDirectory() as tmp:
        for i, (sprecher, satz) in enumerate(t['z']):
            datei = os.path.join(tmp, 'z%02d.wav' % i)
            sprich(satz, stimmen[sprecher], datei)
            with wave.open(datei, 'rb') as w:
                if w.getframerate() != HZ or w.getnchannels() != 1 or w.getsampwidth() != 2:
                    sys.exit('Unerwartetes Tonformat von say: %s' % datei)
                daten += w.readframes(w.getnframes())
            daten += stille
        ganz = os.path.join(tmp, 'ganz.wav')
        with wave.open(ganz, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(HZ); w.writeframes(bytes(daten))
        ziel = os.path.join(ordner, 'ka2-%s.m4a' % t['k'])
        if subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '64000', ganz, ziel]).returncode != 0:
            subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', ganz, ziel], check=True)      # ohne feste Bitrate
    return ziel, len(daten) / 2 / HZ


def main():
    p = argparse.ArgumentParser(description='Hoertexte der Klassenarbeit 2 aufnehmen (macOS)')
    p.add_argument('--frau'); p.add_argument('--mann')
    p.add_argument('--stimmen', action='store_true'); p.add_argument('--probe', action='store_true')
    p.add_argument('--einheitlich', action='store_true'); p.add_argument('--tempo', type=int, default=RATE)
    a = p.parse_args()
    global TEMPO
    TEMPO = max(90, min(220, a.tempo))
    if sys.platform != 'darwin':
        sys.exit('Dieses Skript laeuft nur auf dem Mac (es braucht say und afconvert).')
    liste = stimmen_des_macs()
    frau = a.frau or (beste(liste, FRAUEN) or [None])[0]
    mann = a.mann or (beste(liste, MAENNER) or [None])[0]
    print('Gefundene englische Stimmen:')
    for voll, grund, sprache, guete in sorted(liste, key=lambda s: (-s[3], s[2], s[0])):
        print('  %-28s %s  %s' % (voll, sprache, ['', 'Erweitert', 'Premium'][guete]))
    print('\\nBeste Frauenstimme: %s\\nBeste Maennerstimme: %s\\nTempo: %d Woerter pro Minute' % (frau, mann, TEMPO))
    if not frau or not mann:
        sys.exit('Keine passende Stimme gefunden. Bitte mit --frau und --mann angeben (Namen aus der Liste oben).')
    for wahl in (frau, mann):
        if wahl not in [s[0] for s in liste]:
            sys.exit('Die Stimme "%s" kennt dieser Mac nicht. Namen genau wie in der Liste oben schreiben.' % wahl)
    print('\\nBesetzung:')
    for t in TEXTE:
        print('  %-18s %s' % (t['titel'], ' / '.join(besetzung(t, liste, frau, mann, a.einheitlich))))
    if a.stimmen:
        return
    hier = os.path.dirname(os.path.abspath(__file__))
    # liegt das Skript im Projekt (tools/), kommen die Dateien gleich nach audio/ – sonst in einen Ordner daneben
    im_projekt = os.path.exists(os.path.join(hier, '..', 'englisch-arbeit.html'))
    ordner = os.path.normpath(os.path.join(hier, '..', 'audio')) if im_projekt else os.path.join(hier, 'pauki-audio')
    os.makedirs(ordner, exist_ok=True)
    for t in (TEXTE[:1] if a.probe else TEXTE):
        ziel, sek = aufnehmen(t, besetzung(t, liste, frau, mann, a.einheitlich), ordner)
        print('  %-18s %5.1f s  %s' % (t['titel'], sek, ziel))
    print('\\nFertig. Reinhoeren: open "%s"' % ordner)


if __name__ == '__main__':
    main()
`;
fs.writeFileSync(ROOT + '/tools/hoertexte-aufnehmen.py', py);
console.log('geschrieben:', texte.map(t => t.k + ' (' + t.z.length + ' Zeilen, ' + t.st.join('/') + ')').join(', '));
