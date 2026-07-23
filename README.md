# LearnHub

A course & video-learning platform. Admins create courses made of modules
(each embedding a YouTube video); learners enroll, watch, track progress,
and take AI-generated quizzes.

**Stack:** React (Vite) + CSS/JS · Convex (backend + DB) · Clerk (auth)
**External APIs:** YouTube Data API v3 · Gemini API · Resend

This project was scaffolded with all source files written out, but **has
not been run** (the sandbox that generated it has no network access, so
`npm install` / `npx convex dev` couldn't be executed here). Every file
was checked for syntax errors, but you'll want to run it locally before
relying on it.

## 1. Install dependencies

```bash
npm install
```

## 2. Set up Convex

```bash
npx convex dev
```
This logs you into Convex, creates a deployment, and generates
`convex/_generated/` (the typed `api` object the frontend imports).
Keep this running in a terminal — it hot-reloads your backend functions.

## 3. Set up Clerk

1. Create an app at https://dashboard.clerk.com
2. In Clerk's dashboard, create a **JWT Template** named `convex` (Clerk
   has a built-in Convex template) — this is what makes `CLERK_JWT_ISSUER_DOMAIN`
   work.
3. Copy your publishable key and issuer domain.

## 4. Environment variables

Copy `.env.example` to `.env.local` and fill in:
```
VITE_CONVEX_URL=...          # printed by `npx convex dev`
VITE_CLERK_PUBLISHABLE_KEY=... # from Clerk dashboard
```

Set backend secrets on Convex (these are NOT prefixed with `VITE_` —
they're only used server-side inside Convex actions):
```bash
npx convex env set CLERK_JWT_ISSUER_DOMAIN https://your-app.clerk.accounts.dev
npx convex env set YOUTUBE_API_KEY <your key>
npx convex env set GEMINI_API_KEY <your key>
npx convex env set RESEND_API_KEY <your key>
npx convex env set RESEND_FROM_EMAIL "LearnHub <onboarding@resend.dev>"
```

Where to get each key:
- **YouTube Data API v3**: Google Cloud Console → enable "YouTube Data API v3" → Credentials → API key
- **Gemini API**: https://aistudio.google.com/apikey
- **Resend**: https://resend.com → API Keys (free tier: 3,000 emails/month)

## 5. Run the app

In one terminal: `npx convex dev`
In another: `npm run dev`

Visit http://localhost:5173

## 6. Make yourself an admin

New sign-ups default to the `learner` role. To promote your account:
1. Open the Convex dashboard → Data → `users` table
2. Find your row and edit `role` from `learner` to `admin`
3. Refresh the app — you'll see an "Admin" link in the navbar

## Project structure

```
convex/               Backend: schema, queries, mutations, actions
  schema.ts            Database tables
  model.ts             requireUser / requireAdmin auth helpers
  users.ts             Clerk → Convex user sync
  courses.ts           Course CRUD + admin progress view
  modules.ts           Module CRUD + YouTube metadata fetch (action)
  youtubeHelpers.ts    YouTube Data API v3 helper functions
  enrollments.ts       Enroll + list enrollments
  progress.ts          Mark-complete + per-course progress
  quizzes.ts           Gemini-powered quiz generation (action)
  emails.ts            Resend-powered transactional emails (action)

src/
  main.jsx             Clerk + Convex provider setup
  App.jsx              Routes
  components/          Navbar, CourseCard, VideoPlayer, ModuleList, etc.
  pages/               Home, CourseDetail, AdminDashboard, AdminCourseManage
  hooks/useSyncUser.js Syncs Clerk identity into Convex on load
```

## Known follow-ups / stretch ideas
- Module drag-to-reorder UI (backend `modules.reorder` mutation is ready; wire up a drag library)
- Unsplash-based default cover images when an admin skips uploading one
- Stripe integration if you want to gate paid courses
