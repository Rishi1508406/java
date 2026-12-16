'use strict';
const get = id => document.getElementById(id);
const tracks = {java,dsa:[...dsa,...math],sql};
const storageKey = 'cm-progress-v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey) || localStorage.getItem("stepwise-studio-progress-v1")) || {}; } catch {}
const complete = new Set(Array.isArray(saved.complete) ? saved.complete : []);
let track = Object.hasOwn(tracks,saved.track) ? saved.track : 'java';
let index = Number.isInteger(saved.index) && tracks[track][saved.index] ? saved.index : 0;
let position = 0;
let lessonFrames = [];
const key = (t,i) => t + '/' + i;
const current = () => tracks[track][index];
const total = Object.values(tracks).reduce((sum, entries) => sum + entries.length, 0);
function persist() {
  try { localStorage.setItem(storageKey,JSON.stringify({track,index,complete:[...complete]})); } catch {}
}
function node(tag,value,className) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  if (className) element.className = className;
  return element;
}
function navigation() {
  for (const t of Object.keys(tracks)) get(t).setAttribute('aria-pressed',t===track);
  const buttons = tracks[track].map((entry,i) => {
    const button = node('button');
    button.append(node('span',String(i+1).padStart(2,'0'),'index'),node('span',entry.title));
    if(complete.has(key(track,i))) {
      const check = node('span','✓','check');
      check.setAttribute('aria-label','Completed');
      button.append(check);
    }
    if(i===index) button.setAttribute('aria-current','true');
    button.onclick = () => openLesson(track,i);
    return button;
  });
  if(track==='dsa') buttons.splice(dsa.length,0,node('p','DSA MATHEMATICS','eyebrow curriculum'));
  get('lessons').replaceChildren(...buttons);
  get('progress-label').textContent = complete.size + ' / ' + total + ' completed';
  get('progress').max = total;
  get('progress').value = complete.size;
}
function displayTable({head,body}) {
  const wrap = node('div',undefined,'table-scroll');
  const grid = node('table');
  const headers = grid.createTHead().insertRow();
  for(const column of head) {
    const cell = node('th',column);
    cell.scope = 'col';
    headers.append(cell);
  }
  const tbody = grid.createTBody();
  for(const row of body) {
    const tr = tbody.insertRow();
    for(const cell of row) tr.append(node('td',cell===null?'NULL':cell));
  }
  if(!body.length) {
    const blank = tbody.insertRow().insertCell();
    blank.colSpan = head.length;
    blank.textContent = 'No matching rows';
  }
  wrap.append(grid);
  return wrap;
}
function displayCells({cells,active}) {
  const strip=node('div',undefined,'cells');
  if(!cells.length) strip.append(node('span','Empty'));
  cells.forEach((value,i)=>{
    const box=node('div',undefined,active.includes(i)?'cell selected':'cell');
    box.append(node('strong',value),node('small','Index '+i));
    strip.append(box);
  });
  return strip;
}
function draw() {
  const frame = lessonFrames[position];
  const replacements = new Map();
  const inputs = Array.from(get('inputs').querySelectorAll('input'), el => el.value);
  get('code').replaceChildren(...current().code.map((line,i) => {
    line = line.replace(/:\w+/g,token=>{
      if (!replacements.has(token)) replacements.set(token,inputs.shift());
      return replacements.get(token) || token;
    });
    const active = frame?.line === i+1;
    const row = node('span',undefined,active?'line active':'line');
    if(active) row.setAttribute('aria-current','step');
    const number = node('span',i+1,'lineno');
    number.setAttribute('aria-hidden','true');
    row.append(number,document.createTextNode(line));
    return row;
  }));
  if(lessonFrames.length) {
    const value = frame.value;
    get('result').replaceChildren(typeof value==='object' ? (value.cells ? displayCells(value) : displayTable(value)) : node('span',String(value),'value'));
    get('explanation').textContent = frame.message;
    get('counter').textContent = (position+1)+' / '+lessonFrames.length;
  } else {
    get('result').replaceChildren();
    get('explanation').textContent = '';
    get('counter').textContent = '';
  }
  get('prev').disabled = position===0;
  get('load-example').disabled = !lessonFrames.length;
  get('next').disabled = position+1>=lessonFrames.length;
  get('reset').disabled = position===0;
}
function calculate() {
  const inputs = Array.from(get('inputs').querySelectorAll('input'));
  const bad = inputs.find(input => !input.validity.valid);
  get('error').hidden = !bad;
  get('error').textContent = bad ? 'Enter a whole number from '+bad.min+' to '+bad.max+' for '+bad.parentElement.firstChild.textContent+'.' : '';
  lessonFrames = bad ? [] : current().trace(...inputs.map(input=>input.valueAsNumber));
  position = 0;
  draw();
}
function choose(answer) {
  const [,,correct,reason] = current().quiz;
  const matched = answer===correct;
  const buttons = get('answers').children;
  for(const button of buttons) button.className = '';
  buttons[answer].className = matched?'answer-right':'answer-wrong';
  get('feedback').className = matched?'correct':'';
  get('feedback').textContent = matched?'Correct. '+reason:'Try again. '+reason;
  noteQuiz(matched,reason);
  if(matched && !complete.has(key(track,index))) {
    complete.add(key(track,index));
    persist();
    navigation();
  }
}
function openLesson(t,i) {
  track=t;
  index=i;
  persist();
  navigation();
  const entry=current();
  get('track').textContent=track==='sql'?'SQL FUNDAMENTALS':track==='java'?'JAVA FUNDAMENTALS':index<dsa.length?'DSA · JAVA':'DSA MATHEMATICS · JAVA';
  get('title').textContent=entry.title;
  get('about').textContent=entry.about;
  get('file').textContent=track==='sql'?'SQL query':'Java snippet';
  get('guide').textContent=track==='sql'?'Follow the logical query order on sample student data.':'Follow the highlighted Java line and watch the values change.';
  get('inputs').replaceChildren(...entry.inputs.map(spec=>{
    const label=node('label',spec.label);
    const input=node('input');
    input.type='number';
    input.min=spec.min;
    input.max=spec.max;
    input.value=spec.value;
    input.required=true;
    input.addEventListener('input',calculate);
    label.append(input);
    return label;
  }));
  const [q,choices]=entry.quiz;
  get('question').textContent=q;
  get('feedback').textContent='';
  get('answers').replaceChildren(...choices.map((choice,j)=>{
    const button=node('button',choice);
    button.onclick=()=>choose(j);
    return button;
  }));
  get('next-lesson').textContent=index+1<tracks[track].length?'Next lesson':'Start '+({java:'DSA',dsa:'SQL',sql:'Java'}[track]);
  calculate();
}
for(const name of Object.keys(tracks)) get(name).onclick=()=>{if(track!==name)openLesson(name,0);};
get('prev').onclick=()=>{if(position>0){position--;draw();}};
get('next').onclick=()=>{if(position+1<lessonFrames.length){position++;draw();}};
get('reset').onclick=()=>{position=0;draw();};
get('next-lesson').onclick=()=>{
  if(index+1<tracks[track].length)openLesson(track,index+1);
  else openLesson({java:'dsa',dsa:'sql',sql:'java'}[track],0);
  document.querySelector('.intro').scrollIntoView({block:'start'});
};
openLesson(track,index);
