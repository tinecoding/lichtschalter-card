# Lichtschalter-Karte

Eigene Lovelace-Karte für Home Assistant: Lichter ein- und ausschalten, mit Anzeige der Helligkeit.

## Entwickeln

```sh
npm install
npm run dev     # baut bei jeder Änderung neu, liefert unter http://<rechner-ip>:5050/lichtschalter-card.js aus
```

Einmalig in Home Assistant eintragen: Einstellungen → Dashboards → ⋮ → Ressourcen → Ressource hinzufügen
- URL: `http://192.168.8.170:5050/lichtschalter-card.js`
- Typ: JavaScript-Modul

Den Menüpunkt „Ressourcen“ gibt es nur im erweiterten Modus (Benutzerprofil → Erweiterter Modus).

Nach einer Code-Änderung den Browser neu laden. Hilft das nicht, mit Strg+Shift+R den Cache umgehen.

## Verwenden

```yaml
type: custom:lichtschalter-card
entity: light.wohnzimmer
name: Wohnzimmer   # optional
icon: mdi:lamp     # optional
```

## Fertig bauen

```sh
npm run build   # erzeugt dist/lichtschalter-card.js (minifiziert)
```

Die Datei nach `/config/www/` in Home Assistant kopieren und die Ressource auf `/local/lichtschalter-card.js` umstellen.
