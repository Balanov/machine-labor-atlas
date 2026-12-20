import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {records,report,validate} from '../sdk.mjs';
const db=JSON.parse(fs.readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8'));
test('eligibility at merge differs from evidence of a pin and PR opening time',()=>{
 const r=report(db),rows=records(db);assert.equal(r.exactText,185);assert.equal(r.pin,184);assert.equal(r.openedBefore,71);assert.equal(r.afterOpening,113);
 assert.equal(rows.find(x=>x.id==='MLA-150').match,'pin');assert.equal(rows.find(x=>x.id==='MLA-150').level,'early');
 assert.equal(rows.find(x=>x.id==='MLA-150').mergeLagSeconds,-39);assert.equal(rows.find(x=>x.id==='MLA-102').match,'unknown');
});
test('enforce safe ID and version data when rebuilding from externally prepared rows',()=>{
 for(const f of [d=>d.sample[0].id='invalid IDs',d=>d.seeds[0].version='(.+)+',d=>d.seeds[0].name='<tag>',d=>d.trials[0].unchanged=-1,d=>d.cohorts[0].seed='unknown']){const d=structuredClone(db);f(d);assert.throws(()=>validate(d))}
});