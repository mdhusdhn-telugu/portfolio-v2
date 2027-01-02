import test from 'node:test'
import assert from 'node:assert/strict'
import initSqlJs from 'sql.js'
import {setup,presets} from '../src/sql-data.ts'
const SQL=await initSqlJs()
function db(){const d=new SQL.Database();d.run(setup);d.run('PRAGMA query_only=ON');return d}
for(const [i,expected] of [[0,6],[1,5],[2,3],[3,2]])test(presets[i].name,()=>{
 const d=db();try{const rows=d.exec(presets[i].query)[0].values;assert.equal(rows.length,expected);assert.ok(d.exec('EXPLAIN QUERY PLAN '+presets[i].query)[0].values.length);if(i===1)assert.deepEqual(rows.find(r=>r[0]==='Nisha'),['Nisha',0,0])}finally{d.close()}
})
test('Database rejects writes',()=>{const d=db();try{assert.throws(()=>d.run('DELETE FROM orders'),/readonly/i)}finally{d.close()}})
