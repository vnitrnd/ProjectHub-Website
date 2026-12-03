# ProjectHub — Dynamic Project Documentation System

ProjectHub is a React, TypeScript, and Vite engineering showcase deployed on Vercel. Projects and their technical documentation are discovered automatically from folders inside `projects/` at build time—no React pages, routes, or component edits are required when adding new projects.

---

## Folder Structure

```text
ProjectHub/
├── projects/
│   ├── _template/                  # Reusable blank template (never published)
│   │   ├── project.json
│   │   ├── overview.md
│   │   ├── documentation/
│   │   │   ├── 01-getting-started.md
│   │   │   └── 02-architecture.md
│   │   └── assets/
│   └── doc-sign/                   # Published project example (DocSign)
│       ├── project.json
│       ├── overview.md
│       ├── documentation/
│       └── assets/
├── src/
│   ├── data/
│   │   ├── projectLoader.ts        # Vite import.meta.glob discovery + selective publishing
│   │   └── projectService.ts       # Query helpers + optional external GitHub doc loader
│   ├── components/
│   │   ├── MarkdownRenderer.tsx    # GFM tables, KaTeX math, code highlight, Mermaid, assets, PDFs
│   │   └── MermaidDiagram.tsx
│   └── pages/
│       ├── HomePage.tsx
│       └── ProjectDetailPage.tsx   # Showcase overview + 3-pane documentation reader
└── vercel.json                     # SPA routing fallback
```

---

## Step-by-Step: Adding a New Project

1. **Copy the blank template folder:**
   Duplicate `projects/_template/` to a new folder named after your URL slug (for example, `projects/smart-sensor-node/`).
   - Folders starting with `_` or `.` are automatically ignored.

2. **Edit `project.json`:**
   Update metadata (`id`, `slug`, `title`, `tagline`, `shortDescription`, `publishedAt`, `githubUrl`, `technologies`, `keyFeatures`, `architectureSummary`, `architectureDiagram`, `gallery`, `videos`, `downloads`, and `documentationOrder`).

   - `slug` determines the public URL: `/projects/<slug>`.
   - Asset paths such as `"assets/cover.jpg"` or `"assets/architecture.svg"` resolve directly from that project's `assets/` folder.

3. **Write `overview.md`:**
   Add your showcase introduction, repository structure, or summary tables in Markdown.

4. **Add documentation chapters inside `documentation/`:**
   Create any number of `.md` files (e.g., `01-overview.md`, `02-hardware.md`, `03-firmware.md`).
   - Chapter titles are taken from the first `# H1` heading (or formatted from the filename).
   - `## H2` and `### H3` headings automatically populate expandable subsections in the left sidebar and the right-hand **"On this page"** Table of Contents.
   - Control exact chapter ordering using `"documentationOrder"` in `project.json`. If omitted, files sort naturally by filename (`01-...`, `02-...`).

5. **Add images, diagrams, videos, and PDFs inside `assets/`:**
   - **Images & Diagrams:** Reference as `![Caption](assets/diagram.png)` in Markdown or in `project.json` (`heroImage`, `architectureDiagram`, `gallery`).
   - **Mermaid Flowcharts:** Use fenced ` ```mermaid ` code blocks inside any Markdown chapter.
   - **Mathematical Equations:** Use `$inline$` or `$$block$$` LaTeX syntax (rendered with KaTeX).
   - **Videos:** Add entries to `videos` / `heroVideo` in `project.json` or link `.mp4` / `.webm` files in Markdown (`[Demo video](assets/demo.mp4)`).
   - **Downloadable PDFs:** Add entries to `downloads` in `project.json` or link `.pdf` files in Markdown (`[Download Datasheet](assets/datasheet.pdf)`).

---

## Selective Publishing (`published`)

Each `project.json` controls visibility using the boolean `published` property:

| Value | Behavior |
|---|---|
| `"published": true` | Project appears on the homepage, in the Explore Projects menu, and at `/projects/<slug>`. |
| `"published": false` | Project remains safely in the Git repository but is completely excluded from the public website. |
| Missing or non-boolean (`"true"`, `null`, omitted) | Treated as unpublished by default. |

---

## Optional External GitHub Documentation (`externalDocs`)

For projects whose Markdown chapters live in another public GitHub repository, add `externalDocs` to `project.json`:

```json
"externalDocs": {
  "rawBaseUrl": "https://raw.githubusercontent.com/vnitrnd/YourRepo/main/docs",
  "files": [
    { "slug": "setup", "title": "Setup Guide", "path": "01-setup.md" },
    { "slug": "api", "title": "API Reference", "path": "02-api.md" }
  ]
}
```

External chapters are fetched at runtime and merged into the project's left documentation sidebar.

---

## Local Development

```bash
npm install
npm run dev
```

To typecheck and build for production:

```bash
npm run lint
npm run build
```

---

## GitHub & Vercel Deployment

1. **Maintain the repository on GitHub:**
   Commit your changes under `projects/<your-slug>/` and push to your `main` branch:
   ```bash
   git add projects/<your-slug>
   git commit -m "Add project documentation for <your-slug>"
   git push origin main
   ```

2. **Connect to Vercel (one-time setup):**
   - Import the GitHub repository in the Vercel dashboard.
   - **Framework Preset:** `Vite` (or `Other` with the settings below)
   - **Root Directory:** `./`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

3. **Automatic Redeployments:**
   Every push to `main` triggers an automatic Vercel build. Vite bundles all projects with `"published": true` and their `documentation/` and `assets/` files directly into `dist/`. SPA routing rewrites (`/projects/*` -> `/index.html`) are handled automatically by `vercel.json`.
