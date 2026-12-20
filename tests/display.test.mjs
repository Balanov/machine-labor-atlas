import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {paper} from '../paper.mjs';
import {checkURL} from '../sdk.mjs';
const db=JSON.parse(fs.readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8'));
test('every linked source in both rendered research briefs passes the evidence policy',()=>{
 for(const lang of ['en','ru']){const links=Array.from(paper(db,lang).matchAll(/\]\((https:\/\/[^)]+)\)/g),m=>m[1]);assert.ok(links.length>20);for(const href of links)assert.doesNotThrow(()=>checkURL(href),href)}
});
test('graph points cannot overlap a label or another point at full or reduced width',async()=>{
 const {layout}=await import('../layout.mjs');
 for(const small of [false,true])for(const ids of [[0,1,2,3,4,5,6,7,8,9],[0,4,6,8],[1,7],[2],[0,1,2,4,7]]){
  const out=layout(ids,ids.map(()=>24),small),points=out.clusters.flatMap(c=>c.points);
  assert.equal(points.length,ids.length*24);
  for(const [i,[x,y]] of points.entries()){
   assert.ok(x>=6&&x<out.w-6&&y>=6&&y<out.h-6);
   for(const g of out.clusters)assert.ok(Math.abs(g.x-x)>=49||Math.abs(g.y-y)>=28);
   for(let j=0;j<i;j++)assert.ok(Math.hypot(x-points[j][0],y-points[j][1])>=13);
  }
 }
});