import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chains,graph,validate,report} from '../sdk.mjs';
import {filterChains} from '../routes.mjs';
const load=()=>JSON.parse(readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8'));
const prior=d=>{delete d.traceSet.origins;d.meta.version='0.3.0';return d};

test('every 04 origin is distinct and absent from all of 03, including screenings and P24',()=>{
 const db=load(), all=chains(db), rows=filterChains(all,{batch:'v0.4'}), v3=prior(load());
 assert.equal(rows.length,11);assert.equal(all.length,120+rows.length);
 assert.equal(new Set(rows.map(r=>r.source_sha)).size,rows.length);
 assert.deepEqual(rows.filter(r=>r.target_credit).map(r=>r.id),['C-129','C-131']);
 assert.deepEqual(filterChains(all,{agent:'both'}).map(r=>r.id),['C-129','C-131']);
 const bad=load();bad.traceSet.origins.cases[0].down.agent='<untrusted>';assert.throws(()=>validate(bad));
 const last=rows.find(r=>r.id==='C-131');assert.ok(last.source_definition.endsWith('/stream-transcribe.ts#L42'));assert.equal(last.ship_lag_seconds,126);
 for(const r of rows){assert.ok(!JSON.stringify(v3).includes(r.source_sha));assert.ok(r.shipped_manifest&&r.shipped_import&&r.origin_manifest&&r.origin_import);assert.ok(r.agent);}
 assert.deepEqual(all.slice(0,120),chains(v3));
 const old=report(v3), m=report(db);assert.equal(old.trace,120);assert.equal(old.sourceCommits,103);
 assert.equal(m.sourceCommits,103+rows.length);assert.equal(m.recipientCount,22+rows.length);assert.equal(m.ownerCount,m.recipientCount);assert.equal(m.sourceProjects,5+new Set(rows.map(x=>x.source_repo)).size);
 assert.equal(m.pin,184);assert.equal(m.n,240);assert.deepEqual(m.bySeed,old.bySeed);
 const g=graph(db);assert.deepEqual(new Set(g.edges.filter(e=>e.type==='in_downstream_release').map(e=>e.chain)),new Set(all.map(r=>r.id)));
});
test('the two elapsed times use actual instants, not rounded dates or the origin author time',()=>{
 const r=chains(load()).find(v=>v.target_repo==='opsmill/infrahub-mcp');assert.ok(r);
 assert.equal(r.edit_lag_seconds,(Date.parse('2026-05-04T14:38:56+02:00')-Date.parse('2025-06-23T14:35:42Z'))/1000);
 assert.equal(r.ship_lag_seconds,31090);assert.equal(r.language,'Python');
 for(const x of chains(load()).filter(y=>y.batch==='v0.4'))assert.equal(x.edit_lag_seconds+x.ship_lag_seconds,(Date.parse(x.target_published)-Date.parse(x.source_published))/1000);
});
test('reject substituted, duplicate, uncredited, premature or weakly bound origins',()=>{
 const d=load();assert.ok(d.traceSet.origins);
 for(const mutate of [
   (x,y)=>x.up.sha=y.up.sha,(x,y,db)=>x.up.sha=db.traceSet.screening[0].up,(x,y,db)=>x.up.sha=db.seeds[1].commit.slice(-40),
   (x,y)=>x.identity.ownerId=y.identity.ownerId,x=>x.identity.fork=true,x=>x.up.agent='',x=>x.up.proof.text='// no definition',
   x=>x.down.at=x.up.release.at,x=>x.basis.parent=x.down.sha,x=>x.basis.shipped.imp.text='import missing',x=>x.basis.origin.manifest.text='v0.0.1',
   x=>x.down.proof.path='tests/fake.go',x=>x.down.proof.text='// '+x.down.proof.text,x=>x.up.release.sha='bad',x=>x.basis.origin.manifest.revision='incomplete'
 ]){const db=load(),[x,y]=db.traceSet.origins.cases;mutate(x,y,db);assert.throws(()=>validate(db))}
 const plural=load(), hit=plural.traceSet.origins.cases.find(x=>x.basis.symbol==='WithStringFormatValidator');hit.up.proof.text='func WithStringFormatValidators(validators map[string]StringFormatValidator) SchemaValidationOption {';assert.throws(()=>validate(plural));
 const py=load();py.traceSet.origins.cases.find(x=>x.basis.symbol==='CodeMode').basis.shipped.manifest.nameText='name = "other"';assert.throws(()=>validate(py));
 for(const tamper of [c=>c.basis.shipped.importer.text='packages/unrelated:',c=>c.up.declaration.text='export function other(){',c=>c.basis.origin.manifest.text='version: 7.0.0',c=>c.basis.origin.dependency.line=1]){const ts=load();tamper(ts.traceSet.origins.cases.find(v=>v.id==='C-131'));assert.throws(()=>validate(ts))}
 const no=load();delete no.traceSet.origins;assert.throws(()=>validate(no));
});
