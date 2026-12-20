import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {chains} from '../sdk.mjs';import {paper} from '../paper.mjs';
import {flowLayout,filterChains} from '../routes.mjs';
const data=JSON.parse(fs.readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8'));
const rows=chains(data);
test('the release diagram contains one lane per observed port without multiplying the Home Assistant case',()=>{
 for(const set of [rows,rows.slice(1,2),rows.slice(0,1),[],rows.slice(72)]){
 const layout=flowLayout(set);const lanes=layout.bands.flatMap(x=>x.rows);
 assert.equal(new Set(lanes.map(x=>x.id)).size,set.length);assert.equal(lanes.length,set.length);
 for(const side of ['left','right'])assert.equal(layout[side].reduce((a,b)=>a+b.n,0),set.length);
 for(const b of layout.bands)for(const r of b.rows){assert.equal(r.source_tag,b.from);assert.equal(r.target_tag,b.to)}
 }
 const x=flowLayout(rows);assert.equal(x.right.find(r=>r.tag==='v0.41.0').n,84);
});
test('evidence filters isolate one title, tag, case or no result',()=>{
 assert.equal(filterChains(rows,{q:'C-018'})[0].issue,7559);
 assert.equal(filterChains(rows,{tag:'2026.5.0'}).length,1);
 assert.equal(filterChains(rows,{q:'notinanyproject974332'}).length,0);
 assert.equal(filterChains(rows,{kind:'direct-port'}).length,99);
 assert.equal(filterChains(rows,{tag:'v0.41.0',q:'C-001'}).length,0);
});
test('both reports distinguish version mentions and released code changes',()=>{
 for(const lang of ['ru','en']){const s=paper(data,lang);for(const k of ['SQLFluff','Sqruff','C-018','C-001','84','100','P24'])assert.ok(s.includes(k),k);}
});