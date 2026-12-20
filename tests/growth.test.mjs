import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {layout} from '../layout.mjs';import {paper} from '../paper.mjs';import {report} from '../sdk.mjs';
const db=JSON.parse(readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8'));
test('a paper must not silently reassign URLs if input order changes',()=>{
 const rev=structuredClone(db);rev.sample.reverse();rev.followups.reverse();
 for(const lang of ['ru','en'])assert.equal(paper(rev,lang),paper(db,lang));
});
test('an extra cohort has distinct points in the map and contributes to the index',()=>{
 const d=structuredClone(db),id='ruff-99999';const seed={...d.seeds[0],id,number:99999,origin:'https://github.com/astral-sh/ruff/pull/99999'};
 d.seeds.push(seed);d.cohorts.push({...d.cohorts[0],seed:id});
 for(let i=0;i<24;i++)d.sample.push({...d.sample[i],id:'MLA-'+(900+i),seed:id,url:'https://github.com/example/fixture'+i+'/pull/2'});
 assert.equal(report(d).n,264);
 for(const m of [false,true])for(const n of [11,16,27]){
   const view=layout(Array.from({length:n},(_,i)=>i),Array(n).fill(24),m);
   assert.equal(view.clusters.length,n);assert.ok(view.clusters.every(g=>g.points.length===24));
   assert.equal(new Set(view.clusters.flatMap(x=>x.points.map(p=>p.join(',')))).size,n*24);
 }
});