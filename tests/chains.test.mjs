import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as sdk from '../sdk.mjs';
const load=()=>JSON.parse(fs.readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8'));
test('100 distinct paths, not 100 projects or 100 lines; the P24 cohort is unchanged',()=>{
 const db=load();delete db.traceSet.origins;delete db.traceSet.expansion;db.meta.version='0.2.0';const s=sdk.report(db);assert.equal(s.trace,100);assert.equal(s.traceRoutes,2);assert.equal(s.portCount,99);assert.equal(s.n,240);assert.equal(s.pin,184);assert.equal(s.afterOpening,113);
 const list=sdk.chains(db);assert.equal(list.length,100);for(const key of ['id','upstream_commit','downstream_commit','source_pr'])assert.equal(new Set(list.map(x=>x[key])).size,100,key);
 for(const r of list){assert.notEqual(r.source_repo,r.target_repo);assert.ok(Date.parse(r.source_published)<Date.parse(r.target_at));assert.ok(Date.parse(r.target_at)<=Date.parse(r.target_published));assert.match(r.source_line,/#L[1-9]/);assert.match(r.target_line,/#L[1-9]/)}
 const ports=list.filter(r=>r.kind==='direct-port');assert.equal(ports.length,99);assert.ok(ports.every(p=>p.fixture.length>=20&&p.pointer.endsWith('.sqlfluff-sha')&&p.statement.includes(p.source_sha)));
 const g=sdk.graph(db),edges=g.edges.filter(e=>e.type==='in_downstream_release');assert.equal(edges.length,100);assert.deepEqual(edges.map(x=>x.chain).sort(),list.map(x=>x.id).sort());
});
test('changing date, source SHA, path, attribution, test or identity cannot promote an invalid chain',()=>{
 for(const f of [p=>p.up.agent=null,p=>p.up.proof.path='test/example.py',p=>p.down.proof.path='Cargo.lock',p=>p.down.release.sha='bad',p=>p.up.release.at=p.down.at,p=>p.down.proof.tagLine=0,p=>p.ref='0'.repeat(40),p=>p.statement='port',p=>p.fixture.text='select 1',p=>p.fixture.down.line=0,p=>p.down.repo=p.up.repo]){
 const d=load();f(d.traceSet.ports[0]);assert.throws(()=>sdk.validate(d));}
 const d=load();d.traceSet.ports.push(d.traceSet.ports[0]);assert.throws(()=>sdk.validate(d));
 const d2=load();d2.traceSet.ports[1].down.sha=d2.traceSet.ports[0].down.sha;assert.throws(()=>sdk.validate(d2));
});
test('a trace title and identity stay bound on record reorder',()=>{
 const d=load(),list=sdk.chains(d);d.traceSet.ports.reverse();d.followups.reverse();assert.deepEqual(sdk.chains(d),list);
});

function queryChain(id) {
 const cli=fileURLToPath(new URL('../cli.mjs',import.meta.url));
 const result=spawnSync(process.execPath,[cli,'chains','--query',id],{encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);
 return {rows:JSON.parse(result.stdout),message:result.stderr};
}

test('an unknown chain keeps stdout as JSON and explains the empty result',()=>{
 const {rows,message}=queryChain('C-999');
 assert.deepEqual(rows,[]);
 assert.match(message,/no chain matched/i);
});

test('a known chain still prints the matching row without a diagnostic',()=>{
 const {rows,message}=queryChain('C-131');
 assert.deepEqual(rows.map(row=>row.id),['C-131']);
 assert.equal(message,'');
});
