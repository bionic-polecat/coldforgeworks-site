import test from 'node:test';
import assert from 'node:assert/strict';
import {countClick} from '../src/lib/social-click.mjs';
test('only approved actions write a daily count, no visitor records',async()=>{
 const db=new Map(), base='https://coldforgeworks.com';
 const send=(p,h={},domain=base)=>countClick(new Request(domain+'/api/social-click/'+p,{method:'POST',headers:{
   origin:base,'sec-fetch-site':'same-origin','x-cfw-click':'1',...h}}),()=>db,'2026-12-28');
 const path='stillwater/instagram/zip';
 for(let i=0;i<2;i++)assert.equal(await send(path),204);
 for(const bad of ['links/email/etsy',path+'?test=x','privacy/facebook/android','home/internal/form'])assert.equal(await send(bad),400);
 for(const h of [{dnt:'1'},{'sec-gpc':'1'},{origin:'https://example.org'},{'sec-fetch-site':'cross-site'}])assert.equal(await send(path,h),400);
 assert.equal(await send(path,{},'https://backdoormap.com'),400);
 assert.deepEqual([...db],[['2026-12-28/'+path,'2']]);
});
