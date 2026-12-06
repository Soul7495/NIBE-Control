# Review 0.11.2 – Einzelanlage direkt öffnen

Behebt [Issue #3](https://github.com/Soul7495/NIBE-Control/issues/3).
Die Startansicht öffnet bei genau einer sichtbaren Anlage unmittelbar deren
Detailansicht. Wärmepumpe und erkannte, nicht ausgeblendete Lüftung bleiben
separate Anlagen mit Auswahlbildschirm. EVCC und Warmwasser sind Bereiche,
keine zusätzlichen Anlagen. Eine vorübergehend nicht verfügbare, aber
eingerichtete Lüftung zählt weiterhin als vorhanden. Eine bestehende Auswahl
bleibt beim erneuten Aufbau der Ansicht erhalten.

129 Node-Tests, Build, Syntaxprüfung und DOM-Starttest bestanden. Neue Tests
prüfen Einzelanlage, EVCC, zwei Anlagen, ausgeblendete Lüftung,
Unavailable-Lüftung und Beibehaltung der Auswahl. Der vorhandene Render-Test
prüft weiterhin, dass die Einrichtung nicht ungefragt geöffnet wird.
Kein zusätzlicher Schreibbefehl und keine neue Konfiguration erforderlich.
Der Fix für HA 2026.12 aus 0.11.1 bleibt enthalten.

Keine neue Aussage zur echten HA-/Browser-Liveprüfung: Der visuelle
Playwright-Lauf ist in dieser Umgebung weiterhin nicht möglich; die in
REVIEW-0.11.1.md dokumentierte Grenze bleibt bestehen.
