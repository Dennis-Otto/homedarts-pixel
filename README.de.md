# Mach einen Skin für HomeDarts

[English](README.md)

Gib der Anzeigetafel von [HomeDarts for Autodarts](https://github.com/Dennis-Otto/homedarts-for-autodarts) dein eigenes Aussehen. Ein kleiner Skin läuft hier schon, in jedem Spiel und auf jedem Bildschirm. Du änderst ihn, bis er deiner ist.

<img src=".github/setup/starter.webp" alt="Der Skin dieser Vorlage auf einem Fernseher: Alex trifft in einem 501 dreimal ein Triple, die Punktzahl springt mit jedem Dart, und nach dem dritten fliegt eine Rakete herein. Dann Killer zu acht mit Herzen für die Leben: Nach drei Doubles erscheint ein Zylinder" width="100%">

**Alles geht in deinem Browser.** Du musst nichts installieren und Git nicht kennen.

## 1. Mach ihn zu deinem

Du brauchst ein Konto bei [GitHub](https://github.com/signup), das kostet nichts.

1. Öffne **[ein neues Repository aus dieser Vorlage](https://github.com/new?template_owner=Dennis-Otto&template_name=homedarts-skin-template&name=homedarts-my-skin&visibility=public)**.
2. Schreib als Namen `homedarts-` und wie dein Skin heißt, etwa `homedarts-neon-night`. Lass es *Public*: Ein privates kann Home Assistant nicht sehen.
3. Wähle **Create repository**, warte eine Minute und lade die Seite neu.

Dein Skin trägt jetzt überall seinen Namen, im Beispiel *Neon Night*, und statt dieser Anleitung steht dort die Readme deines Skins. Ein Kasten darin führt dich durch die nächsten Schritte.

## 2. Ändere ihn und sieh zu

**Öffne die Spielwiese** mit dem ersten Link in dem Kasten. Sie kann nicht wissen, dass der Skin deiner ist, darum fragt sie zuerst: Wähle **Diesen Skin zeigen**. Dann spielt er ein aufgezeichnetes Spiel, neben seinem Code. Ändere etwas, und du siehst es sofort.

<img src=".github/setup/playground.de.webp" alt="Die Spielwiese: links die Anzeigetafel mit dem Skin, darunter Knöpfe, die zu einer 180, einem Überwerfen oder einem gewonnenen Leg führen, und rechts sein Code mit einem Feld für jede Farbe" width="100%">

Probier zuerst eins davon:

| Ändere | Im Code |
| --- | --- |
| Die Farbe jedes Spielers | `COLORS`, ganz oben |
| Was nach drei Darts hereinfliegt | `surprise`: Schreib eine Zeile für drei Darts in der 20 oder für 100 Punkte |
| Alles rund um das Bild | `colors`, fast am Ende |
| Größer, runder, wilder | `styles`, in CSS |

Oder fang neu an und zeichne etwas ganz anderes: Alles, was dein Bild wissen kann, etwa die Darts im Board, die Marks im Cricket oder wer als Nächstes wirft, steht in [homedarts-skin.d.ts](homedarts-skin.d.ts), jeweils mit einem Kommentar auf Englisch.

**Behalte es, bevor du die Seite schließt,** denn die Spielwiese vergisst einen Skin von GitHub: Markiere den ganzen Code und kopiere ihn. Öffne den zweiten Link in dem Kasten, *deine Datei auf GitHub*, setz den Code dort an die Stelle des alten und wähle **Commit changes**. GitHub nennt jede gespeicherte Änderung einen *Commit*, und du kannst zu jedem zurück.

**Du sagst lieber, was du willst?** Wähle in der Spielwiese *Für eine KI kopieren*, füg es in einen Chat ein und beschreib deinen Skin. Eine KI, die in deinem Repository arbeitet, etwa Claude Code oder Copilot, findet alles Nötige in [AGENTS.md](AGENTS.md): *Mach mir einen Skin, der wie ein alter Flipper aussieht.*

**Du hast einen eigenen Editor?** Klone das Repository und lass die Spielwiese seinem Ordner folgen: Sie zeigt, was du speicherst. In Visual Studio Code vervollständigen sich die Felder von selbst.

## 3. Bring ihn auf deine Anzeigetafel

1. Öffne in Home Assistant **Einstellungen → Marketplace** und dort **Über Link hinzufügen**. In Home Assistant 2026.10 und älter öffne [HACS](https://hacs.xyz) und in seinem Menü (⋮) **Benutzerdefinierte Repositories**.
2. Gib die Adresse deines Repositorys ein und wähle *Dashboard* als Typ.
3. Öffne deinen Skin in der Liste, wähle **Installieren** und lade die Seite neu, wenn Home Assistant darum bittet.
4. Öffne den Editor der Karte mit der Anzeigetafel und wähle deinen Skin unter **Aussehen**.

**Nach jeder Änderung:** Öffne deinen Skin im Marketplace und wähle in seinem Menü (⋮) **Informationen aktualisieren**. Danach **Aktualisieren**.

## 4. Ist alles in Ordnung?

Eine Minute nach jeder Änderung steht in deinem Repository ein grüner Haken oder ein rotes Kreuz dahinter. Die Prüfung hat jeden Zug aller aufgezeichneten Spiele gezeichnet, auf einem Fernseher, einem Tablet und einem Handy, mit langen Namen und in jeder Sprache. Wähle den Haken oder das Kreuz, dann **Details** und **Summary**: Dort steht in einfachen Worten, auf Englisch, was zu beheben ist, und darunter liegen Bilder deines Skins.

Dieselbe Prüfung gibt es in der Spielwiese, auf Deutsch, mit *Prüfe meinen Skin*.

## 5. Veröffentliche ihn

Vor dem ersten Mal:

- **Die Readme:** Sag in einem Satz, wie dein Skin aussieht. Die Bilder kommen von selbst.
- **Die Lizenz:** Jeder darf deinen Skin nutzen, wie er will, ohne dich zu nennen. Das ist die Lizenz MIT-0 in der Datei `LICENSE`. Du willst eine andere? Lösch die Datei, wähle **Add file → Create new file**, nenn sie `LICENSE`, und GitHub lässt dich wählen.
- **Nur, was du weitergeben darfst:** keine Bilder, Schriften, Töne oder Logos von anderen.

Öffne dann **Actions → Publish → Run workflow**, sag, was neu ist, und wähle **Run workflow**. Das prüft den Skin, gibt ihm die nächste Version, macht neue Bilder für die Readme und erstellt ein *Release*. Von da an bekommen andere genau diese Version, und deine nächsten Änderungen erst, wenn du wieder veröffentlichst.

**Lass andere ihn finden:** Wähle auf der Seite deines Repositorys das Zahnrad neben *About*, schreib eine Beschreibung und füg das Thema `homedarts-skin` hinzu. Dann steht dein Skin in [der Liste aller Skins](https://github.com/topics/homedarts-skin). Wer seine Adresse hat, installiert ihn wie in Schritt 3.

## Was hier drin ist

| Datei | |
| --- | --- |
| `dist/` | Dein Skin: Alles in diesem Ordner, und nichts anderes, kommt zu denen, die ihn installieren |
| `README.md` | Was andere über deinen Skin lesen |
| `pictures/` | Bilder für die Readme. *Publish* macht die neu, die die Prüfung kennt, etwa `501-tv.png`, und lässt deine eigenen in Ruhe. Alle ihre Namen stehen in den Bildern einer Prüfung |
| `homedarts-skin.d.ts` | Jedes Feld, das ein Skin nutzen kann, mit einem Kommentar dazu |
| `hacs.json` | Der Name deines Skins im Marketplace |
| `AGENTS.md`, `CLAUDE.md` | Für eine KI, die an deinem Skin arbeitet |
| `.github/` | Die Prüfung, *Publish*, und einmal im Monat ein Pull Request, der ihre Werkzeuge aktuell hält |

## Ein großer Skin

Ein Skin kann mehr haben: Einstellungen, Schriften, Töne, eine Zeichenfläche, 3D. [Wie Skins funktionieren](https://dennis-otto.github.io/homedarts-for-autodarts/de/skins.html) erklärt das alles.

- **Mehr Dateien** kommen auch in `dist/`, nebeneinander und ohne Ordner: Öffne ihn auf GitHub und wähle **Add file → Upload files**. Im Code ist `ui.file("board.svg")` die Adresse einer davon.
- **Ein Build,** für einen Skin aus vielen Modulen oder mit einer Bibliothek: Leg eine `package.json` mit ihrer Lock-Datei dazu. Die Prüfung führt dann `npm run build` und `npm test` aus und sagt dir, wenn in `dist/` nicht liegt, was der Build macht. *Publish* schreibt die Version auch in `package.json`, also lass deinen Build sie von dort nehmen.

## Etwas stimmt nicht?

- **Die Readme ist noch diese Anleitung.** Öffne **Actions → Set up my skin → Run workflow**. Was du geändert hast, bleibt.
- **Der Marketplace findet keinen Skin in dem Repository.** Die Datei in `dist/` muss so heißen wie das Repository. Wer das Repository umbenennt, benennt auch die Datei um.
- **Du willst einen anderen Namen.** Er steht an drei Stellen: `name` in deinem Code, `hacs.json` und die Readme. Die `id` bleibt, sobald du veröffentlicht hast: Sie steht in den Dashboards derer, die deinen Skin nutzen.
- **Die Anzeigetafel sieht aus wie immer.** Unter *Aussehen* sagt die Liste, warum, hinter dem Namen deines Skins.
- **Etwas anderes?** [Frag hier](https://github.com/Dennis-Otto/homedarts-skin-template/issues).

## Lizenz

Diese Vorlage steht unter [MIT-0](LICENSE): Nimm, was du willst, ohne ein Wort darüber.
