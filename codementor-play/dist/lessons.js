const step = (line, message, value) => ({line,message,value});
const lesson = (title, about, inputs, code, trace, quiz) => ({title,about,inputs,code:code.split('\n'),trace,quiz});
const num = (label,value,min=-999,max=999) => ({label,value,min,max});
const pair = (a,b) => [num('First number',a),num('Second number',b)];
const math = [
lesson('Arithmetic','Use arithmetic to update counters, calculate totals, and split data. Java integer division truncates toward zero.',pair(17,5),
'int sum = a + b;\nint difference = a - b;\nint product = a * b;\nif (b != 0) {\n    int quotient = a / b;\n}',(a,b)=>[
step(1,`Add ${a} and ${b}.`,a+b),step(2,`Subtract ${b} from ${a}.`,a-b),step(3,`Multiply ${a} by ${b}.`,a*b),step(4,b===0?'The divisor is zero. Skip division.':'The divisor is nonzero. Enter the block.',b!==0),...(b===0?[]:[step(5,`Divide ${a} by ${b} and truncate toward zero.`,Math.trunc(a/b))])],
['What is 17 / 5 with Java int values?',['3','3.4','2'],0,'17 contains three full groups of 5.']),
lesson('Even & odd','Every even integer is divisible by 2. Use this check to alternate turns or split values into two groups.',[num('Number',9)],
'int remainder = n % 2;\nboolean even = remainder == 0;',n=>[step(1,`Find the remainder of ${n} divided by 2.`,n%2),step(2,`Is the remainder equal to zero?`,n%2===0?'Even':'Odd')],
['Which number is even?',['−3','0','7'],1,'Zero is divisible by 2.']),
lesson('Modulo','Java % gives the remainder after integer division. It helps detect divisibility and wrap indices.',pair(17,5),
'if (b != 0) {\n    int remainder = a % b;\n}',(a,b)=>[step(1,b?'The divisor is nonzero. Enter the block.':'The divisor is zero. Skip the remainder calculation.',b!==0),...(b?[step(2,`${a} = ${b} × ${Math.trunc(a/b)} + (${a%b}). The last term is the remainder.`,a%b)]:[])],
['What is 17 % 5?',['3','2','5'],1,'17 = 5 × 3 + 2.']),
lesson('Factors & multiples','A factor divides a number exactly. Multiplying a number by 1, 2, 3, and so on gives its positive multiples.',[num('Positive number',12,1,40)],
'for (int i = 1; i <= n; i++) {\n    if (n % i == 0) System.out.println(i);\n}\nfor (int k = 1; k <= 5; k++) {\n    System.out.println(n * k);\n}',n=>[
...Array.from({length:n},(_,j)=>[step(1,`Set i to ${j+1} and compare it with ${n}.`,true),step(2,`Test ${n} % ${j+1}. ${n%(j+1)===0?'Print the factor.':'Continue without printing.'}`,n%(j+1)===0?j+1:'No output')]).flat(),
step(1,`i is now ${n+1}. Exit the factor loop.`,false),
...Array.from({length:5},(_,j)=>[step(4,`Set k to ${j+1} and check k <= 5.`,true),step(5,`Print ${n} × ${j+1}.`,n*(j+1))]).flat(),step(4,'k is now 6. Exit the multiples loop.',false)],
['Which is a factor of 12?',['5','8','4'],2,'12 % 4 equals 0.']),
lesson('Prime numbers','A prime has exactly two positive factors, 1 and itself. A composite number has a factor at or below its square root.',[num('Number',29,0,999)],
'static boolean isPrime(int n) {\n    if (n < 2) return false;\n    for (int d = 2; d * d <= n; d++) {\n        if (n % d == 0) return false;\n    }\n    return true;\n}',n=>{
const t=[step(2,n<2?'Return false because n is less than 2.':'n is at least 2. Start checking divisors.',n<2?'Not prime':false)];if(n<2)return t;
let d=2;for(;d*d<=n;d++){t.push(step(3,`${d}² ≤ ${n}. Check this divisor.`,true),step(4,`${n} % ${d} = ${n%d}.${n%d===0?' Return false.':' Continue searching.'}`,n%d===0?'Composite':n%d));if(n%d===0)return t;}
return [...t,step(3,`${d}² > ${n}. Stop checking divisors.`,false),step(6,'No divisor was found. Return true.','Prime')];},
['Which is prime?',['1','21','29'],2,'29 has no divisor from 2 through 5.']),
lesson('GCD','The greatest common divisor is the largest positive number that divides both inputs. Euclid’s algorithm replaces the pair with the second number and the remainder.',[num('First number',48,0),num('Second number',18,0)],
'while (b != 0) {\n    int r = a % b;\n    a = b;\n    b = r;\n}\nSystem.out.println(a);',(a,b)=>{
const t=[];while(b){t.push(step(1,`b = ${b}, so enter the loop.`,true));const r=a%b;t.push(step(2,`Compute ${a} % ${b}.`,r),step(3,'Replace a with the old b.',b),step(4,'Replace b with r.',r));a=b;b=r;}
return [...t,step(1,'b is zero. Leave the loop.',false),step(6,a?'Print the remaining value of a.':'By convention here, gcd(0, 0) is 0.',a)];},
['What is gcd(48, 18)?',['12','6','3'],1,'The remainder sequence is 12, 6, 0.']),
lesson('LCM','The least common multiple is the smallest positive multiple shared by two positive integers. For a zero input, this program returns 0.',[num('First number',12,0),num('Second number',18,0)],
'int lcm = 0;\nif (a != 0 && b != 0) {\n    int g = gcd(a, b);\n    lcm = (a / g) * b;\n}',(a,b)=>{
const t=[step(1,'Start with lcm = 0.',0),step(2,'Check whether both numbers are nonzero.',!!(a&&b))];if(!a||!b)return t;
let x=a,y=b; while(y){[x,y]=[y,x%y];}
return [...t,step(3,'Use Euclid’s algorithm from the GCD lesson.',x),step(4,`Divide ${a} by ${x}, then multiply by ${b}.`,a/x*b)];},
['What is lcm(12, 18)?',['6','36','72'],1,'36 is the first positive multiple shared by 12 and 18.']),
lesson('Powers','A nonnegative integer exponent tells you how many times to multiply by the base. Start with 1.',[num('Base',2,-10,10),num('Exponent',5,0,10)],
'long result = 1;\nfor (int i = 0; i < exponent; i++) {\n    result *= base;\n}\nSystem.out.println(result);',(b,e)=>{
let r=1;const t=[step(1,'Initialize result to 1.',r)];for(let i=0;i<e;i++){t.push(step(2,`i = ${i}. Check i < ${e}.`,true),step(3,`Multiply ${r} by ${b}.`,r*=b));}
return [...t,step(2,`i = ${e}. Exit the loop.`,false),step(5,'Print the final power.',r)];},
['What is 2⁵?',['10','25','32'],2,'2 × 2 × 2 × 2 × 2 = 32.']),
lesson('Logarithms','A base-2 logarithm asks which exponent gives a number. Counting Java integer halvings until 1 gives floor(log₂ n), a pattern used in binary search.',[num('Positive number',20,1,9999)],
'int halves = 0;\nwhile (n >= 2) {\n    n /= 2;\n    halves++;\n}\nSystem.out.println(halves);',n=>{
let c=0;const t=[step(1,'Start with no halvings.',c)];while(n>=2){const next=Math.floor(n/2);t.push(step(2,`${n} is at least 2.`,true),step(3,`Halve ${n} using integer division.`,next),step(4,'Count the halving.',++c));n=next;}
return [...t,step(2,'n is now 1. Exit the loop.',false),step(6,'Print floor(log₂ of the original n).',c)];},
['What is floor(log₂ 20)?',['4','5','10'],0,'2⁴ ≤ 20 < 2⁵.']),
lesson('Basic logic','Java combines comparisons using && (AND), || (OR), and ! (NOT). These operators help decide which branch to take.',pair(8,3),
'boolean positive = a > 0;\nboolean even = a % 2 == 0;\nboolean both = positive && even;\nboolean either = even || b > 0;\nboolean odd = !even;',(a,b)=>[
step(1,`Is ${a} greater than zero?`,a>0),step(2,`Is ${a} divisible by 2?`,a%2===0),step(3,'AND requires both checks to be true.',a>0&&a%2===0),step(4,a%2===0?'The left side is true, so Java skips the right side.':`The left side is false. Check whether ${b} > 0.`,a%2===0||b>0),step(5,'NOT flips the value of even.',a%2!==0)],
['What does true && false evaluate to?',['true','false','0'],1,'AND is true only when both operands are true.'])
];
const rows = [['Asha','CS',82],['Dev','IT',67],['Kiran','CS',91],['Meera','IT',76],['Ravi','CS',58]];
const table = (head,body) => ({head,body});
const students = (body=rows) => table(['name','dept','score'],body);
const sql = [
lesson('SELECT','Choose columns to display from the students table.',[],
'SELECT name, score\nFROM students;',()=>[step(2,'FROM reads the source table.',students()),step(1,'SELECT keeps the name and score columns.',table(['name','score'],rows.map(([n,,s])=>[n,s])))],
['Which clause chooses the output columns?',['FROM','WHERE','SELECT'],2,'SELECT lists the columns to display.']),
lesson('WHERE','Filter the source rows by a minimum score.',[num('Minimum score',75,0,100)],
'SELECT name, score\nFROM students\nWHERE score >= :minimum;',min=>{
const matching=rows.filter(r=>r[2]>=min);return [step(2,'FROM reads all students.',students()),step(3,`WHERE keeps rows with a score of at least ${min}.`,students(matching)),step(1,'SELECT displays the two requested columns.',table(['name','score'],matching.map(([n,,s])=>[n,s])))];},
['What does score >= 75 include?',['Scores below 75','Scores of 75 and above','Scores above 75 only'],1,'>= includes equality.']),
lesson('ORDER BY & LIMIT','Sort highest scores first, then choose how many rows to keep. LIMIT is supported in MySQL.',[num('Rows to return',3,1,5)],
'SELECT name, score\nFROM students\nORDER BY score DESC, name ASC\nLIMIT :count;',count=>{
const selected=table(['name','score'],rows.map(([n,,s])=>[n,s]));const ordered=[...selected.body].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
return [step(2,'Read students.',students()),step(1,'Keep name and score.',selected),step(3,'Sort by score descending, then name ascending for ties.',table(selected.head,ordered)),step(4,`Keep the first ${count} rows.`,table(selected.head,ordered.slice(0,count)))];},
['What does DESC do for numeric scores?',['Lowest first','Highest first','Remove duplicates'],1,'DESC sorts from largest to smallest.']),
lesson('GROUP BY & HAVING','Group rows by department, count the students in each group, and filter those groups.',[num('Minimum group size',2,1,5)],
'SELECT dept, COUNT(*) AS total\nFROM students\nGROUP BY dept\nHAVING COUNT(*) >= :minimum\nORDER BY dept;',min=>{
const groups=Object.entries(rows.reduce((out,[,dept])=>({...out,[dept]:(out[dept]||0)+1}),{}));const head=['dept','total'];const kept=groups.filter(([,c])=>c>=min);
return [step(2,'Read the source rows.',students()),step(3,'Make one group per department and count its students.',table(head,groups)),step(4,`Keep groups with at least ${min} students.`,table(head,kept)),step(1,'Output the department and its count as total.',table(head,kept)),step(5,'Sort by department name.',table(head,[...kept].sort((a,b)=>a[0].localeCompare(b[0]))))];},
['Which clause filters groups after grouping?',['WHERE','HAVING','FROM'],1,'HAVING can filter by aggregate results such as COUNT(*).']),
lesson('INNER JOIN','Match a row in one table to a row in another using a shared column.',[num('Minimum score',60,0,100)],
'SELECT s.name, d.title, s.score\nFROM students AS s\nINNER JOIN departments AS d ON s.dept = d.code\nWHERE s.score >= :minimum;',min=>{
const departments=[['CS','Computer Science'],['IT','Information Technology']];const head=['name','title','score'];const joined=rows.flatMap(([name,dept,score])=>departments.filter(([code])=>code===dept).map(([,title])=>[name,title,score]));const kept=joined.filter(r=>r[2]>=min);
return [step(2,'Read students as s.',students()),step(3,'Match each student’s dept with the departments code. CS maps to Computer Science and IT maps to Information Technology.',table(head,joined)),step(4,`Keep joined rows with scores of at least ${min}.`,table(head,kept)),step(1,'Output the student name, department title, and score.',table(head,kept))];},
['What happens to a student whose department has no match in an INNER JOIN?',['The student is omitted','The title is set to NULL','The student appears twice'],0,'INNER JOIN keeps only matching pairs.'])
];
if(typeof module !== 'undefined') module.exports={math,sql};
