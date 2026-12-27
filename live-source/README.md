# Darts Checkout – ein Projekt, zwei Betriebsmodi

Der manuelle Rechner verwendet engine.mjs und visit.mjs. Die Live-Ansicht wird
aus diesen identischen Modulen und live-source/template.txt erzeugt.
Nach Änderungen `python3 live-source/build.py` ausführen und sowohl live.html
als auch live-release.json im selben Commit veröffentlichen.

Die Windows-Bridge lädt nur diese statische HTTPS-Oberfläche und die
Prüfsumme herunter. Im Heimnetz wird dieselbe Seite unter der bisherigen
lokalen Adresse ausgeliefert; der letzte gültige Stand und eine mitgelieferte
Kopie dienen als Rückfall. So braucht die HTTPS-Seite keine direkte Verbindung
zu einem unverschlüsselten lokalen Server.

Dartom liefert den sichtbaren Spielstand. Autodarts Desktop liefert lokal
einzelne erkannte Würfe über seinen vorhandenen WebSocket. Bei Autodarts
müssen die Spieler, Restwerte und der aktive Spieler beim Einstieg stimmen,
da der Board-Stream keine Online-Matchdaten enthält. Die Bridge verändert
weder Dartom noch Autodarts. Es gibt keinen Cloud-Datenspeicher.

Die Schrift Barlow Condensed ist unter SIL OFL lizenziert (Barlow-OFL.txt).
