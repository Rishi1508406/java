'use strict';
const aptitude=[
  ['Aptitude','A ₹1,200 product is discounted by 15%. What is its price?',['₹1,020','₹1,080','₹1,185'],0,'15% of 1,200 is 180. Subtract 180 to get 1,020.'],
  ['Reasoning','Which number follows 3, 7, 15, 31 if the same rule continues?',['47','62','63'],2,'Multiply by two, then add one.'],
  ['Verbal','Which sentence has correct subject–verb agreement?',['The set of books are new.','The set of books is new.','The set of books be new.'],1,'The subject is the singular noun set.'],
  ['Aptitude','A finishes a job in 6 days and B in 3 days. How long together at constant rates?',['2 days','3 days','4.5 days'],0,'Their daily rates add to 1/6 + 1/3 = 1/2.'],
  ['Reasoning','All stacks here are collections. Some collections are sorted. What must be true?',['All stacks are sorted','All stacks are collections','Some stacks are sorted'],1,'The sorted collections might contain zero stacks.'],
  ['Verbal','Choose the clearest sentence for a project interview.',['The process of testing was done by me.','I tested the login API with 12 cases.','There was testing that happened.'],1,'Active voice and a concrete detail explain what you did.']
];
const aptitudeWins=stored('aptitude',{});
function quizCard([kind,question,choices,right,why],i){
  const feedback=node('p',aptitudeWins[i]?'Previously solved':'');
  const card=box('card',node('span',kind,'eyebrow'),node('h2',question));
  card.id='quiz-'+i;
  const answers=choices.map((choice,j)=>action(choice,()=>{
    const passed=j===right;
    feedback.textContent=passed?'Correct. '+why:'Try again. '+why;
    feedback.className=passed?'good':'bad';
    reviewItem('quiz/'+i,question,why,!passed);
    if (passed){aptitudeWins[i]=true;remember('aptitude',aptitudeWins);markDay();}
  }));
  card.append(box('lineup',...answers),feedback);
  return card;
}

const mockPrompts=[
  ['Technical','How would you find a duplicate in an array? Explain time and space.',['Define how to handle empty input.','Explain why a set detects a repeat.','Compare expected linear time and linear extra space with sorting.']],
  ['Technical','Explain a potential race condition in a booking system.',['Describe two requests seeing the same seat.','Propose an atomic update or a database constraint.','Describe a test with simultaneous requests.']],
  ['Technical','Why might an INNER JOIN lose some customers?',['Specify the joining keys.','Give a customer with no order.','Show how LEFT JOIN and filter placement change the result.']],
  ['HR','Tell me about a bug you solved in your project.',['Describe the user-facing impact.','Explain your own investigation and fix.','Give evidence that the fix worked.']],
  ['HR','Explain your final-year project in one minute.',['Name the user and their problem.','Describe a technical decision you owned.','State a result and what you would improve.']]
];
let mock=stored('mock',null);
const mockHistory=stored('mocks',[]);
function startMock(round){
  const coding=['Java','DSA','SQL'].includes(round);
  const choices=mockPrompts.filter(p=>p[0]===round);
  const length=coding?15:round==='HR'?2:5;
  mock={round,until:Date.now()+length*60000,answer:'',passed:false,
    task:coding?nextProblem(round).id:null,question:coding?null:choices[mockHistory.filter(m=>m.round===round).length%choices.length]};
  remember('mock',mock);
  renderInterview();
  if(coding)startChallenge(mock.task);
}
function recordInterviewCheck(p,passed) {
  if (mock?.task===p.id && passed && Date.now()<=mock.until){
    mock.passed=true;
    remember('mock',mock);
  }
}
function finishMock(expired=false){
  if (!mock) return;
  mockHistory.unshift({...mock,date:dateKey(),expired});
  remember('mocks',mockHistory);
  mock=null;
  remember('mock',null);
  updateTimer();
  if(page()==='interview')renderInterview();
}
function updateTimer(){
  const tab=document.querySelector('a[href="#interview"]');
  if (!mock){tab.textContent='Interview';return;}
  const remaining=Math.ceil((mock.until-Date.now())/1000);
  if(remaining<=0){finishMock(true);return;}
  const clock=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
  tab.textContent='Interview '+clock;
  if(get('timer'))get('timer').textContent=clock;
}
setInterval(updateTimer,1000);
function renderInterview(){
  const pageRoot=get('interview');
  pageRoot.replaceChildren(headerBlock('Mock interviews','Complete a timed coding round or rehearse your explanation. A timer keeps running as you move between screens.'));
  if(!mock)pageRoot.append(aiMentor.intro());
  if(mock){
    const timer=node('strong');timer.id='timer';
    const live=box('card',box('titlebar',node('h2',mock.round+' round'),timer));
    if(mock.task){
      const p=problems.find(item=>item.id===mock.task);
      live.append(node('p',p.prompt),node('strong',mock.passed?'Tests passed in time':'Submit using Check solution.'),
        box('lineup',action('Open challenge',()=>startChallenge(p.id))));
    }else{
      const answer=node('textarea');
      answer.value=mock.answer;answer.rows=8;
      answer.placeholder='Write the answer you would give in the interview.';
      answer.setAttribute('aria-label','Interview answer');
      answer.oninput=()=>{mock.answer=answer.value;remember('mock',mock);};
      live.append(node('p',mock.question[1]),answer);
    }
    live.append(box('lineup',action('Finish round',()=>finishMock(),true)));
    pageRoot.append(live);
    updateTimer();
  }else{
    const grid=box('cards');
    for(const [name,description] of [['Java','15 min · Implement and test a method.'],['DSA','15 min · Solve a pattern problem.'],['SQL','15 min · Match the expected rows.'],['Technical','5 min · Explain a technical decision.'],['HR','2 min · Tell a project story.']]){
      grid.append(box('card',node('h2',name),node('p',description),box('lineup',action('Start round',()=>startMock(name)))));
    }
    pageRoot.append(grid);
  }
  if(mockHistory.length)pageRoot.append(node('h2','Past rounds','space'));
  for(const entry of mockHistory.slice(0,10)){
    const row=box('card space',node('strong',entry.date+' · '+entry.round+(entry.expired?' · time elapsed':'')));
    if(entry.task)row.append(node('p',problems.find(item=>item.id===entry.task).title+' · '+(entry.passed?'Passed in time':'Needs practice')));
    else{
      row.append(node('h3',entry.question[1]),node('p',entry.answer||'No response saved.'),node('strong','Self-review checklist'));
      entry.question[2].forEach(point=>row.append(node('p','• '+point)));
    }
    pageRoot.append(row);
  }
}

const projectSteps=[
  ['Design the library model','Sketch Book, Member and Loan. Write a Java Book class with a private ID, a title and an availability method. Explain what protects the ID from changing.','objects'],
  ['Choose an index','Implement a HashMap keyed by book ID. Compare repeated lookups with scanning a list. Test a duplicate ID and a missing book.','collections'],
  ['Define the relational schema','Use books and loans as a starting point. Write a migration with primary and foreign keys. Show all titles, loan counts and books never borrowed.','books'],
  ['Connect with JDBC','In a Java project, use a PreparedStatement with a book ID parameter. Use try-with-resources. Test a valid ID and an unknown ID.'],
  ['Expose a Spring Boot API','Create GET /books/{id}, POST /loans and POST /loans/{id}/return. Separate the controller, service and repository. Return 404 for unknown books and 409 for unavailable books.'],
  ['Test simultaneous requests','Write a test for two requests borrowing one copy. Use a database transaction and a conditional update. Check that only one loan succeeds.','threads'],
  ['Prepare a portfolio demo','Use Git commits to show changes. Add a README with an ER diagram, run instructions, API examples and test output. Record a two-minute demo explaining one tradeoff.'],
  ['Plan deployment','Describe how you would package the Spring Boot service for AWS, supply DB credentials at runtime, check health and roll back. Document the deployment separately from this local code runner.']
];
const projects=stored('project',{});
function renderProjects(){
  const root=get('projects');
  root.replaceChildren(headerBlock('Smart library API','Build one portfolio project in your Java IDE. Use the lab for small Java methods and SQL prototypes. Track evidence for each interview milestone.'));
  projectSteps.forEach(([title,body,k],i)=>{
    const state=projects[i]||{done:false,note:''};
    const input=node('input');input.type='checkbox';input.checked=state.done;
    const label=node('label',undefined,'tick');label.append(input,node('strong',title));
    const note=node('textarea');note.rows=2;note.value=state.note;
    note.placeholder='Paste a commit link, a test result or your design decision.';
    note.setAttribute('aria-label','Evidence for '+title);
    const save=()=>{projects[i]={done:input.checked,note:note.value};remember('project',projects);};
    input.onchange=()=>{save();if(input.checked)markDay();};
    note.oninput=save;
    const card=box('card space',label,node('p',body),note);
    if(k)card.append(box('lineup',action('Try a related example',()=>openExample(k))));
    root.append(card);
  });
}

function renderReview(){
  const root=get('review');
  root.replaceChildren(headerBlock('Review notebook','Revisit missed problems, accepted code and notes. Successful reviews return after 1, 3, 7 and 15 days, then every 15 days.'));
  const board=box('card',node('h2','Revision queue'));
  for(const [id,item] of Object.entries(notebook).sort((a,b)=>a[1].due-b[1].due)){
    board.append(box('row',box('',node('strong',item.title),node('p',item.misses+' misses · '+(item.due<=Date.now()?'Due now':dateKey(new Date(item.due))))),
      action('Retry',()=>openReview(id))));
  }
  if(board.children.length===1)board.append(node('p','Answer a quiz or check a coding solution to schedule a review.'));
  const bookmarks=box('card',node('h2','Bookmarked notes'));
  for(const item of Object.values(memos)){
    bookmarks.append(box('group',node('strong',item.title),node('p',item.text),
      details('Saved snapshot',node('pre',item.code)),box('lineup',action('Open draft',()=>reopenMemo(item)))));
  }
  if(!Object.keys(memos).length)bookmarks.append(node('p','Select Note in the code lab to save a snapshot and your explanation.'));
  root.append(box('two',board,bookmarks));
  const archive=box('card space',node('h2','Accepted solutions'));
  for(const p of problems.filter(p=>solved[p.id])){
    archive.append(details(p.title,node('pre',stored('solution-'+p.id,'')),node('p',p.cost)));
  }
  if(archive.children.length===1)archive.append(node('p','Passing submissions appear here.'));
  root.append(archive);
  if(errorLog.length){
    const errors=box('card space',node('h2','Recent code errors'));
    for (const entry of errorLog)errors.append(details(entry.when+' · '+entry.title,node('p',entry.advice),node('pre',entry.text)));
    root.append(errors);
  }
}

function renderToday(){
  const all=problems.length;
  const passed=problems.filter(p=>solved[p.id]).length;
  const solo=problems.filter(p=>solved[p.id]?.solo).length;
  const lessonsDone=complete.size+Object.keys(moduleWins).length;
  const lessonCount=total+Object.keys(advancedLessons).length;
  const rounds=new Set(mockHistory.filter(m=>m.passed).map(m=>m.round)).size;
  const score=Math.round(50*passed/all + 20*solo/all + 15*lessonsDone/lessonCount + 15*rounds/3);
  const root=get('today');
  const metric=(title,val,caption)=>box('card',node('h3',title),node('span',val,'metric'),node('p',caption));
  root.replaceChildren(headerBlock('Progress dashboard','Your practice record on this device. The score measures course progress and timed work.'),
    box('cards',metric('Interview readiness',score+' / 100',rounds+' of 3 timed coding tracks passed'),
      metric('Problems solved',passed+' / '+all,solo+' solved without revealing a hint or reference'),
      metric('Daily streak',streak()+' days',lessonsDone+' of '+lessonCount+' quizzes passed')),
    details('How the score works',node('p','50 points for the fraction of problems solved, 20 for unassisted solves, 15 for lesson quizzes and 15 for passing timed rounds across Java, DSA and SQL. The same task counts once.')));
  root.append(pipGame.stats());
  const groups=new Map();
  for(const p of problems){
    for(const label of [levels[p.level],p.topic]){
      if(!groups.has(label))groups.set(label,[]);
      groups.get(label).push(p);
    }
  }
  const stats=box('card',node('h2','By difficulty and topic'));
  for(const [label,items] of groups){
    const count=items.filter(p=>solved[p.id]).length;
    const bar=node('progress');bar.max=items.length;bar.value=count;bar.setAttribute('aria-label',label);
    stats.append(box('stat',node('span',label),bar,node('span',count+' / '+items.length)));
  }
  const plan=box('card',node('h2','Today’s three hours'));
  for (const [area,minutes] of [['Java',45],['DSA',60],['SQL',40]]){
    const p=nextProblem(area);
    plan.append(box('row',box('',node('strong',area+' · '+minutes+' min'),node('p',p.title)),action('Practice',()=>startChallenge(p.id))));
  }
  plan.append(box('row',node('strong','Aptitude · 20 min'),action('Start',()=>{category='Placement';location.hash='practice';})),
    box('row',node('strong','Revision · 15 min'),action('Review '+dueItems().length,()=>location.hash='review')));
  const weak=box('card',node('h2','Topics to revisit'));
  for (const [label,items] of groups){
    if(levels.includes(label))continue;
    const totalChecks=items.reduce((n,p)=>n+(attempts[p.id]?.total||0),0);
    const wins=items.reduce((n,p)=>n+(attempts[p.id]?.wins||0),0);
    if(totalChecks && wins/totalChecks<.75){
      const retry=items.find(p=>!solved[p.id])||items[0];
      weak.append(box('row',node('span',label+' · '+wins+'/'+totalChecks+' passed'),action('Retry',()=>startChallenge(retry.id))));
    }
  }
  if(weak.children.length===1)weak.append(node('p','Topics with a pass rate below 75% appear after you check solutions.'));
  root.append(box('two space',box('list',plan,weak),stats));
}

function page(){
  const name=location.hash.slice(1);
  return ['game','today','learn','lab','practice','interview','projects','review'].includes(name)?name:'game';
}
function showPage(){
  const selected=page();
  document.body.classList.toggle('gaming',selected==='game');
  if(selected!=='game')pipGame.leave();
  if(selected!=='lab')stopPlayback();
  document.querySelectorAll('[data-page]').forEach(el=>el.hidden=el.dataset.page!==selected);
  document.querySelectorAll('#tabs a').forEach(link=>{
    link.classList.toggle('active',link.hash==='#'+selected);
    if(link.hash==='#'+selected)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  const render={game:pipGame.show,today:renderToday,learn:renderSubjects,lab:updateLab,practice:renderPractice,
    interview:renderInterview,projects:renderProjects,review:renderReview};
  render[selected]();
  if(selected==='lab' && timeline().length) showView(view);
  if(mobile.matches)collapseSidebar(true);
  drawSidebar();
  if(selected==='lab')syncScroll();
  window.scrollTo(0,0);
}
window.onhashchange=showPage;
document.body.classList.add('ready');
showPage();
updateTimer();
