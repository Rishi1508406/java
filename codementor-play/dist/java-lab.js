'use strict';
// Interpret an educational Java subset. The parsed program never runs as JavaScript.
function runJava(parser,source,stdin,trace,game=false){
 const actions=[];
 const code=source.replace(/(\b[A-Z]\w*<[^;\n]+?)>>(?=\s+[A-Za-z_$])/g,'$1> >');
 const lines=[0];for(const m of code.matchAll(/\n/g))lines.push(m.index+1);
 function line(pos){let l=0,r=lines.length;while(l+1<r){let mid=(l+r)>>1;if(lines[mid]<=pos)l=mid;else r=mid}return l+1}
 let current=1;
 function fail(message){throw Error('Line '+current+' · '+message)}
 function parse(raw){
   // Recover simple second dimensions that this parser otherwise treats as empty.
   if(raw.name==='Dimension'&&/^\[\s*(?:[A-Za-z_$][\w$]*|\d+)\s*\]$/.test(code.slice(raw.from,raw.to))){
     const t=code.slice(raw.from+1,raw.to-1).trim();
     return {kind:'Dimension',line:line(raw.from),c:[{}, {kind:/^\d/.test(t)?'IntegerLiteral':'Identifier',line:line(raw.from),t,c:[]},{}]};
   }
   if(raw.type.isError){current=line(raw.from);fail('Syntax error near '+(code.slice(raw.from,raw.from+23).split('\n')[0]||'end of file')+'. Check braces, parentheses and semicolons.')}
   let c=[];
   for(let x=raw.firstChild;x;x=x.nextSibling)if(!['LineComment','BlockComment'].includes(x.name))c.push(parse(x));
   return {kind:raw.name,t:code.slice(raw.from,raw.to),line:line(raw.from),end:line(raw.to-1),c};
 }
 const tree=parse(parser.parse(code).topNode);
 const all=(n,k)=>n.c.filter(x=>x.kind===k),one=(n,k)=>n.c.find(x=>x.kind===k);
 const name=n=>one(n,'Definition')?.t;
 const parts=n=>n.c.filter(x=>!['(',')',',','{','}','[',']',';'].includes(x.kind));
 const classes=new Map(),statics=new Map(),calls=[],frames=[];
 let mainClass,remaining=600000,nextId=1,out='',input=0,limited=false,alloc=0;
 function budget(n){current=n.line;if(--remaining<0)fail('Practice limit reached. Check for a loop that never ends.')}
 function readClass(n){
   const cls={name:name(n),methods:new Map(),fields:[],ctors:new Map()};
   classes.set(cls.name,cls);
   for(const item of one(n,'ClassBody').c){
     if(item.kind==='ClassDeclaration')readClass(item);
     if(item.kind==='FieldDeclaration')cls.fields.push(item);
     if(['MethodDeclaration','ConstructorDeclaration'].includes(item.kind)){
       const count=all(one(item,'FormalParameters'),'FormalParameter').length;
       if(item.kind==='ConstructorDeclaration')cls.ctors.set(count,item);
       else {
         cls.methods.set(name(item)+'/'+count,item);
         if(name(item)==='main')mainClass=cls;
       }
     }
   }
 }
 for(const cls of all(tree,'ClassDeclaration'))readClass(cls);
 if(!mainClass)fail('Add a class with public static void main(String[] args).');
 const char=s=>({ch:s}),dbl=n=>({fp:Number(n)});
 const isD=v=>v?.fp!==undefined, isC=v=>v?.ch!==undefined;
 const num=v=>isD(v)?v.fp:isC(v)?v.ch.charCodeAt(0):v;
 function format(v,depth=0){
   if(depth>4)return '…';
   if(v===undefined)return 'unassigned';
   if(v===null)return 'null';
   if(isC(v))return v.ch;
   if(isD(v))return Number.isInteger(v.fp)?v.fp.toFixed(1):String(v.fp);
   if(v.obj)return v.type+' #'+v.id;
   if(v.native)return v.native;
   if(v.flow)return 'Stream';
   if(v.lambda)return 'Lambda';
   if(Array.isArray(v))return '['+v.slice(0,100).map(x=>format(x,depth+1)).join(', ')+(v.length>100?', …':'')+']';
   if(v instanceof Map)return '{'+Array.from(v).slice(0,60).map(([k,x])=>format(k,depth+1)+'='+format(x,depth+1)).join(', ')+'}';
   if(v instanceof Set)return format([...v],depth+1);
   return String(v);
 }
 function cast(type,v){
   if(v===undefined||v===null)return v;
   if(type==='char')return isC(v)?v:char(String.fromCharCode(Number(num(v))));
   if(type==='double'||type==='float')return dbl(num(v));
   if(type==='long')return BigInt.asIntN(64,typeof v==='bigint'?v:BigInt(Math.trunc(num(v))));
   if(['int','short','byte'].includes(type)){
     if(typeof num(v)!=='number' && typeof v!=='bigint')fail('Expected a number for '+type+'.');
     return Number(num(v))|0;
   }
   return v;
 }
 function zero(type){return type==='boolean'?false:/^(int|long|short|byte|char|double|float)$/.test(type)?cast(type,0):null}
 function binary(op,x,y){
   if(op==='+'&&(typeof x==='string'||typeof y==='string')){
     const result=format(x)+format(y);if(result.length>30000)fail('String is too large for practice.');return result;
   }
   let a=num(x),b=num(y);
   const fp=isD(x)||isD(y);
   const long=!fp&&(typeof a==='bigint'||typeof b==='bigint');
   if(long&&a!=null&&b!=null){a=BigInt(a);b=BigInt(b)}else if(fp){a=Number(a);b=Number(b)}
   if(op==='==')return a===b;if(op==='!=')return a!==b;
   if(op==='<')return a<b;if(op==='>')return a>b;if(op==='<=')return a<=b;if(op==='>=')return a>=b;
   if(typeof a==='boolean'&&typeof b==='boolean'){
     if(op==='&')return a&&b;if(op==='|')return a||b;if(op==='^')return a!==b;
   }
   if(a==null||b==null)fail('Cannot calculate with a null value.');
   if(!fp&&(op==='/'||op==='%')&&!b)fail('ArithmeticException · Division by zero.');
   let v;
   switch(op){
     case '+':v=a+b;break;case '-':v=a-b;break;case '*':v=fp||long?a*b:Math.imul(a,b);break;
     case '/':v=a/b;break;case '%':v=a%b;break;case '^':v=a^b;break;case '&':v=a&b;break;case '|':v=a|b;break;
     case '>>':v=a>>(long?b&63n:b);break;case '<<':v=a<<(long?b&63n:b);break;
     case '>>>':v=long?BigInt.asUintN(64,a)>>(b&63n):a>>>b;break;
     default:fail('Unsupported operator '+op+'. Use the desktop JDK.');
   }
   return fp?dbl(v):long?BigInt.asIntN(64,v):v|0;
 }
 function snapshot(n,last=false){
   const call=calls.at(-1);
   call.line=last?n.end:n.line;
   if(!trace)return;
   if(frames.length>=600){limited=true;return}
   const data=new Map([...statics,...call.scopes.flatMap(m=>[...m])]);
   let locals=Object.create(null),arrays=[],objects=[],graph;
   const isNode=v=>v?.obj&&['left','right','next'].some(k=>v.fields.has(k));
   const nodeField=(v,k)=>v.fields.get(k)?.value;
   const refs=[];
   for(const frame of calls){
     for(const scope of frame.scopes)for(const [k,slot] of scope)if(isNode(slot.value))refs.push([k,slot.value]);
   }
   const root=refs.find(([k])=>/^(root|head|start|tree)$/i.test(k))||refs[0];
   if(root){
     const [label,start]=root,seen=new Set(),nodes=[],list=start.fields.has('next')&&!start.fields.has('left');
     function walk(v){
       if(!isNode(v)||seen.has(v)||seen.size>=36)return;
       seen.add(v);
       const left=nodeField(v,'left'),right=nodeField(v,list?'next':'right');
       const val=['value','data','val','key','id'].find(k=>v.fields.has(k));
       nodes.push({id:v.id,value:val?format(nodeField(v,val)):'#'+v.id,left:left?.id||0,right:right?.id||0});
       walk(left);walk(right);
     }
     walk(start);graph={nodes,list,label,focus:refs.at(-1)[1].id};
   }
   for(const [k,slot] of data){
     const v=slot.value;
     if(k==='args'||v===undefined)continue;
     locals[k]=format(v).slice(0,300);
     if(Array.isArray(v)&&arrays.length<8)arrays.push({name:k,length:v.length,values:v.slice(0,24).map(x=>format(x).slice(0,160))});
     if(v?.obj&&!isNode(v))objects.push({id:v.id,name:k,type:v.type,fields:Object.fromEntries([...v.fields].map(([attr,f])=>[attr,format(f.value).slice(0,200)]))});
   }
   frames.push({line:call.line,locals,arrays,objects,graph,finished:last&&calls.length===1,stack:calls.slice().reverse().map(m=>m.label+' · line '+m.line)});
 }
 function slotFor(id){
   const frame=calls.at(-1);
   for(let i=frame.scopes.length-1;i>=0;i--)if(frame.scopes[i].has(id))return frame.scopes[i].get(id);
   if(frame.self?.fields.has(id))return frame.self.fields.get(id);
   if(statics.has(id))return statics.get(id);
   fail('Cannot find symbol '+id+'. Check spelling and scope.');
 }
 function checkIndex(v,i){if(!Number.isInteger(i)||i<0||i>=v.length)fail('Index '+i+' out of bounds for length '+v.length+'.')}
 function address(n){
   if(n.kind==='Identifier')return slotFor(n.t);
   const base=evaluate(n.c[0]);if(base==null)fail('NullPointerException · '+n.c[0].t+' is null.');
   if(n.kind==='FieldAccess'){
     const field=n.c.at(-1).t;
     if(field==='length'&&Array.isArray(base))return {value:base.length,final:true};
     if(base.fields?.has(field))return base.fields.get(field);
     fail('Unknown field '+field+'.');
   }
   if(n.kind==='ArrayAccess'&&Array.isArray(base)){
     const index=evaluate(n.c[2]);checkIndex(base,index);
     return {get value(){return base[index]},set value(v){base[index]=v}};
   }
   fail('Expected a variable, field or array element.');
 }
 function update(ref,v){
   if(ref.final&&ref.value!==undefined)fail('Cannot change a final variable.');
   ref.value=cast(ref.type,v);return ref.value;
 }
 function declare(n,target,field=false){
   const type=n.c.find(x=>x.kind!=='Modifiers').t;
   for(const decl of all(n,'VariableDeclarator')){
     const k=name(decl);
     if(target.has(k))fail('Variable '+k+' was already declared.');
     const value=one(decl,'AssignOp')?evaluate(decl.c.at(-1)):(field?zero(type):undefined);
     target.set(k,{type,value:cast(type,value),final:/\bfinal\b/.test(one(n,'Modifiers')?.t||'')});
   }
 }
 function callMethod(cls,method,args,self){
   if(calls.length>100)fail('Stack depth exceeded. Check your recursive base case.');
   const scope=new Map();
   all(one(method,'FormalParameters'),'FormalParameter').forEach((p,i)=>{
     const type=p.c.find(x=>x.kind!=='Modifiers').t;
     scope.set(name(p),{value:cast(type,args[i]),type});
   });
   const body=one(method,'Block')||one(method,'ConstructorBody');
   calls.push({cls,self,label:name(method),scopes:[scope],line:body.line});
   const control=block(body,false);
   if(!control)snapshot(body,true);
   calls.pop();
   return cast(method.c.find(x=>x.kind==='PrimitiveType')?.t,control?.value);
 }
 function createObject(type,args){
   if(++alloc>80000)fail('Too many objects. Try smaller input.');
   if(type==='Scanner')return {native:'Scanner'};
   if(['ArrayList','LinkedList','ArrayDeque','Stack','Vector'].includes(type)){
     const list=Array.isArray(args[0])?[...args[0]]:[];list.collection=type;return list;
   }
   if(type==='HashMap'||type==='TreeMap')return new Map();
   if(type==='HashSet')return new Set();
   if(type==='String')return Array.isArray(args[0])?args[0].map(v=>format(v)).join(''):format(args[0]??'');
   const cls=classes.get(type);
   if(!cls)fail(type+' needs the desktop JDK. Open the desktop edition for full Java support.');
   const obj={obj:true,type,id:nextId++,fields:new Map()};
   for(const n of cls.fields)if(!/\bstatic\b/.test(one(n,'Modifiers')?.t||''))declare(n,obj.fields,true);
   const ctor=cls.ctors.get(args.length);
   if(ctor)callMethod(cls,ctor,args,obj);
   else if(args.length||cls.ctors.size)fail('Check the arguments for new '+type+'().');
   return obj;
 }
 function readInput(method){
   if(method==='close')return;
   const text=stdin.slice(input);
   if(method==='nextLine'){
     if(!text)fail('NoSuchElement · Add a line in Console input.');
     const end=text.indexOf('\n');input+=end<0?text.length:end+1;
     return (end<0?text:text.slice(0,end)).replace(/\r$/,'');
   }
   const token=text.match(/^\s*(\S+)/);
   if(method==='hasNext')return !!token;
   if(method==='hasNextInt')return !!token&&/^[+-]?\d+$/.test(token[1]);
   if(!token)fail('NoSuchElement · Add the missing value in Console input.');
   input+=token[0].length;
   const s=token[1];
   if(method==='next')return s;
   if(method==='nextInt'&&/^[+-]?\d+$/.test(s)&&Number(s)>=-2147483648&&Number(s)<=2147483647)return Number(s);
   if(method==='nextLong'&&/^[+-]?\d+$/.test(s))return BigInt(s);
   if(['nextDouble','nextFloat'].includes(method)&&!isNaN(Number(s)))return dbl(s);
   if(method==='nextBoolean'&&/^(true|false)$/i.test(s))return s.toLowerCase()==='true';
   fail('InputMismatch · Check '+method+'() and Console input.');
 }
 function lambda(fn,v){
   if(!fn?.lambda)fail('Use a lambda like x -> x * 2.');
   const part=fn.lambda,body=part.c.at(-1);
   const id=name(part)||one(part.c[0],'Definition')?.t||name(one(part.c[0],'FormalParameter'));
   const parent=calls.at(-1);
   calls.push({...parent,scopes:[...parent.scopes,new Map([[id,{value:v}]])],label:'lambda',line:part.line});
   const value=body.kind==='Block'?block(body,false)?.value:evaluate(body);
   calls.pop();return value;
 }
 function invoke(n){
   const method=one(n,'MethodName').t,receiver=n.c.length>2?n.c[0]:null;
   const ref=receiver?.t.replace(/\s/g,'');
   const isBuiltin=['System.out','System.err','Arrays','java.util.Arrays','Math','String','Integer','Character','List','Collections'].includes(ref);
   const self=receiver&&!isBuiltin&&!classes.has(ref)?evaluate(receiver):null;
   const args=parts(one(n,'ArgumentList')).map(evaluate),[a,b]=args;
   current=n.line;
   if(game&&!receiver&&['move','jump'].includes(method)){
     if(args.length!==1||!Number.isSafeInteger(a))fail(method+' takes one whole number.');
     if(actions.length>=80)fail('Too many moves. Check your loop condition.');
     actions.push({kind:method,distance:a,line:n.line-1,at:frames.length-1});
     return;
   }
   if(isBuiltin){
     if((ref==='System.out'||ref==='System.err')&&['print','println'].includes(method)){
       out+=(args.length?format(a):'')+(method==='println'?'\n':'');
       if(out.length>24000)fail('Output exceeded 24,000 characters.');return;
     }
     if(ref==='Math'){
       if(['max','min'].includes(method))return binary(method==='max'?'>':'<',a,b)?a:b;
       if(method==='abs')return num(a)<0?binary('-',0,a):a;
       if(method==='floorMod')return ((a%b)+b)%b;
       if(method==='round')return Math.round(num(a));
       if(['sqrt','pow','floor','ceil','log','log10','sin','cos','tan','exp','cbrt'].includes(method))return dbl(Math[method](...args.map(x=>Number(num(x)))));
     }
     if(ref==='Integer'&&method==='parseInt'){
       if(!/^[+-]?\d+$/.test(a))fail('Expected an integer.');return Number(a)|0;
     }
     if((ref==='Integer'||ref==='String')&&['valueOf','toString'].includes(method))return ref==='Integer'&&method==='valueOf'?Number(a):format(a);
     if(ref==='List'&&method==='of'||ref.endsWith('Arrays')&&method==='asList')return args;
     if(ref.endsWith('Arrays')||ref==='Collections'){
       if(['toString','deepToString'].includes(method))return format(a);
       if(method==='sort')return a.sort((x,y)=>num(x)<num(y)?-1:num(x)>num(y)?1:0);
       if(method==='reverse')return a.reverse();
       if(method==='fill'&&args.length===2)return a.fill(b);
       if(method==='stream')return {flow:a,ops:[]};
       if(method==='equals')return a.length===b.length&&a.every((x,i)=>binary('==',x,b[i]));
     }
     fail('Use the desktop JDK for '+ref+'.'+method+'().');
   }
   if(!receiver||classes.has(ref)||self?.obj){
     const parent=calls.at(-1);
     const cls=classes.get(ref)||classes.get(self?.type)||parent.cls;
     const fn=cls.methods.get(method+'/'+args.length);
     if(fn)return callMethod(cls,fn,args,self||parent.self);
     fail('Cannot find symbol '+method+' with '+args.length+' arguments.');
   }
   if(self==null)fail('NullPointerException · '+ref+' is null.');
   if(self.native==='Scanner')return readInput(method);
   if(method==='equals')return binary('==',self,a);
   if(method==='toString')return format(self);
   if(typeof self==='string'){
     if(method==='length')return self.length;
     if(method==='charAt'){checkIndex(self,a);return char(self[a])}
     if(method==='toCharArray')return self.split('').map(char);
     if(method==='equalsIgnoreCase')return self.toLowerCase()===String(a).toLowerCase();
     if(method==='contains')return self.includes(format(a));
     if(method==='isEmpty')return !self;
     if(['toLowerCase','toUpperCase','trim','substring','indexOf','startsWith','endsWith','concat'].includes(method))return self[method](...args.map(x=>isC(x)?x.ch:x));
   }
   if(self instanceof Map||self instanceof Set){
     if(method==='size')return self.size;if(method==='isEmpty')return self.size===0;
     if(method==='containsKey'||method==='contains')return self.has(a);
     if(method==='add'){let has=self.has(a);self.add(a);return !has}
     if(method==='put'){const old=self.get(a);self.set(a,b);return old??null}
     if(method==='get'||method==='getOrDefault')return self.get(a)??b??null;
     if(method==='remove'){const old=self.get?.(a);const removed=self.delete(a);return self instanceof Map?old??null:removed}
   }
   if(Array.isArray(self)){
     if(method==='stream')return {flow:self,ops:[]};
     if(method==='isEmpty'||method==='empty')return !self.length;
     if(method==='size')return self.length;
     if(method==='get'){checkIndex(self,a);return self[a]}
     if(method==='set'){checkIndex(self,a);const old=self[a];self[a]=b;return old}
     if(method==='contains')return self.some(x=>binary('==',x,a));
     if(method==='clone')return self.slice();
     if(['add','offer','push','addFirst','addLast'].includes(method)){
       if(self.length>20000)fail('Too many list elements.');
       if(method==='addFirst'||method==='push'&&self.collection!=='Stack')self.unshift(a);else self.push(a);
       return method==='push'?a:true;
     }
     if(['poll','remove','pop','peek','removeFirst','removeLast'].includes(method)){
       if(!self.length){if(method==='poll'||method==='peek')return null;fail('Cannot remove from an empty collection.')}
       const last=method==='removeLast'||self.collection==='Stack';
       if(method==='peek')return self[last?self.length-1:0];
       if(method==='remove'&&args.length){checkIndex(self,a);return self.splice(a,1)[0]}
       return last?self.pop():self.shift();
     }
   }
   if(self.flow){
     if(method==='filter'||method==='map')return {...self,ops:[...self.ops,[method,a]]};
     if(['toList','toArray','sum','count'].includes(method)){
       const result=[];
       outer:for(let v of self.flow){
         for(const [op,fn] of self.ops){
           if(op==='filter'){if(!lambda(fn,v))continue outer}
           else v=lambda(fn,v);
         }
         result.push(v);
       }
       if(method==='sum')return result.reduce((sum,x)=>binary('+',sum,x),0);
       return method==='count'?result.length:result;
     }
   }
   fail('Use the desktop JDK for '+method+'().');
 }
 function evaluate(n){
   budget(n);
   const {c,t}=n;
   switch(n.kind){
     case 'IntegerLiteral':{
       const val=t.replaceAll('_','').replace(/^0([0-7]+)([Ll]?)$/,'0o$1$2');
       return /[Ll]$/.test(val)?BigInt(val.slice(0,-1)):Number(val);
     }
     case 'FloatingPointLiteral':return dbl(t.replaceAll('_','').replace(/[fd]$/i,''));
     case 'StringLiteral':return JSON.parse(t.replace(/\\'/g,"'"));
     case 'CharacterLiteral':return char(t[1]==='"'?'"':JSON.parse('"'+t.slice(1,-1).replace(/\\'/g,"'")+'"'));
     case 'BooleanLiteral':return t==='true';
     case 'null':return null;
     case 'this':return calls.at(-1).self;
     case 'Identifier':case 'ArrayAccess':case 'FieldAccess':{
       if(t==='System.in')return {native:'input'};
       if(t==='Integer.MIN_VALUE')return -2147483648;
       if(t==='Integer.MAX_VALUE')return 2147483647;
       if(t==='Math.PI')return dbl(Math.PI);
       const v=address(n).value;if(v===undefined)fail(t+' may not have been initialized.');return v;
     }
     case 'ParenthesizedExpression':return evaluate(c[1]);
     case 'CastExpression':return cast(c[1].t,evaluate(c.at(-1)));
     case 'ArrayInitializer':return parts(n).map(evaluate);
     case 'ArrayCreationExpression':{
       const init=one(n,'ArrayInitializer');if(init)return evaluate(init);
       const dims=all(n,'Dimension').map(d=>d.c.length>2?evaluate(d.c[1]):null);
       function array(i){
         const count=dims[i];if(count===null)return null;
         if(!Number.isInteger(count)||count<0||count>20000||(alloc+=count+1)>80000)fail('Use a smaller non-negative array length.');
         return Array.from({length:count},()=>i+1<dims.length?array(i+1):zero(c[1].t));
       }
       return array(0);
     }
     case 'ObjectCreationExpression':return createObject(c[1].t.split('<')[0].split('.').at(-1),parts(one(n,'ArgumentList')).map(evaluate));
     case 'UpdateExpression':{
       const before=c[0].kind==='UpdateOp',ref=address(before?c[1]:c[0]),old=ref.value;
       const result=update(ref,binary(one(n,'UpdateOp').t[0],old,1));return before?result:old;
     }
     case 'AssignmentExpression':{
       const ref=address(c[0]),op=c[1].t,old=ref.value,right=evaluate(c[2]);
       return update(ref,op==='='?right:binary(op.slice(0,-1),old,right));
     }
     case 'BinaryExpression':{
       const a=evaluate(c[0]),op=c[1].t;
       if(op==='&&')return a&&evaluate(c[2]);if(op==='||')return a||evaluate(c[2]);
       return binary(op,a,evaluate(c[2]));
     }
     case 'UnaryExpression':{
       const a=evaluate(c[1]);
       if(c[0].t==='!')return !a;if(c[0].t==='~')return ~num(a);
       return c[0].t==='-'?binary('-',0,a):a;
     }
     case 'LambdaExpression':return {lambda:n};
     case 'MethodInvocation':return invoke(n);
     case 'TernaryExpression':return evaluate(evaluate(c[0])?c[2]:c[4]);
     default:fail('Use the desktop JDK for '+n.kind+'.');
   }
 }
 function block(n,nested=true){
   const frame=calls.at(-1);
   if(nested)frame.scopes.push(new Map());
   try{for(const child of parts(n)){const ctrl=step(child);if(ctrl)return ctrl}}
   finally{if(nested)frame.scopes.pop()}
 }
 function test(n){const v=evaluate(n);if(typeof v!=='boolean')fail('The condition should be a boolean.');return v}
 function step(n){
   budget(n);
   const {c,kind}=n,scopes=calls.at(-1).scopes;
   if(kind==='Block')return block(n);
   if(kind===';'||kind==='EmptyStatement')return;
   snapshot(n);
   switch(kind){
     case 'LocalVariableDeclaration':declare(n,scopes.at(-1));return;
     case 'ExpressionStatement':evaluate(c[0]);return;
     case 'ReturnStatement':return {op:'return',value:c[1].kind===';'?undefined:evaluate(c[1])};
     case 'BreakStatement':return {op:'break'};
     case 'ContinueStatement':return {op:'continue'};
     case 'IfStatement':{
       const branch=test(c[1])?c[2]:c[4];if(branch)return step(branch);return;
     }
     case 'WhileStatement':case 'DoStatement':{
       const first=kind==='DoStatement';
       const condition=one(n,'ParenthesizedExpression');
       let initial=first;
       while(initial||test(condition)){
         initial=false;const ctrl=step(first?c[1]:c[2]);
         if(ctrl?.op==='break')break;if(ctrl?.op==='return')return ctrl;
         snapshot(n);
       }
       return;
     }
     case 'EnhancedForStatement':case 'ForStatement':{
       const spec=c[1],scope=new Map();scopes.push(scope);
       try{
         if(kind==='EnhancedForStatement'){
           const values=evaluate(spec.c.at(-2));
           if(!Array.isArray(values)&&!(values instanceof Set))fail('Expected an array or a collection.');
           for(const value of values){
             budget(n);scope.set(name(spec),{value});const ctrl=step(c[2]);
             if(ctrl?.op==='return')return ctrl;if(ctrl?.op==='break')break;snapshot(n);
           }
         }else{
           const sections=[[]];
           for(const item of spec.c.slice(1,-1)){
             if(item.kind!==','&&item.kind!==';')sections.at(-1).push(item);
             if(item.kind==='LocalVariableDeclaration'||item.kind===';')sections.push([]);
           }
           const [init,cond,updateList]=sections;
           for(const item of init)item.kind==='LocalVariableDeclaration'?declare(item,scope):evaluate(item);
           while(true){
             budget(n);snapshot(n);
             if(cond.length&&!test(cond[0]))break;
             const ctrl=step(c[2]);if(ctrl?.op==='return')return ctrl;if(ctrl?.op==='break')break;
             for(const item of updateList)evaluate(item);
           }
         }
       }finally{scopes.pop()}
       return;
     }
     default:fail('Use the desktop JDK for '+kind+'.');
   }
 }
 calls.push({cls:mainClass,scopes:[new Map()],label:'initialization',line:1});
 for(const f of mainClass.fields)if(/\bstatic\b/.test(one(f,'Modifiers')?.t||''))declare(f,statics,true);
 calls.pop();
 const method=mainClass.methods.get('main/1')||mainClass.methods.get('main/0');
 if(!method)fail('Expected a main method with String[] args.');
 callMethod(mainClass,method,[[]],null);
 return {output:out||'Program finished with no console output.',frames,limited,actions};
}
