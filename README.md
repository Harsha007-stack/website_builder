# 🚀 AI Builder

### AI-Powered Website Generation Platform

Build websites using natural language. Generate code, preview it instantly, refine it through AI conversations, and export your projects.

<p align="center">
  <b>Describe → Generate → Preview → Refine → Export</b>
</p>

---

## 🌟 Overview

**AI Builder** is an AI-powered website development platform inspired by tools like v0.dev and Lovable.

It allows users to generate websites through natural-language prompts, interactively refine the generated output, preview websites in real time, edit source code, and export complete projects.

Instead of manually writing every component and layout, users can communicate their requirements to AI and iteratively transform their ideas into working website interfaces.

The platform integrates multiple AI providers, giving users the flexibility to switch between Google Gemini and xAI Grok.

---

## ✨ Features

### 🤖 AI-Powered Website Generation
- Generate website interfaces using natural-language prompts.
- AI-assisted HTML and React JSX generation.
- Turn ideas into functional website layouts.
- Support iterative development through AI conversations.

### 💬 Conversational AI Refinement
- Improve generated websites through follow-up prompts.
- Modify layouts, styling, and content conversationally.
- Iteratively enhance generated code.
- Switch between AI providers.

### 🖥️ Live Website Preview
- Instantly preview generated websites.
- Sandboxed iframe rendering.
- Preview generated output without leaving the builder.
- Visualize changes during the development process.

### 📝 Integrated Code Editor
- Monaco Editor integration.
- Syntax-highlighted code editing.
- Tab-based file editing.
- Inspect and modify generated source code.
- Copy generated code to clipboard.

### 📦 Project Export
- Download complete generated projects as ZIP files.
- Export website source files.
- Copy generated code.
- Save generated output for further development.

### 🎨 Multiple Output Formats
- HTML website generation.
- React JSX generation.
- Flexible output for different development workflows.

### 🌙 Modern User Interface
- Dark mode and light mode.
- Smooth theme transitions.
- Responsive builder interface.
- Developer-friendly editing experience.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 14 | Application framework |
| TypeScript | Type-safe development |
| Google Gemini | AI-powered website generation |
| xAI Grok | Alternative AI generation provider |
| Monaco Editor | Integrated code editor |
| Supabase | Backend and database integration |
| JSZip | ZIP project generation |
| FileSaver.js | Download generated files |
| CSS Variables | Dynamic styling and theming |

---

## 🏗️ Architecture

```text
                 USER PROMPT
                      |
                      v
              AI BUILDER INTERFACE
                      |
                      v
             AI PROVIDER SELECTION
                /           \
               /             \
              v               v
         GEMINI API        GROK API
              \               /
               \             /
                v           v
             GENERATED WEBSITE
                      |
          +-----------+-----------+
          |           |           |
          v           v           v
      LIVE PREVIEW  CODE EDITOR  EXPORT
          |           |           |
          v           v           v
       IFRAME      MONACO       ZIP FILE
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have:

- Node.js installed.
- npm installed.
- Google Gemini API key.
- xAI Grok API key.
- Supabase project credentials.

### 1. Clone the Repository

```bash
git clone https://github.com/Harsha007-stack/website_builder.git
```

### 2. Navigate to the Project

```bash
cd website_builder
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
GEMINI_API_KEY=your_gemini_api_key

GROK_API_KEY=your_grok_api_key

NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url

NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

**Important:** Keep private API keys and service-role credentials secure. Never expose them in client-side code or commit them to GitHub.

Use separate API credentials for Gemini and Grok.

### 5. Run the Development Server

```bash
npm run dev
```

### 6. Open the Application

Navigate to:

```text
http://localhost:3000
```

---

## 💡 How It Works

### Step 1: Describe Your Website

Enter a natural-language prompt describing the website you want to build.

Example:

> Create a modern portfolio website for a software engineer with a dark theme, projects section, skills, experience and contact form.

### Step 2: Generate

The selected AI provider processes your prompt and generates website code.

### Step 3: Preview

View the generated website in the integrated sandboxed preview.

### Step 4: Refine

Use conversational prompts to improve the generated website.

### Step 5: Edit

Open the integrated Monaco Editor to inspect and modify the generated code.

### Step 6: Export

Copy the code or download the generated project as a ZIP file.

---

## 🔐 Security

- Keep AI provider API keys server-side.
- Never expose Supabase service-role credentials to the browser.
- Configure appropriate Supabase database permissions.
- Validate AI-generated output before rendering.
- Use sandboxed rendering for generated website previews.

---

## 🎯 Project Goals

- Simplify website development using AI.
- Reduce repetitive frontend development.
- Enable conversational website customization.
- Provide instant visual feedback.
- Make generated source code accessible and exportable.
- Build an extensible AI-assisted development environment.

---

## 👨‍💻 Developer

**Harshavardhan S Kale**

GitHub: [@Harsha007-stack](https://github.com/Harsha007-stack)

Project Repository: [AI Builder](https://github.com/Harsha007-stack/website_builder)

---

## 📜 License

Please refer to the repository's license information before redistributing or using this project commercially.

---

<p align="center">
  <b>AI Builder — From Prompt to Website.</b>
</p>

## Live collaboration

Run [`supabase/collaboration.sql`](./supabase/collaboration.sql) in the Supabase SQL Editor and enable **Anonymous Sign-Ins** under Supabase Auth providers. Re-run the script after schema updates. This lets collaborators join without email. In the app, open **Collaborate**, choose **Continue without email**, and start a shared project. Create an invite link and send it directly or use **Share on WhatsApp**.

The **Save** button saves the current code and conversation to Supabase; edits and AI responses also save automatically. Anyone holding an invite link can join; links expire in 7 days and work once. Anonymous sessions are tied to the current browser, so signing out or clearing its site data can lose access. Updates sync through Supabase Realtime. Concurrent simultaneous edits use last-save-wins behavior; this is not a conflict-free editing engine.

For production, consider enabling CAPTCHA for anonymous sign-ins to reduce automated account abuse.
