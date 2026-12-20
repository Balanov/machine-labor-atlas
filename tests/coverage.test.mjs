import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {chains} from '../sdk.mjs';import {paper} from '../paper.mjs';import {recipientFlow} from '../routes.mjs';
const db=JSON.parse(fs.readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8'));
test('each independent target gets its own lane even when many ports share one release',()=>{
 const rows=chains(db).filter(r=>r.batch!=='v0.4'),v=recipientFlow(rows);assert.equal(v.length,22);assert.equal(v.filter(x=>x.from==='go-chi/chi').length,17);
 assert.equal(v.filter(x=>x.to==='quarylabs/sqruff').length,1);assert.equal(v.find(x=>x.to==='quarylabs/sqruff').rows.length,99);
 assert.equal(v.flatMap(x=>x.rows).length,120);assert.deepEqual(recipientFlow([]),[]);
});
test('current bilingual brief supersedes the provisional PyPA verdict and separates API uses',()=>{
 for(const lang of ['ru','en']){const txt=paper(db,lang);for(const k of ['C-101','C-120','C-018','22','120','19','17','v3.4.0','SQLFluff','Sqruff'])assert.ok(txt.includes(k),k);
 assert.doesNotMatch(txt,/without a confirmed link to an upgrade|найдено совместимое изменение без подтверждённой/);}
});