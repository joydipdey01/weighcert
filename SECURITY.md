# Security
- Never commit `.env.local` or any key. `.gitignore` already excludes it. If a key is ever pushed by mistake, rotate it in Supabase / Groq straight away.
- `SUPABASE_SERVICE_ROLE_KEY` and `GROQ_API_KEY` are server-only. Never give them a `NEXT_PUBLIC_` prefix.
- Report a vulnerability by email to the owner (see the Contact link in the app footer). Please do not open a public issue for security problems.
- Keep dependencies current: Dependabot is enabled in `.github/dependabot.yml`; also run `npm audit` before each release.
