'use strict';
// Turn a student's own trace into game events. Each route runs from a clean state.
const playEngine=(()=>{
 const tableColumns={paths:['id','zone','steps','guide_id'],guides:['id','name']};
 function prepare(q,src,c){
   if(q.sql){
     const schema='CREATE TABLE paths(id INTEGER,zone TEXT,steps INTEGER,guide_id INTEGER);CREATE TABLE guides(id INTEGER,name TEXT);'+
       Object.entries(c.tables).map(([t,rows])=>'INSERT INTO '+t+' VALUES '+rows.map(row=>'('+row.map(x=>typeof x==='number'?x:"'"+x+"'").join(',')+')').join(',')+';').join('');
     return {language:'sql',code:src,schema};
   }
   let prefix='import java.util.*; class Main { public static void main(String[] args){';
   for(const [k,v] of Object.entries(c.params))prefix+=Array.isArray(v)?'int[] '+k+'={'+v.join(',')+'};':'int '+k+'='+v+';';
   if(q.method)prefix+='move(twice(pairs));}';
   return {language:'java',game:true,code:prefix+'\n'+src+'\n'+(q.method?'}':'}}')};
 }
 function check(q,src,c,r){
   const timeline=[];
   const bad=message=>({ok:false,message,timeline});
   const last=src.split('\n').length;
   if(r.error)return bad(q.sql?r.error:r.error.replace(/Line (\d+)/,(_,x)=>'Line '+Math.max(1,Math.min(last,x-1))));
   if(r.limited)return bad('The trace is too long. Try a shorter loop.');
   let actions=r.actions,frames=r.frames||[];
   if(q.sql){
     const rows=r.table?.body;
     if(!rows||rows.length!==1||rows[0].length!==1)return bad('Return one row and one column. Your query gave '+(rows?.length??0)+' rows.');
     const cell=rows[0][0];
     if(cell===null||!Number.isSafeInteger(Number(cell))||!String(cell).trim())return bad('Pip needs one whole number. Your query returned '+String(cell)+'.');
     for(const step of r.steps||[]){
       timeline.push({line:src.slice(0,step.start).split('\n').length,vars:{rows:step.table.body.length},info:step.label+' · '+step.message});
     }
     actions=[{kind:'move',distance:Number(cell),line:1,at:0}];
     frames=[{line:2,locals:{result:cell}}];
   }
   if(!actions?.length)return bad('No movement yet. Call move(distance) to walk or jump(distance) to leap.');
   let pos=0;
   const got=new Set();
   function movement(a,base){
     const {kind,distance:d}=a;
     if(d<0)return 'Your code sent '+d+'. Pip needs a distance of zero or more.';
     if(q.stride&&(d!==q.stride||kind!=='move'))return 'Use move(1) once per loop pass.';
     if(q.requires==='while'&&(kind!=='jump'||d!==2))return 'Use jump(2) for each gap.';
     if(d===0)timeline.push({...base,info:'move(0) keeps Pip on this tile.'});
     for(let k=0;k<d;k++){
       const next=pos+(kind==='jump'?d:1);
       if(next>c.goal)return 'Pip would pass the flag on tile '+c.goal+'. Try a shorter distance.';
       if(c.holes.includes(next))return 'Tile '+next+' is missing. Use jump to skip the water.';
       pos=next;
       if(c.coins.includes(pos))got.add(pos);
       timeline.push({...base,pos,kind,coin:got.has(pos),info:kind+'('+d+')  →  tile '+pos});
       if(kind==='jump')break;
     }
   }
   const byFrame=new Map();
   for(const a of actions){
     const idx=Math.max(0,a.at);
     if(!byFrame.has(idx))byFrame.set(idx,[]);
     byFrame.get(idx).push(a);
   }
   for(let i=0;i<frames.length;i++){
     const f=frames[i],line=f.line-1;
     const act=byFrame.get(i);
     const inCode=line>0&&line<=last;
     if(!inCode&&!act)continue;
     const base={line:inCode?line:0,vars:f.locals,info:inCode?'Line '+line+' · '+src.split('\n')[line-1].trim().slice(0,62):'Calling your method'};
     if(!act)timeline.push({...base,vars:frames[i+1]?.locals??f.locals});
     else for(const a of act){
       const error=movement(a,{...base,line:a.line||base.line});
       if(error)return bad(error);
     }
   }
   if(pos<c.goal)return bad('Pip stopped on tile '+pos+'. '+(c.goal-pos)+' more '+(c.goal-pos===1?'step':'steps')+' to the flag.');
   if(got.size!==c.coins.length)return bad('Pip missed a coin. Land on every gold coin before the flag.');
   if(q.single&&(actions.length!==1||actions[0].kind!=='move'))return bad('Work out the answer first, then make a single move.');
   const rules={
     variable:[/\bint\s+steps\b[\s\S]*\bmove\s*\(\s*steps\s*\)/,'Store the distance in int steps and use move(steps).'],
     if:[/\bif\s*\([\s\S]*\belse\b/,'Use both if and else to choose the subtraction.'],
     for:[/\bfor\s*\(/,'Practice repeating the move with a for loop.'],
     while:[/\bwhile\s*\(/,'Use a while loop to repeat the jump.'],
     mod:[/%/,'Use the remainder operator % to check the number.']
   };
   const rule=rules[q.requires];
   if(rule&&!rule[0].test(src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"/g,' ')))return bad(rule[1]);
   return {ok:true,timeline};
 }
 return {prepare,check,tableColumns};
})();
