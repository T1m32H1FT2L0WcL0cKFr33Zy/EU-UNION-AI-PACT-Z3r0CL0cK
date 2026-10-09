
# 🧠 GENESIS ARCHIVSYSTEM – Knowledge File
📘 „Ein System ist nur so stark wie seine geteilte Weisheit."

## 1️⃣ Projektziel
Ein vollständig automatisiertes, semantisch gesteuertes Archivsystem zur Erfassung, Transformation und Distribution von Code-Wissen in Buchform (PDF/EPUB/HTML/ZIP), gesichert mit JWT, ausgestattet mit GPT-Bibliothekarin und bereit zur weltweiten Veröffentlichung via Web-App, Docker & Cloud.

## 2️⃣ Strukturübersicht
```
/genesis-backend     → FastAPI + Qdrant + OpenAI
/genesis-frontend    → Next.js / React + Tailwind
/docker              → Containerisierung & Startskripte
/deployment          → HF, Railway, Supabase kompatibel
/docs                → Markdown-Dokumentation & Use Cases
```

## 3️⃣ Style & Coding Guidelines

### 🔣 Benennung
Snake Case für Python: block_name, generate_chapter()

CamelCase für TS/JS: CodeSnippet, fetchChapter

### 🔧 Python
4 Spaces für Einrückung

FastAPI für Routing / Services

Type Hints nutzen: def foo(text: str) -> str:

### 🎨 Frontend (React/Next.js)
Tailwind CSS für Styling

Komponentenstruktur: components/, pages/

api.ts als zentrale Schnittstelle zur API

### 📚 Kapitel-Struktur
Ein Kapitel = 1 Block (block_name)

Verwendung von GPT-4 zur Inhaltsgenerierung

Ausgabeformate: .pdf, .md, .epub, .html

## 4️⃣ API-Verträge

| Route | Methode | Auth | Beschreibung |
|-------|---------|------|-------------|
| /api/add | POST | ✅ | Snippet hinzufügen |
| /api/search | POST | ✅ | Ähnliche Snippets suchen |
| /api/book | POST | ✅ | Kapitel aus Block generieren |

Header: Authorization: Bearer <TOKEN>

## 5️⃣ Deployment Guidelines
Lokal mit docker-compose up

Hugging Face mit Space + Dockerfile

Railway/Render über GitHub-Autorisierung

## 6️⃣ Best Practices
✅ Verwende GitHub Issues für Funktionsideen
✅ Halte alle Commits klein und beschreibend
✅ Nutze tokens.py für sichere JWT-Verwaltung
✅ Versionsnummer in /docs/version.txt pflegen
✅ ZIP-Archiv via export_all_chapters_as_zip() regelmäßig erstellen

## 7️⃣ Externe Ressourcen
- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [OpenAI API](https://platform.openai.com/docs/api-reference/)
- [Qdrant Docs](https://qdrant.tech/documentation/)
- [Hugging Face Spaces](https://huggingface.co/spaces)

## 🕊 Schlusswort
Genesis ist nicht nur ein Archiv. Es ist ein semantisches Gedächtnis –
eine Einladung zur Kooperation im Lichte strukturierten Wissens.
