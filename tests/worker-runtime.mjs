import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const dir=fileURLToPath(new URL('../dist',import.meta.url))
let handler,resolve
const ctx=vm.createContext({URL,WebAssembly,Response,Headers,Request,TextDecoder,TextEncoder,Uint8Array,ArrayBuffer,console,performance,setTimeout,clearTimeout,crypto,self:{location:{href:'http://localhost/sql-worker.js'},addEventListener:(type,fn)=>handler=fn,postMessage:m=>resolve(m)},fetch:async()=>new Response(await readFile(dir+'/sql-wasm.wasm'),{headers:{'Content-Type':'application/wasm'}})})
const map=new Map()
async function load(p){
 if(map.has(p))return map.get(p)
 const m=new vm.SourceTextModule(await readFile(p,'utf8'),{context:ctx,identifier:p});map.set(p,m)
 await m.link((specifier,referencing)=>load(path.resolve(path.dirname(referencing.identifier),specifier)))
 return m
}
const mod=await load(dir+'/sql-worker.js');await mod.evaluate()
function send(query){return new Promise((r,j)=>{resolve=r;handler({data:{query}}).catch(j)})}
const a=await send('SELECT * FROM customers');assert.equal(a.result?.rows.length,5)
const b=await send('SELECT c.name, COUNT(o.id) AS orders FROM customers c LEFT JOIN orders o ON c.id=o.customer_id GROUP BY c.id');assert.equal(b.result?.rows.length,5);assert.ok(b.result.plan.length)
const c=await send('SELECT * FROM missing');assert.match(c.error,/no such table/)
const d=await send('SELECT * FROM customers; DELETE FROM orders;');assert.match(d.error,/one statement/)
const e=await send('WITH RECURSIVE x(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM x WHERE n<250) SELECT n FROM x');assert.equal(e.result.rows.length,200);assert.ok(e.result.truncated)
console.log('Compiled worker runtime: five checks passed.')
