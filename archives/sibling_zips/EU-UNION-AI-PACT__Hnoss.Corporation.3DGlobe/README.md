<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# 🌍 Hnoss Corporation 3D Globe

Holographisches 3D-Globus-Projekt mit KI-Integration und interaktiven Features.

## 🚀 Features

- **Interactive 3D Globe**: React Three Fiber basierte Erdvisualisierung
- **AI Assistant**: Integrierter Chat-Assistent mit Google Gemini
- **Code Agent Panel**: Intelligente Code-Analyse und -Unterstützung
- **Audio Reactor**: Reaktive Audio-Visualisierung
- **Holographic Effects**: Futuristische holographische UI-Elemente
- **Tribunal Sigil**: Mystisches Sigil-System

## 📋 Voraussetzungen

- Node.js 20.x oder höher
- npm oder yarn

## 🛠️ Lokale Installation

1. **Repository klonen:**
   ```bash
   git clone https://github.com/EU-UNION-AI-PACT/Hnoss.Corporation.3DGlobe.git
   cd Hnoss.Corporation.3DGlobe
   ```

2. **Dependencies installieren:**
   ```bash
   npm install
   ```

3. **Umgebungsvariablen konfigurieren:**
   ```bash
   cp .env.example .env.local
   ```
   Trage deinen Gemini API Key in `.env.local` ein:
   ```
   VITE_GEMINI_API_KEY=your_actual_api_key_here
   ```

4. **Development Server starten:**
   ```bash
   npm run dev
   ```
   
   Die App läuft dann auf `http://localhost:5173`

## 🚀 Deployment mit Coolify

Dieses Projekt ist vollständig für Coolify vorbereitet und kann direkt über die GitHub-Integration deployed werden.

### Coolify Deployment-Optionen

Das Projekt unterstützt zwei Deployment-Methoden:

#### Option 1: Docker (Empfohlen für Production)
- **Dockerfile**: Nutzt Multi-Stage-Build für optimale Performance
- **Port**: 80
- **Webserver**: Nginx
- **Build-Prozess**: Automatisch durch Docker

#### Option 2: Nixpacks
- **nixpacks.toml**: Alternative Build-Methode
- **Port**: Wird automatisch von Coolify gesetzt (Standard: 4173)
- **Start-Command**: `npm run start`

### 🔧 Coolify Setup-Anleitung

1. **In Coolify einloggen** und neues Projekt erstellen

2. **Git Repository verbinden:**
   - Wähle "GitHub" als Source
   - Repository: `EU-UNION-AI-PACT/Hnoss.Corporation.3DGlobe`
   - Branch: `main`

3. **Build-Methode wählen:**
   - Für Docker: Dockerfile wird automatisch erkannt
   - Für Nixpacks: `nixpacks.toml` wird automatisch erkannt

4. **Umgebungsvariablen setzen:**
   ```
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   ```
   ⚠️ **Wichtig**: Diese Variable muss als Build-Time Variable gesetzt werden!

5. **Port-Konfiguration:**
   - Docker: Port 80
   - Nixpacks: Port wird automatisch erkannt

6. **Deploy starten** – Coolify übernimmt den Rest!

### 📝 Coolify Environment Variables

Stelle sicher, dass folgende Environment Variable gesetzt ist:

| Variable | Beschreibung | Erforderlich |
|----------|--------------|--------------|
| `VITE_GEMINI_API_KEY` | Google Gemini API Key | Ja |

### 🔒 Sicherheitshinweis

⚠️ Der Gemini API Key wird im Frontend verwendet und ist daher im Browser sichtbar. Für Production-Umgebungen wird empfohlen, die KI-Calls über einen Backend-Proxy zu leiten, um den API Key zu schützen.

## 📦 Build-Befehle

```bash
# Development
npm run dev

# Production Build
npm run build

# Preview Production Build
npm run preview

# Start (Production)
npm run start
```

## 🏗️ Projekt-Struktur

```
Hnoss.Corporation.3DGlobe/
├── components/
│   ├── AudioReactor.tsx       # Audio-Visualisierung
│   ├── ChatAssistant.tsx      # KI-Chat-Interface
│   ├── CodeAgentPanel.tsx     # Code-Analyse-Panel
│   ├── HologramScene.tsx      # 3D-Hologram-Szene
│   ├── TribunalSigil.tsx      # Sigil-System
│   └── UIOverlay.tsx          # UI-Overlay-Komponenten
├── App.tsx                     # Haupt-App-Komponente
├── index.tsx                   # Entry Point
├── index.html                  # HTML Template
├── Dockerfile                  # Docker Build-Konfiguration
├── nixpacks.toml              # Nixpacks Build-Konfiguration
├── nginx.conf                  # Nginx Server-Konfiguration
├── vite.config.ts             # Vite Build-Konfiguration
├── tsconfig.json              # TypeScript-Konfiguration
└── package.json               # NPM Dependencies
```

## 🛠️ Technologie-Stack

- **Frontend**: React 19.2, TypeScript
- **3D Engine**: Three.js, React Three Fiber, Drei
- **Build Tool**: Vite 6.2
- **AI Integration**: Google Gemini AI
- **Deployment**: Docker, Nginx, Coolify
- **Alternative Build**: Nixpacks

## 📄 Lizenz

© 2025 Hnoss Corporation. Alle Rechte vorbehalten.

## 🤝 Support

Bei Fragen oder Problemen öffne bitte ein Issue im GitHub Repository.

---

**Made with ❤️ by Hnoss Corporation**
