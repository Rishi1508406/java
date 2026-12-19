'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname,'dist',name),'utf8');
const index = read('index.html');
for(const [,asset] of index.matchAll(/(?:src|href)="([^"#]+?\.(?:js|css|txt))"/g)){
  assert.ok(read(asset).length>0,asset);
  if(asset.endsWith('.js'))new vm.Script(read(asset),{filename:asset});
}
for(const file of ['lab-worker.js','java-lab.js','sql-lab.js'])new vm.Script(read(file),{filename:file});
const context = vm.createContext({console});
function load(name,code=read(name)){return vm.runInContext(code,context,{filename:name,timeout:10000})}
for(const file of ['examples.js','mastery.js','lib/java-parser.js','java-lab.js','sql-lab.js'])load(file);
const tasks=load('practice.js',read('practice.js').split('const solved=')[0]+'\nproblems');
const parser=load('java parser','LezerJava.parser');
const initSQL=require('./dist/lib/sql-asm.js');
async function verify(){
  const sql=await initSQL();verifyGame(sql);
  let count=0;
  for(const task of tasks){
    for(const [input,expected] of task.tests){
      const result=task.area==='SQL' ?
        context.runSQLite(sql,read('schema.sql'),task.solution,true) :
        context.runJava(parser,task.solution,input,true);
      assert.equal(JSON.stringify(result.table?.body??result.output.trim()),JSON.stringify(expected),task.id);
      assert.ok((result.steps||result.frames).length,task.id);
      count++;
    }
  }
  const tree=load('edited tree','examples.tree.code').replace('Node(7)','Node(12)');
  const run=context.runJava(parser,tree,'',true);
  assert.equal(run.output.trim(),'3 5 12 10 20');
  assert.ok(run.frames.some(f=>f.graph?.nodes.some(n=>n.value==='12')));
  assert.ok(count>=63);
  console.log('Verified '+count+' cases in '+tasks.length+' challenges, plus the edited Java tree.');
}

verify().catch(error=>{console.error(error);process.exitCode=1});

function verifyGame(sql){
 const {levels}=load('quests.js',read('quests.js')+'\nadventures');
 const engine=load('game-engine.js',read('game-engine.js')+'\nplayEngine');
 let passed=0;
 for(const q of levels){
   function check(src,c){
     const data=engine.prepare(q,src,c);
     let result;
     try{result=q.sql?context.runSQLite(sql,data.schema,src,true):context.runJava(parser,data.code,'',true,true)}
     catch(e){result={error:e.message}}
     return engine.check(q,src,c,result);
   }
   for(const c of q.cases){
     const win=check(q.solution,c);
     assert.ok(win.ok,q.title+' · '+win.message);
     assert.equal(win.timeline.filter(f=>f.pos!==undefined).at(-1)?.pos||0,c.goal,q.title);
     passed++;
   }
   assert.ok(!q.cases.every(c=>check(q.start,c).ok),'Starter too easy in '+q.title);
   assert.ok(!check('',q.cases[0]).ok,q.title);
   if(q.index===0){
     const edited=check('int steps = 3; move(steps);',q.cases[0]);
     assert.equal(edited.ok,false);
     assert.equal(edited.timeline.at(-1).pos,3);
     assert.equal(edited.timeline.at(-1).vars.steps,'3');
     assert.equal(check('int steps = 2 + 3; move(steps);',q.cases[0]).ok,true);
     assert.equal(check('int steps = 9; move(steps);',q.cases[0]).ok,false);
   }
   if(q.index===1)assert.equal(check('move(6);',q.cases[1]).ok,false);
   if(q.index===2)assert.match(check('move(5);',q.cases[0]).message,/missing/);
   if(q.index===3)assert.equal(check(q.solution,q.cases.at(-1)).timeline.at(-1).info,'move(0) keeps Pip on this tile.');
   if(q.sql)assert.equal(check('SELECT steps FROM paths;',q.cases[0]).ok,false);
 }
 console.log('Verified '+passed+' game routes in '+levels.length+' levels, plus starter and empty submissions.');
}

function checkMentor(){
 load('lessons.js');load('foundations.js');
 const guide=load('mentor-data.js',read('mentor-data.js')+'\ninterviewGuide');
 assert.equal(guide.cards.length,36);
 for(const topic of ['Java','DSA','SQL','HR']){
  for(const difficulty of ['Beginner','Intermediate','Advanced']){
   const bank=guide.round(topic,difficulty);
   assert.equal(bank.length,3);
   for(const c of bank){
    assert.ok(c.answer&&c.te&&c.hint&&c.example&&c.question);
    if(!c.link)continue;
    const [name,n]=c.link.split('/');
    if(n)assert.ok(load('lesson',name+'['+n+']'),c.link);
    else assert.ok(load('example','examples['+JSON.stringify(name)+']'),c.link);
   }
  }
 }
 assert.match(guide.lookup('what is dsa').answer,/Data Structures and Algorithms/);
 for(const [query,topic] of [['what is D.S.A.?','DSA'],['what is sql','SQL'],['binary search in java','Binary search'],['SQL joins','SQL joins'],['explain the Java main method','Java methods'],['Java Streams','Java Streams'],['array in dsa','Arrays'],['What is OOP in Java?','OOP'],['What is a BST?','Trees and BSTs'],['How does a linked list work?','Linked lists'],['what is a left join','SQL joins'],['self introduction','Self-introduction'],['time complexity','Complexity']]){
   assert.equal(guide.lookup(query)?.topic,topic,query);
 }
 assert.equal(guide.lookup('which is your favourite colour'),null);
 const ids=[...index.matchAll(/ id="([^"]+)"/g)].map(x=>x[1]);
 for(const [,key] of read('mentor.js').matchAll(/(?:get|by)\('([^']+)'/g)){
   if(key==='cm-')continue;assert.ok(ids.includes(key),'Missing control '+key);
 }
 assert.ok(!read('mentor.js').includes('OPENAI_API_KEY'));
 console.log('Verified 36 interview cards, 12 rounds, study questions, lesson links and mentor controls.');
}
checkMentor();

