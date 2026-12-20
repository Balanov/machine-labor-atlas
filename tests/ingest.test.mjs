import test from 'node:test';
import assert from 'node:assert/strict';
import {extract,review,parseCSV} from '../ingest.mjs';
import {csv} from '../sdk.mjs';
const seed={version:'0.15.2',pkg:'ruff'};
const lines=['@@ -2 +2 @@','-ruff==0.15.0','+ruff==0.15.2','+secret=ruff==0.15.2','+unrelated-change'];
test('raw unified diff and projected file input yield the same minimal evidence',()=>{
 const a=extract(seed,'diff --git a/requirements.txt b/requirements.txt\n--- a/requirements.txt\n+++ b/requirements.txt\n'+lines.join('\n'));
 const b=extract(seed,[{filename:'requirements.txt',patch:lines.join('\r\n')}]);
 assert.deepEqual(a.clips,[['requirements.txt','+ruff==0.15.2']]);assert.deepEqual(a,b);
});
test('HTML, truncated responses and empty input never become observed absence',()=>{
 assert.throws(()=>extract(seed,'<html>Too many requests</html>'));assert.throws(()=>extract(seed,[]));
 assert.equal(extract(seed,[{filename:'bin'}]).status,'partial');
 assert.equal(extract(seed,Array.from({length:100},()=>({filename:'a',patch:'@@ -1 +1 @@'}))).status,'partial');
});
test('annotated verdicts require unique reference ids; unlabelled data are excluded, not treated as ground truth',()=>{
 const data=[{id:'A',level:'pin'},{id:'B',level:'pin'},{id:'C',level:'range'},{id:'D',level:'pin'}];
 const scored=[{id:'A',verdict:'pin'},{id:'B',verdict:'range'},{id:'C',verdict:'unknown'},{id:'D',verdict:''}];
 const x=review(data,scored);assert.equal(x.reviewed,3);assert.equal(x.pinPrecision,.5);assert.deepEqual(x.disagreements,['B','C']);
 assert.equal(review(data,[]).pinPrecision,null);assert.throws(()=>review(data,[...scored,scored[0]]));assert.throws(()=>review(data,[{id:'X',verdict:'pin'}]));assert.throws(()=>review(data,[{id:'A',verdict:'yes'}]));
});
test('annotation parser preserves escaped quotes, commas, multiline notes and BOM',()=>{
 const a=[{id:'MLA-001',verdict:'pin',rationale:'code: "a,b"\nnext'}];assert.deepEqual(parseCSV('\uFEFF'+csv(a)),a);assert.throws(()=>parseCSV('id,verdict\na,"pending'));
});