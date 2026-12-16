'use strict';

function surface(width, height) {
  const box = node('div', undefined, 'drawing');
  box.style.width = width + 'px';
  box.style.height = height + 'px';
  return box;
}

function atPoint(box,x,y) {
  box.style.left = x + 'px';
  box.style.top = y + 'px';
}

function markVertex(box, point, text, active, fresh) {
  const short = text.length > 5 ? text.slice(0,4)+'…' : text;
  const circle = node('span',short,'vertex');
  circle.title = text;
  if (short.length > 3) circle.style.fontSize = '.8rem';
  circle.classList.toggle('current',active);
  circle.classList.toggle('fresh',fresh);
  atPoint(circle, point.x, point.y);
  box.append(circle);
}

function connect(box, a, b, label) {
  const line = node('div',undefined,'edge');
  atPoint(line, a.x, a.y);
  line.style.width = Math.hypot(b.x-a.x,b.y-a.y) + 'px';
  line.style.transform = 'rotate('+Math.atan2(b.y-a.y,b.x-a.x)+'rad)';
  box.append(line);
  if (label) {
    const caption = node('span',label,'edge-label');
    atPoint(caption,(a.x+b.x)/2,(a.y+b.y)/2);
    box.append(caption);
  }
}

function heading(title, detail) {
  const row = node('div',undefined,'structure-heading');
  row.append(node('strong',title),node('span',detail));
  return row;
}

function drawNodes(host, graph, previous) {
  const nodes = new Map(graph.nodes.map(n=>[n.id,n]));
  const old = new Map((previous?.nodes||[]).map(n=>[n.id,n]));
  const placed = new Map();
  const edges = [];
  const issues = [];
  let nextColumn = 0;
  let depth = 0;
  // An in-order layout keeps a lone left child on the left of its parent.
  function arrange(id, level, parent, side) {
    if (!id) return;
    if (!nodes.has(id)) {
      issues.push('A branch extends beyond the preview.');
      return;
    }
    const item = nodes.get(id);
    if (placed.has(id)) {
      issues.push('Repeated link from '+nodes.get(parent).value+' to '+item.value+' (cycle or shared child).');
      return;
    }
    const pos = {y:38+level*78};
    placed.set(id,pos);
    if (parent) edges.push([parent,id,side]);
    if (!graph.list) arrange(item.left,level+1,id,'L');
    pos.x = 38+(nextColumn++)*(graph.list?108:62);
    depth = Math.max(level,depth);
    arrange(item.right,graph.list?0:level+1,id,graph.list?'next':'R');
  }
  arrange(graph.nodes[0].id,0);
  const width = 76 + (nextColumn-1)*(graph.list?108:62);
  const box = surface(width,76+depth*78);
  for (const [from,to,tag] of edges) connect(box,placed.get(from),placed.get(to),tag);
  for (const [id,pos] of placed) {
    const item = nodes.get(id);
    markVertex(box,pos,item.value,id===graph.focus,old.get(id)?.value!==item.value);
  }
  const n = placed.size;
  const key = node('div',undefined,'key');
  key.append(node('span','Current reference'),node('span','New or changed'));
  host.append(heading(graph.label+' · '+(graph.list?'Linked list':'Binary tree'),n+(n===1?' node':' nodes')),box,key);
  for (const text of new Set(issues)) host.append(node('p',text,'bad'));
}

function matrixFor(frame) {
  const array = frame.arrays.find(a=>/^(graph|adj|matrix|adjacency)$/i.test(a.name));
  if (!array || array.length > 12 || !array.length) return;
  const matrix = array.values.map(row=>row.replace(/^\[|\]$/g,'').split(', ').map(Number));
  if (matrix.every((r,i)=> r.length===matrix.length && r[i]===0 &&
      r.every((x,j)=> (x===0||x===1) && matrix[j][i]===x))) return matrix;
}

function drawNetwork(host, matrix, frame) {
  const visited = frame.arrays.find(a=>a.name==='visited')?.values || [];
  const currentNode = Number(frame.locals.u ?? frame.locals.vertex);
  const radius = matrix.length<7?93:136;
  const size = radius*2+74;
  const box = surface(size,size);
  const points = matrix.map((_,i)=>{
    const angle = i*2*Math.PI/matrix.length;
    return {x:size/2+Math.sin(angle)*radius,y:size/2-Math.cos(angle)*radius};
  });
  matrix.forEach((row,i)=>row.forEach((edge,j)=>{
    if (edge && j>i) connect(box,points[i],points[j]);
  }));
  points.forEach((p,i)=>markVertex(box,p,String(i),i===currentNode,visited[i]==='true'));
  host.append(heading('Undirected graph','Ring = visited · filled = current'),box);
}

function drawArray(host, array, before, locals) {
  const block = node('div',undefined,'array');
  const values = array.values;
  const group = node('div',undefined,'cells');
  const numbers = values.map(Number);
  const bars = values.length<=12 && numbers.every(Number.isFinite) && values.length>0;
  const max = Math.max(...numbers.map(Math.abs),1);
  values.forEach((v,i)=>{
    const column = node('div',undefined,'bar-cell');
    const changed = Boolean(before && before.values[i]!==v);
    const indexes = ['i','j','mid','low','high','lo','hi','left','right','head','tail'].filter(k=>locals[k]===String(i));
    if (indexes.length) column.append(node('small',indexes.join(', ')));
    if (bars) {
      const bar = node('i',undefined,changed?'hot':'');
      bar.style.height = (5+Math.abs(numbers[i])/max*94)+'px';
      column.append(bar);
    }
    const tile = node('div',undefined,changed?'cell selected':'cell');
    if(locals.left!==undefined && locals.right!==undefined && i>=Number(locals.left) && i<=Number(locals.right)) tile.classList.add('window');
    tile.append(node('strong',v),node('small','['+i+']'));
    column.append(tile);
    group.append(column);
  });
  const suffix = array.length>values.length?' · first '+values.length:'';
  block.append(node('strong',array.name+'['+array.length+']'+suffix),group);
  if (bars) block.append(node('small','Bar height shows magnitude. Filled tiles highlight changes.'));
  host.append(block);
}

function variableTable(frame,previous) {
  const vars = Object.entries(frame.locals);
  if (!vars.length) return node('p','No local variables in scope at this line.');
  const table = displayTable({head:['Variable','Current value'],body:vars});
  table.querySelectorAll('tbody tr').forEach((tr,i)=>{
    if (previous?.locals[vars[i][0]]!==vars[i][1]) tr.className='changed';
  });
  return table;
}

function displayFrame(host,frame,previous,view) {
  host.replaceChildren();
  host.classList.toggle('dotted',view==='visual');
  if (view==='stack') {
    const calls = node('div',undefined,'calls');
    frame.stack.forEach((call,i)=>calls.append(node('div',(i===0?'Current · ':'')+call)));
    host.append(heading('Method calls','Most recent first'),calls);
    return;
  }
  if (view==='vars') {
    host.append(variableTable(frame,previous));
    return;
  }
  if (exampleKey==='streams' && snapshotCode.includes('.filter(') && snapshotCode.includes('.map(')) {
    const body=streamRows();
    if (body.length) {
      host.append(heading('Stream pipeline',body.length+' processed'),
        displayTable({head:['Score','Filter','Map result'],body}),variableTable(frame,previous));
      return;
    }
  }
  if (frame.graph) drawNodes(host,frame.graph,previous?.graph);
  const matrix = matrixFor(frame);
  const values = Object.entries(frame.locals).filter(([key,v])=>key!=='args' && !v.startsWith('[') && v.length<22 && !v.includes(' #'));
  if (values.length && !frame.graph) {
    const rail = box('lineup values');
    for(const [key,v] of values.slice(0,8)){
      const item = node('code',key+' = '+v,previous?.locals[key]!==v?'changed':'');
      rail.append(item);
    }
    host.append(rail);
  }
  if (matrix) drawNetwork(host,matrix,frame);
  for (const array of frame.arrays) {
    if (matrix && /^(graph|adj|matrix|adjacency|visited)$/i.test(array.name)) continue;
    drawArray(host,array,previous?.arrays.find(a=>a.name===array.name),frame.locals);
  }
  const grouped = new Map();
  for (const item of frame.objects || []) {
    if (!grouped.has(item.id)) grouped.set(item.id,[]);
    grouped.get(item.id).push(item);
  }
  for (const [id,refs] of grouped) {
    const object = refs[0];
    host.append(heading(refs.map(o=>o.name).join(', '),object.type+' #'+id),
      displayTable({head:['Field','Value'],body:Object.entries(object.fields)}));
  }
  if (!matrix && !frame.graph && !frame.arrays.length && !grouped.size) {
    host.append(heading('Local variables',frame.stack[0] || ''),variableTable(frame,previous));
    if (frame.stack.length>1) displayCalls(host,frame.stack);
  }
}

function displayCalls(host,stack) {
  const calls=node('div',undefined,'calls');
  stack.forEach(call=>calls.append(node('div',call)));
  host.append(heading('Call stack','Current method first'),calls);
}

function explainStep(frame,previous,line) {
  if (frame.graph) {
    const old = previous?.graph?.nodes || [];
    const g = frame.graph;
    const fresh = g.nodes.find(n=>!old.some(p=>p.id===n.id));
    if (fresh) {
      const parent = g.nodes.find(n=>n.left===fresh.id || n.right===fresh.id);
      if (!parent) return g.label+' now points to '+fresh.value+'.';
      const side = g.list?'next node':parent.left===fresh.id?'left child':'right child';
      return fresh.value+' is now the '+side+' of '+parent.value+'.';
    }
    if (g.nodes.length<old.length) return g.label+' now reaches '+g.nodes.length+' node(s). Check which link changed.';
  }
  if (previous && frame.stack.length>previous.stack.length)
    return 'Called '+frame.stack[0].split(' ·')[0]+'. The caller is waiting for it to finish.';
  if (previous && frame.stack.length<previous.stack.length)
    return 'Returned to '+frame.stack[0].split(' ·')[0]+'. The previous call has finished.';
  const changes = [];
  for (const [name,value] of Object.entries(frame.locals)) {
    if (!previous || value===previous.locals[name]) continue;
    const earlier = previous.locals[name];
    if (value.length<75) changes.push(earlier===undefined?name+' is now '+value:name+' changed from '+earlier+' to '+value);
  }
  if (changes.length) return changes.slice(0,2).join('. ')+'.';
  if (/^if\s*\(/.test(line)) return 'Check the condition. Predict whether Java enters this branch.';
  if (/^(while|for)\s*\(/.test(line)) return 'Check the loop condition. Which values let the loop continue?';
  if (line.includes('System.out.')) return 'This line writes to the console. Compare your prediction with Output.';
  if (line.startsWith('return') || line==='}') return 'Follow the next step to see where control goes when this block ends.';
  return 'The highlighted line runs next. Compare the values before and after this step.';
}

// Read actual lambda locals in the Streams exercise. A rejected score has no map call.
function streamRows() {
  const rows=[];
  for(const frame of timeline().slice(0,positionInRun+1)){
    const {score,keep,bonus}=frame.locals;
    if(score===undefined)continue;
    if(keep!==undefined) rows.push([score,keep==='true'?'Keep':'Skip',keep==='true'?'Waiting':'—']);
    const previous=rows.at(-1);
    if(bonus!==undefined && previous?.[0]===score && previous[1]==='Keep') previous[2]=bonus;
  }
  return rows;
}
