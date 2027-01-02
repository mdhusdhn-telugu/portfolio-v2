import {build} from 'esbuild'
import {copyFile,mkdir,rm} from 'node:fs/promises'
await rm('dist/chunks',{recursive:true,force:true})
await mkdir('dist/chunks',{recursive:true})
await build({entryPoints:{Portfolio:'src/main.ts',sql:'src/sql.tsx','sql-worker':'src/sql-worker.ts'},bundle:true,minify:true,splitting:true,format:'esm',outdir:'dist',chunkNames:'chunks/[name]-[hash]',target:'es2022',external:['fs','path','crypto']})
await copyFile('node_modules/sql.js/dist/sql-wasm.wasm','dist/sql-wasm.wasm')
await copyFile('node_modules/sql.js/LICENSE','dist/sql-js-license.txt')
// Netlify provides URL for the production site. Social crawlers need an absolute image URL.
if(process.env.URL){
 const {readFile,writeFile}=await import('node:fs/promises')
 const html=await readFile('dist/index.html','utf8')
 const url=new URL('social-card.jpg',process.env.URL.endsWith('/')?process.env.URL:process.env.URL+'/').href
 await writeFile('dist/index.html',html.replace(/(<meta property="og:image" content=")[^"]+(")/,'$1'+url+'$2'))
}
