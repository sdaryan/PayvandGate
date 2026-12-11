const {test} = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

async function listen(t, handler) {
  const server = http.createServer(handler);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
  return `http://127.0.0.1:${server.address().port}`;
}

test('read-only round trip against loopback ERP (no credentials or tenant required)',async t=>{
  const erp=await listen(t,(req,res)=>{
    res.setHeader('content-type','application/json');
    res.end(JSON.stringify({path:req.url,callerCookie:req.headers.cookie??null}));
  });
  Object.assign(process.env,{RAHKARAN_URL:erp,RAHKARAN_USERNAME:'unused',RAHKARAN_PASSWORD:'unused',RAHKARAN_SALES_OFFICE_ID:'unused',RSA_URL:erp});
  const express=require('express'), outer=express();
  outer.use('/api',require('../dist/app').app);
  const gateway=await listen(t,outer);
  const start=performance.now();
  const response=await fetch(`${gateway}/api/read?limit=1`,{headers:{cookie:'probe=1'}});
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(),{path:'/read?limit=1',callerCookie:null});
  t.diagnostic(`loopback round trip: ${(performance.now()-start).toFixed(1)} ms (single cold request, not ERP latency)`);
});
