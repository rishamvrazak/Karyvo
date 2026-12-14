# Karyvo — Smart Resume Builder

*Build your career. Make your mark.*

Karyvo is a full-stack resume builder built with React, Vite, Tailwind CSS v4, and Node.js/Express.

## Features

- **8 Distinct Resume Templates**: Modern, Minimal, Professional, Executive, Creative, Technical, Academic, and Compact.
- **Drag-and-Drop Section Reordering**: Reorder sections on desktop and mobile (`@dnd-kit`), synced with live preview and PDF export.
- **Complete Resume Sections**: Personal Info & Profile Photo (with automatic compression), Summary, Skills, Work Experience, Education, Projects, Certifications, Languages, Achievements, Volunteer Experience, Interests, and Custom Sections.
- **PDF Resume Import**: Extract selectable text from existing PDFs (`pdfjs-dist`) and review/edit fields before importing.
- **ATS Readiness & Keyword Checker**: Evaluate completeness and compare against any job description.
- **AI Writing Assistance**: Enhance Professional Summary and Work Experience descriptions via Groq API (`server/server.js`).
- **Auth, Cloud Sync & Shareable Links**: Works out of the box with local Express + JSON storage, or connect Supabase using `supabase_schema.sql` and `client/.env`.
- **A4 Print-Ready PDF Export**: Clean print CSS with preserved colors and layouts.

## Setup

### 1. Backend
```bash
cd server
npm install
cp .env.example .env
# Add your GROQ_API_KEY to server/.env
npm run dev
```

### 2. Frontend
```bash
cd client
npm install
# Optional: copy .env.example to .env and add Supabase credentials
npm run dev
```
