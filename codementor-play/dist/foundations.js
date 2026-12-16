const java = [
lesson('Your first Java program','Java starts at main. System.out.println writes a line to the console.',[],
'class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n    }\n}',()=>[
step(2,'The launcher calls main. void means main does not return a value.','Enter main'),
step(3,'Print the text inside the quotation marks.','Hello, Java!'),
step(4,'Reach the end of main. The program finishes.','Finished')],
['Where does execution begin?',['main','println','String'],0,'Java calls the main method.']),
lesson('Variables & constants','An int stores whole numbers. A final variable can be assigned only once.',[num('Starting score',8),num('Points per bonus',5)],
'int score = :start;\nfinal int BONUS = :bonus;\nscore += BONUS;\nSystem.out.println(score);',(a,b)=>[
step(1,'Store the starting value in score.',a),step(2,'Store the fixed bonus.',b),step(3,`Update score to ${a} + ${b}.`,a+b),step(4,'Print the updated score.',a+b)],
['Which keyword prevents reassignment?',['int','void','final'],2,'final permits only one assignment.']),
lesson('If & else','A condition determines which block runs.',[num('Score',72,0,100)],
'int score = :score;\nif (score >= 40) {\n    System.out.println("Pass");\n} else {\n    System.out.println("Try again");\n}',n=>[
step(1,'Store the score.',n),step(2,`Is ${n} at least 40?`,n>=40),step(n>=40?3:5,'Print the message from the chosen branch.',n>=40?'Pass':'Try again')],
['Which message prints for 40?',['Try again','Pass','Both'],1,'The >= comparison includes 40.']),
lesson('For loops','A for loop initializes a counter, checks a condition, and updates the counter after each iteration.',[num('Stop at',4,0,12)],
'int sum = 0;\nfor (int i = 1; i <= :stop; i++) {\n    sum += i;\n}\nSystem.out.println(sum);',n=>{
let sum=0;const frames=[step(1,'Set the running total to zero.',0)];
for(let i=1;i<=n;i++)frames.push(step(2,`i = ${i}. Check whether i <= ${n}.`,true),step(3,`Add ${i} to sum.`,sum+=i));
return [...frames,step(2,`i = ${n+1}. The condition is false.`,false),step(5,'Print the running total.',sum)];},
['How many times does the body run when Stop at = 3?',['2','3','4'],1,'The body runs for i equal to 1, 2, and 3.']),
lesson('Methods & return','A method receives arguments, works with its parameters, and can return a value to its caller.',[num('Number',7)],
'int result = doubleIt(:number);\nSystem.out.println(result);\n\nstatic int doubleIt(int n) {\n    return 2 * n;\n}',n=>[step(1,`Call doubleIt with ${n}.`,'Calling'),step(4,'The parameter n receives the argument.',n),step(5,'Return twice n to the caller.',2*n),step(1,'Store the returned value.',2*n),step(2,'Print result.',2*n)],
['What does return do?',['Prints a value','Ends the call and sends a value back','Restarts main'],1,'The caller receives the returned value.'])
];
const cells=(arr,active=[])=>({cells:arr,active});
const dsa = [
lesson('Array traversal','Visit every element by index. Java arrays start at index 0.',[num('First element',5),num('Second element',3),num('Third element',8)],
'int[] a = {:first, :second, :third};\nint sum = 0;\nfor (int i = 0; i < a.length; i++) {\n    sum += a[i];\n}\nSystem.out.println(sum);',(...a)=>{
let sum=0;return [step(1,'Create the array.',cells(a)),step(2,'Start sum at 0.',0),...a.flatMap((v,i)=>[step(3,`i = ${i}. The index is still in bounds.`,cells(a,[i])),step(4,`Add a[${i}] = ${v}. The running sum is ${sum+=v}.`,cells(a,[i]))]),step(3,'The index equals the array length. Exit the loop.',false),step(6,'Print the sum.',sum)];},
['What is the first index?',['0','1','3'],0,'Index 0 selects the first element.']),
lesson('Linear search','Compare elements one at a time until the target appears. In the worst case, check all n elements.',[num('Target',8)],
'int[] a = {4, 2, 8, 1, 7};\nint target = :target;\nint found = -1;\nfor (int i = 0; i < a.length; i++) {\n    if (a[i] == target) {\n        found = i;\n        break;\n    }\n}\nSystem.out.println(found);',target=>{
const a=[4,2,8,1,7];const frames=[step(1,'Create the array.',cells(a)),step(2,'Set the target.',target),step(3,'Use −1 to represent no match yet.',-1)];
let i=0;for(;i<a.length;i++){frames.push(step(4,`Visit index ${i}.`,cells(a,[i])),step(5,`Is ${a[i]} equal to ${target}?`,a[i]===target));if(a[i]===target){frames.push(step(6,'Save the matching index.',i),step(7,'Break exits the loop.',cells(a,[i])));break;}}
if(i===a.length)frames.push(step(4,'Every element was checked.',false));
return [...frames,step(10,'Print the matching index or −1.',i===a.length?-1:i)];},
['Where is 8 in the sample array?',['2','3','8'],0,'The third element has index 2.']),
lesson('Binary search','Start with a sorted array. Each comparison discards half of the remaining search range.',[num('Target',11)],
'int[] a = {2, 4, 7, 9, 11, 15, 20};\nint target = :target;\nint lo = 0, hi = a.length - 1, found = -1;\nwhile (lo <= hi) {\n    int mid = lo + (hi - lo) / 2;\n    if (a[mid] == target) { found = mid; break; }\n    if (a[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n}\nSystem.out.println(found);',target=>{
const a=[2,4,7,9,11,15,20];let lo=0,hi=a.length-1,found=-1;const frames=[step(1,'Use a sorted array.',cells(a)),step(2,'Set the target.',target),step(3,'Start with the full index range from 0 to 6.','0–6')];
while(lo<=hi){const mid=lo+Math.floor((hi-lo)/2);frames.push(step(4,`Search indices ${lo} through ${hi}.`,cells(a,Array.from({length:hi-lo+1},(_,i)=>lo+i))),step(5,`mid = ${mid}. Compare the target with ${a[mid]}.`,cells(a,[mid])));const match=a[mid]===target;frames.push(step(6,match?'Save mid and exit the loop.':'The middle element does not match.',match?mid:false));if(match){found=mid;break;}if(a[mid]<target){lo=mid+1;frames.push(step(7,'Discard the left half and the midpoint.',lo));}else{frames.push(step(7,'The middle value is larger than the target.',false));hi=mid-1;frames.push(step(8,'Discard the right half and the midpoint.',hi));}}
if(found===-1)frames.push(step(4,'The search range is empty.',false));return [...frames,step(10,'Print the result index.',found)];},
['What must be true before using binary search here?',['The array is sorted','The target is even','The array contains 7 values'],0,'Sorting lets you discard half the search range.']),
lesson('Stack & queue','A stack removes the newest item first. A queue removes the oldest item first.',[num('First item',5),num('Second item',8)],
'var stack = new java.util.ArrayDeque<Integer>();\nvar queue = new java.util.ArrayDeque<Integer>();\nstack.push(:first);\nstack.push(:second);\nqueue.add(:first);\nqueue.add(:second);\nSystem.out.println(stack.pop());\nSystem.out.println(queue.remove());',(a,b)=>[
step(1,'Create an empty stack.',cells([])),step(2,'Create an empty queue.',cells([])),step(3,'Push the first item onto the stack.',cells([a],[0])),step(4,'Push the second item to the front of the stack.',cells([b,a],[0])),step(5,'Add the first item to the queue.',cells([a],[0])),step(6,'Add the second item to the back of the queue.',cells([a,b],[1])),step(7,'The stack pops the newest item.',b),step(8,'The queue removes the oldest item.',a)],
['Which structure follows FIFO?',['Stack','Queue','Both'],1,'First in, first out describes a queue.'])
];
