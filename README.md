# Madhu Sudhan Telugu — Portfolio

Developer portfolio in TypeScript with a Three.js particle sketch, fictional loan cleanup demo and developer notebook, plus a React/TypeScript SQLite lab.

## Build and run

Use Node 22+.

```bash
npm ci
npm run build
npm test
npm run test:worker
python3 -m http.server 8000 -d dist
```

Open http://localhost:8000 and visit /sql.html for the database lab. Netlify runs `npm run build` and publishes `dist`. Compiled JavaScript and SQLite WASM are included and regenerated during the build.

## Architecture

- Static semantic HTML and CSS, self-hosted fonts, light/dark watercolor illustrations.
- TypeScript interactions and scroll accents. The Three.js particle module loads only when its project approaches the viewport.
- SQL Visualizer is a standalone React page, running actual SQLite WebAssembly in a Web Worker. Each run creates a fresh read-only fictional database, caps output at 200 rows and terminates long-running queries after five seconds. No backend or API key is required.
- Real query plans come from EXPLAIN QUERY PLAN; no production or personal data is involved.

Portfolio résumé download is the supplied PDF. Book links are search links pending verified individual listing URLs.
