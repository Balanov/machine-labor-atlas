import test from 'node:test';import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
test('replay stops at the first missing object store and never emits a partial receipt',()=>{
 const result=spawnSync(process.execPath,['evidence/verify-origins.mjs','evidence/recipient-verification.json'],{cwd:fileURLToPath(new URL('../',import.meta.url)),encoding:'utf8'});
 assert.ifError(result.error);assert.equal(result.status,1);assert.equal(result.stdout,'');assert.match(result.stderr,/C-121.*Missing history for PrefectHQ/);
});
