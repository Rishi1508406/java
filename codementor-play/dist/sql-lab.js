'use strict';
const notes={
 FROM:'Read source rows and match any joined tables.',
 WHERE:'Keep rows that pass the filter.',
 GROUP:'Group matching rows and evaluate each group.',
 HAVING:'Keep the groups that pass this test.',
 SELECT:'Calculate the requested values and choose output columns.',
 ORDER:'Sort the result by the selected columns.',
 LIMIT:'Keep just the requested rows.'
};
function queryStages(code){
 const tokens=/--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"|\[[^\]]*\]|[()]|[A-Za-z_][A-Za-z0-9_$]*/g;
 const starts=new Map();let level=0;
 for(const match of code.replace(/[\x60][^\x60]*[\x60]/g,m=>' '.repeat(m.length)).matchAll(tokens)){
   const key=match[0].toUpperCase();
   if(key==='(')level++;
   else if(key===')')level--;
   else if(level===0&&/^[A-Z]/.test(key)){
     if(!starts.size&&key!=='SELECT'||['INTERSECT','EXCEPT','UNION','WINDOW'].includes(key))return [];
     if(Object.hasOwn(notes,key)){if(starts.has(key))return [];starts.set(key,match.index)}
   }
 }
 const keys=Array.from(starts.keys());
 const order=['FROM','WHERE','GROUP','HAVING','SELECT','ORDER','LIMIT'];
 return order.filter(k=>starts.has(k)&&!(k==='SELECT'&&(starts.has('GROUP')||starts.has('HAVING')))).map(k=>{
   const start=starts.get(k);
   const end=k==='SELECT'?(starts.get('ORDER')??starts.get('LIMIT')??code.length):(starts.get(keys[keys.indexOf(k)+1])??code.length);
   const sql=(k==='FROM'||k==='WHERE')?'SELECT * '+code.slice(starts.get('FROM'),end):code.slice(0,end);
   return {start,end:start+k.length,sql,label:k+(['ORDER','GROUP'].includes(k)?' BY':''),message:notes[k]};
 });
}
function runSQLite(SQL,schema,code,trace){
 const db=new SQL.Database();
 const read=sql=>{
   let result;
   for(const stmt of db.iterateStatements(sql)){
     if(result)throw Error('Run one statement at a time.');
     const head=stmt.getColumnNames();
     if(!head.length){stmt.step();result={output:'Statement finished. Rows affected: '+db.getRowsModified()};continue}
     const body=[];let limited=false;
     while(stmt.step()){
       if(body.length===100){limited=true;break}
       body.push(stmt.get().map(v=>v==null?null:String(v).slice(0,500)));
     }
     result={table:{head,body},limited};
   }
   if(!result)throw Error('Enter a SQL statement.');
   return result;
 };
 try{
   db.run(schema);
   const final=read(code);
   if(!trace)return final;
   const stages=queryStages(code);
   if(!stages.length)throw Error('Use Run query for this statement. Visualization supports a single SELECT without a CTE or compound query.');
   const steps=[];
   for(const {sql,...stage} of stages){
     try{steps.push({...stage,...(sql===code?final:read(sql))})}catch{}
   }
   if(JSON.stringify(steps.at(-1)?.table)!==JSON.stringify(final.table))steps.push({start:0,end:6,label:'Result',message:'See the complete query result.',...final});
   return {...final,steps};
 }finally{db.close()}
}
