import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../sdk.mjs';
const origin={id:'ruff-1',pkg:'ruff',version:'0.15.2',released:'2026-02-19T22:33:41Z'};
const pr={at:'2026-02-20T12:00:00Z',url:'https://github.com/org/repo/pull/1',status:'complete',clips:[['pyproject.toml','+  "ruff==0.15.2",']]};
const check=(clips,seed={},over={})=>api.classify({...origin,...seed},{...pr,clips,...over}).level;
test('only exact added versions in a manifest count as pins',()=>{
 assert.equal(check(pr.clips),'pin');
 for(const line of ['-ruff==0.15.2','+ruff==0.15.20','+my-ruff==0.15.2','+ruff==0.15.2rc1','+# ruff==0.15.2','+ruff==0.15.2.post1']) assert.equal(check([['requirements.txt',line]]),'unknown',line);
 assert.equal(check([['README.md','+ruff==0.15.2']]),'unknown');
 assert.equal(check([['pyproject.toml','+dev = ["ruff>=0.15.2"]']]),'range');
 assert.equal(check([['requirements.in','+ruff~=0.15.2'],...pr.clips]),'pin');
 assert.equal(check([['uv.lock','+version = "0.15.2"']]),'unknown');
 assert.equal(check([['uv.lock','+sdist = { url = "https://files.pythonhosted.org/packages/1/ruff-0.15.2.tar.gz" }']]),'pin');
});
test('never promote a patch predating the release, missing data, or an edited title',()=>{
 assert.equal(check(pr.clips,{},{at:'2026-02-18T12:00:00Z'}),'early');
 assert.equal(check(pr.clips,{},{status:'unavailable'}),'unknown');
 assert.equal(check([],{},{title:'update ruff to 0.15.2'}),'unknown');
});
test('Ruby, pnpm, and Actions require tool-specific exact evidence',()=>{
 const ruby={pkg:'rubocop',version:'1.91.0'}, pn={pkg:'pnpm',version:'11.5.0'},act={pkg:'actions/checkout',version:'6.0.2',tagSha:'d'.repeat(40)};
 assert.equal(check([['Gemfile.lock','+    rubocop (1.91.0)']],ruby),'pin');
 assert.equal(check([['Gemfile.lock','+    rubocop-ast (1.91.0)']],ruby),'unknown');
 assert.equal(check([['package.json','+  "packageManager": "pnpm@11.5.0+sha512.abc"']],pn),'pin');
 assert.equal(check([['mise.toml','+pnpm = "11.5.0"']],pn),'pin');
 const y='.github/workflows/ci.yml';
 assert.equal(check([[y,'+ - uses: actions/checkout@v6.0.2']],act),'pin');
 assert.equal(check([[y,'+   uses: actions/checkout@'+'d'.repeat(40)+' # v6.0.2']],act),'pin');
 assert.equal(check([[y,'+   uses: actions/checkout@'+'a'.repeat(40)+' # v6.0.2']],act),'unknown');
});
test('propagation is a vector; repeated observations and undetected changes never inflate adoption',()=>{
 let d=[{seed:'a',repo:'o/x',level:'pin'},{seed:'a',repo:'O/X',level:'pin'},{seed:'a',repo:'o/y',level:'range'},{seed:'a',repo:'o/z',level:'unknown'},{seed:'b',repo:'o/x',level:'pin'}];
 const s=api.stats(d); assert.equal(s.n,4);assert.equal(s.pin,2);assert.equal(s.projects,3);assert.equal(s.index,0.5);assert.equal(s.uniquePins,1);assert.equal(api.stats([]).index,null);
});
test('CSV is parseable and neutralizes spreadsheet formulas; non-Latin remains intact',()=>{
 const text=api.csv([{a:'=1+1',b:'один,"два"'}],['a','b']);assert.ok(text.includes("'=1+1"));assert.ok(text.includes('"один,""два"""'));
});
test('blocked source protocols are refused',()=>{for(const s of ['javascript:alert(0)','https://github.com.evil.test/a','http://github.com/a','https://me@github.com/name']) assert.throws(()=>api.checkURL(s));});
