'use strict';
function lessonSource() {
  const entry=current();
  const inputs=Array.from(get('inputs').querySelectorAll('input'),(input,i)=>input.validity.valid?input.valueAsNumber:entry.inputs[i].value);
  let code=entry.code.join('\n');
  if(track==='sql') return code.replace(/:\w+/g,()=>inputs[0]);
  if(code.startsWith('class Main')) return code;
  const items=[...inputs];
  const replacements=new Map();
  code=code.replace(/:\w+/g,name=>{
    if(!replacements.has(name)) replacements.set(name,items.shift());
    return replacements.get(name);
  });
  let helper='';
  if(track==='java' && entry===java[4]) {
    [code,helper]=code.split('\n\n');
  }
  if(math.includes(entry)) {
    const examples=[
      [`int a = ${inputs[0]}, b = ${inputs[1]};`, '\nSystem.out.println(sum);\nSystem.out.println(difference);\nSystem.out.println(product);'],
      [`int n = ${inputs[0]};`, '\nSystem.out.println(even);'],
      [`int a = ${inputs[0]}, b = ${inputs[1]};`, ''],
      [`int n = ${inputs[0]};`, ''],
      ['', ''],
      [`int a = ${inputs[0]}, b = ${inputs[1]};`, ''],
      [`int a = ${inputs[0]}, b = ${inputs[1]};`, '\nSystem.out.println(lcm);'],
      [`int base = ${inputs[0]}, exponent = ${inputs[1]};`, ''],
      [`int n = ${inputs[0]};`, ''],
      [`int a = ${inputs[0]}, b = ${inputs[1]};`, '\nSystem.out.println(both);\nSystem.out.println(either);\nSystem.out.println(odd);']
    ];
    const lessonIndex=math.indexOf(entry);
    const [prefix,suffix]=examples[lessonIndex];
    if(lessonIndex===4) {
      helper=code;
      code=`System.out.println(isPrime(${inputs[0]}));`;
    } else {
      code=prefix+'\n'+code+suffix;
      if(lessonIndex===0) code=code.replace('int quotient = a / b;', 'int quotient = a / b;\n    System.out.println(quotient);');
      if(lessonIndex===2) code=code.replace('int remainder = a % b;', 'int remainder = a % b;\n    System.out.println(remainder);');
      if(lessonIndex===6) helper='static int gcd(int a, int b) {\n    while (b != 0) {\n        int r = a % b;\n        a = b;\n        b = r;\n    }\n    return a;\n}';
    }
  }
  const indent=(text,n)=>text.split('\n').map(line=>line?' '.repeat(n)+line:'').join('\n');
  return 'class Main {\n    public static void main(String[] args) {\n'+indent(code,8)+'\n    }'+(helper?'\n\n'+indent(helper,4):'')+'\n}';
}

const source = get('source');
const recordings=Promise.resolve(demoRuns);
const previewOnly=location.protocol==='file:'&&!window.cmWorkerSources;
get('offline').hidden=!previewOnly;
let mode='java';
let exampleKey='';
let exercise=null;
let currentLessonCode='';
let latest=null;
let snapshotCode='';
let positionInRun=0;
let view='visual';
let playTimer;
let revision=0;
let running=false;
const scratch={
  java:'class Main {\n    public static void main(String[] args) {\n        \n    }\n}',
  sql:'SELECT * FROM students;'
};

function defaultProgram(){
  if (exercise) return exercise.starter;
  if (exampleKey==='lesson') return currentLessonCode;
  if (exampleKey==='scratch') return scratch[mode];
  return examples[exampleKey].code;
}
function draftId(){
  return 'draft-'+mode+'-'+exampleKey;
}
function saveProgram(){
  const ok=remember(draftId(),{code:source.value,stdin:get('stdin').value});
  get('save-status').textContent=ok?'Saved on this device':'Storage unavailable';
}
function setupProgram(keyName,language,problem=null,reset=false){
  stopPlayback();
  exercise=problem;
  exampleKey=keyName;
  mode=language;
  revision++;
  latest=null;
  const sqlMode=mode==='sql';
  const list=get('sample');
  list.replaceChildren(new Option('My own code','scratch'));
  for(const [code,ex] of Object.entries(examples)){
    if (Boolean(ex.sql)===sqlMode) list.add(new Option(ex.title,code));
  }
  if (problem || keyName==='lesson') list.add(new Option(problem?.title||'Lesson example',keyName));
  list.value=keyName;
  const savedProgram=reset?null:stored(draftId(),null);
  let fallback=defaultProgram();
  if (keyName==='scratch' && !reset && !savedProgram) {
    try {fallback=localStorage.getItem('stepwise-draft-'+mode)??fallback;} catch {}
  }
  source.value=savedProgram?.code??fallback;
  source.scrollTop=0;
  source.scrollLeft=0;
  get('stdin').value=savedProgram?.stdin??problem?.tests[0]?.[0]??examples[keyName]?.stdin??'';
  get('input-info').textContent=get('stdin').value?'· supplied':'· optional';
  get('stdin-wrap').hidden=sqlMode;
  get('stdin-wrap').open=Boolean(get('stdin').value);
  get('schema').hidden=!sqlMode;
  get('schema').open=sqlMode;
  get('source-label').textContent=sqlMode?'Query.sql':'Main.java';
  get('run').textContent=sqlMode?'Run query':'Run code';
  get('run-java').setAttribute('aria-pressed',!sqlMode);
  get('run-sql').setAttribute('aria-pressed',sqlMode);
  get('save-status').textContent=savedProgram?'Draft restored':sqlMode?'SQLite':'Java · browser practice';
  get('tip').textContent=problem?.prompt || examples[keyName]?.tip || (sqlMode?
    'Run a single SQLite statement. Use Visualize to walk through a SELECT query.':
    'Write a complete Main class. Place each statement on a separate line to see each step.');
  get('assignment').hidden=!problem;
  if (problem) renderAssignment(problem);
  get('test-results').hidden=true;
  clearRun();
  if(reset) saveProgram();
  const v=revision;
  recordings.then(all=>{
    const demo=all[keyName];
    if(demo && revision===v && !running && source.value===demo.code && get('stdin').value===demo.stdin) {
      latest=demo;
      snapshotCode=demo.code;
      positionInRun=demo.position;
      get('run-status').textContent='Recorded example';
      showView('visual');
    }
  });
  if (document.body.classList.contains('ready')) updateLab();
}
function openExample(keyName) {
  setupProgram(keyName,examples[keyName].sql?'sql':'java');
  location.hash='lab';
  window.scrollTo(0,0);
}
get('sample').onchange=e=>setupProgram(e.target.value,mode);
get('run-java').onclick=()=>{if(mode!=='java') setupProgram('tree','java');};
get('run-sql').onclick=()=>{if(mode!=='sql') setupProgram('filter','sql');};
get('restore').onclick=()=>{
  if(window.confirm('Restore the starting code and input for this draft?'))setupProgram(exampleKey,mode,exercise,true);
};
get('load-example').onclick=()=>{
  const language=track==='sql'?'sql':'java';
  const old=stored('draft-'+language+'-lesson',null);
  if(old?.code && old.code!==lessonSource() && !confirm('Replace the last editable lesson copy? Your other drafts are saved separately.')) return;
  currentLessonCode=lessonSource();
  setupProgram('lesson',language,null,true);
  location.hash='lab';
};

function colorCode(line,el) {
  const pattern=/(\/\/.*|--\s.*|"(?:\\.|[^"\\])*"|'(?:''|\\.|[^'\\])*'|\b\d+\b|\b[A-Za-z_]\w*\b)/g;
  let end=0;
  for (const token of line.matchAll(pattern)) {
    const word=token[0];
    let style='';
    if (/^(\/\/|--)/.test(word)) style='comment';
    else if (/^['"]/.test(word)) style='str';
    else if (/^\d/.test(word)) style='num';
    else if (/^(class|static|public|int|void|private|new|if|for|boolean|false|true|else|return|null|import|long|while|do|float|double|try|catch|break|continue|final|implements|extends|select|count|avg|sum|group|join|order|asc|desc|having|left|right|where|as|limit|from|by|on|over|partition|and|or)$/i.test(word)) style='kw';
    else if (/^[A-Z]/.test(word)) style='type';
    if (!style) continue;
    el.append(document.createTextNode(line.slice(end,token.index)),node('span',word,style));
    end=token.index+word.length;
  }
  el.append(document.createTextNode(line ? line.slice(end) : ' '));
}
function syncScroll(){
  get('gutter').scrollTop=source.scrollTop;
  get('paint').scrollTop=source.scrollTop;
  get('paint').scrollLeft=source.scrollLeft;
}
function paintEditor(){
  const gutter=get('gutter'), paint=get('paint');
  gutter.replaceChildren();
  paint.replaceChildren();
  source.value.split('\n').forEach((line,i)=>{
    gutter.append(node('div',i+1));
    const el=node('div');
    colorCode(line,el);
    paint.append(el);
  });
  syncScroll();
}
function highlight(number){
  for(const id of ['paint','gutter']){
    const layer=get(id);
    layer.querySelector('.now')?.classList.remove('now');
    const row=layer.children[number-1];
    row?.classList.add('now');
    if(id==='paint' && row){
      const y=row.offsetTop;
      if(y<source.scrollTop || y+row.offsetHeight>source.scrollTop+source.clientHeight)
        source.scrollTop=Math.max(0,y-source.clientHeight*.38);
    }
  }
  syncScroll();
}
source.onscroll=syncScroll;
source.onkeydown=e=>{
  if(e.key==='Tab'&&!e.shiftKey){
    e.preventDefault();
    source.setRangeText('    ',source.selectionStart,source.selectionEnd,'end');
    edited();
  }
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter') {e.preventDefault();execute(e.shiftKey);}
};
function edited(){
  saveProgram();
  revision++;
  get('input-info').textContent=get('stdin').value?'· supplied':'· optional';
  get('test-results').hidden=true;
  clearRun();
}
source.oninput=edited;
get('stdin').oninput=edited;
function clearRun(){
  stopPlayback();
  latest=null;
  positionInRun=0;
  paintEditor();
  get('run-status').textContent='';
  get('run-result').replaceChildren();
  showView('visual');
}

function timeline(){
  return latest?.frames || latest?.steps || [];
}
function stopPlayback(){
  clearInterval(playTimer);
  playTimer=null;
  get('play').textContent='Play';
}
function goStep(i){
  const last=timeline().length-1;
  if(last<0)return;
  positionInRun=Math.min(last,Math.max(0,i));
  if (positionInRun===last) stopPlayback();
  showView(view==='result'?'visual':view);
}
function manuallyStep(i){stopPlayback();goStep(i);}
get('own-prev').onclick=()=>manuallyStep(positionInRun-1);
get('own-next').onclick=()=>manuallyStep(positionInRun+1);
get('restart').onclick=()=>manuallyStep(0);
get('seek').oninput=e=>manuallyStep(Number(e.target.value));
get('play').onclick=()=>{
  if(playTimer) return stopPlayback();
  if(positionInRun===timeline().length-1) goStep(0);
  get('play').textContent='Pause';
  playTimer=setInterval(()=>goStep(positionInRun+1),1100/Number(get('speed').value));
};
get('speed').onchange=()=>{if(playTimer){stopPlayback();get('play').click();}};
const panelTabs=[...get('views').querySelectorAll('button')];
panelTabs.forEach(tab=>tab.onclick=()=>{
  if(tab.dataset.view==='result')stopPlayback();
  showView(tab.dataset.view);
});

function showView(name){
  view=name;
  const steps=timeline();
  const frame=steps[positionInRun];
  const panel=get('diagram');
  const output=get('run-result');
  panelTabs.forEach(t=>{
    t.hidden=mode==='sql' && ['vars','stack'].includes(t.dataset.view);
    t.setAttribute('aria-pressed',name===t.dataset.view);
  });
  get('own-count').textContent=steps.length?'Step '+(positionInRun+1)+' of '+steps.length:'Ready';
  get('seek').max=Math.max(0,steps.length-1);
  get('seek').value=positionInRun;
  get('own-prev').disabled=get('restart').disabled=positionInRun===0;
  get('own-next').disabled=positionInRun>=steps.length-1;
  get('seek').disabled=get('play').disabled=steps.length<2;
  panel.hidden=name==='result';
  output.hidden=!panel.hidden;
  const title=get('event-title'), body=get('event-body');
  if (name==='result') {
    title.textContent=latest?.error||latest?.failed?'Check your code':'Program output';
    body.textContent=latest?.error||latest?.failed?diagnosis(latest?.error||latest?.output):
      latest?.limited?'This run reached a preview or execution limit.':'Output shows the final result of this run.';
    const text=latest?(latest.error||latest.output||'No output printed.'):'Run your code to see output here.';
    output.replaceChildren(latest?.table?displayTable(latest.table):node('pre',text));
    return;
  }
  panel.replaceChildren();
  if(!frame){
    panel.className='';
    title.textContent='Ready to explore';
    body.textContent=mode==='sql'?'Visualize a SELECT query to inspect its logical stages.':'Visualize records a fresh run. Use Play or step through one line at a time.';
    panel.append(box('notice',node('strong',mode==='java'?'Trace your program':'Inspect a query'),node('p',get('tip').textContent)));
    return;
  }
  if(mode==='sql'){
    panel.className='';
    const line=snapshotCode.slice(0,frame.start).split('\n').length;
    highlight(line);
    panel.append(heading(frame.label,frame.table.body.length+(frame.limited?'+':'')+' rows'),displayTable(frame.table));
    title.textContent='Line '+line+' · '+frame.label;
    body.textContent=frame.message+' These are logical previews of your query.';
  }else{
    const previous=steps[positionInRun-1];
    highlight(frame.line);
    displayFrame(panel,frame,previous,name);
    title.textContent=(frame.finished?'Finished · line ':'Next line ')+frame.line+' · '+(frame.stack[0]||'').split(' ·')[0];
    body.textContent=frame.finished?'Execution is complete. Select Output to check the result.':explainStep(frame,previous,snapshotCode.split('\n')[frame.line-1]?.trim()||'');
  }
}
async function post(path,data){
  if(path==='/tutor'&&data.check)return localModels(AbortSignal.timeout(10000));
  return browserRun(data,path==='/trace');
}
function busy(active){
  running=active;
  for(const id of ['run','visualize','check']) if(get(id))get(id).disabled=active;
}
async function execute(visualize){
  if(running)return;
  if(previewOnly){
    const replay=demoRuns[exampleKey];
    if(replay && replay.code===source.value && replay.stdin===get('stdin').value){
      latest=replay;
      snapshotCode=replay.code;
      positionInRun=0;
      stopPlayback();
      showView(visualize?'visual':'result');
      return;
    }
    get('run-status').textContent='To run edits, launch the app with Python.';
    return;
  }
  clearRun();
  const version=++revision;
  busy(true);
  snapshotCode=source.value;
  get('run-status').textContent=visualize?'Recording steps…':'Running…';
  try{
    const result=await post(visualize?'/trace':'/run',{language:mode,code:snapshotCode,stdin:get('stdin').value});
    if (version!==revision) return;
    latest=result;
    positionInRun=0;
    const status=result.error||result.failed?'Check Output':result.limited?'Preview limit reached':result.recorded?'Recorded JDK example':'Finished';
    get('run-status').textContent=status;
    showView(timeline().length?'visual':'result');
    if(!result.error && !result.failed) markDay();
    if(result.error||result.failed) logError(result.error||result.output);
  }catch(e){
    get('run-status').textContent='Could not run this example. Reload the page and try again.';
    console.error(e);
  }finally{busy(false);}
}
get('run').onclick=()=>execute(false);
get('visualize').onclick=()=>execute(true);
setupProgram('tree','java');

