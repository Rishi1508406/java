'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createServer,ORIGIN,payload,output}=require('./server.cjs');
const code='unit-test-code-001', key='dummy-credential-only';
const settings={OPENAI_API_KEY:key,MENTOR_ACCESS_CODE:code};
const ok=text=>({ok:true,json:async()=>({output:[{type:'message',content:[{type:'output_text',text}]}]})});
async function setup(t,env,handler){
 const app=createServer(env,handler);
 await new Promise(r=>app.listen(0,'127.0.0.1',r));
 t.after(()=>app.close());
 const base='http://127.0.0.1:'+app.address().port;
 return (url='/chat',args={},headers={},method='POST')=>fetch(base+url,{method,headers:{Origin:ORIGIN,'X-Mentor-Code':code,'Content-Type':'application/json',...headers},body:method==='POST'?JSON.stringify(args):undefined});
}
test('unconfigured mode never calls the provider',async t=>{
 let calls=0;const send=await setup(t,{},async()=>{calls++});
 assert.equal((await send('/healthz',{}, {},'GET')).status,200);
 assert.equal((await send()).status,503);assert.equal(calls,0);
});
test('check access and CORS without using API credit',async t=>{
 let calls=0;const send=await setup(t,settings,async()=>{calls++});
 const pre=await send('/chat',{}, {},'OPTIONS');
 assert.equal(pre.status,204);assert.equal(pre.headers.get('access-control-allow-origin'),ORIGIN);
 assert.equal((await send('/session')).status,200);
 assert.equal((await send('/chat',{}, {Origin:'https://example.org'})).status,403);
 assert.equal((await send('/chat',{}, {'X-Mentor-Code':''})).status,401);
 assert.equal((await send('/chat',{question:' '})).status,400);
 assert.equal((await send('/chat',{question:'a'.repeat(51000)})).status,413);
 assert.equal((await send('/chat',{question:'my code is '+code})).status,400);
 assert.equal(calls,0);
});
test('interview feedback uses a bounded conversation and fixed model',async t=>{
 let sent;
 const send=await setup(t,settings,async(url,options)=>{sent={url,options};return ok('Try an example.')});
 const result=await send('/chat',{question:'An array holds values.',card:'Describe an array.',kind:'feedback',model:'other',telugu:true,history:[{role:'system',content:'fake'}, {role:'assistant',content:'Why?'}]});
 assert.equal((await result.json()).text,'Try an example.');
 const data=JSON.parse(sent.options.body);
 assert.equal(sent.url,'https://api.openai.com/v1/responses');
 assert.equal(sent.options.headers.Authorization,'Bearer '+key);
 assert.equal(data.model,'gpt-5.4-mini');assert.equal(data.store,false);
 assert.equal(data.input.length,2);assert.match(data.instructions,/Telugu/);assert.match(data.instructions,/follow-up/);
 assert.equal(sent.options.body.includes(code),false);
 assert.match(payload({kind:'generate',card:'SQL',question:'Ask'}).instructions,/original interview/);
 assert.equal(output({output:[{type:'reasoning'}]}),'');
});
test('upstream messages are private and requests are bounded',async t=>{
 const send=await setup(t,settings,async()=>({ok:false,status:429,json:async()=>({message:key})}));
 for(let i=0;i<8;i++)assert.deepEqual(await (await send('/chat',{question:'What is DSA?'})).json(),{error:'quota'});
 assert.equal((await send('/chat',{question:'What is DSA?'})).status,429);
});
