import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {presets,type QueryResult} from './sql-data'
function App(){
 const [query,setQuery]=useState<string>(presets[0].query)
 const [active,setActive]=useState(0)
 const [result,setResult]=useState<QueryResult|null>(null)
 const [error,setError]=useState('')
 const [busy,setBusy]=useState(false)
 const [dark,setDark]=useState(document.documentElement.classList.contains('dark'))
 const worker=useRef<Worker|null>(null),timer=useRef<number|undefined>(undefined)
 function stop(){worker.current?.terminate();worker.current=null;window.clearTimeout(timer.current);setBusy(false)}
 function run(q=query){
  stop();setBusy(true);setError('');setResult(null)
  const w=new Worker(new URL('./sql-worker.js',location.href),{type:'module'});worker.current=w
  const fail=(message:string)=>{stop();setError(message)}
  timer.current=window.setTimeout(()=>fail('Query stopped after 5 seconds. Try a simpler SELECT.'),5000)
  w.onmessage=e=>{stop();if(e.data.error)setError(e.data.error);else setResult(e.data.result)}
  w.onerror=()=>fail('Could not start the SQL engine. Refresh and try again.')
  w.postMessage({query:q})
 }
 useEffect(()=>{run(presets[0].query);return()=>{worker.current?.terminate();window.clearTimeout(timer.current)}},[])
 function toggleTheme(){const val=!dark;setDark(val);document.documentElement.classList.toggle('dark',val);try{localStorage.setItem('paper-theme',val?'dark':'light')}catch{}}
 return <><header className="lab-nav"><a className="brand" href="./">Madhu<span>.</span></a><a href="./#work">Back to projects</a><button aria-label={dark?'Switch to light mode':'Switch to dark mode'} onClick={toggleTheme}>{dark?'☀':'☾'}</button></header>
 <main className="lab-main"><p className="eyebrow">Developer notebook / Database lab</p><h1>SQL visualizer<span>.</span></h1><p className="lab-intro">Run real SQLite queries in your browser, inspect joins and see the query plan. All records are fictional; the database is recreated for every run.</p>
 <div className="preset-row" role="group" aria-label="SQL query examples">{presets.map((p,i)=><button key={p.name} aria-pressed={active===i} onClick={()=>{setActive(i);setQuery(p.query);run(p.query)}}>{p.name}</button>)}</div>
 <p className="lab-note">{active>=0?presets[active].description:'Custom query · Use the schema below.'}</p>
 <div className="lab-grid"><section className="lab-panel"><div className="lab-panel-title"><h2>Query editor</h2><small>SQLite · read-only</small></div><label htmlFor="query" className="sr-only">SQL query</label><textarea id="query" value={query} onChange={e=>{setQuery(e.target.value);setActive(-1)}} spellCheck={false} maxLength={3000} onKeyDown={e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();run()}}}/><div className="lab-actions"><button className="primary" disabled={busy} onClick={()=>run()}>{busy?'Running…':'Run query'}</button>{busy&&<button onClick={()=>{stop();setError('Query canceled.')}}>Cancel</button>}<button onClick={()=>{setQuery(presets[0].query);setActive(0);run(presets[0].query)}}>Reset</button><small>Ctrl / ⌘ + Enter</small></div>
 </section><section className="lab-panel schema"><h2>Database schema</h2><div className="schema-tables"><div><h3>customers</h3><p><b>PK</b> id</p><p>name</p><p>city</p></div><span aria-hidden="true">1 ─ ∞</span><div><h3>orders</h3><p><b>PK</b> id</p><p><b>FK</b> customer_id</p><p>amount</p><p>status</p></div></div><p>5 customers · 6 orders · index on customer_id</p><details><summary>View fictional data</summary><p>Customers: Aarav, Priya, Meera, Rohan and Nisha. Nisha has no orders.</p><p>Orders: 101–106, with paid and pending statuses.</p></details></section></div>
 <section className="lab-panel results"><div className="lab-panel-title"><h2>Results</h2><small>{result?result.rows.length+' rows · '+result.elapsed.toFixed(2)+' ms'+(result.truncated?' · first 200 rows':''):busy?'Executing…':'Ready'}</small></div><div aria-live="polite">{error&&<p className="lab-error" role="alert">{error}</p>}{result&&<div className="sql-table"><table><thead><tr>{result.columns.map((c,i)=><th key={i} scope="col">{c}</th>)}</tr></thead><tbody>{result.rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v===null?<em>NULL</em>:String(v)}</td>)}</tr>)}</tbody></table>{!result.rows.length&&<p>No rows matched.</p>}</div>}</div></section>
 {result&&<section className="lab-panel plan"><h2>SQLite query plan</h2><p>Actual output of EXPLAIN QUERY PLAN. Each step describes a scan, lookup or temporary operation selected by SQLite.</p><ol>{result.plan.map((p,i)=><li key={i}><code>{p}</code></li>)}</ol></section>}
 <footer className="lab-footer"><p>React · TypeScript · SQLite WebAssembly · Web Worker</p><a href="https://github.com/mdhusdhn-telugu/portfolio-v2/tree/main/src">Source code</a></footer></main></>
}
createRoot(document.getElementById('sqlApp')!).render(<App/>)
