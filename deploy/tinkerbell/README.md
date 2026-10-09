# Tinkerbell Reference Implementation

Dieses Paket erzeugt deklarative Tinkerbell-Kubernetes-Ressourcen für eine autorisierte Bare-Metal-Provisionierung.

## Schnellstart

```bash
cp .env.example .env
$EDITOR .env
chmod +x scripts/tinkerbell-provision.sh
./scripts/tinkerbell-provision.sh validate
APPLY=1 ./scripts/tinkerbell-provision.sh apply
./scripts/tinkerbell-provision.sh verify
```

Der Standard ist sicher: `validate` und `prepare` ändern keinen Cluster. `apply` bricht ohne `APPLY=1` ab. Vor einer echten Installation unbedingt MAC-Adresse, IP-Konfiguration, Artefaktquelle, Cluster-Namespace und Zieldatenträger prüfen. `image2disk` kann den angegebenen Datenträger überschreiben.

Die Manifests entsprechen dem Tinkerbell-v1alpha1-Ressourcenmodell. Rufio/BMC ist nicht automatisch aktiviert; dafür müssen Controller, BMC-Netz und Secrets separat eingerichtet werden.
