const {test} = require('node:test');
const assert = require('node:assert/strict');
const {ProxyService} = require('../dist/domain/services/ProxyService');
const {AuthService} = require('../dist/domain/services/AuthService');
const req = {method:'GET', url:'https://erp.invalid/resource', headers:undefined, data:undefined};
const ok = {status:200, data:{ok:true}};
const failure = status => Object.assign(new Error('upstream'), {response:{status}});

test('successful response is returned without logging in', async () => {
  const service = new ProxyService({request:async q => {assert.deepEqual(q, {...req, headers:undefined, data:undefined}); return ok;}}, {});
  assert.deepEqual(await service.proxyRequest(req), ok);
});
test('403 refreshes cookie and replays once', async () => {
  let calls=0, logins=0; const cookies=[];
  const service = new ProxyService({request:async () => {if (!calls++) throw failure(403); return ok;}, setCookie:c=>cookies.push(c)}, {login:async () => {logins++; return 'sid=unit';}});
  assert.deepEqual(await service.proxyRequest(req),ok); assert.equal(logins,1); assert.equal(calls,2); assert.equal(cookies.at(-1),'sid=unit');
});
test('unrelated upstream errors are propagated', async () => {
  const err=failure(400); const service=new ProxyService({request:async()=>{throw err;}},{});
  await assert.rejects(service.proxyRequest(req),e=>e===err);
});
test('login negotiates session, delegates encryption, and receives cookie', async () => {
  const config={rahkaran:{url:'https://erp.invalid',username:'',password:'',salesOfficeId:'office'},rsa:{url:'http://rsa.invalid'}};
  const calls=[]; const http={get:async url=>{calls.push(url);return {data:url.endsWith('/session')?{id:'challenge',rsa:{M:'01',E:'03'}}:'CAFE'};},post:async(url,data)=>{assert.equal(data.password,'CAFE');assert.equal(data.sessionId,'challenge');return {headers:{'set-cookie':['sid=unit']}};}};
  const rsa={get:async(url,options)=>{assert.equal(url,'http://rsa.invalid/encrypt');assert.equal(options.params.password,'challenge**');return {data:'CAFE'};}};
  assert.equal(await new AuthService(config,http,rsa).login(),'sid=unit'); assert.equal(calls.length,1);
});
