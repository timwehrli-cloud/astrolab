# Astrolab · Planeten & Weltraum

Lernplattform für NMG «Planeten & Weltraum» (Primarstufe), im Stil von Glitchlab.

## Für Kinder
- Anmelden mit **Klassencode** und **Emoji-Passwort** (3 Emojis) von der Login-Karte – oder QR-Code scannen.
- Beim ersten Mal: Figur im **Weltraumhafen** erstellen (Astronautin/Astronaut, Hautfarbe), dann **Raketenstart** ins All.
- **Sonnensystem-Ansicht**: Planeten kreisen mit echten Umlaufzeiten – **1 Erdjahr = 1 Stunde** (für alle gleich). Abstände sind massstabgetreu, Planeten vergrössert gezeichnet.
- **Zoom** (Mausrad, Zwei-Finger-Geste oder Leiste unten): Erde & Mond → Inneres Sonnensystem → Planeten → Oortsche Wolke → Nachbarsterne → Milchstrasse → Lokale Gruppe → Laniakea → Beobachtbares Universum.
- Objekte antippen → Infos, «Wusstest du?», ins **Logbuch** eintragen (⭐ Sterne).
- **Raumstation**: Quartier (Ausrüstung mit Sternen kaufen), Missionskontrolle (Missionen folgen), Logbuch mit Rang.

## Für Lehrpersonen
Unten rechts «Für Lehrpersonen» (oder `?lp` an die Adresse anhängen): Konto, Klassen, Kinder eintragen, Login-Karten als PDF, Übersicht über alle Entdeckungen.

## Technik
- Statische Webseite (GitHub Pages), Daten in Supabase (Projekt `astrolab`, Region Zürich). Schema: `supabase/schema.sql`.
- `?demo=1` → Demo-Modus, alles nur auf diesem Gerät.
- `.github/workflows/wachhalten.yml` hält die Gratis-Datenbank wach.

## Bildnachweis
Planeten-Oberflächen: [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0), basierend auf NASA-Daten. Geladen über `.github/workflows/texturen.yml` in den Ordner `tex/`.

Monde und Zwergplaneten (gemeinfrei, NASA): Io, Europa, Ganymed, Kallisto – NASA/JPL Voyager/Galileo-Karten (maps.jpl.nasa.gov, Europa/Ganymed/Kallisto eingefärbt); Ceres – NASA/JPL-Caltech/UCLA/MPS/DLR/IDA, PIA20354 (von Mercator umgerechnet, Pole ergänzt); Pluto – NASA/JHUAPL/SwRI, PIA11707 (unbeleuchteter Süden ergänzt). Titan wird im Browser berechnet (Dunsthülle).
