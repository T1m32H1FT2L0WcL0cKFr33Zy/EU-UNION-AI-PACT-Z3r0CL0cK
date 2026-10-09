# 🚀 Coolify Deployment Guide

Vollständige Anleitung zur Bereitstellung des Hnoss Corporation 3D Globe Projekts auf Coolify.

## 📋 Übersicht

Coolify erkennt automatisch die Build-Konfiguration durch:
- `Dockerfile` (bevorzugt)
- `nixpacks.toml` (alternativ)

## 🔧 Schritt-für-Schritt Anleitung

### 1. Coolify Dashboard öffnen

Navigiere zu deiner Coolify-Instanz und logge dich ein.

### 2. Neues Projekt erstellen

1. Klicke auf **"+ New Project"**
2. Wähle **"Git Repository"**

### 3. Repository verbinden

1. **Source Type**: GitHub
2. **Repository URL**: `https://github.com/EU-UNION-AI-PACT/Hnoss.Corporation.3DGlobe.git`
3. **Branch**: `main`
4. **Auto Deploy**: Aktivieren (optional, empfohlen)

### 4. Build-Konfiguration

Coolify erkennt automatisch:

#### Mit Dockerfile (Empfohlen):
- **Build Pack**: Dockerfile
- **Dockerfile Path**: `./Dockerfile`
- **Port**: `80`
- **Health Check Path**: `/` (optional)

#### Mit Nixpacks (Alternative):
- **Build Pack**: Nixpacks
- **Start Command**: `npm run start`
- **Port**: Wird automatisch erkannt

### 5. Environment Variables konfigurieren

⚠️ **Wichtig**: Diese müssen als **Build-Time** Environment Variables gesetzt werden!

| Variable | Wert | Typ | Erforderlich |
|----------|------|-----|--------------|
| `VITE_GEMINI_API_KEY` | Dein Gemini API Key | Build-Time | ✅ Ja |
| `PORT` | 4173 (nur für Nixpacks) | Runtime | Nur bei Nixpacks |

**So setzt du Environment Variables in Coolify:**

1. Gehe zu deinem Service
2. Klicke auf **"Environment Variables"**
3. Klicke auf **"+ Add Variable"**
4. Setze:
   - **Key**: `VITE_GEMINI_API_KEY`
   - **Value**: Dein tatsächlicher API Key
   - **Type**: **Build-Time** (wichtig!)
5. Speichern

### 6. Erweiterte Einstellungen (Optional)

#### Resource Limits:
- **CPU**: 1-2 Cores
- **Memory**: 512 MB - 1 GB (abhängig von Traffic)

#### Volumes (nicht erforderlich):
Keine persistenten Volumes nötig für dieses Frontend-Projekt.

#### Custom Domain:
1. Gehe zu **"Domains"**
2. Füge deine Domain hinzu
3. Coolify konfiguriert automatisch SSL via Let's Encrypt

### 7. Deployment starten

1. Klicke auf **"Deploy"**
2. Warte auf den Build-Prozess
3. Überprüfe die Logs bei Problemen

## 🔍 Build-Process Ablauf

### Mit Dockerfile:

```
1. Node.js 20 Alpine Image laden
2. Dependencies installieren (npm ci)
3. Vite Build ausführen (mit VITE_GEMINI_API_KEY)
4. Nginx Image laden
5. Build-Artefakte kopieren
6. Nginx auf Port 80 starten
```

### Mit Nixpacks:

```
1. Node.js 20 via Nix installieren
2. Dependencies installieren (npm ci)
3. Build ausführen (npm run build)
4. Preview Server starten (npm run start)
```

## 🌐 Domain & SSL

Coolify verwaltet automatisch:
- SSL-Zertifikate (Let's Encrypt)
- HTTP → HTTPS Redirect
- Automatische Zertifikat-Erneuerung

**Domain konfigurieren:**
1. DNS A-Record auf Coolify-Server IP setzen
2. Domain in Coolify hinzufügen
3. Warten (~5 Minuten für SSL)

## 📊 Monitoring & Logs

### Logs anzeigen:
```bash
# In Coolify Dashboard
Service → Logs → Live Logs
```

### Wichtige Log-Einträge:
- `npm ci`: Dependency Installation
- `npm run build`: Build-Process
- `nginx`: Server-Start (bei Dockerfile)
- Fehler mit `VITE_GEMINI_API_KEY`: API Key fehlt

## 🔄 Auto-Deploy einrichten

Coolify kann automatisch deployen bei jedem Git-Push:

1. Gehe zu **Service Settings**
2. Aktiviere **"Auto Deploy"**
3. Wähle **Branch**: `main`
4. **Deploy on Push**: Aktivieren

Coolify nutzt GitHub Webhooks für automatische Deployments.

## 🐛 Troubleshooting

### Build schlägt fehl

**Problem**: `VITE_GEMINI_API_KEY is not defined`

**Lösung**: 
- Überprüfe, ob die Variable als **Build-Time** gesetzt ist
- Nicht als Runtime Variable setzen!

**Problem**: `Cannot find module`

**Lösung**:
```bash
# Lösche Build-Cache in Coolify
Service → Actions → Clear Build Cache
```

### App startet nicht

**Problem**: Port-Fehler

**Lösung**:
- Dockerfile: Port 80 in Coolify setzen
- Nixpacks: Port-Variable `PORT=4173` setzen

**Problem**: Nginx 404 Error

**Lösung**:
- Prüfe [nginx.conf](nginx.conf) - `try_files` muss auf SPA konfiguriert sein

### Performance-Probleme

**Lösung**:
1. Resource Limits erhöhen
2. CDN einrichten (Cloudflare)
3. Build-Optimierung in [vite.config.ts](vite.config.ts)

## 🔒 Sicherheit

### API Key Schutz

⚠️ **Wichtig**: Der `VITE_GEMINI_API_KEY` ist im Frontend-Bundle sichtbar!

**Produktions-Empfehlung**:
1. Backend-API erstellen
2. API-Calls über Backend-Proxy leiten
3. API Key nur im Backend verwenden

**Temporäre Absicherung**:
- API Key Restrictions in Google Cloud Console
- Rate Limiting aktivieren
- Nur spezifische Domains erlauben

### Nginx Security Headers

Die [nginx.conf](nginx.conf) enthält bereits Security-Header:
- `X-Frame-Options`
- `X-Content-Type-Options`
- `X-XSS-Protection`

## 📈 Skalierung

### Horizontale Skalierung:
- Coolify unterstützt mehrere Instanzen
- Load Balancer automatisch konfiguriert

### Vertikale Skalierung:
- CPU/RAM in Service Settings erhöhen

## 🔧 Wartung

### Updates deployen:
```bash
git push origin main
# Auto-Deploy triggert automatisch
```

### Manuelle Redeploy:
```
Service → Actions → Redeploy
```

### Rollback:
```
Service → Deployments → Wähle alte Version → Redeploy
```

## 📚 Zusätzliche Ressourcen

- [Coolify Dokumentation](https://coolify.io/docs)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Vite Production Build](https://vitejs.dev/guide/build.html)
- [Nginx Configuration](https://nginx.org/en/docs/)

## 💡 Tipps & Tricks

1. **Build-Cache nutzen**: Beschleunigt Deployments erheblich
2. **Environment Variables sichern**: Backup in Passwort-Manager
3. **Monitoring einrichten**: Uptime-Checks mit UptimeRobot
4. **Logs regelmäßig prüfen**: Frühzeitige Fehlererkennung
5. **Testing vor Deploy**: GitHub Actions CI/CD nutzen

## 📞 Support

Bei Problemen:
1. Coolify Logs prüfen
2. GitHub Issues durchsuchen
3. Coolify Community Discord
4. Issue in diesem Repo öffnen

---

**Made with ❤️ by Hnoss Corporation**
