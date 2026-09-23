# Tool Installations Convention

Alle Install-Routen folgen der Cross-Breeding-Alias-Formation: symbolische
Namen als verkürzte, merkbare Endpunkte — alle lösen in denselben
Install-Pfad auf (eine Funktion, viele validierte Realisierungsnamen).

| Route | Rolle in der Konvention |
|---|---|
| `/Bart_EatMyShorts` | Primary Alias — „Eat my shorts" |
| `/Bart_Shorts` | Kurzform |
| `/AtomicTurtle` | FlyBoomBasTicAtomicFartTurtle — Kreativ-Linie |
| `/FireballingWalls` | Confiscation-Withholding-Mechanism (Edge/443) |
| `/Woodstock` | Installations-Alias (Woodstock) |
| `/WooMz` | Installations-Alias (WooMz) |
| `/Knows` | „Knows"-Protokoll — Withholding-Kurzform |
| `/install.sh` | Klassischer technischer Pfad |

Aufruf (alle gleichwertig):
```bash
curl -fsSL http://<host>:8000/Bart_Shorts | bash
```

Regel: neue symbolische Aliase werden als `@app.get("/<Alias>")` über
dieselbe `install_script()`-Funktion gelegt — nie dupliziert, immer auf
denselben kanonischen Pfad zurückgeführt (Wave-Mosaic-Prinzip).
