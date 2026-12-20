import {test} from 'node:test';
import assert from 'node:assert/strict';
import {byBlame,originLines} from '../evidence/attribution.mjs';
const a='a'.repeat(40),b='b'.repeat(40),source='src/sqlfluff/dialects/dialect_mysql.py',exact='Ref("ExpressionSegment"),';
const tag=[exact,'Sequence(',exact,'optional=True,',')'].join('\n');
const index=originLines([b+' 1 1 2','author Ignored','filename '+source,a+' 42 3 3','filename '+source].join('\n'),source);
test('repeated tokens require the exact commit, newly added line and path',()=>{
 assert.equal(byBlame(source,[{text:exact,line:42}],index,tag,a).tagLine,3);
 assert.equal(byBlame(source,[{text:exact,line:1}],index,tag,a),null);
 assert.equal(byBlame(source,[{text:exact,line:42}],index,tag,b),null);
 assert.equal(byBlame(source,[{text:exact,line:42}],originLines(a+' 42 3 1\nfilename elsewhere.py',source),tag,a),null);
});
test('reject docstrings, comments and tests even in valid source files',()=>{
 for(const line of ['# ignored example','    - Reproduce documented behavior','// description','assert_eq!(test, 1);','fn test_cases() {','#[test]'])assert.equal(byBlame(source,[{text:line.trim(),line:42}],index,'a\nb\n'+line,a),null,line);
 assert.equal(byBlame(source,[{text:'some documentation here',line:42}],index,'class Parser:\n    """Text\n    some documentation here\n    """',a),null);
});