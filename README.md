# Maxim Simakoff Portfolio

Maxim Simakoff’s interactive portfolio and printable résumé. The Live Systems homepage pairs each project with a different interactive model. HubClaw keeps its three circuit boards. The other projects use a financial chart, a calculator, a code converter, a vintage terminal and a radial scheduler. It uses local project descriptions and simulated signal paths. No connections to the featured systems are required.

## Stack

- Next.js App Router
- React 19
- TypeScript
- CSS Modules and Tailwind CSS
- Three.js, WebGL 2, SVG and a Canvas 2D fallback
- ESLint

## Features

- Drag to rotate the model through 360°. With the model focused, use the arrow keys to rotate and Home to return to the original angle.
- Select a part or its label for a close-up and a description. Press Escape to return to the full model.
- Use the controls beside the project name to assemble or separate the parts, reset the view, or open the full-window inspector. Scroll, pinch, or use the zoom buttons inside the inspector.
- Use the model controls or the left and right arrow keys while focused on them to switch projects. Select the project name to open its details.
- Rendering pauses offscreen and behind project details. Reduced motion disables automatic animation. Without WebGL 2, a lighter diagram retains drag, part descriptions and project navigation.
- The gallery, interactive technology diagram, experience, and résumé share one content module.
- Each project detail includes an interactive example with sample data. Use the demo control to cycle through its states.

## Requirements

- Node.js 22
- npm 10+

The repo includes an `.nvmrc` pinned to Node 22.

## Setup

```bash
nvm install
nvm use
npm ci
```

For a looser local install, `npm install` also works.

## Public profile

The homepage and résumé share the published profile in `src/content/portfolio.ts`. Both pages use the LinkedIn and GitHub links from that file. Only the public profile is used. The homepage and résumé use `public/live-systems-v1.png` as their link preview. Change the filename and update `src/lib/sharing-metadata.ts` together when replacing it.

## Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Validation

```bash
npm run lint
npm run build
```

After building, start a local preview on the loopback interface.

```bash
npm run start -- --hostname 127.0.0.1 --port 3000
```

## Content

Edit the profile, experience, projects, layer descriptions, and skills in `src/content/portfolio.ts`. Each project has three callouts in the order of its selectable parts.

The homepage and résumé are in `app/page.tsx` and `app/resume/page.tsx`. The interactive model lives in `src/components/home/`.

- `hero.tsx` displays the introduction and opens the shared project dialog.
- `model-explorer.tsx` handles the model controls and shares one canvas with the inspector.
- `project-models.ts` builds the five custom models with the shapes, materials and displays in `model-kit.ts`.
- `circuit-layout.ts` defines component placement and trace geometry.
- `circuit-world.ts` handles camera motion, picking, animation and the render loop.
- `circuit-substrate.ts` and `circuit-parts.ts` build the boards and components.
- `circuit-studio.ts` creates lighting and standoffs. `circuit-signals.ts` animates signals along the traces.
- `live-diagram.ts` and `circuit-renderer.ts` provide the Canvas 2D fallback for HubClaw. `project-diagram.tsx` draws the other five fallbacks in SVG.

The sample data for the project demos lives in `src/components/home/project-preview.tsx`. The résumé uses the primary skills in each category. The homepage also lists the remaining tools and cloud services.

## Static export

`npm run build:pages` creates a local export in `out/` for max.simakoff.com, including the CNAME and .nojekyll files. Use `npm run build:pages -- --project-path` for the repository subpath. Neither command publishes the site.

## Fresh Local Reset

```bash
rm -rf node_modules .next
nvm install
nvm use
npm ci
npm run dev
```
