'use strict';
self.onmessage=async({data})=>{
 try{
   const {language,code,stdin,trace}=data;
   if(!code.trim())throw Error('Write some code before running it.');
   if(code.length>35000 || (stdin||'').length>24000)throw Error('Use a shorter practice example.');
   if(language==='sql'){
     importScripts('./lib/sql-asm.js','./sql-lab.js');
     const [SQL,schema]=await Promise.all([initSqlJs(),data.schema||fetch('./schema.sql').then(r=>r.text())]);
     postMessage(runSQLite(SQL,schema,code,trace));
   }else{
     importScripts('./lib/java-parser.js','./java-lab.js');
     postMessage(runJava(LezerJava.parser,code,stdin||'',trace,data.game));
   }
 }catch(e){postMessage({error:e.message||String(e)})}
};
