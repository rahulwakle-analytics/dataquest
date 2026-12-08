<div align="center">

# 📊 Analyst Forge

### Stop watching tutorials. Start solving real data problems.

A hands-on practice platform for data analysts: write **real SQL**, **real Excel formulas** and **real Python/pandas**,
all running **in your browser**, checked automatically against hidden test data.

[![Live demo](https://img.shields.io/badge/demo-live-2563eb?style=for-the-badge&logo=vercel&logoColor=white)](https://dataquest-zeta.vercel.app)
[![CI](https://img.shields.io/github/actions/workflow/status/rahulwakle-analytics/dataquest/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/rahulwakle-analytics/dataquest/actions/workflows/ci.yml)

![Next.js](https://img.shields.io/badge/Next.js_15-000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06b6d4?logo=tailwindcss&logoColor=white)
![DuckDB](https://img.shields.io/badge/DuckDB_WASM-fff000?logo=duckdb&logoColor=black)
![Pyodide](https://img.shields.io/badge/Pyodide_(CPython)-3776ab?logo=python&logoColor=white)

**[Try it live →](https://dataquest-zeta.vercel.app)**

<img src="docs/screenshots/home.webp" alt="Analyst Forge homepage" width="900">

</div>

---

## ✨ Highlights

| | |
|---|---|
| 🗄️ **SQL Playground** | 35 challenges on two relational databases (retail + HR), executed by **DuckDB compiled to WebAssembly** |
| 📗 **Excel Playground** | 23 challenges on a click-any-cell spreadsheet powered by a **formula engine written from scratch** (~45 functions incl. `XLOOKUP`, `SUMIFS`, `INDEX/MATCH`, `DATEDIF`) |
| 🐍 **Python Playground** | 19 plain-Python and pandas challenges on **Pyodide**, a real CPython interpreter with numpy and pandas |
| 📈 **Power BI Lab** | 14 exercises on data modelling, DAX, measures and dashboard design |
| 🎓 **Learning paths** | 5 paths, 65 topics, 32 full lessons with knowledge checks and interview questions |
| 💼 **Career toolkit** | Roadmap, salary data, resume/LinkedIn checklists, mock interviews, 5 portfolio projects, 8 downloadable datasets |

**Zero backend.** Every engine runs client-side, so there's no server to pay for, no queue and no sign-up.

## 🖼️ Screenshots

<table>
  <tr>
    <td><img src="docs/screenshots/sql-playground.webp" alt="SQL playground"><p align="center"><b>SQL playground</b>: editor, schema explorer, foreign keys</p></td>
    <td><img src="docs/screenshots/excel-playground.webp" alt="Excel playground"><p align="center"><b>Excel playground</b>: live formula evaluation</p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/practice.webp" alt="Practice hub"><p align="center"><b>Practice hub</b>: search, filters, daily challenge</p></td>
    <td><img src="docs/screenshots/learning-path.webp" alt="Learning path"><p align="center"><b>Learning paths</b>: structured topics</p></td>
  </tr>
</table>

## 🧠 How answers are checked (and why you can't cheat)

Answers are compared by **value**, never by string match. Each submission runs against **two datasets of different
sizes**: the visible one and a hidden one. A hard-coded or overfit answer passes the first and fails the second.

```mermaid
flowchart LR
    A[Learner's answer] --> E{Engine}
    R[Reference solution] --> E
    E -->|DuckDB-WASM| S[SQL]
    E -->|Custom formula engine| X[Excel]
    E -->|Pyodide CPython| P[Python]
    S & X & P --> D1[Visible dataset]
    S & X & P --> D2[Hidden dataset]
    D1 & D2 --> C{Results match?}
    C -->|both| OK[✅ Solved]
    C -->|either differs| NO[❌ Try again + hint]
```

## 🏗️ Architecture

```
src/
├── app/            Next.js App Router pages: paths, practice, datasets, projects, career, dashboard
│                   plus sitemap, robots and a dynamic Open Graph image
├── components/     ui/ (shadcn-style primitives), practice/, learn/, career/, home/
├── content/        All lessons, challenges, projects and career data as typed TypeScript
└── lib/
    ├── sql/        DuckDB-WASM loader, sandbox limits (read-only, 8 s, 1,000 rows)
    ├── sheet/      Excel formula parser, evaluator, fill-range reference adjustment
    └── python/     Pyodide loader and value-based checker
scripts/
├── verify-content.ts      1,100+ automated checks on every exercise
├── generate-datasets.mjs  Seeded, reproducible synthetic datasets
└── copy-duckdb.mjs        Self-hosts the DuckDB engine (no third-party CDN)
```

All WebAssembly engines are **self-hosted** (no third-party CDN) and served with browser caching, so repeat visits skip the multi-megabyte download.

## 🚀 Quick start

```bash
git clone https://github.com/rahulwakle-analytics/dataquest.git
cd dataquest
npm install
cp .env.example .env.local
npm run dev            # → http://localhost:3000
```

Requires Node.js 18.18+.

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (static pages for every lesson and challenge) |
| `npm run typecheck` | TypeScript strict check |
| `npm run verify` | Run 1,100+ content checks: every reference solution executed, every wrong answer rejected |
| `npm run datasets` | Regenerate the synthetic datasets |

## ✅ Quality

Every push runs CI: **typecheck → content verification → production build**.

`npm run verify` doesn't just lint content. It **executes** every Excel and Python reference solution, confirms it
produces the expected values, and confirms every known-wrong answer is rejected.

## ➕ Adding content

- **Lesson**: add an entry keyed `"<tool>/<topic-slug>"` in `src/content/lessons/*.ts`. Pages, counts and the sitemap update automatically.
- **Challenge**: add to `src/content/{sql,sheet,python}-challenges.ts`, then run `npm run verify`.

## 🗺️ Roadmap

- [x] SQL, Excel, Python and Power BI practice labs
- [x] Learning paths, projects, datasets, career toolkit
- [ ] Accounts and synced progress (Supabase)
- [ ] Statistics track
- [ ] Study plans, achievement badges and learner profile
- [ ] Expand to 500 validated challenges

Detailed engine notes, milestone history and known limits are in **[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)**.

---

<div align="center">

Built by **[Rahul Wakle](https://github.com/rahulwakle-analytics)** · If this helped you, consider giving it a ⭐

</div>
