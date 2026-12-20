// Offline line replay for the v0.3 recipient cohort. Map each public owner/repo
// to a local Git object store using JSON. No checkout, network or project execution.
// node evidence/verify-recipients.mjs PATHS.json [NEW_RECEIPT.json]
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validate} from '../sdk.mjs';
import {git,marker,diff} from './git.mjs';
import {apiUse,dependency,connectors,matchReceipt} from './adoption.mjs';
const [mapFile,output]=process.argv.slice(2);
if(!mapFile)throw Error('Provide a JSON mapping of GitHub owner/name to local repository paths');
const locations=JSON.parse(fs.readFileSync(mapFile,'utf8'));
const data=JSON.parse(fs.readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8'));
validate(data);
const passed=[];
function text(dir,revision,p){return git(dir,['show',revision+':'+p]).split(/\r?\n/).map(l=>l.trim())}
function exact(dir,revision,item){assert.equal(text(dir,revision,item.path)[item.line-1],item.text)}
function changes(dir,sha,path){return git(dir,['diff','--no-ext-diff','--no-textconv','--no-renames','--unified=0',sha+'^',sha,'--',path])}
function audit(s,upstream){const dir=locations[s.repo];assert.ok(dir,'No local history for '+s.repo);
 const rel=s.release,p=s.proof;assert.equal(git(dir,['rev-parse','refs/tags/'+rel.tag+'^{commit}']).trim(),rel.sha);
 git(dir,['merge-base','--is-ancestor',s.sha,rel.sha]);
 const meta=git(dir,['log','-1','--no-renames','--format=%cI%x1f%s%x1f%(trailers:key=Co-authored-by)',s.sha]).split('\x1f');
 assert.equal(Date.parse(meta[0]),Date.parse(s.at));assert.equal(meta[1],s.title);if(upstream)assert.equal(marker(meta[2]),s.agent);
 const patch=diff(changes(dir,s.sha,p.path));assert.ok(patch.some(h=>h.line===p.line&&h.text===p.text),'No added source line');
 exact(dir,s.sha,p);exact(dir,rel.sha,{...p,line:p.tagLine});
 assert.ok(matchReceipt(s,git(dir,['blame','--line-porcelain','-L',p.tagLine+','+p.tagLine,rel.sha,'--',p.path])),'Release-line history mismatch');
}
for(const p of data.traceSet.expansion.cases){
 try{
  const {up,down,basis:b}=p,sd=locations[up.repo],td=locations[down.repo];
  audit(up,true);audit(down,false);assert.ok(Date.parse(up.release.at)<Date.parse(down.at)&&Date.parse(down.at)<=Date.parse(down.release.at));
  assert.equal(git(td,['rev-parse',down.sha+'^']).trim(),b.parent);
  if(p.kind==='api-use'){
    const parent=git(td,['ls-tree',b.parent,'--',down.proof.path]).trim();assert.equal(!!parent,b.existingFile);
    if(parent)assert.ok(!text(td,b.parent,down.proof.path).some(l=>l.includes(b.symbol)),'Symbol already present in parent file');
    for(const [revision,v] of [[down.sha,b.origin],[down.release.sha,b.shipped]]){
      exact(td,revision,v.imp);exact(td,revision,v.manifest);
      assert.ok(apiUse(b.lib,b.symbol,down.proof.text,v.imp.text));assert.equal(dependency(b.lib,v.manifest.text),v.manifest.version);
      assert.ok(!text(td,revision,v.manifest.path).some(l=>l.includes('=>')&&l.includes(connectors[b.lib].module)));
      assert.equal(git(sd,['rev-parse','refs/tags/'+v.manifest.version+'^{commit}']).trim(),v.manifest.revision);
      git(sd,['merge-base','--is-ancestor',up.sha,v.manifest.revision]);
    }
  }else{
   exact(td,b.parent,b.before);exact(td,b.parent,b.prior);exact(td,down.sha,b.next);
   const patch=changes(td,down.sha,b.next.path);assert.ok(patch.includes('astral-sh/ruff-pre-commit')||text(td,down.sha,b.next.path)[b.next.line-2].includes('astral-sh/ruff-pre-commit'));
   assert.ok(diff(patch).some(l=>l.line===b.next.line&&l.text===b.next.text));
   assert.ok(data.trials.find(t=>t.mode==='stable'&&t.url===b.trial).projects.find(x=>x.repo===down.repo).files.some(u=>u.includes(b.parent+'/'+b.before.path+'#L'+b.before.line)));
  }
  passed.push(p.id);
 }catch(e){throw Error(p.id+' / '+p.down.repo+': '+e.message.slice(0,190))}
}
const receipt={version:'0.3.0',method:'Offline Git ancestry, line origin, diff and matching import + manifest or diagnostic and tool upgrade',ids:passed,lines:passed.length*2,executedExternalCode:false,humanReview:false};
if(output)fs.writeFileSync(output,JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(receipt));
