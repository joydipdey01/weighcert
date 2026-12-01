# WeighCert R76
OIML R 76-1 test-report generator for non-automatic weighing instruments. Owner: Joydip Dey.
Next.js 15 (App Router) + Supabase (auth, database) + Groq (assistant) + PDF reports in English, Hindi and Bengali.

## 1. Run on your laptop
1. Install Node.js 18.18 or newer.
2. `npm install` (run it again after every update, new packages may be added).
3. Copy `.env.example` to `.env.local` and fill in the keys (table below). Save the file.
4. Supabase > SQL Editor: run the whole of `supabase/schema.sql` (safe to re-run).
5. Supabase > Authentication > Emails > Templates: in "Confirm signup" and "Reset password" show the code with `{{ .Token }}` instead of the link. Set OTP length to 6. Add SMTP (e.g. Gmail: smtp.gmail.com, port 465, Google App Password).
6. Make yourself admin: `update public.profiles set role='admin' where id=(select id from auth.users where email='YOUR_EMAIL');`
7. `npm run dev`, open http://localhost:3000

## 2. Environment variables
| Name | Where to find it | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase > Project Settings > API > Project URL | public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | same page, anon / publishable key | public |
| `SUPABASE_SERVICE_ROLE_KEY` | same page, service_role / secret key | **secret, server only** |
| `GROQ_API_KEY` | console.groq.com | **secret, server only**. The model is fixed in code to `openai/gpt-oss-120b` (no variable needed) |
| `GUEST_COOKIE_SECRET` | optional, any long random string | signs the guest-chat cookie; falls back to the service key |

## 3. Push to GitHub
`.env.local` is in `.gitignore`. Before the first push run `git status` and make sure no `.env` file is listed.
```
git init
git add .
git status
git commit -m "WeighCert R76"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/YOUR_REPO.git
git push -u origin main
```

## 4. Deploy on Vercel
1. vercel.com > Add New > Project > import the GitHub repo. Framework is detected as Next.js; keep the defaults.
2. Settings > Environment Variables: add the variables from the table (Production, Preview and Development), then Deploy. **Add them before the first deploy**, otherwise the build fails with "Your project's URL and Key are required".
3. Supabase > Authentication > URL Configuration: set **Site URL** to your Vercel address (https://your-app.vercel.app) and add it under **Redirect URLs**. Do the same for a custom domain.
4. Open the live site, create an account, save a test report and download the PDF in all three languages.
5. Whenever you change an environment variable in Vercel, redeploy for it to take effect.

## 5. Features worth knowing
- **AI model:** always `openai/gpt-oss-120b` on Groq, set as `GROQ_MODEL` in `lib/groq.ts`. There is no fallback model and no environment override, so local, GitHub and Vercel all use the same model.
- **Guest chat:** visitors without an account get 2 free assistant replies (signed httpOnly cookie, checked on the server). Then the assistant asks them to create an account or log in.
- **Assistant identity:** it never names the AI model or company behind it (prompt rule, direct answer for identity questions, and an output filter).
- **PDF reports:** English uses pdf-lib; Hindi and Bengali use pdfkit with Noto fonts (automatic fallback to pdf-lib). Every PDF carries the signature image, the name `Demo` and the download date (India time). Change `SIGN_NAME` in `app/api/report/[id]/pdf/route.ts` to use another name.

## 6. Security summary
- Row Level Security is on for `reports` and `profiles`. The `anon` role has no access; signed-in users can only read and delete their own reports; reviewers can change only status and note, never their own reports, and the reviewer id is stamped by the database.
- Reports are checked and the verdict is calculated on the server; the browser cannot write a verdict. Report content is read-only after saving (database trigger).
- Table privileges are locked down in `supabase/schema.sql`; function permissions and search paths are pinned.
- Security headers (CSP, HSTS, frame blocking, COOP, nosniff, referrer and permissions policy) are set in `next.config.mjs`.
- API routes check the login, rate-limit per user and IP (per minute and per day), cap request size and validate every field.
- Secrets are only read on the server. The service role key never reaches the browser.
- Dependabot is enabled; run `npm audit` before releases and update `next` to the latest 15.x patch.

## 7. Troubleshooting
- "Your project's URL and Key are required": `.env.local` is missing or not saved (local), or the variables are missing in Vercel. Restart `npm run dev` / redeploy after changing them.
- "Could not save the report" and the terminal shows `permission denied`: run `supabase/schema.sql` again.
- A PDF in Hindi/Bengali fails: the page shows the reason in development; the terminal prints `PDF build failed`.
