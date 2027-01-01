import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {report} from '../sdk.mjs';
test('explicit stats JSON retains every existing count and default output',()=>{
 const run=(...args)=>spawnSync(process.execPath,['cli.mjs',...args],{cwd:new URL('..',import.meta.url),encoding:'utf8'});
 const original=run('stats'), explicit=run('stats','--json');
 assert.equal(original.status,0,original.stderr);assert.equal(explicit.status,0,explicit.stderr);assert.equal(explicit.stderr,'');assert.equal(explicit.stdout,original.stdout);
 const value=JSON.parse(explicit.stdout),db=JSON.parse(fs.readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8'));
 assert.deepEqual(value,report(db));for(const name of ['trace','sourceCommits','sourceProjects','recipientCount'])assert.equal(typeof value[name],'number');
 assert.notEqual(run('chains','--json').status,0);
});
