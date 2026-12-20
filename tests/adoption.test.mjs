import test from 'node:test';import assert from 'node:assert/strict';
import {apiUse,dependency,matchReceipt} from '../evidence/adoption.mjs';
const chi='github.com/go-chi/chi/v5/middleware';
test('a named Go call or handler needs the actual named import, including aliased imports',()=>{
 const imp='web "'+chi+'"';
 assert.ok(apiUse('chi','GetClientIP','key := web.GetClientIP(ctx)',imp));
 assert.ok(apiUse('chi','ClientIPFromRemoteAddr','r.Use(web.ClientIPFromRemoteAddr)',imp));
 for(const bad of ['// web.GetClientIP(ctx)','key := other.GetClientIP(ctx)','key := web.GetClientIPAddr(ctx)','s := "web.GetClientIP(ctx)"','web.GetClientIP'])assert.equal(apiUse('chi','GetClientIP',bad,imp),false,bad);
 assert.equal(apiUse('chi','GetClientIP','key := web.GetClientIP(ctx)','web "third.party/alt"'),false);
 assert.ok(apiUse('grpc','ValueFromOutgoingContext','v := metadata.ValueFromOutgoingContext(ctx, k)','"google.golang.org/grpc/metadata"'));
});
test('exclude TypeScript type names, examples and other packages',()=>{
 const imp='import { z } from "zod";';assert.ok(apiUse('zod','exactPartial','return z.strictObject(shape).exactPartial();',imp));
 for(const bad of ['type ExactPartial = string','a.exactPartial()','// z.strictObject(x).exactPartial()'])assert.equal(apiUse('zod','exactPartial',bad,imp),false);
});
test('a compatible dependency must name the same module in a manifest, not a weaker range',()=>{
 assert.equal(dependency('chi','github.com/go-chi/chi/v5 v5.4.0'),'v5.4.0');
 for(const l of ['github.com/go-chi/chi/v5 v5.2.0','github.com/unrelated/fork/v5 v5.4.0','github.com/go-chi/chi/v5 v5.4.0 // indirect'])assert.equal(dependency('chi',l),null,l);
 assert.equal(dependency('grpc','google.golang.org/grpc v1.85.0'),'v1.85.0');assert.equal(dependency('zod','"zod": "4.6.6"'),'v4.6.6');
 assert.equal(dependency('zod','"zod": "^4.6.6"'),null);
});
test('source and tag must agree on the precise line content and attribution',()=>{
 const sha='a'.repeat(40),p={text:'a := real.Call()',line:27,tagLine:38,path:'src/module.go'};
 const blame=sha+' 27 38 1\nfilename src/module.go\n\ta := real.Call()\n';
 assert.equal(matchReceipt({proof:p,sha},blame),true);assert.equal(matchReceipt({proof:p,sha},blame.replace('27','28')),false);assert.equal(matchReceipt({proof:p,sha},blame.replace('real','fake')),false);
});