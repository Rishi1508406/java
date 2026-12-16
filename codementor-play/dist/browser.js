'use strict';
// Each run uses a disposable worker and (for SQL) a fresh in-memory database.
function browserRun(data,trace){
  if(data.language==='java'){
    const demo=Object.values(demoRuns).find(x=>x.code===data.code&&x.stdin===(data.stdin||''));
    if(demo)return Promise.resolve(trace?{...demo,recorded:true}:{output:demo.output,recorded:true});
  }
  return new Promise(resolve=>{
    let worker,url;
    try { if(window.cmWorkerSources)url=URL.createObjectURL(new Blob([window.cmWorkerSources[data.language]],{type:'text/javascript'}));
      worker=new Worker(url||'./lab-worker.js'); }
    catch { resolve({error:'Could not start the browser runner. Reload this page or use the desktop edition.'});return; }
    const timer=setTimeout(()=>finish({error:'Run took too long. Check your loop or try a smaller input.'}),12000);
    function finish(result){clearTimeout(timer);worker.terminate();if(url)URL.revokeObjectURL(url);resolve(result)}
    worker.onmessage=e=>finish(e.data);
    worker.onerror=()=>finish({error:'Could not load the browser runner. Refresh the page and try again.'});
    worker.postMessage({...data,trace});
  });
}
const ollamaBase='http://127.0.0.1:11434/api/';
const ollamaHelp='Ollama is unavailable in this browser. Use the desktop edition, or open Connect local AI for setup.';
async function localModels(signal){
  const r=await fetch(ollamaBase+'tags',{signal,credentials:'omit',redirect:'error'});
  if(!r.ok)throw Error(ollamaHelp);
  const models=(await r.json()).models.filter(m=>!m.remote_host&&!m.remote_model&&!/cloud|embed/i.test(m.name)).map(m=>m.name);
  return models.length?{models,model:models[0]}:{error:'No local chat model was found. Download one in Ollama and try again.'};
}
async function ollamaRequest(data,signal){
  const {models,model:defaultModel,error}=await localModels(signal);
  if(error)throw Error(error);
  const model=data.model||defaultModel;
  if(!models.includes(model))throw Error('Click Check Ollama to choose an installed model.');
  const instruction='Teach a programming beginner in '+(data.telugu?'Telugu':'simple English')+
    '. Keep technical terms in English. Answer the question first. Give hints before a complete solution. If asked for practice, give questions without answers.'+
    (data.quick?' Be concise. Use at most three sentences or one tiny example.':'');
  const messages=[{role:'system',content:instruction},{role:'user',content:(data.context?'Context: '+data.context.slice(0,11000)+'\n':'')+'Question: '+data.question}];
  return fetch(ollamaBase+'chat',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',redirect:'error',
    signal,body:JSON.stringify({model,messages,stream:true,options:{num_predict:data.quick?192:800}})});
}
