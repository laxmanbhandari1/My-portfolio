# Laxman Bhandari | Portfolio with an interactive project notebook

Complete Next.js App Router project. This edition uses the four unchanged local
chat files from 1-laxman-chat-local.zip. It does not require an AI key.
Use a fresh folder to preview it. The recovered project may differ from the copy
on your computer. Keep your current .env.local and any recent edits private.

## Run on Windows
Open the directory containing package.json in VS Code. Use a current compatible
Node.js installation. Tested with Node 24. Run in PowerShell:

    npm.cmd ci
    npm.cmd run dev

Visit http://localhost:3000 and choose Blog. For production stop dev first, then:

    npm.cmd run build
    npm.cmd start

The existing Formspree integration expects NEXT_PUBLIC_FORMSPREE_ID at build
time. Keep the existing value in Vercel. Set it locally in .env.local for local
contact delivery. No secrets or developer environment files are in this archive.
The chat is local and does not send emails.

## Reading
Select a title, use the arrows or drag an outer edge. Click the turned corner
to advance. On phones choose Contents to see the index. With the notebook in
view, use the arrow keys and Escape. Full text gives a continuous searchable
article. Bookmarks and audio preference use browser local storage. Page numbers
refer to this layout, so changing screen size may change the saved passage.
Sound uses the existing Web Audio synthesiser shared with the footer.

## Editorial files
The files in src/journal export a project ID, title, category, slug, description,
art description and body. A line beginning with # is a heading, > an annotation,
four spaces a code line. Each other non-empty line is a paragraph. Add a new
file and register it in src/journal/index.js, matching a real project ID from
src/lib/data.js and public/journal/ID.webp. The index, reading times, links,
routes, sitemap, metadata and pagination use that collection. The index shows
four items per group. Use arrows to move between groups.

The three articles use the available portfolio descriptions. The linked project
repositories could not be inspected. Examples and suggested tests are editorial
explanations, not reported user research, benchmarks or claims of deployed
features. The existing Work section and its unfinished AlgoFlow entry are
retained outside the notebook. Review the first-person writing before publishing.

## Rendering
The idle spread is HTML on an illustrated binding. The mountain SVG is traced
from the provided notebook artwork. During a turn html-to-image snapshots the
page faces and a lazy Canvas 2D renderer integrates a curved sheet in bands.
The inner edge is fixed. No WebGL context, external image service or continuous
render loop is required. Reduced motion bypasses the animation. Snapshot
failure falls back to direct navigation. See src/components/Blog.jsx,
src/components/notebook.css, src/journal/curl.js and src/journal/paginate.js.
The main site Nav accepts an optional article mode for direct blog URLs.

## Verification
Run node tests/refined-clock-smoke.cjs to recheck the existing clock logic.
See the separate preview ZIP for browser captures and the test notes.
