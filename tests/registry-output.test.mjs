import test from 'node:test';import {strict as assert} from 'node:assert';import {execFileSync} from 'node:child_process';import fs from 'node:fs';import {chains} from '../sdk.mjs';import * as registry from '../recipients.mjs';
const data=JSON.parse(fs.readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8'));
test('project summary has unique recipients and is stable under reordering',()=>{
 const all=chains(data),a=registry.recipientSummary(all);assert.equal(a.length,33);assert.equal(a.reduce((n,x)=>n+x.chains,0),131);assert.equal(a.filter(x=>x.batch==='v0.4').length,11);assert.equal(a.find(x=>x.repo==='quarylabs/sqruff').chains,99);assert.equal(a.filter(x=>x.batch==='v0.3').length,20);assert.deepEqual(registry.recipientSummary(all.reverse()),a);
 const cli=JSON.parse(execFileSync(process.execPath,['cli.mjs','recipients'],{cwd:new URL('../',import.meta.url),encoding:'utf8'}));assert.deepEqual(a,cli);
});