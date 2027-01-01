import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const base='https://coldforgeworks.com';
const path='/stillwater/signal-peak/';
const demo=read('company-assets/stillwater/signal-peak/index.html');
const studio=JSON.parse(read('src/data/studio.json')).studio.html;
const free=read('company-assets/stillwater/index.html');
const listings=s=>[...s.matchAll(/href="https:\/\/www\.etsy\.com\/listing\/(\d+)"/g)].map(m=>m[1]).sort();
test('shop links and preview distinguish four screens from the full bundle',()=>{
  assert.equal(new Set(listings(studio)).size,6);
  assert.deepEqual(listings(studio),listings(free));
  assert.deepEqual(listings(demo),['4648192077']);
  for(const page of [studio,free,read('company-assets/links/index.html')])assert.ok(page.includes('href="'+path+'"'));
  assert.ok(demo.includes('href="'+base+path+'"'));
  assert.ok(free.includes('href="/stillwater/Stillwater.zip" download'));
  assert.ok(demo.includes('prefers-reduced-motion'));
  assert.equal(demo.match(/class="swatch"/g)?.length,4);
  assert.doesNotMatch(demo,/Save OBS overlay|Save lettering PNG|<form|localStorage|sessionStorage|sendBeacon/);
});
test('only aggregate Etsy click leaves the demo, never a channel name',()=>{
 const code=read('public/social-click.js');
 function click({dnt,gpc,search='',hash='',referrer='https://www.instagram.com/'}={}){
  class Element{closest(){return {href:'https://www.etsy.com/listing/4648192077'}}}
  let fn;const calls=[];
  runInNewContext(code,{location:{origin:base,pathname:path,search,hash},URL,Element,navigator:{doNotTrack:dnt,globalPrivacyControl:gpc},document:{referrer,addEventListener:(k,f)=>fn=f},fetch:async(url,opts)=>calls.push({url,opts})});
  fn?.({target:Object.assign(new Element(),{value:'private-name'}),isTrusted:true});
  return calls;
 }
 const result=click();
 assert.equal(result.length,1);
 assert.equal(result[0].url,'/api/social-click/signal-peak/instagram/etsy');
 assert.equal(result[0].opts.credentials,'omit');
 assert.equal(result[0].opts.body,undefined);
 for(const opts of [{search:'?test'},{hash:'#abc'},{dnt:'1'},{gpc:true},{referrer:'https://test.com/?secret'}])assert.deepEqual(click(opts),[]);
});
