import initSqlJs from 'sql.js'
import {setup,type QueryResult} from './sql-data'
const engine=initSqlJs({locateFile:()=>new URL('sql-wasm.wasm',self.location.href).href})
self.addEventListener('message',async (event:MessageEvent<{query:string}>)=>{
 let db:import('sql.js').Database|undefined
 try{
  const query=event.data.query.trim()
  if(query.length>3000||!/^\s*(select|with)\b/i.test(query))throw new Error('Enter one SELECT or WITH query (up to 3,000 characters).')
  const SQL=await engine;db=new SQL.Database();db.run(setup);db.run('PRAGMA query_only=ON;')
  const iterator=db.iterateStatements(query)
  const first=iterator.next();if(first.done)throw new Error('Enter a query.')
  const stmt=first.value
  const trailing=iterator.getRemainingSQL().trim()
  if(trailing && !/^;+$/.test(trailing)){stmt.free();throw new Error('Run one statement at a time.')}
  const start=performance.now()
  const columns=stmt.getColumnNames()
  const rows:QueryResult['rows']=[]
  while(rows.length<200&&stmt.step())rows.push(stmt.get().map(v=>v instanceof Uint8Array?'[binary]':v))
  const truncated=rows.length===200&&stmt.step()
  stmt.free()
  const elapsed=performance.now()-start
  const plan=db.exec('EXPLAIN QUERY PLAN '+query).flatMap(set=>set.values.map(row=>String(row[3])))
  const result:QueryResult={columns,rows,plan,elapsed,truncated}
  self.postMessage({result})
 }catch(e){self.postMessage({error:e instanceof Error?e.message:String(e)})}
 finally{db?.close()}
})
