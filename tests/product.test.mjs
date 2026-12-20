import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';
import {report,records,graph,csv,chains} from '../sdk.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));const read=p=>readFileSync(root+p,'utf8');const db=JSON.parse(read('data/snapshot.json'));
const run=(...args)=>execFileSync(process.execPath,args,{cwd:root,encoding:'utf8'});
test('command-line data and filters agree with the offline SDK',()=>{
 assert.deepEqual(JSON.parse(run('cli.mjs','stats')),report(db));const a=JSON.parse(run('cli.mjs','rows','--eco','ruby','--level','pin'));assert.ok(a.length>0&&a.every(x=>x.ecosystem==='ruby'&&x.level==='pin'));
});
test('standalone atlas, both data exports and report reproduce the input without network at runtime',()=>{
 run('build.mjs');const html=read('dist/index.html');assert.doesNotMatch(html,/<script[^>]* src=|<link[^>]+href="https:/i);
 const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];assert.equal(scripts.length,2);assert.deepEqual(JSON.parse(scripts[0][2]),db);new Script(scripts[1][2]);
 assert.deepEqual(JSON.parse(read('dist/chains.json')),chains(db));
 assert.equal(read('dist/chains.csv').replace(/^\uFEFF/,''),csv(chains(db)));
 assert.deepEqual(JSON.parse(run('cli.mjs','chains','--query','C-018')),chains(db).filter(x=>x.id==='C-018'));
 assert.deepEqual(JSON.parse(read('dist/graph.json')),graph(db));assert.deepEqual(JSON.parse(read('dist/metrics.json')),report(db));assert.equal(read('dist/observations.csv').replace(/^\uFEFF/,''),csv(records(db)));
 assert.match(read('dist/State-of-Machine-Labor.md'),/Home Assistant/);assert.ok(read('dist/State-of-Machine-Labor.md').includes(String(report(db).pin)));
});
