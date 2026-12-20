// Separate line-by-line audit of the saved evidence (not a re-run of selection).
import {strict as assert} from 'node:assert';
export function checkBlame(side,porcelain){
 const [head,...lines]=porcelain.split(/\r?\n/);const p=side.proof;
 const [oid,oldNumber,newNumber]=head.split(' ');
 assert.equal(oid,side.sha);assert.equal(+oldNumber,p.line);assert.equal(+newNumber,p.tagLine);
 assert.ok(lines.includes('filename '+p.path));assert.equal(lines.find(l=>l[0]==='\t')?.trim(),p.text);return true;
}
export function verifyRecord(port,evidence){
 for(const k of ['up','down']){
   const s=port[k],e=evidence[k];assert.equal(e.sha,s.sha);assert.equal(e.tag,s.release.sha);
   assert.equal(e.source,s.proof.text);assert.equal(e.atRelease,s.proof.text);assert.equal(e.example,port.fixture.text);
 }
 assert.equal(evidence.ref,port.up.sha);assert.equal(evidence.attribution,port.up.agent);
 assert.ok(evidence.description.includes(port.statement)&&port.statement.includes(port.up.sha));return true;
}
