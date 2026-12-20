import {test} from 'node:test';import assert from 'node:assert/strict';import {sharedFixture} from '../evidence/git.mjs';
const examples=text=>[{path:'test/fixtures/rules/std_rule_cases/RF01.yml',hunks:[{line:12,text}]}];
test('rule suites matching an added SQL expression are evidence, YAML descriptions are not',()=>{
 const valid=examples('select f from my_table;');assert.equal(sharedFixture(valid,valid)?.up.line,12);
 for(const bad of ['# SELECT x FROM y','desc: SELECT test description','test_fail_no_join:','dialect: snowflake'])assert.equal(sharedFixture(examples(bad),examples(bad)),null);
});