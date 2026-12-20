import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import {paper} from '../paper.mjs';import {chains} from '../sdk.mjs';import {recipientFlow} from '../routes.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const db=read('data/snapshot.json'),rows=chains(db).filter(x=>x.batch==='v0.4');
test('the route map keeps all lines from a given source together',()=>{
 const all=recipientFlow(chains(db));assert.equal(all.length,33);
 for(const src of new Set(all.map(x=>x.from))){const ids=all.flatMap((v,i)=>v.from===src?[i]:[]);assert.equal(ids.at(-1)-ids[0]+1,ids.length,src)}
});
test('each added pair has a Git replay result, a pin at both instants, and an individually cited entry in both reports',()=>{
 const evidence=read('evidence/origin-verification.json');assert.equal(evidence.releaseLines,rows.length*2+1);assert.equal(evidence.dualCredits,2);assert.equal(evidence.humanReview,false);assert.equal(evidence.dependencyChecks,rows.length*2);
 const reports=['en','ru'].map(l=>paper(db,l));
 for(const r of rows){const result=evidence.verified.find(x=>x.id===r.id);assert.equal(result.source,r.source_sha);assert.equal(result.target,r.target_sha);assert.equal(result.credit,r.agent);const v=db.traceSet.origins.cases.find(x=>x.id===r.id);assert.equal(result.editDependency,v.basis.origin.manifest.revision);assert.equal(result.releaseDependency,v.basis.shipped.manifest.revision);for(const txt of reports)assert.ok(txt.includes(r.target_line)&&txt.includes(r.source_line)&&txt.includes(r.id),r.id)}
});
