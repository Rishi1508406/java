'use strict';

function stored(name,fallback) {
  try {return JSON.parse(localStorage.getItem('cm-'+name)) ?? fallback;}
  catch {return fallback;}
}
function remember(name,value) {
  try {localStorage.setItem('cm-'+name,JSON.stringify(value));return true;}
  catch {return false;}
}
const action = (label,fn,primary=false)=>{
  const b=node('button',label,primary?'primary':'');
  b.onclick=fn;
  return b;
};
function box(css,...items) {
  const el=node('div',undefined,css);
  el.append(...items);
  return el;
}
function details(label,...content) {
  const el=node('details');
  el.append(node('summary',label),...content);
  return el;
}
function headerBlock(title,description) {
  return box('group',node('h1',title),node('p',description));
}
function applyTheme(theme) {
  document.documentElement.dataset.theme=theme;
  get('theme').title=theme==='black'?'Switch to white theme':'Switch to black theme';
  remember('theme',theme);
}
applyTheme(stored('theme','white'));
get('theme').onclick=()=>applyTheme(document.documentElement.dataset.theme==='black'?'white':'black');

const subjects = [
  ['Java · OOP','Objects & references','An object stores fields. Two variables can point to the same object, so an update through either variable is visible to both.','objects'],
  ['Java · Methods','Recursion','Trace a method calling itself. A base case stops the chain. Each waiting call finishes as the next one returns.','factorial'],
  ['DSA · Sorting','Bubble sort','Compare adjacent elements. Swap an out-of-order pair and keep moving right. The last remaining position is fixed after each pass. Time O(n²), extra space O(1).','bubble'],
  ['DSA · Pointers','Linked lists','Save the next reference before changing a link. Reversing an n-node list takes O(n) time and O(1) extra space.','list'],
  ['DSA · Traversal','Binary trees','Inorder visits the left subtree, the node and the right subtree. Each node is processed once. The stack grows with tree height.','tree'],
  ['DSA · Graphs','BFS and DFS','BFS uses a queue. DFS can use recursive calls. With an adjacency matrix both examples scan a row per visited vertex, up to O(V²) time.','bfs','dfs'],
  ['SQL · Joins','Find missing loans','A LEFT JOIN retains unmatched books. COUNT(l.book_id) skips NULL, while COUNT(*) includes each unmatched row.','books'],
  ['SQL · Analytics','Window functions','DENSE_RANK assigns the same rank to ties and leaves no gap. PARTITION BY restarts the rank for each department.','ranking']
];
function renderSubjects() {
  const grid=box('cards');
  for (const [tag,title,body,...codes] of subjects) {
    const buttons=codes.map(k=>action(k==='bfs'?'Try BFS':k==='dfs'?'Try DFS':'Open example',()=>openExample(k)));
    grid.append(box('card',node('span',tag,'eyebrow'),node('h3',title),node('p',body),box('lineup',...buttons)));
  }
  get('more-topics').replaceChildren(node('h2','Explore with your own code'),grid);
}

const notebook=stored('notebook',{});
const dayMs=86400000;
function reviewItem(id,title,reason,missed) {
  const now=Date.now();
  if (missed) {
    const existing=notebook[id];
    notebook[id]={title,reason,misses:(existing?.misses||0)+1,stage:0,due:now};
  } else if (!notebook[id] || notebook[id].due<=now) {
    const record=notebook[id] || {title,reason,misses:0,stage:0};
    const offsets=[1,3,7,15];
    record.reason=reason;
    record.due=now+(offsets[record.stage]??15)*dayMs;
    record.stage=Math.min(4,record.stage+1);
    notebook[id]=record;
  }
  remember('notebook',notebook);
}
function noteQuiz(correct,reason) {
  if(correct)markDay();
  reviewItem('lesson/'+key(track,index),current().title,reason,!correct);
}
function dueItems() {
  return Object.entries(notebook).filter(([,r])=>r.due<=Date.now());
}
function openLessonAt(t,i) {
  openLesson(t,i);
  location.hash='learn';
  window.scrollTo(0,0);
}
function openReview(id) {
  const [type,name,n]=id.split('/');
  if (type==='module') return openExample(name);
  if (type==='lesson') return openLessonAt(name,Number(n));
  if (type==='quiz') {
    location.hash='practice';
    renderPractice('Placement');
    setTimeout(()=>get('quiz-'+name)?.scrollIntoView(),50);
    return;
  }
  startChallenge(name);
}
