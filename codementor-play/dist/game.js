'use strict';
const pipGame=(()=>{
 const {chapters,levels}=adventures;
 const root=get('game'),modal=get('game-dialog'),find=id=>get('pg-'+id);
 const save=stored('pip-v1',{});
 const completed=new Set((save.done||[]).filter(n=>levels[n]));
 const drafts=save.drafts||{};
 let currentId=levels[save.index]?save.index:0,fast=!!save.fast,sound=!!save.sound;
 let q,c,editor,board,which=0,hint=0,xpos=0,coins=0,epoch=0,cue=0,frames=[],results=[],timer,anim,audio;
 let state='ready',failed=-1,playing=false;
 const symbols={
  play:'<path d="M6 4v16l14-8Z" fill="currentColor"/>',pause:'<path d="M7 4v16M17 4v16" stroke-width="5"/>',
  step:'<path d="M5 5v14l11-7ZM20 5v14"/>',
  next:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18"/>',
  reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
  hint:'<path d="M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9Zm1 4h4"/>',
  map:'<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15M15 6v15"/>',
  flag:'<path d="M5 22V3c6-5 8 5 16 0v11c-8 5-10-5-16 0"/>',
  bolt:'<path d="M14 2 4 14h7l-1 8L21 9h-8Z" fill="#ffbf36" stroke="#c97105"/>',
  tick:'<path d="m5 12 4 4L20 5"/>',close:'<path d="M6 6l12 12M6 18 18 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6"/>',
  pine:'<path d="M12 2 5 11h3l-5 7h18l-5-7h3ZM12 18v4"/>',
  gem:'<path d="m6 3-4 7 10 11 10-11-4-7ZM2 10h20M12 21 8 10l4-7 4 7-4 11"/>',
  wave:'<path d="M2 9q3 4 7 0t7 0 6 0M2 15q3 4 7 0t7 0 6 0"/>',
  terminal:'<path d="m4 6 6 6-6 6m9 0h7"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  cup:'<path d="M5 5H2q0 8 6 8m11-8h3q0 8-6 8M6 3h12q0 13-6 13T6 3ZM12 16v5m-5 0h10"/>'
 };
 const icon=(key,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[key]+'</svg>';
 const chapterIcon=i=>icon(['pine','gem','wave'][i]);
 const num=i=>String(i+1).padStart(2,'0');
 function btn(id,label,ico,css='',title=''){
   return '<button type="button" id="pg-'+id+'" class="'+css+'" title="'+(title||label)+'" aria-label="'+(label||title)+'">'+(ico?icon(ico):'')+label+'</button>';
 }
 function persistGame(){
   const ok=remember('pip-v1',{done:[...completed],drafts,index:currentId,fast,sound});
   if(find('storage'))find('storage').hidden=ok;
 }
 function beep(hz=530,t=.12,delay=0){
   if(!sound)return;
   try{
     if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
     if(audio.state==='suspended')audio.resume();
     const tone=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+delay;
     tone.type='sine';tone.frequency.value=hz;tone.connect(gain);gain.connect(audio.destination);
     gain.gain.setValueAtTime(.055,at);gain.gain.exponentialRampToValueAtTime(.001,at+t);
     tone.start(at);tone.stop(at+t);
   }catch{}
 }
 function show(){
   leave();
   q=levels[currentId];which=0;hint=0;
   const ch=chapters[q.chapter];
   root.innerHTML='<div class="pg-heading"><div><div class="pg-crumb">'+chapterIcon(q.chapter)+ch.track+'<i></i>Level '+num(q.index)+'</div><div class="pg-title"><h1>'+q.title+'</h1><span class="pg-tag">'+q.topic+'</span></div></div>'+
    '<div class="pg-options"><span id="pg-xp"></span>'+btn('map','Level map','map','pg-sub')+'</div></div>'+
    '<div id="pg-storage" hidden>Progress is only saved for this session. Allow browser storage to keep it.</div>'+
    '<div class="pg-split"><div class="pg-card pg-left"><div id="pg-stage"><div id="pg-scene"></div><div class="pg-hud"><span class="pg-money"><b>★</b><span id="pg-coins"></span></span><div>'+btn('speed','1×',null,'','Change animation speed')+btn('sound','',sound?'sound':'mute','','Toggle sound')+'</div></div><div id="pg-spark"></div></div>'+
    '<div id="pg-mission"><div class="pg-marker">'+icon('flag',21)+'</div><div><h2>Your mission</h2><p>'+q.task+'</p><div id="pg-route"></div></div></div></div>'+
    '<div class="pg-card pg-right"><div class="pg-editor-top"><h2>'+icon('code',22)+' Your code</h2><span class="pg-lang">'+(q.sql?'SQL':'Java')+'</span>'+btn('reset','','reset','pg-icon-btn','Reset starter code')+btn('hint','Hint','hint','pg-hint')+'</div>'+
    '<div id="pg-params" hidden></div><div id="pg-editor"><div id="pg-lines" aria-hidden="true"></div><div id="pg-paint" aria-hidden="true"></div>'+
    '<textarea id="pg-source" aria-label="'+(q.sql?'SQL query':'Java code')+'" wrap="off" autocorrect="off" autocapitalize="off" spellcheck="false" autocomplete="off" maxlength="4000"></textarea></div>'+
    '<div id="pg-insert"></div><div id="pg-feedback" role="status"><div id="pg-msg"></div><div id="pg-values"></div></div>'+
    '<div class="pg-actions">'+btn('step','Step','step','pg-sub','Run one step')+btn('run','Run code','play','pg-orange','Run code (Ctrl + Enter)')+btn('next','Next level','next','pg-orange')+'</div></div></div>'+
    '<div class="pg-card pg-trail"><div class="pg-path-head"><h2>'+chapterIcon(q.chapter)+' '+ch.name+'</h2><span id="pg-count"></span><div id="pg-chapters"></div></div><div id="pg-path"></div></div>';
   editor=find('source');
   editor.value=drafts[q.index]??q.start;
   editor.oninput=edit;
   editor.onscroll=scrollCode;
   editor.onkeydown=e=>{
     if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();start(false);}
     if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();editor.setRangeText('    ',editor.selectionStart,editor.selectionEnd,'end');edit();}
   };
   find('map').onclick=map;
   find('hint').onclick=help;
   find('reset').onclick=reset;
   find('speed').onclick=()=>{fast=!fast;updateSpeed();persistGame()};
   find('sound').onclick=()=>{sound=!sound;updateSound();beep();persistGame()};
   find('run').onclick=()=>start(false);
   find('step').onclick=()=>start(true);
   find('next').onclick=()=>q.index===levels.length-1?map():select(q.index+1);
   updateSpeed();updateSound();
   paint();idle();progress();persistGame();
 }
 function updateSpeed(){
   const b=find('speed');
   b.textContent=fast?'2×':'1×';
   b.setAttribute('aria-label',b.textContent);
 }
 function updateSound(){
   const b=find('sound');
   b.innerHTML=icon(sound?'sound':'mute');
   b.title=sound?'Mute sound':'Enable sound';
   b.setAttribute('aria-label',b.title);
 }
 function select(n){if(modal.open)modal.close();currentId=n;show();window.scrollTo(0,0)}
 function progress(){
   const ch=chapters[q.chapter],sector=levels.slice(ch.begin,ch.end);
   find('xp').innerHTML=icon('bolt',21)+(completed.size*50)+' XP';
   find('count').textContent=sector.filter(l=>completed.has(l.index)).length+' of '+sector.length+' complete';
   const path=find('path'),tabs=find('chapters');path.replaceChildren();tabs.replaceChildren();
   chapters.forEach((v,i)=>{
     const b=action(v.track,()=>select(levels.slice(v.begin,v.end).find(l=>!completed.has(l.index))?.index??v.begin));
     b.setAttribute('aria-pressed',String(i===q.chapter));tabs.append(b);
   });
   for(const l of sector){
     const done=completed.has(l.index);
     const b=action('',()=>select(l.index));
     b.innerHTML='<span>'+(done?icon('tick',20):l.index+1)+'</span><small>'+l.topic+'</small>';
     b.className=(done?'pg-done ':'')+(l===q?'pg-current':'');
     b.title=l.title;b.setAttribute('aria-label','Level '+(l.index+1)+' '+l.title+(done?', complete':''));
     if(l===q)b.setAttribute('aria-current','step');
     path.append(b);
   }
   const active=path.querySelector('.pg-current');
   if(active)path.scrollLeft=active.offsetLeft-path.offsetLeft-(path.clientWidth-active.offsetWidth)/2;
 }
 function leave(){epoch++;clearTimeout(timer);cancelAnimationFrame(anim);playing=false;if(modal.open)modal.close()}
 function dialog(title){
   if(playing)pause();
   modal.innerHTML='<div class="pg-dialog-head"><h2 id="pg-dtitle">'+title+'</h2>'+btn('close','','close','pg-icon-btn','Close')+'</div>';
   modal.setAttribute('aria-labelledby','pg-dtitle');
   find('close').onclick=()=>modal.close();
   modal.showModal();
 }
 function map(){
   dialog(completed.size===levels.length?'All 20 levels complete!':'Level map');
   modal.append(node('p',completed.size+' / '+levels.length+' complete  ·  '+completed.size*50+' XP  ·  '+streak()+' day streak'));
   chapters.forEach((ch,i)=>{
     const h=node('h3');h.innerHTML=chapterIcon(i)+' '+ch.track+' · '+ch.name;
     const list=box('pg-levels');modal.append(h,list);
     for(const l of levels.slice(ch.begin,ch.end)){
       const b=action('',()=>select(l.index));
       b.innerHTML='<span>'+num(l.index)+'</span>'+l.title+(completed.has(l.index)?icon('tick'):'');
       if(l===q)b.className='pg-selected';
       list.append(b);
     }
   });
 }
 function help(){
   dialog('Hint · '+q.topic);
   hint=Math.max(1,hint);
   const content=box('pg-tip');
   const more=action('',()=>{hint++;fill()});
   const fill=()=>{
     content.replaceChildren();
     q.hints.slice(0,hint).forEach((t,i)=>content.append(node('p',(i+1)+'. '+t)));
     more.textContent=hint===1?'Another hint':'Show example';
     more.hidden=hint>2;
     if(hint>2){
       const use=action('Use this code',()=>{modal.close();editor.value=q.solution;edit()});
       content.append(node('pre',q.solution),node('p',q.why),use);
     }
   };
   fill();modal.append(content,more);
 }
 function reset(){
   if(editor.value===q.start){idle();return}
   dialog('Reset this level?');
   modal.append(node('p','This will replace your edits with the starter code. You keep earned XP.'),action('Reset code',()=>{modal.close();editor.value=q.start;edit()}));
 }
 function tables(){
   dialog('Route '+(which+1)+' · SQL tables');
   modal.append(node('p','Return one number. Pip walks that many tiles.'));
   for(const [name,rows] of Object.entries(c.tables)){
     const table=node('table');
     table.append(node('caption',name));
     [playEngine.tableColumns[name],...rows].forEach((row,i)=>{
       const tr=node('tr');row.forEach(v=>tr.append(node(i?'td':'th',v)));table.append(tr);
     });
     modal.append(table);
   }
 }
 function edit(){
   drafts[q.index]=editor.value;persistGame();paint();
   if(state!=='ready'||results.length||xpos)idle();
   else {shortcuts();message(q.sql?'Run your query to move Pip.':'Run your code or use Step to follow each line.')}
 }
 function shortcuts(){
   const tray=find('insert');tray.replaceChildren();
   if(q.index===0){
     const m=editor.value.match(/\bint\s+steps\s*=\s*(-?\d+)\s*;/);
     if(m){
       const adjust=delta=>{
         const from=m.index+m[0].indexOf(m[1]);
         editor.setRangeText(String(Math.max(0,Math.min(12,Number(m[1])+delta))),from,from+m[1].length,'end');
         edit();
       };
       tray.innerHTML='<span>Adjust <code>steps</code></span>'+btn('dec','','minus','','Decrease steps')+'<strong>'+m[1]+'</strong>'+btn('inc','','plus','','Increase steps');
       find('dec').onclick=()=>adjust(-1);find('inc').onclick=()=>adjust(1);
     }
   }else if(q.tools){
     q.tools.forEach(t=>tray.append(action('+ '+t,()=>{
       const line=editor.value.split('\n').findIndex(s=>s.trim().startsWith('//'));
       if(line!==-1){
         const lines=editor.value.split('\n');lines[line]=t;editor.value=lines.join('\n');
       }else editor.setRangeText(t,editor.selectionStart,editor.selectionEnd,'end');
       edit();editor.focus();
     })));
   }
   tray.hidden=!tray.childNodes.length;
 }
 function scrollCode(){
   find('paint').scrollTop=editor.scrollTop;find('paint').scrollLeft=editor.scrollLeft;find('lines').scrollTop=editor.scrollTop;
 }
 function paint(){
   const gutter=find('lines'),paint=find('paint');gutter.replaceChildren();paint.replaceChildren();
   editor.value.split('\n').forEach((l,i)=>{
     gutter.append(node('div',i+1));const row=node('div');
     colorCode(l,row);paint.append(row);
   });
   scrollCode();
 }
 function focusLine(n){
   for(const el of [find('paint'),find('lines')]){
     el.querySelector('.pg-now')?.classList.remove('pg-now');
     el.children[n-1]?.classList.add('pg-now');
   }
   if(n>0){
     const top=(n-1)*26;
     if(top<editor.scrollTop||top+52>editor.scrollTop+editor.clientHeight)editor.scrollTop=Math.max(0,top-32);
     scrollCode();
   }
 }
 function draw(){
   c=q.cases[which];board=scenery(c,q.chapter);
   find('scene').innerHTML=board.svg;
   xpos=0;coins=0;wallet();find('spark').replaceChildren();
   const vars=find('params');vars.replaceChildren();
   for(const [k,v] of Object.entries(c.params))vars.append(node('code',k+' = '+JSON.stringify(v)));
   if(q.sql)vars.append(node('code','paths · guides'),action('View tables',tables));
   vars.hidden=!vars.childNodes.length;
   const routes=find('route');routes.replaceChildren();
   if(q.cases.length>1)q.cases.forEach((item,n)=>{
     const b=action('Route '+(n+1)+(results[n]?(results[n].ok?' ✓':' ×'):''),()=>{
       if(n===which)return;
       const checks=results;
       which=n;idle();results=checks;
       if(checks.length){
         draw();message(checks[n].ok?'This route passed. Run to replay.':checks[n].message,checks[n].ok?'ok':'bad');
       }
     });
     if(n===which)b.setAttribute('aria-current','true');
     b.disabled=state==='waiting'||state==='active';
     routes.append(b);
   });
   routes.hidden=!routes.childNodes.length;
 }
 function wallet(){find('coins').textContent=coins+' / '+c.coins.length}
 function message(msg,type='',vars={}){
   find('feedback').className=type?'pg-'+type:'';
   const main=find('msg');main.replaceChildren();
   const graphic=node('span');graphic.innerHTML=icon(type==='ok'?'cup':type==='bad'?'hint':'terminal',18);
   main.append(graphic,node('span',msg));
   find('values').replaceChildren(...Object.entries(vars).map(([k,v])=>node('code',k+' = '+v)));
 }
 function idle(){
   leave();results=[];state='ready';frames=[];cue=0;failed=-1;
   draw();focusLine(0);shortcuts();controls();
   message(q.sql?'Run your query to move Pip. View tables to explore the data.':q.index===0?'Edit the number above, or tap + and −.':'Run your code or use Step to follow each line.');
 }
 function controls(){
   const run=find('run'),next=find('next');
   const txt=state==='waiting'?'Checking…':playing?'Pause':state==='active'?'Resume':state==='won'?'Replay':'Run code';
   run.innerHTML=icon(playing?'pause':'play',17)+txt;
   run.setAttribute('aria-label',txt);run.title=txt+' (Ctrl + Enter)';
   run.disabled=state==='waiting';run.className=state==='won'?'pg-sub':'pg-orange';
   find('step').hidden=state==='won';find('step').disabled=state==='waiting';
   next.hidden=state!=='won';next.innerHTML=(q.index===levels.length-1?'Level map':'Next level')+icon('next');
   next.setAttribute('aria-label',next.textContent);next.title=next.textContent;
   for(const b of find('route').children)b.disabled=state==='waiting'||state==='active';
 }
 function pause(){clearTimeout(timer);playing=false;controls()}
 async function start(single){
   if(state==='waiting')return;
   if(state==='active'){
     if(playing){pause();if(!single)return}
     playing=!single;controls();advance();return;
   }
   idle();beep(370,.07);const id=epoch,src=editor.value;
   if(!src.trim()){message('Write some code first. Use Reset to get the starter back.','bad');return}
   state='waiting';controls();message('Checking your code…');
   try{
     const level=q;
     const checks=await Promise.all(level.cases.map(async route=>{
       const r=await browserRun(playEngine.prepare(level,src,route),true);
       return playEngine.check(level,src,route,r);
     }));
     if(id!==epoch)return;
     results=checks;
     failed=checks.findIndex(x=>!x.ok);
     if(!single&&failed>=0&&checks[which].ok)which=failed;
     frames=checks[which].timeline;cue=0;
     state='active';playing=!single;
     draw();controls();advance();
   }catch(e){
     if(id!==epoch)return;
     state='ready';controls();message('Check your code and try again. '+e.message,'bad');
   }
 }
 function advance(){
   clearTimeout(timer);
   if(cue>=frames.length){finish();return}
   const frame=frames[cue++];
   focusLine(frame.line);
   message(frame.info,'live',frame.vars);
   const walk=frame.pos!==undefined;
   const ms=(walk?frame.kind==='jump'?670:415:420)/(fast?2:1);
   if(walk)hop(frame,ms*.86);
   if(playing)timer=setTimeout(advance,ms);
   else if(cue===frames.length)timer=setTimeout(finish,walk?ms:120);
 }
 function hop(frame,ms){
   cancelAnimationFrame(anim);
   const from=board.x(xpos),to=board.x(frame.pos),actor=get('pip-mover');
   const height=frame.kind==='jump'?92:30;
   xpos=frame.pos;
   const now=performance.now(),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
   function move(t){
     const p=reduce?1:Math.min(1,Math.max(0,(t-now)/ms));
     actor.setAttribute('transform','translate('+(from+(to-from)*p)+' '+(285-Math.sin(Math.PI*p)*height)+')');
     if(p<1)anim=requestAnimationFrame(move);
   }
   anim=requestAnimationFrame(move);
   if(frame.coin){
     const coin=get('gold-'+xpos);coin.classList.add('pg-picked');coins++;wallet();beep(650+coins*95,.14);
   }else beep(320,.065);
 }
 function finish(){
   clearTimeout(timer);playing=false;
   const success=failed===-1;
   state=success?'won':'lost';controls();
   if(!success){
     if(results[which].ok){which=failed;draw()}
     const route=q.cases.length>1?'Route '+(which+1)+' · ':'';
     const err=results[which].message;
     if(!frames.length)focusLine(Number(err.match(/^Line (\d+)/)?.[1]));
     message(route+err,'bad');
     return;
   }
   const first=!completed.has(q.index);completed.add(q.index);
   markDay();persistGame();progress();
   const prefix=first?'Level complete! +50 XP':'Passed again!';
   message(prefix+(results.length>1?' · '+results.length+' routes passed. ':' ')+q.why,'ok');
   [523,659,784,1046].forEach((v,i)=>beep(v,.22,i*.09));
   const sparks=find('spark');
   for(let i=0;i<30;i++){
     const a=node('i');a.style.cssText='left:'+(4+Math.random()*92)+'%;background:'+['#ff8b33','#fcda39','#fffad4','#54ecaa'][i%4]+';animation-delay:'+Math.random()*.5+'s';
     sparks.append(a);
   }
 }
 function stats(){
   const next=levels.find(l=>!completed.has(l.index));
   const panel=box('card space',box('row',box('',node('h2','Play · '+completed.size*50+' XP'),node('p',completed.size+' of '+levels.length+' levels complete')),
     action(next?'Play level '+(next.index+1):'Replay',()=>{currentId=next?.index??0;location.hash='game'})));
   for(const ch of chapters){
     const score=levels.slice(ch.begin,ch.end).filter(l=>completed.has(l.index)).length;
     const bar=node('progress');bar.max=ch.end-ch.begin;bar.value=score;bar.setAttribute('aria-label',ch.track+' game progress');
     panel.append(box('stat',node('span',ch.track),bar,node('span',score+' / '+bar.max)));
   }
   return panel;
 }
 return {show,leave,stats,context:()=>({task:q.task,code:editor.value,hints:q.hints})};
})();
