# Lichtschalter Card

Lovelace-Karte für Home Assistant zum Schalten von Lampen und Schaltern.

- **Schalter und nicht dimmbare Lampen:** kompakte Zeile, ein Klick schaltet um
- **Dimmbare Lampen:** große Karte mit Glühbirne und rundem Helligkeitsregler
- **Automatisierungen:** zeigt, wie viele Automatisierungen die Entität verwenden (aktiv/gesamt), und öffnet sie im HA-Editor. Bei „Schalter als Lampe“-Helfern zählen die Automatisierungen des Schalters dahinter mit.
- **Einfache Timer:** Ein- oder Ausschalten zu einer Uhrzeit oder bei Sonnenauf-/-untergang (mit Versatz), optional nur an bestimmten Wochentagen. Anlegen, bearbeiten und löschen direkt in der Karte. Bestehende Automatisierungen mit genau diesem Aufbau lassen sich ebenfalls in der Karte bearbeiten, wenn sie nur diese Entität oder Lampen aus demselben Bereich schalten.

Benötigt Home Assistant 2024.10 oder neuer. Timer anlegen und bearbeiten können nur Admins.

## Installation über HACS

1. HACS → ⋮ → **Benutzerdefinierte Repositories**
2. Repository: `https://github.com/tinecoding/lichtschalter-card`, Typ: **Dashboard**
3. „Lichtschalter Card“ suchen und herunterladen. Die Dashboard-Ressource trägt HACS selbst ein.
4. Browser neu laden.

## Verwenden

```yaml
type: custom:lichtschalter-card
entity: light.wohnzimmer
name: Wohnzimmer   # optional
icon: mdi:lamp     # optional
```

Die Karte erscheint auch im Dialog „Karte hinzufügen“ als **Lichtschalter**.

## Entwickeln

```sh
npm install
npm test        # Tests für die Timer-Erkennung
npm run dev     # baut bei jeder Änderung neu, unter http://<rechner-ip>:5050/lichtschalter-card.js
```

Für die Entwicklung in HA unter Einstellungen → Dashboards → ⋮ → Ressourcen die Dev-URL als **JavaScript-Modul** eintragen. Dafür muss im Benutzerprofil der erweiterte Modus aktiv sein. Die HACS-Version muss in dieser Zeit entfernt sein, denn die Karte darf nur einmal registriert werden.

## Neue Version veröffentlichen

1. `version` in `package.json` erhöhen
2. `npm run build` (erzeugt `dist/lichtschalter-card.js`, wird mit eingecheckt)
3. Committen, pushen und auf GitHub ein Release mit Tag `vX.Y.Z` anlegen. HACS zeigt es dann als Update an.
