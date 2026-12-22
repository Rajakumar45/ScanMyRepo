# 🛡️ ScanMyRepo

**AI security scanner for GitHub repos.** Paste a public repo URL and get back
leaked secrets, vulnerable dependencies, and risky config files — each with a
plain-English explanation and a concrete fix.

> Raw scanners already exist. ScanMyRepo's edge is the **AI explanation layer**:
> it turns cryptic findings into something a developer can actually act on.

---

## What it checks

| Scanner | What it finds |
| --- | --- |
| 🔑 **Secrets** | AWS keys, GitHub/Anthropic/OpenAI/Stripe tokens, private keys, hardcoded passwords |
| 📦 **Dependencies** | Known CVEs in `package.json` / `requirements.txt` via [OSV.dev](https://osv.dev) (free, no key) |
| ⚙️ **Config** | Committed `.env`, SSH keys, credentials files, missing `.gitignore` |

Each finding gets an AI explanation + fix (Claude). **No API key? It still works**
— every finding falls back to a solid rule-based explanation.

## Stack

- **Backend:** Python · FastAPI · httpx (same shape as ChainSentry)
- **Frontend:** React · TypeScript · Vite · Tailwind CSS
- **No `git` binary needed** — repos are fetched as tarballs via the GitHub API.

## Quickstart

```bash
# Backend
cd server
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # optional: add ANTHROPIC_API_KEY for AI explanations
uvicorn app.main:app --reload --port 8000
```

```bash
# Frontend (new terminal)
cd client
npm install
npm run dev                 # opens http://localhost:5173
```

Then paste e.g. `octocat/Spoon-Knife` and hit **Scan**.

## API

`POST /api/scan` → `{ "repo_url": "owner/repo" }`
returns `{ repo, summary, findings[], ai_enabled }`.

`GET /api/health` → `{ status, ai_enabled }`

## Roadmap

- [ ] Swap regex secrets for `gitleaks`
- [ ] GitHub App: auto-comment findings on pull requests
- [ ] Shareable scan report links
- [ ] Support Go / Rust / Java manifests

---

Built by **RAJA KUMAR**, Bangalore.
