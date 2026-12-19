'use strict';
const aiMentor=(()=>{
 const api='https://codementor-play-mentor.onrender.com';
 const dialog=get('tutor'),engine=get('cm-engine'),field=get('question-text'),log=get('cm-log');
 const feed=get('cm-feed'),status=get('reply-state'),notice=get('model-state'),access=get('cm-access');
 const language=get('reply-lang'),lengthMode=get('reply-mode'),model=get('model-choice');
 const useCode=get('include-context'),subjects=get('cm-subject'),difficulty=get('cm-level');
 const labels={guide:'Study guide',openai:'OpenAI',local:'Ollama'};
 let section='chat',session=null,secret='',job=null,previousCard=null,lines=[],hintNumber=0;
 const by=(id,fn)=>{get(id).onclick=fn};
 const telugu=()=>language.selectedIndex===1;
 const detailed=()=>lengthMode.value==='full';
 const currentCard=()=>session?.cards[session.index];
 const jump=()=>{feed.scrollTop=feed.scrollHeight};
 const isReady=()=>engine.value==='local'||(engine.value==='openai'&&!!secret);
 function bubble(speaker,body,style=''){
   const b=box('cm-bubble '+style,node('strong',speaker),node('div',body,'cm-body'));
   log.append(b);
   while(log.childElementCount>70)log.firstElementChild.remove();
   return b;
 }
 function resultText(str,source){
   const b=bubble(source,'');
   const inner=b.lastChild;
   str.split(/\x60\x60\x60/).forEach((part,i)=>{
     if(!part)return;
     inner.append(i%2?node('pre',part.replace(/^(java|sql|text|python|javascript)?\n/i,'').trimEnd()):document.createTextNode(part));
   });
   return b;
 }
 function update(){
   const practice=section==='interview',active=!!session,pending=!!job;
   get('cm-chat').setAttribute('aria-pressed',String(!practice));
   get('cm-interview').setAttribute('aria-pressed',String(practice));
   for(const key of ['guide','openai','local'])get('cm-'+key).hidden=engine.value!==key;
   get('cm-auth').hidden=!!secret;get('cm-lock').hidden=!secret;
   get('cm-welcome').hidden=practice||log.childElementCount>0||!get('reply').hidden;
   get('cm-round').hidden=!practice||active;
   get('cm-bottom').hidden=practice&&!active;
   get('cm-context').hidden=practice||!['lab','learn','game'].includes(page());
   get('cm-interview-actions').hidden=!active;
   get('cm-generate').hidden=!isReady();
   get('cm-fresh').hidden=!active||!isReady()||!!session.seen||!!session.generated||!!field.value.trim()||session.prompt!==log.lastElementChild;
   get('cm-fresh').disabled=pending;
   get('cm-example').textContent=session?.generated?'Topic notes':'Sample answer';
   get('logic').hidden=practice;
   if(active){
     get('cm-progress').textContent='Question '+(session.index+1)+' / '+session.cards.length;
     get('cm-next').textContent=session.index===session.cards.length-1?'Finish':'Next question';
   }
   get('cm-label').textContent=active?'Your answer':'Your question';
   field.placeholder=active?'Explain your reasoning or answer the follow-up…':'Ask about Java, DSA or SQL…';
   get('send').textContent=active?(isReady()?'Review with AI':'Check my answer'):isReady()?'Ask '+labels[engine.value]:'Ask about this';
   get('send').hidden=pending;get('stop-tutor').hidden=!pending;
   for(const el of [field,engine,language,lengthMode,model,useCode,subjects,difficulty,get('cm-unlock'),get('cm-start'),get('cm-generate'),get('cm-example'),get('cm-next'),get('cm-hint'),get('check-ollama'),access,get('logic')])el.disabled=pending;
   get('cm-caption').textContent=active?session.subject+' · '+session.difficulty:'Chat and mock interviews';
 }
 function stop(){
   job?.abort();job=null;status.textContent='';update();
 }
 function reset(next='chat'){
   stop();section=next;session=null;previousCard=null;hintNumber=0;lines=[];field.value='';
   get('reply').hidden=true;get('reply').replaceChildren();log.replaceChildren();useCode.checked=false;
   update();feed.scrollTop=0;
 }
 function switchSource(value){
   stop();engine.value=value;lines=[];useCode.checked=false;notice.textContent='';
   if(value!=='openai'){secret='';access.value=''}
   update();
 }
 engine.onchange=()=>switchSource(engine.value);
 by('cm-enable',()=>{switchSource('openai');access.focus()});
 by('cm-lock',()=>{secret='';lines=[];switchSource('guide')});
 by('cm-chat',()=>{if(section!=='chat')reset()});
 by('cm-interview',()=>{if(section!=='interview')reset('interview')});
 by('cm-clear',()=>reset());
 by('close',()=>dialog.close());
 dialog.onclose=()=>{stop();access.value='';useCode.checked=false};
 by('stop-tutor',()=>{stop();status.textContent='Stopped. You can edit your message and try again.'});
 if(window.cmWorkerSources||location.protocol==='file:'){
   for(const opt of Array.from(engine.options))if(opt.value!=='guide')opt.remove();
   get('cm-enable').hidden=true;
 }else get('connect-cmd').textContent='set "OLLAMA_ORIGINS='+location.origin+'"\nollama serve';
 function open(practice=false){
   if(practice&&section!=='interview')reset('interview');
   const lab=page()==='lab',game=page()==='game';
   const note=game?pipGame.context().task:lab?exercise?.prompt||get('tip').textContent:page()==='learn'?current().about:'';
   get('cm-lesson').hidden=!note;get('hint-box').textContent=note;
   const advice=get('advice');advice.replaceChildren();
   if(lab||game){
     const tips=game?pipGame.context().hints:exercise?.hints||[diagnosis(latest?.error),referenceAdvice()];
     let n=0;
     const more=action('Show hint',()=>{
       if(lab&&exercise)markAssisted(exercise);
       advice.append(node('p',tips[n++]));more.disabled=n>=tips.length;more.textContent='Next hint';
     });
     advice.append(more);
     if(lab)advice.append(action('Review time & space',()=>{advice.append(node('p',referenceAdvice()));const plan=box('group');advice.append(plan);planReview(plan)}));
   }
   update();dialog.showModal();
   if(!!log.childElementCount)jump();
 }
 by('ask',()=>open());
 const intro=()=>{
   const card=box('cm-banner',box('',node('span','INTERVIEW MENTOR','eyebrow'),node('h2','Practice a conversation'),node('p','Choose Java, DSA, SQL or HR. Try three questions and get feedback, or connect OpenAI for personalized follow-ups.')),
    box('lineup',action('Open chat',()=>{if(section!=='chat')reset();open()}),action(session?'Resume interview':'Interview me',()=>open(true),true)));
   return card;
 };
 const errors={
   not_configured:'The site owner still needs to enable OpenAI in Render. The study guide works now.',
   access:'That access code did not match. Ask the site owner for the mentor code.',
   limit:'Practice limit reached. Take a break or use the study guide.',
   credentials:'Render could not authenticate with OpenAI. The site owner can check the server key.',
   quota:'OpenAI reached a rate or billing limit. Try again later or use the study guide.',
   sensitive:'Remove credentials and private information before sending.',
   size:'Shorten your answer or turn off the code context.',
   origin:'OpenAI is only available on the official CodeMentor site.',
   provider:'OpenAI could not reply. You can use the study guide or try again later.',
   timeout:'The server took too long. Please retry in a moment.',
   network:'The mentor server could be waking up. Retry in a moment or use the study guide.'
 };
 async function request(path,code,body,signal){
   const response=await fetch(api+path,{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json','X-Mentor-Code':code},body:JSON.stringify(body),signal});
   const data=await response.json();
   if(!response.ok||data.error)throw Error(data.error||'provider');
   return data;
 }
 get('cm-auth').onsubmit=async e=>{
   e.preventDefault();if(job)return;
   const value=access.value.trim();
   if(!/^[!-~]{16,128}$/.test(value)||/^sk-/i.test(value)){
     access.value='';notice.textContent='Use only the 16–128 character mentor access code from the site owner. Never enter an OpenAI API key here.';return;
   }
   const own=job=new AbortController();
   const timeout=setTimeout(()=>own.abort(),90000);
   notice.textContent='Checking the code. The first connection may take a minute.';update();
   try{
     const result=await request('/session',value,{},own.signal);
     if(job!==own||!result.ok)return;
     secret=value;notice.textContent='Connected · '+result.model+' · Code kept in this tab until you disconnect or reload.';
   }catch(e){
     if(job===own)notice.textContent=errors[e.message]||errors.network;
   }finally{
     clearTimeout(timeout);access.value='';
     if(job===own){job=null;update()}
   }
 };
 by('check-ollama',async()=>{
   if(job)return;
   const own=job=new AbortController();const timeout=setTimeout(()=>own.abort(),5000);
   notice.textContent='Checking this device…';update();
   try{
     const r=await localModels(own.signal);
     if(own!==job)return;
     if(r.error){notice.textContent=r.error;return}
     model.replaceChildren(...r.models.map(x=>new Option(x,x)));
     const last=stored('mentor-model','');model.value=r.models.includes(last)?last:r.model;
     notice.textContent='Connected · '+model.value;
   }catch{if(job===own)notice.textContent=ollamaHelp+' You can still ask about DSA below.'}
   finally{clearTimeout(timeout);if(job===own){job=null;update()}}
 });
 model.onchange=()=>remember('mentor-model',model.value);
 function localPractice(){
   stop();if(section!=='chat')reset();
   get('reply').hidden=false;showLogic();update();get('reply').scrollIntoView({block:'start'});
 }
 by('logic',localPractice);
 function addLink(b,link){
   if(!link)return;
   const target=link.split('/');
   b.append(action(target.length===2?'Explore lesson':'Open code example',()=>{
     dialog.close();if(target.length===2)openLessonAt(target[0],Number(target[1]));else openExample(link);
   }));
 }
 function offerCard(card,more){
   previousCard=card;
   let answer=telugu()?card.te:card.answer;
   if(card.topic==='DSA'&&!telugu())answer+=' For example, an array holds numbers and linear search finds a number in it.';
   if(more)answer+='\n\n'+card.example;
   const b=resultText(answer,(telugu()?'అధ్యయన గైడ్':'Study guide')+' · '+card.topic);
   if(!more){
     const expand=action('Show example',()=>{
       expand.remove();resultText(card.example,'Example · '+card.topic);jump();
     });b.append(expand);
   }
   addLink(b,card.link);
 }
 function offline(raw){
   const s=interviewGuide.normalize(raw);
   if(/\b(interview me|ask me|interview questions?|mock interview|practice questions?)\b/.test(s)){
     const area=['SQL','HR','Java','DSA'].find(x=>s.includes(x.toLowerCase()))||subjects.value;
     const level=['Advanced','Intermediate','Beginner'].find(x=>s.includes(x.toLowerCase()))||difficulty.value;
     const b=bubble('Practice · '+area,interviewGuide.round(area,level).map((c,i)=>(i+1)+'. '+c.question).join('\n\n'));
     b.append(action('Practice these',()=>{subjects.value=area;difficulty.value=level;reset('interview');begin()}));return;
   }
   if(useCode.checked&&page()==='lab'&&/(my code|this code|review|my solution|this query|my query|error)/i.test(raw)){
     const advice=latest?.error?diagnosis(latest.error):referenceAdvice();
     resultText(advice,'Study guide · Code checks');if(exercise)markAssisted(exercise);return;
   }
   if(useCode.checked&&/(\bhint\b|this level|help me|current problem|this question)/.test(s)){
     const tips=page()==='game'?pipGame.context().hints:page()==='lab'?exercise?.hints:null;
     if(tips?.length){
       if(page()==='lab')markAssisted(exercise);
       resultText(tips[Math.min(hintNumber++,tips.length-1)],'Study guide · Hint');return;
     }
     if(page()==='learn'){resultText(current().about,current().title);return}
   }
   const follow=previousCard&&/^(example|give (me )?(an )?example|explain more|tell me more|why|how|more|explain again|in detail|show code|code)$/.test(s);
   const card=follow?previousCard:interviewGuide.lookup(raw);
   if(card){offerCard(card,detailed()||!!follow||/\b(example|code|program|detail|step by step)\b/.test(s));return}
   const entries=Object.entries(tracks).flatMap(([area,v])=>v.map((row,i)=>({row,area,i})));
   const match=entries.find(({row})=>interviewGuide.normalize(row.title).split(' ').some(word=>word.length>3&&s.split(' ').includes(word)));
   if(match){const b=resultText(match.row.about,'Lesson · '+match.row.title);addLink(b,match.area+'/'+match.i);return}
   const b=bubble('Study guide',telugu()?'Java, DSA, SQL లేదా HR గురించి అడగండి.':'I can explain common Java, DSA, SQL and HR topics. For a new question or a personal answer review, connect OpenAI. Try one of these topics.');
   for(const topic of ['DSA','Binary search','SQL joins'])b.append(action(topic,()=>{offerCard(interviewGuide.lookup(topic),false);jump()}));
 }
 function question(){
   lines=[];session.seen=false;session.generated='';
   const c=currentCard();session.prompt=bubble(session.subject+' · '+session.difficulty+' · '+(session.index+1)+'/3',c.question,'cm-question');
   field.value='';update();jump();
 }
 function begin(){
   reset('interview');
   session={subject:subjects.value,difficulty:difficulty.value,cards:interviewGuide.round(subjects.value,difficulty.value),index:0,answered:new Set(),ai:new Set(),seen:false,generated:''};
   question();
 }
 by('cm-start',begin);
 by('cm-example',()=>{
   const c=currentCard();
   if(session.generated){bubble('Reference for the topic',c.answer+'\n\n'+c.example)}
   else offerCard(c,true);
   update();jump();
 });
 by('cm-hint',()=>{bubble('Hint',session.generated?'Explain the main idea, give a specific example and state one limitation.':currentCard().hint);update();jump()});
 by('cm-next',()=>{
   if(session.index<2){session.index++;question();return}
   const count=session.answered.size;
   const missed=session.cards.filter((c,i)=>!session.answered.has(i)).map(c=>c.topic);
   const body='You answered '+count+' of 3 questions. '+session.ai.size+' received AI feedback.'+(missed.length?'\nRevisit '+missed.join(', ')+'.':'\nTry the next difficulty or repeat your answers in under a minute.');
   if(count)markDay();
   bubble(session.subject+' · Round complete',body,'cm-question');
   session=null;lines=[];update();jump();
 });
 function guideReview(c,answer){
   const body=session.generated?'Compare your explanation with these topic notes. '+c.answer:c.answer;
   const advice=answer.trim().split(/\s+/).length<8?'Try adding a reason and one concrete example.':'Compare your answer with the reference. Add any point you missed, then try again.';
   const b=resultText((telugu()?c.te:body)+'\n\n'+advice,'Study guide · Self-check');
   addLink(b,c.link);
 }
 function cleanHistory(){return lines.slice(-6).map(t=>({role:t.role,content:t.content.slice(0,900)}))}
 async function aiReply(mode,data,signal){
   if(mode==='openai')return request('/chat',secret,data,signal);
   const instruction='Act as a friendly software engineering interviewer. Write in '+(data.telugu?'Telugu':'simple English')+'. '+(data.detailed?'Explain with examples.':'Reply in under 100 words. ')+
    (data.kind==='feedback'?'Review the student answer to the interview question. Mention one strength and one correction. Ask one focused follow-up.':
     data.kind==='generate'?'Ask one fresh interview question on this topic, without answers.':'Answer the student directly and give hints before full solutions.');
   const messages=[{role:'system',content:instruction},...data.history,{role:'user',content:[data.card,data.context,data.question].filter(Boolean).join('\n')}];
   let answer='';
   const result=await readTutor({messages,quick:!data.detailed,model:model.value},signal,part=>{
     answer+=part;if(job?.signal===signal){status.textContent='Ollama · '+answer;jump()}
   });
   if(!answer.trim()||result.error)throw Error('local');
   return {model:'Ollama · '+(result.model||model.value),text:answer};
 }
 async function send(generate=false){
   if(job)return;
   const raw=generate?'Generate a fresh question for this topic.':field.value.trim();
   if(!raw){field.focus();status.textContent='Type your question or answer first.';return}
   if(/sk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{18,}/i.test(raw)||(secret&&raw.includes(secret))){
     field.value='';status.textContent='Do not enter API keys or access codes in chat.';return;
   }
   if(!session&&/^(?:please |give |want |i |me |ask |some |show |few |easy |basic |java |coding |programming |[0-9]+ )*(?:logic|logical) (?:practice )?(?:questions?|problems?|exercises?)\s*[.!?]*$|లాజిక్ ప్రశ్నలు/i.test(raw)){
     localPractice();field.value='';return;
   }
   if(engine.value==='openai'&&!secret){
     notice.textContent='Connect with a mentor code for AI replies. Using the study guide for now.';
   }
   const mode=isReady()?engine.value:'guide';
   const card=currentCard();
   const kind=generate?'generate':session?'feedback':'chat';
   const context=!session&&useCode.checked&&!get('cm-context').hidden?mentorContext(!detailed()).slice(0,3200):'';
   const data={kind,question:raw,telugu:telugu(),detailed:detailed(),history:cleanHistory(),context,
    card:card?[session.subject,session.difficulty,card.topic,generate?'':session.generated||card.question,generate||session.generated?'':card.answer].join('\n'):''};
   status.textContent='';get('reply').hidden=true;
   if(!generate){bubble('You',raw,'cm-user');field.value=''}
   useCode.checked=false;
   if(session&&!generate){session.answered.add(session.index);session.seen=true;markDay()}
   const fallback=()=>{
     if(generate)bubble('Practice','The original interview question is ready above.');
     else if(card)guideReview(card,raw);
     else{useCode.checked=!!context;offline(raw);useCode.checked=false}
   };
   if(mode==='guide'){fallback();update();jump();return}
   const own=job=new AbortController();
   const timer=setTimeout(()=>own.abort(),mode==='local'?100000:90000);
   status.textContent=labels[mode]+' · Thinking…';update();jump();
   try{
     const r=await aiReply(mode,data,own.signal);
     if(job!==own)return;
     if(!r.text?.trim())throw Error('provider');
     const answer=r.text.trim();
     if(generate){
       session.generated=answer;
       session.prompt.remove();bubble('AI question · '+session.subject,answer,'cm-question');
     }else{
       resultText(answer+(r.limited?'\n\nResponse limit reached. Ask a shorter follow-up.':''),r.model||labels[mode]);
       if(session)session.ai.add(session.index);
       if(context&&page()==='lab'&&exercise)markAssisted(exercise);
       lines=[...lines,{role:'user',content:raw},{role:'assistant',content:answer}].slice(-6);
     }
     status.textContent='';
   }catch(e){
     if(job!==own)return;
     if(e.message==='access')secret='';
     status.textContent='';
     bubble('Connection',mode==='local'?ollamaHelp:(errors[e.message]||errors.network),'cm-warn');
     fallback();
   }finally{
     clearTimeout(timer);if(job===own){job=null;update();jump()}
   }
 }
 by('cm-generate',()=>{begin();send(true)});
 by('cm-fresh',()=>{if(session&&isReady()&&!field.value.trim())send(true)});
 field.oninput=()=>{if(session)update()};
 by('send',()=>send());
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send()}};
 for(const prompt of ['What is DSA?','Explain SQL joins','Java interview questions']){
   get('cm-prompts').append(action(prompt,()=>{field.value=prompt;field.focus()}));
 }
 return {intro,open};
})();
