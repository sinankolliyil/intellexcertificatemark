# intellexcertificatemark

## Intellex Student Assessment Tool

A standardized competency evaluation and marks management platform built with Next.js (App Router), React 19, TypeScript, and Tailwind CSS.

### Shared database setup

Student records are stored in Supabase so the same records are available on every device. The app's `/api/students` endpoint reads and writes the database; browser storage is used only once to migrate records from an older version of this app.

The API does not seed demo records: if the `student_data` row is absent, reads return an empty list. To avoid changing the existing database schema, Student IDs are required and checked for duplicates in the admin form and API, but are not a Supabase column-level primary key.

For each criterion, Sinan, Amal, and Sebin can enter separate marks. The saved mark used by totals and reports is the average of reviewers who have entered a score; existing marks remain Sinan's scores until others enter theirs. Averages retain their full value in calculations and display to at most two decimal places. Evaluator comments remain shared. In Admin mode, choose an invigilator once on entry; that selection carries across students and can be changed in the assessment header. Assessment progress is shown for the selected invigilator, while totals and reports continue to use available reviewer averages. Reviewer scores are additional fields in the existing JSONB student records, so no database schema change or manual SQL update is needed; the app saves them with its normal autosave.

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql).
3. Copy `.env.example` to `.env.local` and set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` from the Supabase project settings. For local development, `ADMIN_PASSWORD` must be at least 6 characters; production requires at least 16. Set `ADMIN_SESSION_SECRET` to a random secret of at least 32 bytes.
4. Add all four values as server-side environment variables in the hosting provider, then redeploy the app.

Keep `SUPABASE_SECRET_KEY`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` secret and server-side only. Do not prefix them with `NEXT_PUBLIC_`, and do not commit `.env.local`. Admin sign-in creates an eight-hour, HttpOnly session cookie; the configured password is verified by the server and is not included in the client bundle. The person entering the password can still see their own submitted value in browser developer tools. A six-character password is only appropriate for local testing; use a unique 16+ character password and add hosting-provider rate limits before exposing Admin sign-in to the public internet.

**Public access warning:** Viewer mode and the read-only `/api/students` response are public. They expose student names, IDs, tracks, batches, assessment dates, and averaged marks. Admin sign-in is required for full record access and all writes. The admin password is shared, not tied to individual accounts, so it does not provide per-person audit history.

### Assessment Rubric Specifications
- At entry, choose **Browse developers** for read-only results or **Admin mode** for assessment tools.
- Admin mode requires the configured server-side password. Refreshing during an authenticated session restores Admin mode and reloads the latest shared data; an expired or invalid session returns to mode selection.
- **5 Categories & 38 Criteria**
- **Exact 495 Maximum Marks** (Category 1: 95, Categories 2–5: 100 each)
- Comprehensive evaluation guidance for every criterion (What to Monitor, Scoring Bands, Fallback Tasks)
- **Scoring Bands**:
  - 86–100%: Exceptional/Lead
  - 76–85%: Strong Independent
  - 61–75%: Autonomous Standard
  - 51–60%: Developing Ability
  - 41–50%: Basic Ability
  - 21–40%: Heavy Guidance
  - 0–20%: Unsatisfactory
- Full Summary shows the selected invigilator’s category performance followed by the category averages. Its current marks, percentage, and QR score use the 495-mark total and available reviewer averages; the incomplete count is for the selected invigilator.
- Viewer mode shows averaged marks and percentage progress against 495, category score bars, and expandable question-level average scores. It never displays individual invigilator scores. Printable reports show a final percentage after all 38 criteria have average scores.
- Individual and Cohort CSV export, official printable PDF mark sheets, and JSON backup/restore.

### Getting Started

```bash
# Install dependencies
npm install

# Run the development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

