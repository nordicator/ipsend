@AGENTS.md

# IPSend — Project Context

## What This App Does
A client-side tool for teachers to distribute PDF files to students via Gmail. No backend. No database. Everything runs in the browser.

## Two Main Sections

### 1. Roster Manager (Tab 1)
- Teacher inputs class code, year, period
- Adds students (name + email) manually
- Can import an existing CSV to populate the roster
- Exports roster as `{ClassCode}_{Year}_{Period}.csv`

### 2. Email Sender (Tab 2) — 4-step wizard
1. **Upload** — teacher uploads a CSV of students + one or more PDFs
2. **Assign** — for each PDF, tag which students receive it; optionally add a per-student note (this becomes the email body)
3. **Review** — grouped by student: shows which PDFs + notes each student will receive
4. **Send** — enter subject line, sign in with Google (OAuth), send all emails via Gmail API

Each student receives one email with all their assigned PDFs attached (as-is, unmodified) and their note as the email body.

## Architecture Decisions

- **No backend, no API routes.** Everything is client-side. Mark all interactive components `'use client'`.
- **Gmail API called directly from the browser** using an access token from Google Identity Services (GIS). No client secret needed — GIS handles the PKCE/token flow.
- **IndexedDB via `idb`** for caching app state between sessions (PDF binary files + assignments). localStorage is avoided because PDFs exceed the 5MB limit.
- **papaparse** for all CSV parsing and generation.
- **Google Identity Services** loaded via Next.js `<Script>` tag (no npm package) from `https://accounts.google.com/gsi/client`.

## Environment Variables
```
NEXT_PUBLIC_GOOGLE_CLIENT_ID=   # OAuth 2.0 Client ID from Google Cloud Console
```

## Google Cloud Setup (one-time, done by the developer — not the teacher)
1. Create a project in Google Cloud Console
2. Enable the **Gmail API**
3. Create an **OAuth 2.0 Client ID** — type: Web Application
4. Add authorized JavaScript origins: `http://localhost:3000` and the Vercel deployment URL
5. Paste the Client ID into `.env.local` and into Vercel environment variables
The teacher just visits the deployed URL and clicks "Sign in with Google" — no setup on their end.

## Data Model
```ts
type Student = { name: string; email: string }
type PdfFile = { id: string; filename: string }  // binary in IndexedDB
type Assignment = {
  pdfId: string
  students: Array<{ studentEmail: string; note: string }>
}
```

## File Structure
```
app/
  page.tsx                    ← tab shell, Client Component
  components/
    RosterManager.tsx
    email-sender/
      EmailSender.tsx         ← step coordinator
      UploadStep.tsx
      AssignStep.tsx
      ReviewStep.tsx
      SendStep.tsx
    ui/
      FileDropzone.tsx
      StudentBadge.tsx
  lib/
    types.ts
    db.ts                     ← idb helpers
    gmail.ts                  ← MIME composition + Gmail API calls
    csv.ts                    ← papaparse wrappers
    state.tsx                 ← React context
```

## Email Format
- **To:** student's email
- **Subject:** entered by teacher in Step 4
- **Body:** the per-student note (blank if none)
- **Attachments:** all PDFs assigned to that student, base64-encoded MIME

## Key Libraries
- `papaparse` + `@types/papaparse`
- `idb`
- Google Identity Services (CDN script, not npm)

## Caching
- Write to IndexedDB on every state change (debounced ~500ms)
- On app load: detect cached session → offer "Resume previous session?"
- Clear session after successful send or via manual button

## CSV Export Naming
Format: `{ClassCode}_{Year}_{Period}.csv`
Example: `CS101_2026_P3.csv`

## Deployment
Vercel. No server-side features used, so no special config needed beyond setting the `NEXT_PUBLIC_GOOGLE_CLIENT_ID` env var in Vercel dashboard.
