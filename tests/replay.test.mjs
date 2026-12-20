import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {checkBlame,verifyRecord} from '../evidence/check.mjs';
const port=JSON.parse(fs.readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8')).traceSet.ports[0];
test('a copied line or wrong original offset in porcelain output fails audit',()=>{
 const {sha,proof:p}=port.up;const item=sha+' '+p.line+' '+p.tagLine+' 1\nfilename '+p.path+'\n\t    '+p.text+'\n';
 assert.ok(checkBlame(port.up,item));for(const bad of [item.replace(sha,'0'.repeat(40)),item.replace(p.text,'different'),item.replace(' '+p.line+' ',' 99999 '),item.replace(p.path,'another.py')])assert.throws(()=>checkBlame(port.up,bad));
});
test('a substituted fixture line must not be accepted by the independent replay',()=>{
 const checks=side=>({sha:side.sha,tag:side.release.sha,source:side.proof.text,atRelease:side.proof.text,example:port.fixture.text});
 const bundle={up:checks(port.up),down:checks(port.down),ref:port.up.sha,attribution:port.up.agent,description:port.statement};
 assert.ok(verifyRecord(port,bundle));bundle.down.example+='x';assert.throws(()=>verifyRecord(port,bundle));
});