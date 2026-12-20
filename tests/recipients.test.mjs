import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {chains,report,validate,graph} from '../sdk.mjs';import {filterChains,flowLayout} from '../routes.mjs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const load=()=>JSON.parse(readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8'));
test('offline replay with no histories identifies the missing repository without issuing a receipt',()=>{
 const local=f=>fileURLToPath(new URL('../evidence/'+f,import.meta.url));
 // The stored receipt is valid JSON but supplies no repository locations.
 const result=spawnSync(process.execPath,[local('verify-recipients.mjs'),local('recipient-verification.json')],{encoding:'utf8'});
 assert.ifError(result.error);assert.equal(result.status,1);assert.equal(result.stdout,'');
 assert.match(result.stderr,new RegExp('C-101 .*No local history for astral-sh/ruff'));
});
test('each new recipient is public, has a different owner and contributes one distinct chain',()=>{
 const db=load();delete db.traceSet.origins;db.meta.version='0.3.0';
 const r=report(db),all=chains(db),newRows=all.filter(x=>x.batch==='v0.3');
 assert.equal(all.length,120);assert.equal(r.trace,120);assert.equal(r.traceRoutes,22);assert.equal(r.recipientCount,22);assert.equal(r.ownerCount,22);assert.equal(r.sourceCommits,103);assert.equal(r.sourceProjects,5);assert.equal(r.apiCount,19);assert.equal(r.portCount,99);assert.equal(r.diagnosticCount,2);
 assert.equal(newRows.length,20);assert.equal(new Set(all.map(x=>x.recipient_id)).size,22);assert.equal(new Set(newRows.map(x=>x.target_repo)).size,20);
 assert.equal(all.filter(r=>r.source_repo==='go-chi/chi').length,17);assert.equal(all.filter(r=>r.target_repo==='dpeterson01/locution').length,0);
 for(const r of newRows){assert.ok(r.origin_manifest.includes('#L'));assert.ok(r.parent_sha);assert.equal(r.upstream_commit.endsWith(r.source_sha),true);assert.ok(Date.parse(r.target_at)>Date.parse(r.source_published));if(r.kind==='api-use'){assert.ok(r.target_code.includes(r.symbol));assert.ok(r.shipped_import.includes('#L'));assert.ok(r.shipped_manifest.includes('#L'));assert.ok(!r.fixture)}}
 const g=graph(db);assert.equal(g.edges.filter(e=>e.type==='api_reference').length,19);assert.equal(g.edges.filter(e=>e.type==='in_downstream_release').length,120);
 assert.equal(g.edges.filter(e=>e.type==='compatible').length,0);assert.equal(r.compatible,0);assert.equal(r.unchanged,2);
});
test('reject mirrors, forged references, unsupported versions and duplicate pairs',()=>{
 for(const mutate of [x=>x.identity.private=true,x=>x.identity.fork=true,x=>x.identity.ownerId=13844975,x=>x.identity.id=601303277,x=>x.down.repo='quarylabs/sqruff',x=>x.basis.origin.imp.text='not the right import',x=>x.basis.shipped.manifest.text='google.golang.org/grpc v1.2.3',x=>x.basis.shipped.imp.line=0,x=>x.down.at=x.up.at,x=>x.down.proof.text='// a comment',x=>x.basis.parent='bad',x=>x.up.agent=null,x=>x.up.proof.text='func Unrelated() {',x=>x.up.release.sha='false']){const db=load();mutate(db.traceSet.expansion.cases.find(c=>c.kind==='api-use'));assert.throws(()=>validate(db))}
 const d=load();d.traceSet.expansion.cases[0].basis.prior.text='rev: v0.15.2';assert.throws(()=>validate(d));
 const f=load();f.traceSet.expansion.cases[3].up.sha='1'.repeat(40);assert.throws(()=>validate(f));
});
test('release grouping keys include the project; a common tag must not invent a link',()=>{
 const rows=[{source_repo:'a/a',target_repo:'b/b',source_tag:'1.0',target_tag:'2.0',kind:'api-use',id:'x'},{source_repo:'c/c',target_repo:'d/d',source_tag:'1.0',target_tag:'2.0',kind:'api-use',id:'y'}];
 const l=flowLayout(rows);assert.equal(l.left.length,2);assert.equal(l.right.length,2);assert.equal(l.bands.length,2);assert.equal(l.bands[0].rows.length,1);
 const all=chains(load());assert.equal(filterChains(all,{batch:'v0.3'}).length,20);assert.equal(filterChains(all,{source:'go-chi/chi'}).length,17);assert.equal(filterChains(all,{target:'pypa/cibuildwheel'}).length,1);
});
test('prior fifty-two unchanged counts and the frozen first 100 remain separate from subsequent followups',()=>{
 const db=load(),expanded=report(db);assert.equal(db.followups.find(x=>x.repo==='pypa/cibuildwheel').status,'compatible');
 const c=chains(db).find(x=>x.id==='C-101');assert.equal(c.target_repo,'pypa/cibuildwheel');assert.equal(c.kind,'diagnostic-followup');assert.equal(c.target_tag,'v3.4.0');assert.ok(c.pointer.includes('issuecomment-3901640789'));
 delete db.traceSet.origins;delete db.traceSet.expansion;db.meta.version='0.2.0';const r=report(db);assert.equal(r.trace,100);assert.equal(r.traceRoutes,2);for(const k of ['n','pin','unknown','range','early','index','exactText','stableAffected'])assert.equal(expanded[k],r[k]);
});
test('screening keeps missing evidence separate from qualifying recipients',()=>{const screen=JSON.parse(readFileSync(new URL('../evidence/recipient-screen.json',import.meta.url),'utf8')).observations;const api=chains(load()).filter(r=>r.batch==='v0.3'&&r.kind==='api-use');assert.equal(screen.length,36);assert.equal(new Set(screen.map(x=>x.repo)).size,36);assert.equal(screen.filter(x=>x.decision.startsWith('C-')).length,api.length);assert.equal(screen.filter(x=>x.decision==='exclude-declared-fork').length,1);for(const x of api){const s=screen.find(q=>q.repo===x.target_repo);assert.equal(s.decision,x.id);assert.equal(s.release,x.target_release)}});
