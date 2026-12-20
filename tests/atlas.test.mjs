import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as api from '../sdk.mjs';
const sample=()=>JSON.parse(readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8'));
test('no missing, invented or duplicated observations; explicit evidence trail for every exact pin',()=>{
 const db=sample();assert.equal(api.validate(db),true);assert.equal(db.seeds.length,10);assert.equal(db.sample.length,240);
 const rows=api.records(db);assert.equal(new Set(rows.map(x=>x.ecosystem)).size,4);
 for(const r of rows){if(r.level==='pin'){assert.ok(r.file);assert.ok(r.line.startsWith('+'));assert.ok(r.patch.startsWith(r.pr));}}
 for(const s of db.seeds)assert.equal(api.stats(api.select(rows,{seed:s.id})).n,24);
});
test('stable is not preview; no double count of overlapped diagnostic hits or of unchanged repositories',()=>{
 const db=sample();const t=db.trials.find(x=>x.seed==='ruff-23275'&&x.mode==='stable');assert.equal(t.added,7);assert.equal(t.unchanged,52);assert.equal(t.projects.length,4);
 assert.equal(db.trials.find(x=>x.seed==='ruff-23737'&&x.mode==='stable').added,0);
 assert.equal(db.trials.find(x=>x.seed==='ruff-23737'&&x.mode==='preview').added,21);
 const r=api.report(db);assert.equal(r.stableAffected,4);assert.equal(r.trace,131);assert.equal(r.trace-r.portCount-r.apiCount,2);assert.equal(r.unchanged,2);assert.equal(r.compatible,0);
});
test('bad cohort, duplications, non-evidence, invalid totals and unknown keys fail closed',()=>{
 for(const fn of [d=>d.sample.push(d.sample[0]),d=>d.sample.pop(),d=>d.sample[0].seed='missing',d=>d.seeds[0].commit='http://example.com',d=>d.trials[0].added++,d=>d.followups[0].repo='wrong/x',d=>d.sample[0].at='invalid',d=>d.sample[0].url='https://github.com/other/name/issues/54']){
 const db=sample();fn(db);assert.throws(()=>api.validate(db));}
});
test('typed graph links a single source through a recorded downstream edit to a tag, without upgrading pin edges',()=>{
 const db=sample();const {nodes,edges}=api.graph(db);let keys=new Set(nodes.map(x=>x.id));assert.equal(keys.size,nodes.length);
 for(const e of edges){assert.ok(keys.has(e.source)&&keys.has(e.target));assert.ok(e.evidence.startsWith('https://'));}
 assert.equal(edges.filter(x=>x.type==='in_downstream_release'&&x.chain==='C-001').length,1);
 assert.equal(edges.filter(x=>x.type==='pin').length,api.report(db).pin);
 assert.equal(nodes.filter(x=>x.type==='experiment').length,8);
});
test('search respects combined filters and missing values, resulting in no fictitious 0% score',()=>{
 const all=api.records(sample());const some=api.select(all,{eco:'ruby',level:'pin',query:'RUBOCOP'});assert.ok(some.length>0);assert.ok(some.every(x=>x.ecosystem==='ruby'&&x.level==='pin'));assert.equal(api.stats(api.select(all,{query:'no-repo-zzzz-345'})).index,null);
});
