# AI Builder

> A v0.dev / Lovable-style AI website builder with live preview

## Features

- 🧠 **Dual AI backend** — Switch between Gemini and Grok
- 💬 **Conversational chat** — Iterative refinement
- 🔴 **Live preview** — Sandboxed iframe showing rendered output
- 📝 **Monaco Editor** — Syntax-highlighted code editor with tabs
- 📦 **Download as ZIP** — Export complete project
- 📋 **Copy code** — One-click copy to clipboard
- 🎨 **Multiple output formats** — HTML or React JSX
- 🌙 **Dark/Light mode** — Toggle with smooth transition

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` (already configured):
   ```
   GEMINI_API_KEY=your_key
   GROK_API_KEY=your_key
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   ```
   Use a Google Gemini API key for `GEMINI_API_KEY` and a separate xAI API key for `GROK_API_KEY`. Gemini keys cannot authenticate with Grok.

3. Run the dev server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000)

## Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Vanilla CSS** with CSS variables
- **Monaco Editor** (`@monaco-editor/react`)
- **Google Gemini** (`@google/generative-ai`)
- **xAI Grok** (REST API)
- **Supabase** (database)
- **JSZip** + **file-saver** (ZIP download)
