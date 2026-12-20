// Run from any directory with a trusted map of local Git object stores. Never run target code.
// node evidence/verify-origins.mjs paths.json [new-receipt.json]
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {git,marker,diff} from './git.mjs';
import {matchReceipt} from './adoption.mjs';
import {validate} from '../sdk.mjs';
process.env.GIT_ALLOW_PROTOCOL='file';
const [pathMap,out]=process.argv.slice(2);
if(!pathMap)throw Error('Supply a JSON map of owner/repo to local histories; see origins.example.json');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const dirs=read(pathMap),db=read(new URL('../data/snapshot.json',import.meta.url));validate(db);
const history=repo=>{if(!Object.hasOwn(dirs,repo)||typeof dirs[repo]!=='string'||!dirs[repo])throw Error('Missing history for '+repo);return dirs[repo]};
const file=(dir,rev,p)=>git(dir,['show','--no-textconv','--no-ext-diff',rev+':'+p]).split(/\r?\n/).map(x=>x.trim());
const tag=(dir,t)=>git(dir,['rev-parse','--verify','refs/tags/'+t+'^{commit}']).trim();
const has=(dir,rev,p)=>!!git(dir,['ls-tree',rev,'--',p]).trim();
const before=(dir,a,b)=>git(dir,['merge-base','--is-ancestor',a,b]);
const meta=(dir,sha)=>git(dir,['log','-1','--no-renames','--format=%cI%x1f%s%x1f%P%x1f%(trailers:key=Co-authored-by)',sha]).split('\x1f');
function side(s,origin,b){
 const dir=history(s.repo),p=s.proof,rel=s.release;
 const [at,title,parent,trailers]=meta(dir,s.sha);
 assert.equal(parent.length,40,'expected one parent');assert.equal(title,s.title);assert.equal(Date.parse(at),Date.parse(s.at));
 assert.equal(tag(dir,rel.tag),rel.sha);before(dir,s.sha,rel.sha);
 const existed=has(dir,parent,p.path),old=existed?file(dir,parent,p.path):[];
 if(origin){
   assert.ok(s.agent);assert.equal(marker(trailers),s.agent,'coauthor trailer');
   if(s.merge){const [,subject,parents]=meta(dir,s.merge);const [left,right]=parents.split(' ');
     assert.ok(subject.startsWith('Merge pull request #'+s.pr+' '));before(dir,s.sha,right);before(dir,s.merge,rel.sha);
     assert.throws(()=>before(dir,s.sha,left),error=>error.status===1);
   }else assert.ok(title.includes('(#'+s.pr+')'),'PR linkage');
   const declaration=new RegExp('^(?:func|type|class)\\s+'+b.symbol+'(?:\\W|$)');
   assert.ok(!old.some(line=>declaration.test(line)),'declaration already present in parent file');
 }else{
   assert.equal(marker(trailers),s.agent,'target credit');assert.equal(parent,b.parent);assert.equal(existed,b.existingFile);assert.ok(!old.some(line=>line.includes(b.symbol)),'symbol already in parent file');
 }
 const patch=git(dir,['diff','--no-ext-diff','--no-textconv','--no-renames','-U0',parent,s.sha,'--',p.path]);
 assert.ok(diff(patch).some(l=>l.line===p.line&&l.text===p.text),'line not added by commit');
 assert.equal(file(dir,s.sha,p.path)[p.line-1],p.text);assert.equal(file(dir,rel.sha,p.path)[p.tagLine-1],p.text);
 assert.ok(matchReceipt(s,git(dir,['blame','--line-porcelain','-L',p.tagLine+','+p.tagLine,rel.sha,'--',p.path])),'blame or filename mismatch');
 return parent;
}
function binding(up,down,b,revision,v,callLine){
 const d=history(down.repo),s=history(up.repo),m=v.manifest;
 assert.ok(v.imp.line<callLine);assert.equal(file(d,revision,v.imp.path)[v.imp.line-1],v.imp.text);
 const mf=file(d,revision,m.path);assert.equal(mf[m.line-1],m.text);
 if(m.nameLine){assert.equal(mf[m.nameLine-1],m.nameText);assert.equal(mf[m.nameLine-2],'[[package]]')}
 if(b.language==='Go')assert.ok(!mf.some(line=>line.includes('=>')&&line.includes(b.module)),'module replaced');
 const pseudo=m.version.match(/^v(\d+)\.(\d+)\.(\d+)-0\.(\d{14})-([0-9a-f]{12})$/);
 if(pseudo){
   const base='v'+pseudo[1]+'.'+pseudo[2]+'.'+(Number(pseudo[3])-1);
   assert.equal(git(s,['rev-parse','--verify',pseudo[5]+'^{commit}']).trim(),m.revision);
   assert.equal(new Date(meta(s,m.revision)[0]).toISOString().replace(/\D/g,'').slice(0,14),pseudo[4]);before(s,tag(s,base),m.revision);
 }else assert.equal(tag(s,m.version),m.revision);
 before(s,up.sha,m.revision);
 if(b.language==='TypeScript'){
   for(const point of [v.declared,v.importer,v.dependency])assert.equal(file(d,revision,point.path)[point.line-1],point.text);
   const lock=git(d,['show',revision+':'+m.path]).split(/\r?\n/),i=v.importer.line-1,j=v.dependency.line-1;
   assert.ok(lock.indexOf('importers:')>=0&&lock.indexOf('importers:')<i);
   assert.equal(lock[i],'  packages/vxasr:');assert.equal(lock[i+1],'    dependencies:');
   assert.ok(!lock.slice(i+2,j).some(l=>/^ {0,4}\S/.test(l)));assert.equal(lock[j],'      ai:');assert.equal(lock[j+1],"        specifier: 'catalog:'");
   assert.equal(JSON.parse(git(d,['show',revision+':'+v.declared.path])).dependencies.ai,'catalog:');
   for(const release of [up.release,b.resolvedRelease]){
     const pkg=JSON.parse(git(s,['show',release.sha+':packages/ai/package.json']));assert.equal(pkg.name+'@'+pkg.version,release.tag);
     assert.ok(file(s,release.sha,'packages/ai/src/index.ts').includes("export * from './transcribe';"));
     for(const p of [up.proof,up.declaration])assert.ok(file(s,release.sha,p.path).includes(p.text));
   }
 }else if(b.language==='Python'&&b.symbol==='ToolResult'){
   assert.ok(file(s,m.revision,'fastmcp_slim/fastmcp/tools/__init__.py').some(l=>/^from \.base import .*\bToolResult\b/.test(l)));
   assert.ok(file(s,m.revision,'fastmcp_slim/fastmcp/tools/base.py').some(l=>l.startsWith('class ToolResult(')));
 }else{
   const rx=new RegExp('^(?:func|type|class)\\s+'+b.symbol+'(?:\\W|$)');
   assert.ok(file(s,m.revision,up.proof.path).some(l=>rx.test(l)),'API absent at pinned revision');
 }
 return m.revision;
}
const verified=[];
for(const {up,down,id,basis:b} of db.traceSet.origins.cases){
 try{
   const sourceParent=side(up,true,b);side(down,false,b);
   if(up.declaration){assert.equal(up.parent,sourceParent);side({...up,proof:up.declaration},true,b)}
   const editDependency=binding(up,down,b,down.sha,b.origin,down.proof.line);
   const releaseDependency=binding(up,down,b,down.release.sha,b.shipped,down.proof.tagLine);
   verified.push({id,source:up.sha,sourceParent,sourceTag:up.release.sha,credit:up.agent,targetCredit:down.agent,target:down.sha,targetTag:down.release.sha,editDependency,releaseDependency});
 }catch(e){throw Error(id+' / '+down.repo+': '+e.message.slice(0,200))}
}
const result={version:db.meta.version,scope:'distinct source commits, v0.4',chains:verified.length,releaseLines:2*verified.length+db.traceSet.origins.cases.filter(x=>x.up.declaration).length,dualCredits:verified.filter(x=>x.targetCredit).length,dependencyChecks:2*verified.length,externalCodeExecuted:false,humanReview:false,publicationTimes:'captured GitHub metadata, not verified by Git',verified};
if(out)fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(result));
