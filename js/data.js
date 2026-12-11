/* =====================================================================
   Astrolab · Weltraum-Daten
   Einheit für Abstände: AE (Astronomische Einheit, Abstand Erde–Sonne)
   Spielzeit: 1 Erdjahr = 1 echte Stunde (für alle Kinder gleich)
   ===================================================================== */
(function () {
  const LY = 63241.077;           // 1 Lichtjahr in AE
  const KM = 1 / 149597870.7;     // 1 km in AE
  const deg = d => d * Math.PI / 180;
  const ra = h => deg(h * 15);    // Rektaszension (Stunden) → Winkel, für die Draufsicht

  /* Planeten & Co. — a: Abstand (AE), P: Umlaufzeit (Jahre), L0: Startwinkel (Grad, J2000), e: Exzentrizität, w: Perihel-Richtung */
  const BODIES = [
    { id: "sonne", name: "Sonne", kind: "Stern", a: 0, r: 696000 * KM, minPx: 9, color: "#FFC83D", stars: 5,
      facts: [["Durchmesser", "1,39 Mio. km (109 × die Erde)"], ["Temperatur aussen", "ca. 5500 °C"], ["Temperatur im Kern", "ca. 15 Mio. °C"], ["Alter", "ca. 4,6 Milliarden Jahre"]],
      text: "Die Sonne ist ein Stern – eine riesige Kugel aus glühendem Gas. Sie ist so gross, dass über eine Million Erden hineinpassen würden. Alle Planeten kreisen um sie herum, weil ihre Anziehungskraft (Schwerkraft) sie festhält.",
      wow: "Das Licht der Sonne braucht etwa 8 Minuten bis zur Erde. Du siehst die Sonne also immer so, wie sie vor 8 Minuten war!",
      mission: "Sonnen-Beobachtung" },
    { id: "merkur", name: "Merkur", kind: "Planet", a: 0.387, P: 0.2408, L0: 252.25, e: 0.206, w: 77.46, r: 2440 * KM, minPx: 3, color: "#A8A29E", stars: 4,
      facts: [["Abstand zur Sonne", "58 Mio. km"], ["Ein Jahr dauert", "88 Erdtage"], ["Ein Tag dauert", "176 Erdtage"], ["Durchmesser", "4879 km"], ["Monde", "keine"], ["Temperatur", "−173 °C bis +427 °C"]],
      text: "Merkur ist der kleinste Planet und der Sonne am nächsten. Er hat fast keine Lufthülle (Atmosphäre). Deshalb wird es am Tag glühend heiss und in der Nacht eisig kalt. Seine Oberfläche ist voller Krater – ähnlich wie unser Mond.",
      wow: "Auf dem Merkur dauert ein Tag (von Sonnenaufgang bis Sonnenaufgang) länger als ein ganzes Merkur-Jahr!",
      mission: "Krater zählen" },
    { id: "venus", name: "Venus", kind: "Planet", a: 0.723, P: 0.6152, L0: 181.98, e: 0.007, w: 131.6, r: 6052 * KM, minPx: 4.5, color: "#E8C27A", stars: 4,
      facts: [["Abstand zur Sonne", "108 Mio. km"], ["Ein Jahr dauert", "225 Erdtage"], ["Eine Drehung dauert", "243 Erdtage (rückwärts!)"], ["Durchmesser", "12 104 km"], ["Monde", "keine"], ["Temperatur", "ca. 465 °C"]],
      text: "Die Venus ist fast gleich gross wie die Erde, aber dort möchtest du nicht wohnen: Dicke Wolken aus Schwefelsäure halten die Wärme gefangen. Darum ist die Venus der heisseste Planet – heisser als Merkur, obwohl der näher an der Sonne ist.",
      wow: "Die Venus dreht sich rückwärts. Dort geht die Sonne im Westen auf und im Osten unter.",
      mission: "Wolken-Sonde" },
    { id: "erde", name: "Erde", kind: "Planet", a: 1.0, P: 1.0, L0: 100.46, e: 0.017, w: 102.9, r: 6371 * KM, minPx: 5, color: "#3B82F6", stars: 4,
      facts: [["Abstand zur Sonne", "150 Mio. km (= 1 AE)"], ["Ein Jahr dauert", "365 Tage"], ["Ein Tag dauert", "24 Stunden"], ["Durchmesser", "12 742 km"], ["Monde", "1"], ["Temperatur", "Ø ca. 15 °C"]],
      text: "Die Erde ist unser Zuhause und der einzige Planet, von dem wir wissen, dass es Leben gibt. Sie hat flüssiges Wasser, eine Lufthülle zum Atmen und genau den richtigen Abstand zur Sonne – nicht zu heiss und nicht zu kalt.",
      wow: "In Astrolab dauert ein Erdjahr genau eine Stunde. Schau eine Stunde lang zu – dann ist die Erde einmal um die Sonne gekreist!",
      mission: "Heimatplanet erforschen" },
    { id: "mars", name: "Mars", kind: "Planet", a: 1.524, P: 1.881, L0: 355.45, e: 0.093, w: 336.0, r: 3390 * KM, minPx: 4, color: "#E2603A", stars: 4,
      facts: [["Abstand zur Sonne", "228 Mio. km"], ["Ein Jahr dauert", "687 Erdtage"], ["Ein Tag dauert", "24 h 37 min"], ["Durchmesser", "6779 km"], ["Monde", "2 (Phobos und Deimos)"], ["Temperatur", "Ø ca. −63 °C"]],
      text: "Der Mars heisst auch «der rote Planet». Seine Farbe kommt von rostigem Staub. Auf dem Mars gibt es den höchsten Vulkan im ganzen Sonnensystem und Eis an den Polen. Roboter-Fahrzeuge (Rover) wie «Perseverance» fahren dort herum und suchen nach Spuren von Leben.",
      wow: "Der Vulkan Olympus Mons ist fast dreimal so hoch wie der Mount Everest.",
      mission: "Marsmission" },
    { id: "ceres", name: "Ceres", kind: "Zwergplanet", a: 2.77, P: 4.60, L0: 153, e: 0.079, w: 153, r: 470 * KM, minPx: 2, color: "#9CA3AF", stars: 3, small: true,
      facts: [["Wo?", "im Asteroidengürtel"], ["Ein Jahr dauert", "4,6 Erdjahre"], ["Durchmesser", "ca. 940 km"]],
      text: "Ceres ist das grösste Objekt im Asteroidengürtel. Weil sie rund ist, zählt man sie zu den Zwergplaneten. Die Raumsonde «Dawn» hat sie aus der Nähe fotografiert und helle Salzflecken entdeckt.",
      wow: "Ceres wurde 1801 entdeckt – damals hielt man sie für einen neuen Planeten." },
    { id: "jupiter", name: "Jupiter", kind: "Planet", a: 5.203, P: 11.86, L0: 34.40, e: 0.049, w: 14.7, r: 69911 * KM, minPx: 8, color: "#D9A066", stars: 4,
      facts: [["Abstand zur Sonne", "778 Mio. km"], ["Ein Jahr dauert", "fast 12 Erdjahre"], ["Ein Tag dauert", "knapp 10 Stunden"], ["Durchmesser", "139 820 km (11 × die Erde)"], ["Monde", "über 90"], ["Temperatur", "ca. −110 °C"]],
      text: "Jupiter ist der grösste Planet. Er ist ein Gasriese: Er hat keinen festen Boden, auf dem man landen könnte. Seine Streifen sind riesige Wolkenbänder. Der «Grosse Rote Fleck» ist ein Wirbelsturm, der schon seit über 300 Jahren tobt.",
      wow: "Alle anderen Planeten zusammen wären immer noch kleiner und leichter als Jupiter.",
      mission: "Sturmjäger" },
    { id: "saturn", name: "Saturn", kind: "Planet", a: 9.537, P: 29.45, L0: 49.94, e: 0.057, w: 92.4, r: 58232 * KM, minPx: 7, color: "#E9CF8B", stars: 4, rings: true,
      facts: [["Abstand zur Sonne", "1,4 Mrd. km"], ["Ein Jahr dauert", "29,5 Erdjahre"], ["Ein Tag dauert", "ca. 10,5 Stunden"], ["Durchmesser", "116 460 km"], ["Monde", "über 270"], ["Temperatur", "ca. −140 °C"]],
      text: "Saturn ist berühmt für seine Ringe. Sie bestehen aus unzähligen Brocken aus Eis und Gestein – manche so klein wie Sandkörner, andere so gross wie Häuser. Auch Saturn ist ein Gasriese.",
      wow: "Saturn ist so leicht für seine Grösse, dass er in einer riesigen Badewanne schwimmen würde.",
      mission: "Ring-Flug" },
    { id: "uranus", name: "Uranus", kind: "Planet", a: 19.19, P: 84.01, L0: 313.23, e: 0.046, w: 170.9, r: 25362 * KM, minPx: 6, color: "#8FD8E0", stars: 4,
      facts: [["Abstand zur Sonne", "2,9 Mrd. km"], ["Ein Jahr dauert", "84 Erdjahre"], ["Ein Tag dauert", "ca. 17 Stunden"], ["Durchmesser", "50 724 km"], ["Monde", "29"], ["Temperatur", "ca. −195 °C"]],
      text: "Uranus ist ein Eisriese und leuchtet hellblau-grün. Das liegt am Gas Methan in seiner Lufthülle. Uranus ist so gekippt, dass er quasi auf der Seite liegend um die Sonne rollt.",
      wow: "Uranus war der erste Planet, der mit einem Fernrohr entdeckt wurde (1781).",
      mission: "Eisriesen-Sonde" },
    { id: "neptun", name: "Neptun", kind: "Planet", a: 30.07, P: 164.8, L0: 304.88, e: 0.010, w: 44.97, r: 24622 * KM, minPx: 6, color: "#4F6BED", stars: 4,
      facts: [["Abstand zur Sonne", "4,5 Mrd. km"], ["Ein Jahr dauert", "165 Erdjahre"], ["Ein Tag dauert", "ca. 16 Stunden"], ["Durchmesser", "49 244 km"], ["Monde", "16"], ["Temperatur", "ca. −200 °C"]],
      text: "Neptun ist der äusserste Planet. Er ist tiefblau und auf ihm wehen die schnellsten Winde im Sonnensystem – über 2000 km/h! Neptun wurde zuerst mit Rechnen gefunden und erst danach im Fernrohr gesehen.",
      wow: "In Astrolab braucht Neptun 165 Stunden für eine Runde – fast eine ganze Woche!",
      mission: "Sturm am Rand" },
    { id: "pluto", name: "Pluto", kind: "Zwergplanet", a: 39.48, P: 247.9, L0: 238.9, e: 0.249, w: 224.1, r: 1188 * KM, minPx: 2.5, color: "#D6B89A", stars: 3, small: true,
      facts: [["Abstand zur Sonne", "4,4 bis 7,4 Mrd. km"], ["Ein Jahr dauert", "248 Erdjahre"], ["Durchmesser", "2377 km"], ["Monde", "5"]],
      text: "Pluto galt bis 2006 als 9. Planet. Heute ist er ein Zwergplanet im Kuipergürtel. Die Sonde «New Horizons» hat 2015 auf ihm ein riesiges, herzförmiges Eisfeld entdeckt.",
      wow: "Seine Bahn ist so oval (eine Ellipse), dass Pluto manchmal näher an der Sonne ist als Neptun." },
    { id: "halley", name: "Halleyscher Komet", kind: "Komet", a: 17.83, P: 75.3, L0: 0, M0: 250, e: 0.967, w: 111.3, r: 6 * KM, minPx: 2, color: "#BFE7FF", stars: 4, small: true, comet: true,
      facts: [["Umlaufzeit", "ca. 75 Jahre"], ["Grösse des Kerns", "ca. 15 km lang"], ["Zuletzt bei der Erde", "1986"], ["Nächstes Mal", "2061"]],
      text: "Kometen sind «schmutzige Schneebälle» aus Eis, Staub und Gestein. Kommen sie der Sonne nahe, verdampft das Eis und es entsteht ein langer, leuchtender Schweif. Der Schweif zeigt immer von der Sonne weg.",
      wow: "In Astrolab kommt der Halleysche Komet nur alle 75 Stunden bei der Sonne vorbei – halte die Augen offen!" }
  ];

  /* Monde: a in AE um ihren Planeten, P in Tagen */
  const MOONS = [
    { id: "mond", name: "Mond", host: "erde", a: 384400 * KM, P: 27.32, r: 1737 * KM, minPx: 2.5, color: "#D4D4D8", stars: 4,
      facts: [["Abstand zur Erde", "384 400 km"], ["Eine Runde um die Erde", "27,3 Tage"], ["Durchmesser", "3474 km"], ["Menschen auf dem Mond", "12 (1969–1972)"]],
      text: "Der Mond ist der Begleiter der Erde. Er leuchtet nicht selbst, sondern wird von der Sonne angestrahlt. Darum sehen wir ihn mal ganz, mal halb oder gar nicht (Mondphasen). Er zeigt uns immer dieselbe Seite.",
      wow: "1969 betrat Neil Armstrong als erster Mensch den Mond. Seine Fussspuren sind immer noch dort – es gibt keinen Wind, der sie wegweht." },
    { id: "io", name: "Io", host: "jupiter", a: 421700 * KM, P: 1.769, r: 1821 * KM, minPx: 1.6, color: "#F2D16B", stars: 2,
      facts: [["Gehört zu", "Jupiter"], ["Durchmesser", "3643 km"]], text: "Io ist der Ort mit den meisten Vulkanen im ganzen Sonnensystem.", wow: "Manche Vulkane auf Io spucken Material über 300 km hoch." },
    { id: "europa", name: "Europa", host: "jupiter", a: 671000 * KM, P: 3.551, r: 1561 * KM, minPx: 1.6, color: "#E8E2CF", stars: 2,
      facts: [["Gehört zu", "Jupiter"], ["Durchmesser", "3122 km"]], text: "Unter dem Eispanzer von Europa liegt wahrscheinlich ein riesiger Ozean aus Salzwasser.", wow: "Europa könnte mehr Wasser haben als alle Meere der Erde zusammen." },
    { id: "ganymed", name: "Ganymed", host: "jupiter", a: 1070400 * KM, P: 7.155, r: 2634 * KM, minPx: 1.8, color: "#B9AE9C", stars: 2,
      facts: [["Gehört zu", "Jupiter"], ["Durchmesser", "5268 km"]], text: "Ganymed ist der grösste Mond im Sonnensystem – sogar grösser als der Planet Merkur.", wow: "Ganymed hat ein eigenes Magnetfeld, als einziger Mond." },
    { id: "kallisto", name: "Kallisto", host: "jupiter", a: 1882700 * KM, P: 16.69, r: 2410 * KM, minPx: 1.7, color: "#7C7469", stars: 2,
      facts: [["Gehört zu", "Jupiter"], ["Durchmesser", "4821 km"]], text: "Kallisto ist mit Kratern übersät wie kaum ein anderer Ort im Sonnensystem.", wow: "Ihre Oberfläche ist über 4 Milliarden Jahre alt." },
    { id: "titan", name: "Titan", host: "saturn", a: 1221870 * KM, P: 15.95, r: 2575 * KM, minPx: 1.8, color: "#E0A85A", stars: 2,
      facts: [["Gehört zu", "Saturn"], ["Durchmesser", "5150 km"]], text: "Titan ist der grösste Saturnmond. Er hat eine dicke, orange Lufthülle und Seen aus flüssigem Methan.", wow: "Auf Titan regnet es – aber nicht Wasser, sondern Methan." },
    { id: "phobos", name: "Phobos", host: "mars", a: 9376 * KM, P: .319, r: 11.3 * KM, minPx: 1.2, color: "#8A7F72", stars: 2,
      facts: [["Gehört zu", "Mars"], ["Grösse", "etwa 22 km"], ["Eine Runde um den Mars", "7 Stunden 39 Minuten"]], text: "Phobos ist ein kleiner, kartoffelförmiger Mond des Mars. Er kreist so nah und so schnell, dass er an einem Marstag zweimal aufgeht.", wow: "Phobos kommt dem Mars jedes Jahrhundert etwas näher. In vielen Millionen Jahren wird er zerbrechen oder auf den Mars stürzen." },
    { id: "deimos", name: "Deimos", host: "mars", a: 23460 * KM, P: 1.263, r: 6.2 * KM, minPx: 1.1, color: "#A1978A", stars: 2,
      facts: [["Gehört zu", "Mars"], ["Grösse", "etwa 12 km"]], text: "Deimos ist der kleinere und weiter entfernte Marsmond. Er ist so klein, dass man in einem Tag um ihn herumwandern könnte.", wow: "Vom Mars aus sieht Deimos aus wie ein heller Stern." },
    { id: "mimas", name: "Mimas", host: "saturn", a: 185539 * KM, P: .942, r: 198 * KM, minPx: 1.2, color: "#C9C5BE", stars: 2,
      facts: [["Gehört zu", "Saturn"], ["Durchmesser", "396 km"]], text: "Mimas ist ein kleiner Eismond des Saturn. Auf ihm liegt ein riesiger Krater, der fast ein Drittel so breit ist wie der ganze Mond.", wow: "Wegen dieses Riesenkraters sieht Mimas aus wie eine Raumstation aus einem Science-Fiction-Film." },
    { id: "enceladus", name: "Enceladus", host: "saturn", a: 237948 * KM, P: 1.370, r: 252 * KM, minPx: 1.3, color: "#F4F7FA", stars: 3,
      facts: [["Gehört zu", "Saturn"], ["Durchmesser", "504 km"], ["Besonderheit", "Wasserfontänen am Südpol"]], text: "Enceladus ist weiss wie frischer Schnee. Aus Spalten am Südpol schiessen Fontänen aus Wasser und Eis ins All.", wow: "Unter dem Eis von Enceladus liegt ein Ozean aus Salzwasser. Forschende fragen sich, ob dort Leben möglich ist." },
    { id: "rhea", name: "Rhea", host: "saturn", a: 527108 * KM, P: 4.518, r: 764 * KM, minPx: 1.5, color: "#CFCAC3", stars: 2,
      facts: [["Gehört zu", "Saturn"], ["Durchmesser", "1527 km"]], text: "Rhea ist der zweitgrösste Saturnmond: eine Kugel aus Eis und Gestein, übersät mit Kratern.", wow: "Rhea besteht zu etwa drei Vierteln aus Wassereis." },
    { id: "iapetus", name: "Iapetus", host: "saturn", a: 3560820 * KM, P: 79.32, r: 735 * KM, minPx: 1.5, color: "#9C8B76", stars: 2,
      facts: [["Gehört zu", "Saturn"], ["Durchmesser", "1469 km"]], text: "Iapetus hat zwei Gesichter: Eine Hälfte ist hell wie Schnee, die andere dunkel wie Kohle.", wow: "Um seinen Äquator zieht sich ein Gebirge, das bis zu 20 km hoch ist – mehr als doppelt so hoch wie der Mount Everest." },
    { id: "miranda", name: "Miranda", host: "uranus", a: 129900 * KM, P: 1.413, r: 236 * KM, minPx: 1.3, color: "#B9B6B0", stars: 2,
      facts: [["Gehört zu", "Uranus"], ["Durchmesser", "472 km"]], text: "Miranda sieht aus, als wäre sie aus Puzzleteilen zusammengesetzt: mit Furchen, Rillen und riesigen Klippen.", wow: "Die Klippe Verona Rupes ist etwa 20 km hoch – die höchste bekannte Klippe im Sonnensystem." },
    { id: "titania", name: "Titania", host: "uranus", a: 435910 * KM, P: 8.706, r: 789 * KM, minPx: 1.5, color: "#B7ADA4", stars: 2,
      facts: [["Gehört zu", "Uranus"], ["Durchmesser", "1578 km"]], text: "Titania ist der grösste Uranusmond. Lange Gräben ziehen sich über seine Oberfläche.", wow: "Titania und Oberon wurden schon 1787 entdeckt – vom gleichen Forscher, der auch Uranus entdeckt hat: Wilhelm Herschel." },
    { id: "oberon", name: "Oberon", host: "uranus", a: 583520 * KM, P: 13.46, r: 761 * KM, minPx: 1.5, color: "#A39A92", stars: 2,
      facts: [["Gehört zu", "Uranus"], ["Durchmesser", "1523 km"]], text: "Oberon ist der äusserste grosse Uranusmond: sehr alt und voller Krater.", wow: "Auf Oberon gibt es einen Berg, der etwa 11 km hoch ist." },
    { id: "triton", name: "Triton", host: "neptun", a: 354759 * KM, P: -5.877, r: 1353 * KM, minPx: 1.7, color: "#D9C8BE", stars: 3,
      facts: [["Gehört zu", "Neptun"], ["Durchmesser", "2707 km"], ["Besonderheit", "kreist rückwärts"]], text: "Triton kreist rückwärts um Neptun. Wahrscheinlich war er früher ein Zwergplanet im Kuipergürtel und wurde von Neptun eingefangen.", wow: "Auf Triton gibt es Geysire, die Stickstoff bis zu 8 km hoch spritzen. Es ist einer der kältesten Orte im Sonnensystem." },
    { id: "charon", name: "Charon", host: "pluto", a: 19591 * KM, P: 6.387, r: 606 * KM, minPx: 1.5, color: "#A8A29E", stars: 2,
      facts: [["Gehört zu", "Pluto"], ["Durchmesser", "1212 km"]], text: "Charon ist halb so gross wie Pluto. Die beiden drehen sich umeinander wie zwei Tanzpartner.", wow: "Pluto und Charon zeigen sich immer dieselbe Seite – von einer Seite von Pluto sieht man Charon nie." }
  ];

  /* Objekte ausserhalb (Positionen in der Draufsicht: Winkel aus Rektaszension, Abstand in AE) */
  const far = (h, ly) => ({ ang: ra(h), d: ly * LY });
  const DEEP = [
    { id: "kuiper", name: "Kuipergürtel", kind: "Gürtel", region: true, ...far(0, 0), d: 0, ring: [30, 50], level: "sys", stars: 3,
      facts: [["Wo?", "hinter Neptun, 30–50 AE"], ["Bekannte Bewohner", "Pluto, Eris, Makemake, Haumea"]],
      text: "Der Kuipergürtel ist ein riesiger Ring aus eisigen Brocken hinter dem Neptun. Dort leben auch die Zwergplaneten wie Pluto.", wow: "Viele Kometen stammen aus dem Kuipergürtel." },
    { id: "asteroiden", name: "Asteroidengürtel", kind: "Gürtel", region: true, ang: 0, d: 0, ring: [2.1, 3.3], stars: 3,
      facts: [["Wo?", "zwischen Mars und Jupiter"], ["Anzahl", "über 1 Million Brocken"], ["Grösster", "Ceres (940 km)"]],
      text: "Zwischen Mars und Jupiter kreisen unzählige Felsbrocken: die Asteroiden. Sie sind Reste aus der Zeit, als die Planeten entstanden sind.", wow: "Obwohl es so viele sind, liegen sie weit auseinander. Raumsonden fliegen problemlos hindurch." },
    { id: "voyager", name: "Voyager 1", kind: "Raumsonde", ang: ra(17.2), d: 170, stars: 4, probe: true,
      facts: [["Gestartet", "1977"], ["Abstand", "ca. 170 AE (25 Mrd. km)"], ["Geschwindigkeit", "ca. 61 000 km/h"]],
      text: "Voyager 1 ist das von Menschen gebaute Objekt, das am weitesten von der Erde entfernt ist. Sie hat das Sonnensystem schon verlassen und funkt immer noch Daten zur Erde.", wow: "An Bord ist eine goldene Schallplatte mit Musik und Grüssen in 55 Sprachen – für Ausserirdische!" },
    { id: "oort", name: "Oortsche Wolke", kind: "Wolke", region: true, ang: 0, d: 0, ring: [2000, 100000], stars: 3,
      facts: [["Wo?", "2000 bis 100 000 AE von der Sonne"], ["Bewohner", "Milliarden eisiger Kometen"]],
      text: "Ganz aussen umgibt eine riesige Kugel aus Eisbrocken unser Sonnensystem: die Oortsche Wolke. Niemand hat sie je direkt gesehen – man weiss von ihr wegen der Kometen, die von dort kommen.", wow: "Bis zum Rand der Oortschen Wolke bräuchte Licht über ein Jahr." },
    { id: "alphacen", name: "Alpha Centauri", kind: "Sternsystem", ...far(14.66, 4.37), color: "#FFE9A8", size: 5, stars: 4,
      facts: [["Abstand", "4,4 Lichtjahre"], ["Sterne", "3 (A, B und Proxima)"]],
      text: "Alpha Centauri ist unser nächster Nachbar unter den Sternen. Der kleinste der drei Sterne, Proxima Centauri, hat mindestens einen Planeten.", wow: "Mit dem schnellsten Raumschiff von heute wären wir etwa 6000 Jahre unterwegs." },
    { id: "barnard", name: "Barnards Stern", kind: "Stern", ...far(17.96, 5.96), color: "#FF9E7A", size: 3, stars: 2,
      facts: [["Abstand", "6 Lichtjahre"], ["Art", "Roter Zwerg"]], text: "Ein kleiner, schwach leuchtender roter Stern – mit blossem Auge unsichtbar.", wow: "Er bewegt sich am Himmel schneller als jeder andere Stern." },
    { id: "sirius", name: "Sirius", kind: "Stern", ...far(6.75, 8.6), color: "#CFE6FF", size: 5, stars: 3,
      facts: [["Abstand", "8,6 Lichtjahre"], ["Helligkeit", "hellster Stern am Nachthimmel"]], text: "Sirius ist der hellste Stern, den wir nachts sehen. Er ist doppelt so gross wie die Sonne.", wow: "Sirius hat einen winzigen Begleiter: einen «Weissen Zwerg»." },
    { id: "eridani", name: "Epsilon Eridani", kind: "Stern", ...far(3.55, 10.5), color: "#FFD08A", size: 3, stars: 2,
      facts: [["Abstand", "10,5 Lichtjahre"]], text: "Ein junger Stern, etwas kleiner als die Sonne, mit Staubringen und mindestens einem Planeten.", wow: "In vielen Science-Fiction-Geschichten kommt Epsilon Eridani vor." },
    { id: "vega", name: "Wega", kind: "Stern", ...far(18.62, 25), color: "#DDEBFF", size: 4, stars: 2,
      facts: [["Abstand", "25 Lichtjahre"]], text: "Wega ist ein heller, bläulich-weisser Stern im Sternbild Leier. Im Sommer steht er hoch am Himmel.", wow: "In etwa 12 000 Jahren wird Wega unser Polarstern sein." },
    { id: "polaris", name: "Polarstern", kind: "Stern", ...far(2.53, 430), color: "#FFF4C2", size: 5, stars: 3,
      facts: [["Abstand", "ca. 430 Lichtjahre"]], text: "Der Polarstern steht fast genau über dem Nordpol der Erde. Darum zeigt er seit Jahrhunderten Seefahrern den Weg nach Norden.", wow: "Er ist kein besonders heller Stern – aber er bewegt sich am Himmel fast nicht." },
    { id: "beteigeuze", name: "Beteigeuze", kind: "Stern", ...far(5.92, 550), color: "#FF7A4A", size: 7, stars: 3,
      facts: [["Abstand", "ca. 550 Lichtjahre"], ["Art", "Roter Überriese"]], text: "Beteigeuze ist ein riesiger roter Stern im Sternbild Orion. Stünde er an der Stelle der Sonne, würde er bis über den Mars hinausreichen.", wow: "Irgendwann explodiert Beteigeuze als Supernova – dann ist er sogar am Tag zu sehen." },
    { id: "milchstrasse", name: "Milchstrasse", kind: "Galaxie", ...far(17.76, 26000), galaxy: "mw", rad: 50000 * LY, stars: 5,
      facts: [["Durchmesser", "ca. 100 000 Lichtjahre"], ["Sterne", "100 bis 400 Milliarden"], ["Unsere Sonne", "26 000 Lichtjahre vom Zentrum"], ["Im Zentrum", "ein Schwarzes Loch"]],
      text: "Die Milchstrasse ist unsere Galaxie – eine riesige Scheibe aus Sternen, Gas und Staub mit Spiralarmen. Unsere Sonne ist nur einer von Milliarden Sternen darin. In dunklen Nächten siehst du die Milchstrasse als hellen Streifen am Himmel.",
      wow: "Die Sonne braucht etwa 230 Millionen Jahre für eine Runde um das Zentrum der Milchstrasse." },
    { id: "lmc", name: "Grosse Magellansche Wolke", kind: "Zwerggalaxie", ...far(5.39, 160000), galaxy: "dw", rad: 7000 * LY, stars: 3,
      facts: [["Abstand", "160 000 Lichtjahre"]], text: "Eine kleine Begleitgalaxie der Milchstrasse. Von der Südhalbkugel der Erde sieht man sie als hellen Nebelfleck.", wow: "Benannt nach dem Seefahrer Magellan, der sie auf seiner Weltumsegelung beschrieb." },
    { id: "smc", name: "Kleine Magellansche Wolke", kind: "Zwerggalaxie", ...far(0.88, 200000), galaxy: "dw", rad: 3500 * LY, stars: 2,
      facts: [["Abstand", "200 000 Lichtjahre"]], text: "Die kleine Schwester der Grossen Magellanschen Wolke.", wow: "Auch sie kreist um unsere Milchstrasse." },
    { id: "andromeda", name: "Andromeda-Galaxie", kind: "Galaxie", ...far(0.71, 2.5e6), galaxy: "and", rad: 110000 * LY, stars: 5,
      facts: [["Abstand", "2,5 Millionen Lichtjahre"], ["Durchmesser", "ca. 220 000 Lichtjahre"], ["Sterne", "ca. 1 Billion"]],
      text: "Andromeda ist die grosse Nachbargalaxie der Milchstrasse – und noch grösser als unsere eigene. Sie ist das am weitesten entfernte Objekt, das du mit blossem Auge sehen kannst.",
      wow: "Andromeda und die Milchstrasse rasen aufeinander zu. In etwa 4 bis 5 Milliarden Jahren könnten sie zusammenstossen." },
    { id: "triangulum", name: "Dreiecksgalaxie", kind: "Galaxie", ...far(1.56, 2.73e6), galaxy: "tri", rad: 30000 * LY, stars: 3,
      facts: [["Abstand", "2,7 Millionen Lichtjahre"]], text: "Die drittgrösste Galaxie der Lokalen Gruppe, eine hübsche Spirale.", wow: "Unter sehr dunklem Himmel kann man sie knapp mit blossem Auge sehen." },
    { id: "lokalegruppe", name: "Lokale Gruppe", kind: "Galaxiengruppe", region: true, ...far(0.71, 1.25e6), rad: 5e6 * LY, stars: 4,
      facts: [["Grösse", "ca. 10 Millionen Lichtjahre"], ["Galaxien", "über 80, meist Zwerggalaxien"], ["Die Grössten", "Andromeda, Milchstrasse, Dreiecksgalaxie"]],
      text: "Galaxien sind oft in Gruppen unterwegs. Unsere Gruppe heisst Lokale Gruppe. Die beiden Riesen sind die Andromeda-Galaxie und unsere Milchstrasse.", wow: "Die meisten Galaxien der Gruppe sind winzige Zwerggalaxien, die um die zwei Grossen kreisen." },
    { id: "virgo", name: "Virgo-Haufen", kind: "Galaxienhaufen", ...far(12.45, 54e6), cluster: true, rad: 7e6 * LY, stars: 3,
      facts: [["Abstand", "ca. 54 Millionen Lichtjahre"], ["Galaxien", "über 1300"]], text: "Ein riesiger Haufen aus über tausend Galaxien. Seine Schwerkraft zieht auch unsere Lokale Gruppe langsam an.", wow: "Im Zentrum sitzt die Riesengalaxie M87 – von deren Schwarzem Loch gibt es das erste Foto (2019)." },
    { id: "attraktor", name: "Grosser Attraktor", kind: "Schwerkraft-Zentrum", ...far(16, 200e6), cluster: true, rad: 25e6 * LY, stars: 3,
      facts: [["Abstand", "ca. 150–250 Millionen Lichtjahre"]], text: "Ein Gebiet mit so viel Masse, dass es Tausende Galaxien – auch unsere – zu sich hinzieht. Es liegt hinter der Milchstrasse versteckt und ist schwer zu beobachten.", wow: "Alle Galaxien in Laniakea «fliessen» Richtung Grosser Attraktor." },
    { id: "laniakea", name: "Laniakea-Superhaufen", kind: "Superhaufen", region: true, ...far(16, 120e6), rad: 260e6 * LY, stars: 5,
      facts: [["Durchmesser", "ca. 520 Millionen Lichtjahre"], ["Galaxien", "ca. 100 000"], ["Bedeutung des Namens", "«unermesslicher Himmel» (Hawaiianisch)"]],
      text: "Laniakea ist unser Superhaufen – eine gigantische Ansammlung von Galaxiengruppen und -haufen. Die Milchstrasse liegt ganz am Rand davon.", wow: "Laniakea wurde erst 2014 als Ganzes erkannt." },
    { id: "universum", name: "Beobachtbares Universum", kind: "Alles!", region: true, ang: 0, d: 0, rad: 46.5e9 * LY, stars: 5,
      facts: [["Durchmesser", "ca. 93 Milliarden Lichtjahre"], ["Galaxien", "über 100 Milliarden (vielleicht 2 Billionen)"], ["Alter", "ca. 13,8 Milliarden Jahre"]],
      text: "Das ist alles, was wir überhaupt sehen können. Galaxien bilden ein riesiges Netz aus Fäden und dazwischen fast leere Blasen: das kosmische Netz. Weiter weg können wir nicht schauen, weil das Licht von dort noch nicht bei uns angekommen ist.",
      wow: "Ganz am Rand sehen wir das älteste Licht überhaupt: die Hintergrundstrahlung kurz nach dem Urknall." }
  ];

  /* Zoomstufen: Breite des sichtbaren Bereichs (AE) und Mittelpunkt */
  const LEVELS = [
    { id: "erde", name: "Erde & Mond", short: "Erde", w: 0.014, follow: "erde" },
    { id: "innen", name: "Inneres Sonnensystem", short: "Innen", w: 7.5 },
    { id: "sys", name: "Sonnensystem", short: "Planeten", w: 85 },
    { id: "oort", name: "Oortsche Wolke", short: "Oort", w: 260000 },
    { id: "nachbarn", name: "Nachbarsterne", short: "Sterne", w: 30 * LY },
    { id: "mw", name: "Milchstrasse", short: "Galaxie", w: 160000 * LY, center: "milchstrasse" },
    { id: "lg", name: "Lokale Gruppe", short: "Gruppe", w: 12e6 * LY, center: "lokalegruppe" },
    { id: "lan", name: "Laniakea-Superhaufen", short: "Laniakea", w: 750e6 * LY, center: "laniakea" },
    { id: "uni", name: "Beobachtbares Universum", short: "Universum", w: 105e9 * LY }
  ];

  /* Ausrüstung für das Quartier (Preise in Sternen) */
  const SHOP = {
    suit: { name: "Anzug", items: [
      ["weiss", "Weiss", 0, "#F4F6FB"], ["orange", "Orange", 8, "#FF8A2A"], ["blau", "Blau", 8, "#3B82F6"], ["gruen", "Grün", 12, "#22B573"],
      ["violett", "Violett", 12, "#8B5CF6"], ["rot", "Rot", 16, "#E54848"], ["pink", "Pink", 16, "#FF5FA2"], ["schwarz", "Schwarz-Gold", 35, "#1F2433"], ["galaxie", "Galaxie", 60, "galaxy"], ["mond", "Mond-Silber", 20, "#BFC6CF", "werk"], ["flamme", "Flammen-Anzug", 0, "flame", "sonne"]] },
    visor: { name: "Visier", items: [
      ["klar", "Klar", 0, "#BFE8FF"], ["blau", "Blau", 6, "#6CB6FF"], ["pink", "Rosa", 6, "#FFB3D9"], ["gold", "Gold", 15, "#FFCF5A"], ["spiegel", "Spiegel", 25, "mirror"], ["mondgold", "Mondgold", 18, "#E6B84A", "werk"]] },
    patch: { name: "Abzeichen", items: [
      ["keins", "Keins", 0, ""], ["stern", "Stern", 4, "⭐"], ["ch", "Schweiz", 6, "ch"], ["planet", "Planet", 8, "🪐"], ["mond", "Mond", 8, "🌙"], ["rakete", "Rakete", 10, "🚀"], ["komet", "Komet", 14, "☄️"], ["basis", "Mondbasis", 12, "🌕", "werk"]] },
    hat: { name: "Helm-Extra", items: [
      ["keins", "Nichts", 0, ""], ["antenne", "Antenne", 10, "antenne"], ["lampe", "Stirnlampe", 14, "lampe"], ["ohren", "Katzenohren", 18, "ohren"], ["propeller", "Propeller", 25, "propeller"], ["krone", "Krone", 45, "krone"]] },
    pet: { name: "Begleiter", items: [
      ["keiner", "Keiner", 0, ""], ["robo", "Mini-Roboter", 20, "robo"], ["alien", "Alien", 30, "alien"], ["katze", "Weltraum-Katze", 40, "katze"], ["ufo", "Mini-Ufo", 50, "ufo"]] }
  };

  /* Eigene Module für die Raumstation (Preis in Sternen) */
  /* Raumstation: [id, Name, Preis, Symbol, Beschreibung, Nutzen für das Kind] */
  const STATION_MODS = [
    ["antenne", "Funkantenne", 15, "📡", "Empfängt Funksprüche von Raumsonden wie Voyager 1.", "Nach jeder Entdeckung ein neuer Funkspruch: Kosmo verrät dir ein Objekt, das du noch nicht entdeckt hast, und schickt dich hin. +1 ⭐ fürs Abhören."],
    ["garten", "Gewächshaus", 30, "🌱", "Hier wachsen Salat und Blumen – auch auf der echten ISS wird Gemüse angebaut.", "Frisches Gemüse gibt Kraft: Jede 3. Entdeckung bringt doppelt so viele Sterne."],
    ["solar", "Zusatz-Solarflügel", 35, "🔆", "Mehr Strom aus Sonnenlicht für alle Geräte.", "Turbo-Antrieb: Deine Rakete fliegt doppelt so schnell zu jedem Ziel."],
    ["obs", "Observatorium", 45, "🔭", "Ein Teleskop im All sieht schärfer, weil keine Luft stört.", "Spürnase: In den Reisezielen siehst du alles, was du noch nicht entdeckt hast, und kannst direkt zur nächsten Entdeckung fliegen."],
    ["dock", "Andockstation", 60, "🚀", "Hier legen Versorgungsraumschiffe mit Essen und Material an.", "Nach jeweils 5 Entdeckungen oder Missionen bringt ein Versorgungsschiff ein Paket mit 5 ⭐ für dich."]
  ];
  /* Mondbasis der Klasse: Grundmodul nach Mission 1 (alle Kinder), weitere Module mit Mondsteinen (Anteil am Klassenziel) */
  const MOON = [
    ["treff", "Treffpunkt", "🏠", 0, "Hier trefft ihr euch, bildet Gruppen und startet Missionen am Missionsterminal."],
    ["garten", "Gewächshaus", "🌱", .2, "Nach jeder 2. Entdeckung oder Mission haben die Pflanzen Durst. Giessen bringt 1 ⭐."],
    ["obs", "Observatorium", "🔭", .45, "Nach jeder 2. Entdeckung oder Mission wartet ein neues Himmels-Rätsel. Richtig gelöst gibt es 2 ⭐."],
    ["werk", "Werkstatt", "🛠️", .7, "Hier entsteht Mond-Ausrüstung: Mond-Silber-Anzug, Mondgold-Visier und Mondbasis-Abzeichen werden für dein Quartier freigeschaltet."],
    ["tank", "Treibstofflager", "⛽", .85, "Hier lagert der Treibstoff für die Rakete. Nach jeder 3. Entdeckung oder Mission die Tanks kontrollieren: 1 ⭐."],
    ["rampe", "Startrampe", "🚀", 1, "Nach jeder 4. Entdeckung oder Mission ein Countdown-Quiz: 3 Fragen zu dem, was du schon entdeckt hast. Für jede richtige Antwort gibt es 1 ⭐ – so vergisst du nichts."]
  ];
  const CLASS_STAGES = MOON.slice(1).map(([id, n, ic, f, t]) => [f, n, ic, t, id]);
  const TEAMS = [["Team Komet", "☄️"], ["Team Rakete", "🚀"], ["Team Saturn", "🪐"], ["Team Mond", "🌙"], ["Team Stern", "⭐"], ["Team Alien", "👽"], ["Team Ufo", "🛸"], ["Team Sonne", "☀️"], ["Team Galaxie", "🌌"], ["Team Erde", "🌍"], ["Team Meteor", "🌠"], ["Team Roboter", "🤖"]];

  const RANKS = [[0, "Raumkadett:in"], [15, "Pilot:in"], [40, "Navigator:in"], [75, "Kommandant:in"], [110, "Weltraum-Legende"]];

  /* Baumaterial für die Mondbasis: jede Missionsart bringt eine eigene Sorte.
     [id, Name, Symbol, woher, Farbklasse, Anteil am Klassenziel] */
  const MATS = [
    ["gestein", "Mondgestein", "🪨", "Posten", "c-post", .2],
    ["kristall", "Sternenkristalle", "💎", "Hauptmissionen", "c-main", .6],
    ["metall", "Metallteile", "🔩", "Nebenmissionen", "c-side", .2]
  ];
  /* Materialien aus Fortschritts-Einträgen zählen (gleiche Regeln wie in der Datenbank) */
  window.AL_MATS = rows => { const m = { gestein: 0, kristall: 0, metall: 0 };
    (rows || []).forEach(p => { const mod = p.module_id, act = p.activity_id || "";
      if (mod === "posten") m.gestein++; else if (mod === "entdeckt" || (mod === "mission" && act === "erde1")) m.kristall++; else if (mod === "mission") m.metall++;
      else if (mod === "lp" && p.data && p.data.mats) for (const k in m) m[k] += +p.data.mats[k] || 0; });
    return m; };
  window.AL_DATA = { LY, KM, BODIES, MOONS, DEEP, LEVELS, SHOP, RANKS, STATION_MODS, CLASS_STAGES, MOON, TEAMS, MATS,
    all: () => [...BODIES, ...MOONS, ...DEEP],
    byId: id => [...BODIES, ...MOONS, ...DEEP].find(o => o.id === id) };
})();
