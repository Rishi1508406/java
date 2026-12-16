'use strict';

const modules=[
  ['Java mastery',['objects','collections','streams','threads','memory','factorial']],
  ['DSA patterns',['count','search','window','bubble','list','tree','bfs','dfs']],
  ['SQL lab',['filter','grouped','books','hr','revenue','bank','ranking']]
];
const moduleWins=stored('modules',{});
const memos=stored('memos',{});
const side=get('curriculum');
const mobile=matchMedia('(max-width: 1000px)');
function collapseSidebar(collapse){
  document.body.classList.toggle('collapsed',collapse);
  get('collapse').setAttribute('aria-expanded',!collapse);
}
collapseSidebar(mobile.matches||stored('collapsed',false));
get('collapse').onclick=()=>{
  const newValue=!document.body.classList.contains('collapsed');
  collapseSidebar(newValue);
  if (!mobile.matches) remember('collapsed',newValue);
};
mobile.onchange=()=>collapseSidebar(mobile.matches||stored('collapsed',false));
function drawSidebar(){
  const openBefore=[...side.querySelectorAll('details')].filter(el=>el.open).map(el=>el.firstChild.textContent);
  const header=box('titlebar',node('strong','Curriculum'),action('×',()=>get('collapse').click()));
  header.lastChild.setAttribute('aria-label','Close curriculum');
  side.replaceChildren(header);
  for(const [title,keys] of modules) {
    const buttons=keys.map(k=>{
      const link=node('a',undefined,'sidebar-link');
      link.href='#lab';
      link.append(node('span',moduleWins[k]?'✓':k===exampleKey?'●':'○'),node('span',examples[k].title));
      if (k===exampleKey && page()==='lab') link.setAttribute('aria-current','page');
      link.onclick=()=>{openExample(k);if(mobile.matches)collapseSidebar(true);};
      return link;
    });
    const section=details(title,...buttons);
    section.open=keys.includes(exampleKey)||!side.querySelector('details')||openBefore.includes(title);
    side.append(section);
  }
  const foundation=details('Fundamentals');
  for(const [label,t,i] of [['Java basics','java',0],['DSA maths','dsa',dsa.length],['SQL basics','sql',0]]){
    const link=node('a',label,'sidebar-link');
    link.href='#learn';
    link.onclick=()=>{openLessonAt(t,i);if(mobile.matches)collapseSidebar(true);};
    foundation.append(link);
  }
  side.append(foundation);
}
function updateLab(){
  drawSidebar();
  const banner=get('lesson-banner');
  const item=advancedLessons[exampleKey];
  banner.hidden=!item;
  banner.replaceChildren();
  if (item) {
    const id=exampleKey;
    const [q,choices,right,why]=item.quiz;
    const feedback=node('p','', 'feedback');
    const answers=choices.map((choice,i)=>action(choice,()=>{
      const correct=i===right;
      feedback.textContent=correct?'Correct. '+why:'Try again. '+item.tip;
      feedback.className=correct?'good':'bad';
      reviewItem('module/'+id,item.title,why,!correct);
      if(correct){
        markDay();
        moduleWins[id]=true;
        remember('modules',moduleWins);
        answers.forEach((b,n)=>b.classList.toggle('answer-right',n===i));
        drawSidebar();
      }
    }));
    banner.append(node('h2',item.subtitle),node('p',item.concept),
      details('Check your understanding',box('group',node('strong',q),box('lineup',...answers),feedback,details('Worked explanation',node('p',item.answer)))));
  }
  get('bookmark').textContent=memos[draftId()]?'★ Note':'☆ Note';
}

get('bookmark').onclick=()=>{
  get('memo-title').textContent=get('sample').selectedOptions[0].textContent;
  get('memo-text').value=memos[draftId()]?.text||'';
  get('remove-note').hidden=!memos[draftId()];
  get('memo').showModal();
};
get('dismiss-note').onclick=()=>get('memo').close();
function saveBookmarks(){
  remember('memos',memos);
  get('memo').close();
  get('bookmark').textContent=memos[draftId()]?'★ Note':'☆ Note';
}
get('save-note').onclick=()=>{
  memos[draftId()]={title:get('memo-title').textContent,text:get('memo-text').value,mode,key:exampleKey,
    code:source.value,stdin:get('stdin').value};
  saveBookmarks();
};
get('remove-note').onclick=()=>{delete memos[draftId()];saveBookmarks();};
function reopenMemo(item){
  if (item.key==='lesson') currentLessonCode=item.code;
  setupProgram(item.key,item.mode,problems.find(p=>p.id===item.key));
  location.hash='lab';
}

for(const tableName of ['employees','teams','orders','customers','transactions','accounts','loans','books','students','departments']){
  const btn=action(tableName,async()=>{
    const stamp=revision;
    btn.disabled=true;
    try {
      const result=await post('/run',{language:'sql',code:'SELECT * FROM '+tableName});
      if(stamp!==revision) return;
      if(result.error){get('run-status').textContent=result.error;return;}
      const dialog=node('dialog');
      dialog.append(box('titlebar',node('h2',tableName),action('Close',()=>dialog.close())),displayTable(result.table));
      dialog.onclose=()=>dialog.remove();
      document.body.append(dialog);
      dialog.showModal();
    }catch{get('run-status').textContent='Could not read this table.';}
    finally{btn.disabled=false;}
  });
  get('table-browser').append(btn);
}

const studyDays=new Set(stored('days',[]));
function dateKey(day=new Date()){
  return [day.getFullYear(),String(day.getMonth()+1).padStart(2,'0'),String(day.getDate()).padStart(2,'0')].join('-');
}
function markDay(){
  studyDays.add(dateKey());
  remember('days',[...studyDays]);
}
function streak(){
  const day=new Date();
  if(!studyDays.has(dateKey(day)))day.setDate(day.getDate()-1);
  let count=0;
  while(studyDays.has(dateKey(day))){
    count++;
    day.setDate(day.getDate()-1);
  }
  return count;
}
const attempts=stored('attempts',{});
function logAttempt(p,passed){
  const record=attempts[p.id]||{total:0,wins:0};
  record.total++;
  if(passed)record.wins++;
  attempts[p.id]=record;
  remember('attempts',attempts);
}
const errorLog=stored('errors',[]);
function logError(message){
  errorLog.unshift({title:get('sample').selectedOptions[0].textContent,when:dateKey(),text:message.slice(0,900),advice:diagnosis(message)});
  errorLog.length=Math.min(30,errorLog.length);
  remember('errors',errorLog);
}
function diagnosis(text=''){
  if (/index.*out of bounds|ArrayIndexOutOfBounds/i.test(text)) return 'Check the index just before this line. The last valid position is length − 1.';
  if (/cannot find symbol/i.test(text)) return 'Check spelling and scope. A variable declared inside a loop or block is local to it.';
  if (/NullPointerException/i.test(text)) return 'Which reference is null? In a traversal, check the base case before reading a child.';
  if (/NoSuchElement|InputMismatch/.test(text)) return 'Compare the tokens in Console input with your Scanner calls, in order.';
  if (/no such (column|table)/i.test(text)) return 'Open Database tables. Check each name and alias against the source schema.';
  if (/expected|syntax error/i.test(text)) return 'Read the first error. Check both the marked line and the line just before it for a missing delimiter.';
  return 'Start with the smallest input. Predict one result, then compare each intermediate step.';
}

function referenceAdvice() {
  const code=source.value;
  if(mode==='sql'){
    const suggestions=[];
    if(/\bjoin\b/i.test(code)) suggestions.push('Check key uniqueness on both sides. Missing indexes on join keys can add repeated scans.');
    if(/\border\s+by|\bgroup\s+by|\bdistinct/i.test(code)) suggestions.push('A sort over n rows can cost O(n log n) time and O(n) temporary storage. A suitable index can avoid the sort.');
    if(/\bselect\s+\*/i.test(code)) suggestions.push('Choose only needed columns to reduce result memory.');
    suggestions.push('Use the query plan below to distinguish searches from full scans. Table sizes and indexes determine the actual cost.');
    return suggestions.join(' ');
  }
  const clean=code.replace(/\/\/.*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"/g,' ');
  const lines=clean.split('\n');
  let depth=0, maximum=0, count=0;
  const levels=[];
  for(const line of lines){
    if(/\b(for|while)\s*\(/.test(line)){
      count++;
      maximum=Math.max(maximum,levels.length+1);
      if (line.includes('{')) levels.push(depth+1);
    }
    depth+=(line.match(/{/g)||[]).length-(line.match(/}/g)||[]).length;
    while(levels.length && levels[levels.length-1]>depth)levels.pop();
  }
  const tips=[];
  if (/\b(mid|middle)\b/.test(clean) && /\/\s*2/.test(clean))
    tips.push('If each comparison halves the remaining range, the search takes O(log n) time. Verify that the bounds always move.');
  else if (maximum>1)
    tips.push('I found nested loops. Two complete scans of n items, one inside the other, take O(n²) time. Check whether a pointer only moves forward or a lookup could replace a scan.');
  else if(count)
    tips.push('I found '+count+' loop header(s). A full scan with constant work per item takes O(n) time. Add the costs of consecutive scans. Check for hidden scans inside method calls.');
  else if (/\bstream\s*\(/.test(clean)) tips.push('A filter and map pipeline usually traverses n values in O(n) time. A sorted step may add O(n log n).');
  else tips.push('Check the operations inside called methods. Calls on collections can depend on their size even when the method contains no explicit loop.');
  if(/new\s+\w+\s*\[\s*\w+\s*\]\s*\[/.test(clean))
    tips.push('An n by n matrix occupies O(n²) space. A sparse graph can often use an adjacency list instead.');
  else if(/new\s+\w+\s*\[\s*\w+\s*\]|new\s+(HashMap|HashSet|ArrayList)|\.toList\(/.test(clean))
    tips.push('A collection holding up to n values can need O(n) storage. Count input and result storage separately from working space.');
  else tips.push('Scalar counters use O(1) space. For recursion add O(h) stack frames, where h is the maximum active call depth.');
  if (latest?.frames) {
    tips.push('This run recorded '+latest.frames.length+' steps and up to '+Math.max(...latest.frames.map(f=>f.stack.length),0)+' visible stack frames. Try doubling the input.');
  }
  return tips.join(' ');
}
async function planReview(target) {
  if(mode!=='sql' || previewOnly || !/^\s*(select|with)\b/i.test(source.value)) return;
  try {
    const query=await post('/run',{language:'sql',code:'EXPLAIN QUERY PLAN '+source.value});
    if (query.table) target.append(node('strong','SQLite query plan'),displayTable(query.table));
    else if(query.error) target.append(node('p',query.error));
  } catch {target.append(node('p','The query plan is unavailable.'));}
}
const logicPractice = [
  [10, 'Find the non-negative difference between 10 and 20. Use if/else.', '10, 20 మధ్య తేడాను రుణ సంఖ్య రాకుండా if/else తో కనుక్కోండి.', 'Subtract the smaller value from the larger one.', 'పెద్ద సంఖ్య నుంచి చిన్న సంఖ్యను తీసేయండి.'],
  [2, 'What is the remainder when 17 is divided by 5?', '17 ను 5 తో భాగిస్తే శేషం ఎంత?', 'Use 17 % 5.', '17 % 5 ఉపయోగించండి.'],
  [8, 'Which number is largest among 3, 8 and 5?', '3, 8, 5 లో పెద్ద సంఖ్య ఏది?', 'Compare the first pair, then compare the winner with 5.', 'మొదటి రెండింటిలో పెద్దదాన్ని 5 తో పోల్చండి.'],
  [3, 'How many even integers are in [2, 7, 0, 5, 8]?', '[2, 7, 0, 5, 8] లో సరి సంఖ్యలు ఎన్ని?', 'Count each value where n % 2 equals 0. Include zero.', 'n % 2 విలువ 0 అయితే లెక్కించండి. సున్నాను కూడా లెక్కించండి.'],
  [15, 'What is the sum of the digits of 456?', '456 లోని అంకెల మొత్తం ఎంత?', 'Extract each digit with % 10, then use integer division by 10.', '% 10 తో చివరి అంకెను తీసుకుని, 10 తో పూర్ణాంక భాగహారం చేయండి.'],
  [321, 'What number do you get by reversing the digits of 123?', '123 లోని అంకెలను తిరగరాస్తే వచ్చే సంఖ్య ఏది?', 'Repeatedly append the last digit to the result.', 'ప్రతి సారి చివరి అంకెను ఫలితానికి జోడించండి.'],
  [4, 'How many prime numbers are there from 1 through 10?', '1 నుంచి 10 వరకు ప్రధాన సంఖ్యలు ఎన్ని?', 'A prime has exactly two positive factors. Start at 2.', 'ప్రధాన సంఖ్యకు రెండు ధన భాజకాలు మాత్రమే ఉంటాయి. 2 నుంచి ప్రారంభించండి.'],
  [6, 'Find the greatest common divisor of 18 and 24.', '18, 24 ల గరిష్ఠ సామాన్య భాజకం ఎంత?', 'Try replacing the pair with (b, a % b) until b is zero.', 'b విలువ 0 అయ్యే వరకు (b, a % b) తో కొనసాగించండి.'],
  [2, 'Find the first zero-based index of 8 in [1, 4, 8, 8, 2].', '[1, 4, 8, 8, 2] లో 8 మొదటిసారి కనిపించే ఇండెక్స్ ఎంత?', 'Start counting at index 0 and stop at the first match.', 'ఇండెక్స్ 0 తో మొదలుపెట్టి మొదటి 8 దగ్గర ఆపండి.'],
  [9, 'Find the largest sum of three consecutive numbers in [2, 1, 5, 1, 3, 2].', '[2, 1, 5, 1, 3, 2] లో వరుసగా ఉన్న మూడు సంఖ్యల గరిష్ఠ మొత్తం ఎంత?', 'Move a window of width three one position at a time.', 'మూడు సంఖ్యల సమూహాన్ని ఒక్కో స్థానం జరుపుతూ మొత్తాలను పోల్చండి.']
];

function showLogic(first=0) {
  const telugu=get('reply-lang').selectedIndex===1;
  const reply=get('reply');
  const title=node('strong',telugu?'ఆఫ్‌లైన్ లాజిక్ ప్రశ్నలు':'Offline logic practice');
  reply.replaceChildren(title);
  const list=node('ol');
  list.start=first+1;
  for (const item of logicPractice.slice(first,first+5)) {
    const [correct]=item;
    const prompt=item[telugu?2:1];
    const answer=node('input');
    answer.type='text';
    answer.inputMode='numeric';
    answer.setAttribute('aria-label',prompt);
    answer.placeholder=telugu?'మీ జవాబు':'Your answer';
    const feedback=node('span');
    feedback.setAttribute('role','status');
    const check=action(telugu?'తనిఖీ':'Check',()=>{
      const valid=/^[+-]?\d+$/.test(answer.value.trim());
      const pass=valid && Number(answer.value)===correct;
      feedback.className=pass?'good':'bad';
      if (pass) {
        feedback.textContent=telugu?'సరైన జవాబు!':'Correct!';
        markDay();
      } else {
        feedback.textContent=valid?(telugu?'మళ్ళీ ప్రయత్నించండి.':'Try again.'):(telugu?'ఒక పూర్ణాంకం ఇవ్వండి.':'Enter a whole number.');
      }
    });
    answer.oninput=()=>{feedback.textContent='';};
    answer.onkeydown=e=>{if(e.key==='Enter')check.click();};
    const row=node('li',prompt);
    row.append(box('lineup',answer,check,feedback),details(telugu?'సూచన':'Hint',node('p',item[telugu?4:3])));
    list.append(row);
  }
  const more=first?(telugu?'మొదటి 5 ప్రశ్నలు':'First 5 questions'):(telugu?'తర్వాతి 5 ప్రశ్నలు':'Next 5 questions');
  reply.append(list,action(more,()=>showLogic(first?0:5)));
  title.scrollIntoView({block:'nearest'});
}

if(window.cmWorkerSources){const pane=get('local-mentor');pane.hidden=true;pane.before(get('reply-lang'),get('reply'));}
get('connect-cmd').textContent='set "OLLAMA_ORIGINS='+location.origin+'"\nollama serve';
let tutorJob=null;
const modelChoice=get('model-choice');
const replyMode=get('reply-mode');
const lastModel=stored('mentor-model','');
if(lastModel){
  modelChoice.append(new Option(lastModel,lastModel));
  modelChoice.value=lastModel;
}
replyMode.value=stored('mentor-mode','quick')==='full'?'full':'quick';
replyMode.onchange=()=>remember('mentor-mode',replyMode.value);
modelChoice.onchange=()=>{
  remember('mentor-model',modelChoice.value);
  get('model-state').textContent='Selected model is '+modelChoice.value+'.';
};
function setAsking(active){
  get('send').hidden=active;
  get('send').disabled=active;
  get('stop-tutor').hidden=!active;
  for(const id of ['reply-lang','include-context','reply-mode','model-choice','question-text'])get(id).disabled=active;
  get('reply').setAttribute('aria-busy',String(active));
}
function cancelTutor(){
  if(tutorJob)tutorJob.abort();
  tutorJob=null;
  setAsking(false);
  get('reply-state').textContent='';
}
get('stop-tutor').onclick=()=>{
  cancelTutor();
  get('reply-state').textContent='Stopped. You can ask another question.';
};
function offlineQuestions() {
  cancelTutor();
  showLogic();
}
get('logic').onclick=offlineQuestions;
get('check-ollama').onclick=async()=>{
  const notice=get('model-state');
  if(previewOnly){
    notice.textContent='Start CodeMentor with Start-CodeMentor.bat to check Ollama. Offline questions are ready.';
    return;
  }
  get('check-ollama').disabled=true;
  notice.textContent='Checking…';
  try {
    const result=await post('/tutor',{check:true});
    if(result.error){notice.textContent=result.error;return;}
    const options=result.models || [result.model];
    const selected=options.includes(modelChoice.value)?modelChoice.value:result.model;
    modelChoice.replaceChildren(...options.map(name=>new Option(name,name)));
    modelChoice.value=selected;
    remember('mentor-model',selected);
    notice.textContent='Connected to Ollama. Selected model is '+selected+'.';
  } catch {
    notice.textContent=ollamaHelp;get('connect-help').open=true;
  } finally {
    get('check-ollama').disabled=false;
  }
};

get('ask').onclick=()=>{
  cancelTutor();
  const inLab=page()==='lab';
  const problem=inLab?exercise:null;
  const question=page()==='game'?pipGame.context().task:problem?.prompt || (inLab?get('tip').textContent:page()==='learn'?current().about:'Select a problem in Arena to get progressive hints.');
  get('hint-box').textContent=question;
  get('advice').replaceChildren();
  if(page()==='game'){
    const hints=pipGame.context().hints;
    let i=0;
    const hint=action('Show hint',()=>{
      get('advice').append(node('p',hints[i++]));
      hint.disabled=i===hints.length;
      hint.textContent='Next hint';
    });
    get('advice').append(hint);
  }
  if(inLab){
    const prompts=problem?.hints||[latest?.error?diagnosis(latest.error):'Predict the next change using the current line and the values in scope.',referenceAdvice()];
    let shown=0;
    const more=action('Show hint',()=>{
      if (problem)markAssisted(problem);
      get('advice').append(node('p',prompts[shown++]));
      more.textContent='Next hint';
      more.disabled=shown===prompts.length;
    });
    const review=action('Review time & space',()=>{
      get('advice').append(node('p',referenceAdvice()));
      if(problem)get('advice').append(node('p','Reference approach · '+problem.cost));
      const plan=box('group');
      get('advice').append(plan);
      planReview(plan);
      review.disabled=true;
    });
    get('advice').append(box('lineup',more,review));
  }
  get('question-text').value=inLab?'Review my solution for time and space complexity. Give one optimization hint without showing the solution.':'';
  get('reply').textContent='';
  get('tutor').showModal();
};
get('close').onclick=()=>get('tutor').close();
get('tutor').onclose=cancelTutor;

function mentorContext(quick){
  if(!get('include-context').checked)return '';
  if(page()==='game')return get('hint-box').textContent+'\n'+pipGame.context().code;
  if(page()!=='lab')return get('hint-box').textContent;
  const code=source.value;
  const common=[exercise?.prompt||get('tip').textContent, mode,
    code.slice(0,7800)+(code.length>7800?'\n[code shortened]':''),
    get('stdin').value.slice(0,250)];
  if(!quick || /step|line|trace|variable|pointer|state|stack/i.test(get('question-text').value)){
    common.push(JSON.stringify(timeline()[positionInRun]||{}).slice(0,1100));
  }
  common.push(get('run-result').textContent.slice(0,600),get('test-results').textContent.slice(0,600));
  return common.join('\n');
}

async function readTutor(payload, signal, display){
  const response=await ollamaRequest(payload,signal);
  if(!response.ok)return {error:'Ollama could not answer. Check the selected model and try again.'};
  if(!response.headers.get('Content-Type')?.includes('application/x-ndjson')){
    const result=await response.json();
    if(result.message?.content)display(result.message.content,result.model);
    return result;
  }
  const reader=response.body.getReader();
  const decoder=new TextDecoder();
  let pending='';
  try {
    while(true){
      const {done,value}=await reader.read();
      pending+=decoder.decode(value,{stream:!done});
      const lines=pending.split('\n');
      pending=done?'':lines.pop();
      for(const line of lines){
        if(!line.trim())continue;
        const event=JSON.parse(line);
        if(event.message?.content)display(event.message.content,event.model);
        if(event.done)event.limited=event.done_reason==='length';
        if(event.error||event.done)return event;
      }
      if(done)return {error:'Reply interrupted. Try again.'};
    }
  } finally {
    reader.releaseLock();
  }
}

get('send').onclick=async()=>{
  if(tutorJob)return;
  const question=get('question-text').value;
  if(!question.trim()){get('reply-state').textContent='';get('reply').textContent='Enter a question.';return;}
  const wantsPractice=/^(?:(?:please|give|me|some|show|ask|can|you|i|want|need|a|few|easy|beginner|basic|simple|java|programming|coding)\s+)*(?:logic|logical)\s+(?:practice\s+)?(?:questions?|problems?|exercises?)[.?!]*$/i;
  if(wantsPractice.test(question.trim()) || /లాజిక్ ప్రశ్నలు/.test(question)){
    offlineQuestions();
    return;
  }
  const reply=get('reply');
  const state=get('reply-state');
  reply.replaceChildren();
  state.textContent='';
  const fail=message=>{
    if(reply.textContent)reply.append(node('p',message,'bad'));
    else reply.textContent=message;
    reply.append(box('lineup',action('Try offline logic questions',offlineQuestions)));
    state.textContent='';
  };
  if(previewOnly){
    fail('Run Start-CodeMentor.bat for local AI.');
    return;
  }
  const quick=replyMode.value==='quick';
  const context=mentorContext(quick);
  const problem=page()==='lab'?exercise:null;
  const job=tutorJob=new AbortController();
  const started=Date.now();
  let received=false;
  setAsking(true);
  state.textContent='Waiting for Ollama…';
  state.scrollIntoView({block:'nearest'});
  try {
    const data=await readTutor({context,question,quick,model:modelChoice.value,
      telugu:get('reply-lang').selectedIndex===1},job.signal,(part,model)=>{
      if(job!==tutorJob)return;
      const first=!received;
      if(first){
        received=true;
        state.textContent=model+' · Writing…';
        if(problem)markAssisted(problem);
      }
      reply.append(part);
      if(first)reply.scrollIntoView({block:'nearest'});
    });
    if(job!==tutorJob)return;
    if(data.error)fail(data.error);
    else if(!received)fail('No reply text. Try Detailed mode or a different local model.');
    else {
      state.textContent=data.model+' · '+((Date.now()-started)/1000).toFixed(1)+' s';
      if(data.limited){
        reply.append(node('p',quick?'Quick answer limit reached.':'Answer limit reached. Try a more specific question.'));
        if(quick)reply.append(action('Ask in Detailed mode',()=>{
          replyMode.value='full';
          replyMode.onchange();
          get('send').click();
        }));
      }
    }
  } catch {
    if(job===tutorJob){fail(ollamaHelp);get('connect-help').open=true;}
  } finally {
    if(job===tutorJob){tutorJob=null;setAsking(false);}
  }
};
