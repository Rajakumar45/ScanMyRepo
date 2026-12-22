# ScanMyRepo

Paste a public GitHub link and find leaked keys, vulnerable packages and risky files, with a fix for each one.

**Try it: [scanmyrepo.vercel.app](https://scanmyrepo.vercel.app)** (no sign-up)

[![Report for OWASP/NodeGoat: critical risk, 11 problems in 92 files](docs/report.png)](https://scanmyrepo.vercel.app)

*A real scan of [OWASP/NodeGoat](https://github.com/OWASP/NodeGoat), an app that is insecure on purpose. Results change as new vulnerabilities are published.*

## What it checks

| Check | What it finds |
| --- | --- |
| Keys and passwords | AWS, GitHub, Google, Stripe, Slack, OpenAI and Anthropic keys, JWTs, private keys, and passwords typed into code |
| Packages | Known vulnerabilities in `package.json` and `requirements.txt`, looked up in [OSV.dev](https://osv.dev) |
| Risky files | Committed `.env` files, SSH keys and credentials files, or a missing `.gitignore` |

The report gives the repo a risk level (clear, light, high or critical) and lists the most serious problems first. Secrets are masked before they leave the server.

If something couldn't be checked, the report says so. For example, `Flask>=3.0` has no exact version to look up, so it is shown as "Not checked" and never as clear.

## What it doesn't check

- Private repos
- Older commits, so a key deleted last week won't show up
- Mistakes in an app's own logic, such as a missing login check
- Files over 512 KB, or anything past the first 2,000 files
- Packages for languages other than JavaScript and Python

For npm ranges like `^1.4.2`, it checks the lowest version the range allows, which may be older than the one installed.

A clear result means these checks found nothing. It doesn't prove the code is safe.

## How it works

1. The API downloads the repo from GitHub as a tarball and reads it in memory. There is no database, and nothing is saved.
2. Pattern rules look for keys and risky files, and packages are sent to OSV.dev in one batch.
3. Each finding gets a severity, an explanation and a fix, and the page sorts them.

**Backend:** Python, FastAPI, httpx  
**Frontend:** React, TypeScript, Vite, Tailwind CSS  
**Hosting:** Vercel, with the site and the API as two projects

## Run it locally

You need Python 3 and Node.js.

```bash
# API
cd server
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

```bash
# Site, in a second terminal
cd client
npm install
npm run dev
```

Open http://localhost:5173 and scan `OWASP/NodeGoat`.

### Optional settings

Copy `server/.env.example` to `server/.env` to change these:

| Setting | What it does |
| --- | --- |
| `GITHUB_TOKEN` | Raises GitHub's request limit |
| `ANTHROPIC_API_KEY` | Has Claude write the explanations. It is off on the live site, which uses prewritten ones |
| `ALLOWED_ORIGINS` | Sites allowed to call the API |

## API

`POST /api/scan` with `{ "repo_url": "owner/repo" }` returns `{ repo, summary, findings, coverage, ai_enabled }`.

`GET /api/health` returns `{ status, ai_enabled }`.

## Ideas for later

- Comment on pull requests through a GitHub App
- Links for sharing a report
- Go, Rust and Java packages
- Scanning older commits

---

Built by Raja Kumar in Bangalore
