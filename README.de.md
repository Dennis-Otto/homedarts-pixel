# Pixel

[English](README.md)

Der LED-Dartautomat der Achtziger als Skin für die Anzeigetafel von [HomeDarts for Autodarts](https://github.com/Dennis-Otto/homedarts-for-autodarts) in Home Assistant.

**Der Film, 40 Sekunden mit Ton:**

<a href="https://github.com/user-attachments/assets/ca4bb228-e4f5-4814-9596-c2bc9c8966b5"><img src="pictures/film.de.webp" alt="Der Film von Pixel: Eine 180 rollt ein wie ein Jackpot, acht Spieler bei Killer, ein Dart zerlegt einen Namen, und der Pokal für den Sieger mit einem Feuerwerk. Tippe darauf, um ihn mit Ton zu sehen" width="100%"></a>

**[Probier es im Browser aus](https://dennis-otto.github.io/homedarts-for-autodarts/playground/index.html?repo=Dennis-Otto/homedarts-pixel)**, bevor du etwas installierst.

Pixel zeichnet **jedes Spiel** von HomeDarts, für einen bis acht Spieler und für Teams, auf dem Handy, dem Tablet und dem Fernseher.

<img src="pictures/games.de.jpg" alt="Vier Spiele auf der LED-Wand: Cricket mit drei Lampen je Zahl und den Marks pro Runde, Killer zu acht mit dem Double jedes Spielers in groß und den Leben als Herzen, Gotcha mit dem Joker 14 in Gold auf der Scheibe und neben dem Punktestand, und Bob's 27 mit dem Ziel D2, größer als der Punktestand" width="100%">

## Was es zeigt

- **Eine Dartscheibe aus Lampen** lässt das Feld leuchten, auf das du zielst, und die getroffenen Felder, und zeigt, wo deine Darts stecken.
- **Cricket** hat drei Lampen je Zahl, in allen sechs Varianten. Wo zwölf Zahlen zu niedrig würden, wie auf einem Handy, stehen sie zu zweit in zwei Blöcken, und zu mehreren hat jeder eine eigene Bahn. Die Marks pro Runde (MPR) stehen neben dem Punktestand, wo eine Spalte den Platz hat. **Killer** zeigt das Double jedes Spielers groß, in der Farbe, die es auf der Scheibe hat, und die, die du treffen musst, blinken wie ihre Lampen. Die Leben sind Herzen, und einen Totenkopf haben alle, die Leben nehmen dürfen. **Golf** und **Baseball** haben eine Karte mit jedem Loch und jedem Inning.
- **Was du als Nächstes triffst,** ist das Größte von allem, in jedem Spiel mit einem Ziel und in den Trainingsspielen: hinter einem Pfeil, größer als jeder Punktestand.
- **Der Joker bei Gotcha** lässt seine ganze Zahl auf der Scheibe golden leuchten und steht groß neben deinen Punkten. Triffst du ihn, blitzt er auf, und wer vor dir lag, ist wieder bei 0. Dafür brauchst du ein HomeDarts nach 2.36.
- **Der letzte Dart einer letzten Runde** ruft kein Feld, wo fast jedes gewinnt. Eine leuchtende Zeile sagt dann *Jeder Dart gewinnt*, oder ab wie vielen Punkten, mit einem HomeDarts nach 2.36.
- **Die Zeile darunter** sagt, was jetzt zu tun ist: der Weg zum Checkout, das Ziel, oder wer als Nächstes ans Board geht. Solange die Erkennung des Boards gestoppt ist, sagt sie das und ruft niemanden.
- **Lange Namen** bekommen schmale Buchstaben, stehen still und beginnen immer vorn. Fangen zwei gleich an, behält jeder, was nur er hat: Aus *Test 1* und *Test 2* werden *T. 1* und *T. 2*.
- **Wenn niemand wirft,** beginnen die Lampen der Scheibe zu spielen, wie an jedem Automaten, der auf eine Münze wartet.

## Große Momente

<img src="pictures/jackpot.webp" alt="Eine 180 rollt ein wie ein Jackpot: Drei Walzen mit Ziffern drehen sich, bleiben nacheinander stehen und blinken, und Funken fliegen" width="100%">

Eine 180 rollt ein wie ein Jackpot, und bei Cricket die Marks, ab fünf in einer Aufnahme. Ein neuer Rekord deines Boards bekommt im selben Bild eine Zeile und ein Feuerwerk. Vor einem Dart, der gewinnen kann, blinkt alles schneller und schneller, und jedes Feld, das gewinnt, ruft nach dir, außer wenn es fast alle tun. Ein gewonnenes Leg, ein Spieler, der rausfliegt, und ein gewonnenes Match haben eigene Bilder, alle aus LEDs.

<img src="pictures/moments.de.jpg" alt="Vier große Momente: die 180 auf blinkenden Walzen, Game shot mit dem Checkout von 121, der Name von Alex, der in Stücke fällt, und der Pokal für den Sieger mit einem Feuerwerk" width="100%">

## Kleine Überraschungen

<img src="pictures/surprises.de.webp" alt="Zwölf kleine Szenen aus großen Pixeln, immer vier zugleich: ein Doppeldecker für drei Doppel, ein Stier, Chilis im Feuer, ein Spiegelei für die 26, ein Drache, zwei Gläser, die bei 66 anstoßen, ein Sandwich, eine Dampflok, die bei der 1 endet, drei Enten, ein Dart am Fallschirm, zwei Katzen und eine Sonne, die zwinkert" width="100%">

Drei Doppel, schon wieder 26, genau 66 Punkte: Eine Aufnahme, die etwas Besonderes ist, bekommt eine Szene von zwei Sekunden. Es sind dreißig, jede mit einem eigenen Piepen. Manche wachsen, wenn sie am selben Abend wiederkommen. Sie brauchen HomeDarts 2.15, und *Partyspaß* in den Einstellungen der Anzeigetafel sagt, wie viele davon du willst. In einer leichten Show kommen an ihrer Stelle die Sticker von HomeDarts. Sie liegen in der Ecke des Boards und verdecken keinen Punktestand, ab HomeDarts 2.30. Steht *Partyspaß* auf *Party*, hat ein HomeDarts nach 2.33 für manche Überraschungen eine Szene über den ganzen Bildschirm, die dann anstelle des Bilds auf der LED-Wand kommt.

## Einstellungen

<img src="pictures/colors.de.jpg" alt="Dasselbe Count-Up in Rot, Bernstein, Grün und Blau: Die Knöpfe und Kacheln darum haben die Farbe der LEDs" width="100%">

| Einstellung | |
| --- | --- |
| **Farbe der LEDs** | Alle Farben, Rot, Bernstein, Grün oder Blau. Die Tasten und Kacheln um die Wand gehen mit |
| **Helligkeit** | 40 bis 100 Prozent, für einen dunklen Raum |
| **Bildzeilen** | Zeilen statt runder LEDs, wie auf einem alten Monitor |
| **Pieptöne** | Für jeden Dart und jeden Moment. Du hörst sie, sobald du oben an der Anzeigetafel auf *Ton* getippt hast |

## Auf jedem Bildschirm

<img src="pictures/501-tv.png" alt="Ein 501 auf dem Fernseher: Sam wirft und hat noch 78, Alex wartet mit 240, und die Dartscheibe aus Lampen dazwischen zeigt, wo die zwei Darts stecken" width="100%">

<img src="pictures/phones.de.jpg" alt="Vier Spiele auf einem Handy im Hochformat: Gotcha zu viert mit dem Joker, Cricket, Killer zu dritt und Shanghai mit seinem Ziel" width="100%">

## Installieren

Du brauchst [HomeDarts for Autodarts](https://github.com/Dennis-Otto/homedarts-for-autodarts) 2.14 oder neuer.

[![Öffne dein Home Assistant und zeige diesen Skin im Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Dennis-Otto&repository=homedarts-pixel&category=plugin)

1. Wähle den Knopf darüber. Oder öffne in Home Assistant **Einstellungen → Marketplace → Über Link hinzufügen**, gib `https://github.com/Dennis-Otto/homedarts-pixel` ein und als Typ *Dashboard*. Home Assistant 2026.10 und älter haben noch keinen Marketplace: Geh dieselben Schritte in [HACS](https://hacs.xyz), unter **⋮ → Benutzerdefinierte Repositories**.
2. Wähle **Installieren** und lade die Seite neu, wenn Home Assistant danach fragt.
3. Öffne den Editor der Scoreboard-Karte und wähle **Aussehen → Pixel**.

In YAML:

```yaml
type: custom:homedarts-scoreboard-card
full_height: true
skin: pixel
skin_pixel:
  led: amber
  brightness: 80
```

Etwas stimmt nicht? [Schreib mir](https://github.com/Dennis-Otto/homedarts-pixel/issues). Mit *Aussehen: Standard* ist die Anzeigetafel wie vorher.

## Gut zu wissen

- **Klein und schnell:** 145 KB in vier Dateien, keine Bibliothek, nichts aus dem Internet. Die großen Momente und die Überraschungen kommen nach dem ersten Bild eines Spiels. Ein Bild braucht auch mit einem langsamen Prozessor nur wenige Millisekunden, und solange sich nichts bewegt, zeichnet Pixel nichts.
- **Weniger Bewegung:** Wenn dein Gerät danach fragt, steht alles still, auch die großen Momente. Nichts blinkt öfter als dreimal in der Sekunde, in keiner Farbe: `npm test` misst das in jedem großen Moment und jeder kleinen Überraschung.
- **Jeder Name:** Die Buchstaben sind von Hand gezeichnet, mit den Akzenten vieler Sprachen. Andere Schriften, auch ein Smiley, kommen aus den Schriften deines Geräts, als LEDs.
- **Screenreader** bekommen das Spiel von HomeDarts in Worten, wie bei jedem Aussehen.

## Mach deinen eigenen

Ein Skin ist ein kleines Programm, und dieses hier ist zum Lesen gedacht: [`dist/homedarts-pixel-parts.js`](dist/homedarts-pixel-parts.js) beginnt mit der Schrift, die du mit jedem Texteditor ändern kannst, und [`dist/homedarts-pixel-tricks.js`](dist/homedarts-pixel-tricks.js) mit den kleinen Bildern, auch dem der Katze. Für einen eigenen Skin nimm die [Vorlage für Skins](https://github.com/Dennis-Otto/homedarts-skin-template/blob/main/README.de.md): Sie braucht nichts als einen Browser.

`npm test` zeichnet jede Art von Spiel in jeder Größe. Es braucht Node.js 22 und sonst nichts.

## Lizenz

[MIT](LICENSE). Schrift, Bilder und Töne sind für diesen Skin gemacht, mit Code oder von Hand. Er sieht aus wie die Automaten seiner Zeit und wie keiner davon im Besonderen.
