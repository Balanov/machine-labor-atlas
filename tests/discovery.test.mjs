import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {Script} from 'node:vm';
const base=new URL('../',import.meta.url),read=file=>readFileSync(new URL(file,base),'utf8');
const url='https://balanov.github.io/machine-labor-atlas/',doi='10.5281/zenodo.25456607';
const db=JSON.parse(read('dist/chains.json'));
test('two independently readable landing pages expose the same dataset, translations and real download targets',()=>{
 for(const [file,lang] of [['index.html','en'],['ru/index.html','ru']]){
  const page=read(file),canonical=url+(lang==='en'?'':'ru/');
  assert.equal([...page.matchAll(/<h1\b/g)].length,1);assert.match(page,new RegExp('<html lang="'+lang+'"'));
  assert.ok(page.includes('rel="canonical" href="'+canonical+'"'));
  for(const [loc,path] of [['en',''],['ru','ru/'],['x-default','']])assert.ok(page.includes('hreflang="'+loc+'" href="'+url+path+'"'));
  const schema=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(schema['@type'],'Dataset');assert.equal(schema.identifier,'https://doi.org/'+doi);assert.equal(schema.creator.sameAs,'https://orcid.org/0000-0003-1891-1147');assert.equal(schema.version,'0.4.0');
  assert.ok(schema.distribution.some(x=>x.contentUrl.includes('/25456607/')&&x.contentUrl.includes('.zip')));
  assert.ok(schema.distribution.some(x=>x.contentUrl===url+'dist/chains.csv'));
  const body=page.split('<body>')[1].split('<script')[0];for(const str of ['131','33','C-131',doi,db.at(-1).source_line,db.at(-1).target_line,'CC BY 4.0'])assert.ok(body.includes(str),str);
  for(const m of page.matchAll(/(?:href|src)="([^"#]+)"/g))if(!m[1].startsWith('https://')){const rel=new URL(m[1],new URL(file,base));if(rel.pathname.endsWith('/'))rel.pathname+='index.html';assert.ok(readFileSync(rel).length>0,rel.href)}
  assert.doesNotMatch(page,/\{\{\w+\}\}/);assert.ok(read('sitemap.xml').includes(canonical+'</loc>'));
 }
});
test('the shareable directory retains all 131 IDs, exact lines and statement-level evidence',()=>{
 const scope={};new Script(read('public/records.js')).runInNewContext(scope);const rows=scope.MLA;assert.equal(rows.length,131);
 for(const r of db){const item=rows.find(v=>v.id===r.id);assert.ok(item);for(const key of ['source_repo','target_repo','source_line','target_line','upstream_commit','downstream_commit','source_sha','kind','agent','target_credit','batch'])assert.equal(item[key],r[key],r.id+key)}
 new Script(read('public/atlas.js'));
});
test('the classroom exercise independently counts recipients and distinct commits, not rows',()=>{
 const a=JSON.parse(execFileSync(process.execPath,['examples/recount.mjs'],{cwd:base,encoding:'utf8'}));
 assert.deepEqual(a.all,{chains:131,commits:114,recipients:33});assert.deepEqual(a.withoutSqruff,{chains:32,commits:15,recipients:32});assert.deepEqual(a.chi,{chains:17,commits:1,recipients:17});
});
test('the main entry points cite the fixed DOI, not just the all-version DOI',()=>{
 for(const f of ['CITATION.cff','CITATION.bib','README.md'])assert.ok(read(f).includes(doi),f);
 assert.ok(read('CITATION.cff').includes('type: dataset'));assert.ok(read('README.md').includes(url));
});
