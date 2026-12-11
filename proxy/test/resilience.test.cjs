const {test} = require('node:test');
const assert = require('node:assert/strict');
const {ProxyService} = require('../dist/domain/services/ProxyService');
const err = status => Object.assign(new Error('mock'),{response:{status}});
test('concurrent 403s share one login',async()=>{
  let cookie='', n=0; const http={setCookie:v=>{cookie=v;}, request:async()=>{if(!cookie) throw err(403);return {status:200,data:null};}};
  const service=new ProxyService(http,{login:async()=>{n++; await Promise.resolve();return 'sid=unit';}});
  await Promise.all(['a','b','c'].map(url=>service.proxyRequest({method:'GET',url})));assert.equal(n,1);
});
test('transient GET is retried; transient POST is not replayed',async()=>{
  for (const method of ['GET','POST']) {let n=0; const service=new ProxyService({request:async()=>{if(!n++) throw err(503);return {status:200,data:null};}},{});
    const result=service.proxyRequest({method,url:'https://erp.invalid'});
    if(method==='GET') {assert.equal((await result).status,200);assert.equal(n,2);} else {await assert.rejects(result);assert.equal(n,1);}
  }
});
