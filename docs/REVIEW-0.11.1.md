# Review 0.11.1 – leere Seite unter HA 2026.12

## Ursache und Änderung

Die Dashboard-Strategie gab NIBE-Bereichseinstellungen als `visibility` an
`custom:nibe-control-card` weiter. Dieser Schlüssel gehört auf Kartenebene
Home Assistants nativen Sichtbarkeitsbedingungen. HA 2026.12 normalisiert
auch eine einzelne Bedingung als Mapping in eine Liste. Eine NIBE-Konfiguration
wie `{water: 'auto', ventilation: 'auto', evcc: 'auto'}` enthält keine gültige
Bedingung. Sie ist lokal nicht auswertbar und die Kartenhülle bleibt verborgen.
Das erklärt eine registrierte Komponente ohne sichtbare Karte und ohne
JavaScript-Ausnahme.

Generierte Karten verwenden jetzt `feature_visibility`. Die gespeicherte
Dashboard-Strategie behält `visibility`, damit bestehende Installationen,
manuelle Zuordnungen, ausgeblendete Bereiche und Wartungshelfer erhalten bleiben.
Der Einstellungsvergleich berücksichtigt den Unterschied zwischen Strategie-
und Kartenkonfiguration. Native HA-Sichtbarkeitslisten bleiben unabhängig davon.

Die Änderung ist auf die Übergabe und Auswertung der Bereichseinstellungen
begrenzt. Discovery, Polling, Alarmsemantik, Historie, Export und Schreib-Allowlist
wurden nicht erweitert.

## Nachvollziehbare Quellen

- [HA-2026.12-Frontend: Visibility-Normalisierung](https://github.com/home-assistant/frontend/blob/20261125.4/src/common/condition/sanitize.ts)
- [HA-Kartenbedingungen: unbekannt bedeutet verborgen](https://github.com/home-assistant/frontend/blob/20261125.4/src/mixins/conditional-listener-mixin.ts)
- [Lokale Auswertung ohne Bedingung bzw. Zielentität](https://github.com/home-assistant/frontend/blob/20261125.4/src/common/condition/evaluate-locally.ts)
- [HA-Kartenhülle entfernt verborgene Karten aus dem DOM](https://github.com/home-assistant/frontend/blob/20261125.4/src/panels/lovelace/cards/hui-card.ts)

## Prüfung

- Neue Tests am ausgelieferten Bundle reproduzierten vor dem Fix die unzulässige
  Kartenkonfiguration und den Konflikt mit nativen Bedingungen.
- 123 Node-Tests bestanden, einschließlich der bisherigen 117 Tests.
- Produktions-Build und Syntaxprüfung bestanden.
- Zusätzlicher DOM-Starttest mit simuliertem HA-Objekt: Seitenaufbau mit
  registrierter Strategie, bestehender Sichtbarkeitskonfiguration und ohne
  native Karten-Sichtbarkeitsbedingung geprüft.
- Der Playwright-Browserlauf konnte nicht starten, da Chromium nicht installiert
  ist und der Browserdownload mit HTTP 403 scheiterte. Kein bestandener visueller
  Browser- oder echter HA-Livecheck wird behauptet.

## Update

NIBE Control auf 0.11.1 aktualisieren und die HA-Seite vollständig neu laden.
Bestehendes Community-Dashboard weiterverwenden; kein neues Dashboard und keine
Änderung der gespeicherten Strategie erforderlich. Auf allen Displays das
Frontend neu laden.

Nur bei manuell eingebundenen Einzelkarten: ein bisheriges NIBE-Mapping unter
`visibility` in `feature_visibility` umbenennen. Native HA-Bedingungslisten unter
`visibility` bleiben unverändert. Im Strategie-Editor weiterhin `visibility`
verwenden, nicht `feature_visibility` und kein zusätzliches `strategy:` einfügen.
