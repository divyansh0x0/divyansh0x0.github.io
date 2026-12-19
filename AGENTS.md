# Portfolio Project Guidelines (`AGENTS.md`)

Follow these rules whenever modifying or extending this repository.

## 1. Visual Design & UI Rules
- **Extremely simple and clean**: No decorative elements, no neon/accent colors, no box-shadows, no drop-shadows, and **no borders** (`border` must not be used for layout or cards).
- **Hierarchy via tone only**: Separate surfaces and UI elements strictly through background shade differences (`--bg-page`, `--bg-surface`, `--bg-surface-alt`, `--bg-surface-hover` in `public/css/theme.css`) and typography weight/color.
- **Themes**: Support switchable **Light** and **Dark** themes (`src/lib/useTheme.ts`), strictly black, white, and tones of gray.
- **Copy style**: Use direct, plain statements. Avoid fluff or unnecessary jargon.
- **Icons**: Use `@iconify/vue` icons for GitHub (`mdi:github`), LinkedIn (`mdi:linkedin`), and Email (`mdi:email-outline`) in the hero action bar (`src/components/HeroSection.vue`) and footer (`src/components/FooterComponent.vue`).

## 2. Layout & Interaction Behavior
- **Hero**: Keep clean and lightweight (no background 3D model or heavy canvas).
- **Internships (`src/components/ExperienceSection.vue`)**: Dedicated section with company, role, project, highlights, and certificate link/status.
- **Projects (`src/components/ProjectSection.vue`, `ProjectCard.vue`, `ProjectModal.vue`)**:
  - Filterable by `All`, `Robotics`, `Mechanical`, and `Software`.
  - Clicking any project card opens `ProjectModal.vue` with a smooth card-to-popup FLIP open/close animation (`sourceEl` `DOMRect` morph).
  - Keep `ProjectMedia.vue` shared between cards and the modal—do not duplicate carousel logic.
  - Always use `object-fit: contain` on images/videos and `flex-shrink: 0` on modal flex children so videos and carousels are never cropped or squished.

## 3. 3D CAD Viewer (`CadViewer.vue` & `stlLoader.ts`)
- Keep 3D rendering **extremely lightweight** using the custom native WebGL renderer (`src/components/CadViewer.vue`) and binary/ASCII STL parser (`src/lib/stlLoader.ts`). Do not add heavy 3D libraries like Three.js.
- Put 3D models inside the relevant project card's `media` carousel (not in the hero background), showing preset CAD views (`Isometric`, `Front`, `Side`, `Top 3/4`) and stopping `requestAnimationFrame` when settled, off-screen, or hidden.

## 4. Data & Asset Folder Rules
- **Single source of truth**: Edit `profile`, `internships`, and `projects` in `src/data/portfolio.ts`.
- **Clean folder conventions** under `public/` using lowercase kebab-case matching each `project.id`:
  - Images: `public/images/<project-id>/<name>.webp` (site icon: `public/images/logo.png`; unused legacy assets in `archive/`)
  - Videos: `public/videos/<project-id>/<name>.webm` (or `.mp4`) — never place videos inside `public/images/`
  - 3D models: `public/models/<project-id>.stl`
  - Certificates: `public/certificates/<company>.pdf`
- **Compression without visible quality loss**:
  - Strip EXIF/GPS metadata from photos and convert to WebP (`lossless` WebP for UI screenshots/diagrams; high-quality `q=90–92` WebP for photos).
  - Compress looping videos to VP9 `.webm` with a `.webp` `poster` thumbnail.

## 5. Routing, Hosting & Build
- Hosted as a GitHub Pages user site (`divyansh0x0.github.io`): keep `base: '/'` in `vite.config.ts` and `createWebHistory(import.meta.env.BASE_URL)` in `src/main.ts` and `src/router/index.ts`.
- Requires Node.js `>=20.19.0` or `>=22.12.0` (uses Node `22` in `.github/workflows/deploy.yml`).
- After edits, verify with `npm run build` and ensure all `/images/`, `/videos/`, `/models/`, and `/certificates/` paths exist under `public/`.
