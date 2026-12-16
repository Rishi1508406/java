'use strict';

function task(id,area,title,level,prompt,signature,setup,tests,hints,solution,cost) {
  const intro='import java.util.*;\n\nclass Main {\n    static '+signature+' {\n';
  const outro='\n    }\n\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        '+setup+'\n    }\n}';
  return {id,area,title,level,prompt,tests,hints,cost,
    starter:intro+'        // Write your solution here.\n        return '+(signature.startsWith('String')?'""':'0')+';'+outro,
    solution:intro+solution.split('\n').map(s=>'        '+s).join('\n')+outro};
}
function queryTask(id,title,level,prompt,hints,solution,expected,cost) {
  return {id,area:'SQL',title,level,prompt,hints,solution,tests:[['',expected]],cost,
    starter:'-- '+prompt+'\nSELECT * FROM students;'};
}
const readArray='int[] a = new int[in.nextInt()];\n        for (int i=0; i<a.length; i++) a[i] = in.nextInt();\n        ';
const printArray=readArray+'System.out.println(solve(a));';
const problems=[
  task('difference','Java','Positive difference',1,'Return the non-negative difference between two integers from −10,000 to 10,000. Practice if and else without Math.abs().',
    'int solve(int a, int b)','System.out.println(solve(in.nextInt(), in.nextInt()));',
    [['10 20','10'],['50 20','30'],['15 15','0'],['-10 20','30'],['-9 -3','6']],
    ['Which value is larger?','Subtract the smaller value from the larger one. Equal values give zero.'],
    'if (a >= b) {\n    return a - b;\n} else {\n    return b - a;\n}','One comparison and one subtraction take O(1) time and space.'),
  task('largestThree','Java','Largest of three numbers',1,'Return the greatest of three integers. Try comparisons without Math.max().',
    'int solve(int a, int b, int c)','System.out.println(solve(in.nextInt(), in.nextInt(), in.nextInt()));',
    [['10 45 30','45'],['-1 -2 -3','-1'],['4 4 4','4'],['3 1 9','9']],
    ['Which is larger, a or b?','Compare that value with c.'],
    'int largest = a;\nif (b > largest) largest = b;\nif (c > largest) largest = c;\nreturn largest;','Two comparisons take O(1) time and one variable takes O(1) space.'),
  task('nearest','Java','Closest number to 100',2,'Which integer is closer to 100? Return the first on a tie. Inputs are between −10,000 and 10,000.',
    'int solve(int a, int b)','System.out.println(solve(in.nextInt(), in.nextInt()));',
    [['85 110','110'],['100 90','100'],['95 105','95'],['-10 50','50']],
    ['Measure each distance from 100.','Compare Math.abs(100 - a) and Math.abs(100 - b).'],
    'if (Math.abs(100 - a) <= Math.abs(100 - b)) return a;\nreturn b;','Two fixed distance calculations use O(1) time and space.'),
  task('parity','Java','Even or odd',1,'Read an integer. Return Even or Odd, including for negative inputs.',
    'String solve(int n)','System.out.println(solve(in.nextInt()));',
    [['8','Even'],['0','Even'],['-3','Odd']],['What is the remainder after division by 2?','Only compare the remainder with zero. A negative odd number can have remainder −1.'],
    'return n % 2 == 0 ? "Even" : "Odd";','One remainder and comparison take O(1) time and space.'),
  task('digits','Java','Sum of digits',1,'Return the sum of decimal digits of a nonnegative integer.',
    'int solve(int n)','System.out.println(solve(in.nextInt()));',
    [['207','9'],['0','0'],['9999','36']],['Extract the rightmost digit with % 10.','Integer division by 10 removes that digit. Repeat until n reaches zero.'],
    'int total = 0;\nwhile (n > 0) {\n    total += n % 10;\n    n /= 10;\n}\nreturn total;','One pass over the digits takes O(d) time for d digits and O(1) space.'),
  task('prime','Java','Check a prime',2,'For n between 0 and 1,000,000 return 1 for a prime number and 0 otherwise.',
    'int solve(int n)','System.out.println(solve(in.nextInt()));',
    [['29','1'],['1','0'],['49','0'],['2','1']],['0 and 1 have fewer than two positive factors.','Check d from 2 while d × d is at most n. Include the square root.'],
    'if (n < 2) return 0;\nfor (int d=2; d*d<=n; d++) {\n    if (n%d == 0) return 0;\n}\nreturn 1;','Testing up to √n takes O(√n) time and O(1) extra space.'),
  task('unique','Java','First unique character',3,'Return the first character that appears once in a lowercase English word. Return - if none exists.',
    'String solve(String s)','System.out.println(solve(in.next()));',
    [['swiss','w'],['aabb','-'],['leetcode','l']],['Use an array of 26 counts.','Scan the original word again to preserve its order.'],
    'int[] freq = new int[26];\nfor (char c : s.toCharArray()) freq[c-\'a\']++;\nfor (char c : s.toCharArray()) {\n    if (freq[c-\'a\'] == 1) return String.valueOf(c);\n}\nreturn "-";','Two passes take O(n) time. The character copies take O(n) space. Use charAt to avoid the copies.'),
  task('linear','DSA','Find the first index',1,'Read n, then n shelf IDs, then a target. Return its first zero-based index or −1.',
    'int solve(int[] a, int target)',readArray+'System.out.println(solve(a, in.nextInt()));',
    [['5 10 20 30 40 50 30','2'],['3 4 4 5 4','0'],['2 8 6 9','-1'],['0 4','-1']],
    ['Visit indices in increasing order.','Return immediately on a match. Return −1 after the loop.'],
    'for (int i=0; i<a.length; i++) {\n    if (a[i] == target) return i;\n}\nreturn -1;','O(n) worst-case time and O(1) extra space.'),
  task('max','DSA','Largest element',1,'Read n and n integers. Return the largest element of the nonempty array.',
    'int solve(int[] a)',printArray,[['4 3 12 4 9','12'],['3 -1 -7 -2','-1'],['1 6','6']],
    ['What if every element is negative?','Start from a[0] and update the largest value as you scan.'],
    'int best = a[0];\nfor (int x : a) best = Math.max(best,x);\nreturn best;','Finding a maximum takes one pass, O(n) time and O(1) extra space.'),
  task('sorted','DSA','Sort the scores',2,'Read n and n scores. Sort them and return the result formatted with Arrays.toString(a). Try bubble sort first.',
    'String solve(int[] a)',printArray,[['4 5 2 4 1','[1, 2, 4, 5]'],['3 7 -2 7','[-2, 7, 7]'],['0','[]']],
    ['Compare pairs at j and j+1.','Each pass fixes the largest remaining value. Stop early if no pair moved.'],
    'for (int end = a.length-1; end > 0; end--) {\n    boolean moved = false;\n    for (int j=0; j<end; j++) {\n        if (a[j] > a[j+1]) {\n            int tmp = a[j];\n            a[j] = a[j+1];\n            a[j+1] = tmp;\n            moved = true;\n        }\n    }\n    if (!moved) break;\n}\nreturn Arrays.toString(a);','The sorting step uses O(1) extra space and O(n²) worst-case time. The early exit gives O(n) best-case time.'),
  task('brackets','DSA','Balanced brackets',2,'For a string of parentheses and square brackets return 1 if all pairs close in the correct order, else 0.',
    'int solve(String s)','System.out.println(solve(in.next()));',[['([])','1'],['([)]','0'],[']','0'],['((','0']],
    ['A stack remembers the most recent unmatched opening bracket.','Push the expected closer, then compare each closing character to the top.'],
    "Deque<Character> stack = new ArrayDeque<>();\nfor (char c : s.toCharArray()) {\n    if (c == '(') stack.push(')');\n    else if (c == '[') stack.push(']');\n    else if (stack.isEmpty() || stack.pop() != c) return 0;\n}\nreturn stack.isEmpty() ? 1 : 0;",'Each bracket is pushed or checked once. Time O(n), extra space O(n).'),
  task('subarray','DSA','Maximum subarray',3,'Given n and n integers, return the largest sum of any nonempty continuous segment. Assume all sums fit in int.',
    'int solve(int[] a)',printArray,[['5 -2 3 -1 4 -7','6'],['3 -7 -1 -9','-1'],['1 4','4']],
    ['At each position either start a new segment or extend the previous one.','Keep the best sum ending here and the best seen anywhere.'],
    'int end = a[0], best = a[0];\nfor (int i=1; i<a.length; i++) {\n    end = Math.max(a[i], end + a[i]);\n    best = Math.max(best, end);\n}\nreturn best;','Kadane’s algorithm takes O(n) time and O(1) extra space.'),
  queryTask('scores','Scores of 75 or more',1,'List name and score for students scoring at least 75, highest score first.',
    ['Read students and filter using WHERE.','Use >= for the boundary and DESC for descending scores.'],
    'SELECT name, score FROM students WHERE score >= 75 ORDER BY score DESC;',
    [['Kiran','91'],['Asha','82'],['Meera','76']],'Filter the rows before sorting the matches.'),
  queryTask('counts','Class sizes',1,'List dept and the student count for each department, ordered by dept.',
    ['Each unique dept should have one row.','Use COUNT(*) with GROUP BY dept.'],
    'SELECT dept, COUNT(*) FROM students GROUP BY dept ORDER BY dept;',
    [['CS','3'],['IT','2']],'COUNT(*) includes every student row.'),
  queryTask('borrowed','Open library loans',2,'Return student and book title for loans where returned is 0. Order by student.',
    ['Read loans and books together.','Match loans.book_id to books.id before filtering.'],
    'SELECT l.student, b.title FROM loans l JOIN books b ON b.id=l.book_id WHERE l.returned=0 ORDER BY l.student;',
    [['Dev','Database Design'],['Kiran','Java Basics']],'A join on the primary key associates each loan with one title.'),
  queryTask('unused','Books with no loans',2,'Return the titles of books never borrowed, sorted by title.',
    ['Start from books and keep unmatched rows.','A LEFT JOIN leaves unmatched loan fields NULL.'],
    'SELECT b.title FROM books b LEFT JOIN loans l ON b.id=l.book_id WHERE l.book_id IS NULL ORDER BY b.title;',
    [['Networks']],'NOT EXISTS is another way to ask for rows without a matching loan.'),
  queryTask('leaders','Department leaders',3,'Return dept, name and score of every student tied for the highest score in their department. Sort by dept and name.',
    ['Rank rows separately in each department.','Filter DENSE_RANK() = 1 in an outer query.'],
    'SELECT dept, name, score FROM (\n    SELECT *, DENSE_RANK() OVER (PARTITION BY dept ORDER BY score DESC) AS r\n    FROM students\n) WHERE r=1 ORDER BY dept, name;',
    [['CS','Kiran','91'],['IT','Meera','76']],'Dense ranking keeps every tie at position one.')
];


const patternNames=['Arrays / Hashing','Two Pointers','Sliding Window','Trees','Graphs','Dynamic Programming'];
const treeSetup=`int n = in.nextInt();
        Node[] nodes = new Node[n];
        for (int i=0; i<n; i++) nodes[i] = new Node(in.nextInt());
        for (int i=0; i<n; i++) {
            if (2*i+1<n) nodes[i].left = nodes[2*i+1];
            if (2*i+2<n) nodes[i].right = nodes[2*i+2];
        }
        Node root = n==0 ? null : nodes[0];
        System.out.println(solve(root));`;
const height=task('height','DSA','Height of a tree',2,'Count the levels in a complete binary tree. Input is n followed by n values in level order. Empty trees have height 0.',
  'int solve(Node root)',treeSetup,[['5 10 5 20 3 7','3'],['0','0'],['1 55','1']],
  ['An empty subtree adds zero levels.','One level belongs to the root. Use the taller of the two subtrees.'],
  'if (root == null) return 0;\nreturn 1 + Math.max(solve(root.left),solve(root.right));','O(n) time. The recursion stack holds O(h) frames for height h.');
for(const field of ['starter','solution']) height[field]=height[field].replace('class Main {',`class Main {
    static class Node {
        int value;
        Node left, right;
        Node(int value) { this.value=value; }
    }
`);
problems.push(
  task('pair','DSA','Pair sum in sorted data',2,'Read n, n ascending numbers and a target. Return 1 if two distinct indices sum to the target, else 0. Inputs are between −10000 and 10000.',
    'int solve(int[] a, int goal)',readArray+'System.out.println(solve(a,in.nextInt()));',
    [['4 1 3 4 8 7','1'],['3 2 7 9 4','0'],['2 5 5 10','1']],
    ['Start at the smallest and largest values.','If the sum is too small, advance left. If too large, decrease right.'],
    'int left=0, right=a.length-1;\nwhile (left<right) {\n    int sum=a[left]+a[right];\n    if (sum==goal) return 1;\n    if (sum<goal) left++;\n    else right--;\n}\nreturn 0;','O(n) time and O(1) extra space. A nested search would use O(n²) time.'),
  task('windowSum','DSA','Best fixed window',2,'Read n, n values and k between 1 and n. Return the largest sum of exactly k consecutive elements. Sums fit in int.',
    'int solve(int[] a, int k)',readArray+'System.out.println(solve(a,in.nextInt()));',
    [['6 2 1 5 1 3 2 3','9'],['3 -7 -2 -3 2','-5'],['2 5 2 2','7']],
    ['Start with the sum of the first k values.','For each new right edge, remove a[right-k].'],
    'int sum=0;\nfor (int i=0;i<k;i++) sum+=a[i];\nint best=sum;\nfor (int right=k;right<a.length;right++) {\n    sum+=a[right]-a[right-k];\n    best=Math.max(best,sum);\n}\nreturn best;','O(n) time and O(1) extra space. Recalculating every sum would take O(nk).'),
  height,
  task('reach','DSA','Reachable vertices',3,'Read vertex count n, edge count m, and m undirected pairs with vertices numbered from 0. Count vertices reachable from 0, including itself. Assume 1 ≤ n ≤ 30.',
    'int solve(int[][] graph)',`int n = in.nextInt(), m = in.nextInt();
        int[][] graph = new int[n][n];
        for (int i=0;i<m;i++) {
            int u=in.nextInt(), v=in.nextInt();
            graph[u][v]=graph[v][u]=1;
        }
        System.out.println(solve(graph));`,
    [['5 3 0 1 1 2 3 4','3'],['1 0','1'],['3 3 0 1 1 2 2 0','3']],
    ['BFS explores neighbors in layers.','Mark on enqueue and use tail as a count of unique discoveries.'],
    'int n=graph.length;\nboolean[] visited=new boolean[n];\nint[] queue=new int[n];\nint head=0,tail=1;\nvisited[0]=true;\nwhile (head<tail) {\n    int u=queue[head++];\n    for (int v=0;v<n;v++) {\n        if (graph[u][v]==1 && !visited[v]) {\n            queue[tail++]=v;\n            visited[v]=true;\n        }\n    }\n}\nreturn tail;','With this matrix, scanning all vertices takes O(n²) time. The queue and visited array need O(n) extra space.'),
  queryTask('highpay','Highest pay per team',3,'Return team name, employee name and salary for all top earners per team, including ties. Sort by team name then employee name.',
    ['Join employees to teams on team_id.','Rank salaries inside each team. Filter rank 1 in the outer query.'],
    'SELECT team, person, salary FROM (\n SELECT t.name AS team,e.name AS person,salary,\n DENSE_RANK() OVER(PARTITION BY team_id ORDER BY salary DESC) AS r\n FROM employees e JOIN teams t ON t.id=e.team_id\n) WHERE r=1 ORDER BY team,person;',
    [['Engineering','Anika','92000'],['Engineering','Diya','92000'],['Product','Neil','71000'],['Support','Aarav','61000']],'A rank preserves ties. Consider an index on (team_id, salary) and inspect the query plan.'),
  queryTask('spend','Paid customer totals',2,'Return customer name and total paid spend including zero for no paid orders. Sort by decreasing total then name.',
    ['Use a LEFT JOIN.','Put the status check in ON and use COALESCE.'],
    examples.revenue.code,[['Ali','2100'],['Uma','1600'],['Ria','700'],['Kavya','0']],'Keep unmatched rows by filtering the right table during the join.'),
  queryTask('balance','Closing balances',2,'Return owner and closing account balance for every account, sorted by owner. Include accounts without transactions.',
    ['An account can have several movements.','Add opening_balance once to SUM(delta).'],
    'SELECT owner, opening_balance+COALESCE(SUM(delta),0) FROM accounts a LEFT JOIN transactions t ON a.id=t.account_id GROUP BY a.id ORDER BY owner;',
    [['Ira','1350'],['Kim','100'],['Ravi','2125']],'Group by account ID. Avoid adding the opening balance once per transaction.')
);
const topics={
  difference:'Conditions',largestThree:'Comparisons',nearest:'DSA math',
  parity:'Conditions',digits:'Loops',prime:'DSA math',unique:'Hashing',
  linear:patternNames[0],max:patternNames[0],sorted:'Sorting',brackets:'Stacks',subarray:patternNames[5],
  pair:patternNames[1],windowSum:patternNames[2],height:patternNames[3],reach:patternNames[4],
  scores:'Filtering',counts:'Grouping',borrowed:'Joins',unused:'Joins',leaders:'Window functions',
  highpay:'Window functions',spend:'Joins',balance:'Grouping'
};
for (const p of problems) {
  p.topic=topics[p.id];
  if (p.area==='SQL' && ['highpay','spend','balance','unused','borrowed'].includes(p.id)) {
    const tableName={highpay:'employees',spend:'customers',balance:'accounts'}[p.id]||'books';
    p.starter='SELECT * FROM '+tableName+';';
  }
}

const solved=stored('solved',{});
const assisted=new Set(stored('assisted',[]));
const levels=['','Foundation','Intermediate','Stretch'];
let category='All';
function nextProblem(area) {
  const list=problems.filter(p=>!area || p.area===area);
  const wins=list.filter(p=>solved[p.id]).length;
  const level=wins<2?1:wins<4?2:3;
  const retry=list.find(p=>!solved[p.id] && notebook['task/'+p.id]?.misses>=2);
  if (retry) return list.find(p=>!solved[p.id] && p.level<retry.level) || retry;
  return list.find(p=>!solved[p.id]&&p.level===level)||list.find(p=>!solved[p.id])||list[0];
}
function startChallenge(id) {
  const problem=problems.find(p=>p.id===id);
  if(!problem) return;
  setupProgram(id,problem.area==='SQL'?'sql':'java',problem);
  location.hash='lab';
  window.scrollTo(0,0);
}
function markAssisted(problem){
  assisted.add(problem.id);
  remember('assisted',[...assisted]);
}
function renderAssignment(problem) {
  const check=action('Check solution',checkSolution,true);
  check.id='check';
  check.disabled=running;
  const tip=node('p');
  let hintIndex=0;
  const hint=action('Get a hint',()=>{
    markAssisted(problem);
    tip.textContent=problem.hints[hintIndex++];
    if (hintIndex===problem.hints.length) hint.disabled=true;
    else hint.textContent='Next hint';
  });
  const past=stored('solution-'+problem.id,'');
  const compare=details('Compare with a solution',node('pre',problem.solution),node('p',problem.cost));
  if(past)compare.append(node('strong','Your last accepted submission'),node('pre',past));
  compare.ontoggle=()=>{if(compare.open)markAssisted(problem);};
  const [input,expected]=problem.tests[0];
  const sample=mode==='sql'?'Expected rows · '+expected.map(row=>row.join(' / ')).join(' · '):
    'Sample input  '+input+'   ·   Expected output  '+expected;
  get('assignment').replaceChildren(
    box('titlebar',node('h2',problem.title),box('lineup',hint,check)),
    node('p',problem.prompt),node('code',sample),tip,compare);
}
async function checkSolution() {
  if (running || !exercise) return;
  if (previewOnly) {
    get('run-status').textContent='Open Start-CodeMentor.bat to check submissions.';
    return;
  }
  const version=++revision, problem=exercise, language=mode, code=source.value;
  const output=get('test-results');
  output.hidden=false;
  output.replaceChildren(node('h2','Test results'));
  const status=get('run-status');
  const untutored=!assisted.has(problem.id);
  let wins=0;
  busy(true);
  try{
    for (const [input,expected] of problem.tests) {
      status.textContent='Checking case '+(wins+1)+'…';
      const result=await post('/run',{language,code,stdin:input});
      if (version!==revision) return;
      const actual=language==='sql'?result.table?.body:result.output?.trim();
      const pass=!result.error && !result.limited && JSON.stringify(actual)===JSON.stringify(expected);
      const headline=(pass?'Passed':'Try again')+(input?' · input '+input:' · ordered result rows');
      const info=result.error||'Expected '+JSON.stringify(expected)+' · Got '+(JSON.stringify(actual)??'no result');
      output.append(box('group',node('strong',headline,pass?'good':'bad'),node('pre',info)));
      if (!pass) {
        if (result.error) logError(result.error);
        reviewItem('task/'+problem.id,problem.title,info.slice(0,500),true);
        break;
      }
      wins++;
    }
    const passed=wins===problem.tests.length;
    logAttempt(problem,passed);
    if (passed) {
      solved[problem.id]={date:Date.now(),solo:solved[problem.id]?.solo || (untutored && !assisted.has(problem.id))};
      remember('solved',solved);
      remember('solution-'+problem.id,code);
      markDay();
      reviewItem('task/'+problem.id,problem.title,problem.cost,false);
      output.append(node('p',problem.cost));
    }
    status.textContent=wins+' of '+problem.tests.length+' checks passed'+(passed?'':' · stopped at the first failure');
    recordInterviewCheck(problem,passed);
    output.scrollIntoView({block:'nearest'});
  }catch(e){status.textContent='Could not run the tests. Please reload the page.';}
  finally{busy(false);}
}
function renderPractice(area=category,pattern='All patterns') {
  category=area;
  const buttons=['All','Java','DSA','SQL','Placement'].map(name=>{
    const btn=action(name,()=>renderPractice(name));
    btn.setAttribute('aria-pressed',area===name);
    return btn;
  });
  const list=box('list');
  if (area==='Placement') {
    aptitude.forEach((quiz,i)=>list.append(quizCard(quiz,i)));
  } else {
    if(area==='DSA'){
      const filter=node('select');
      filter.setAttribute('aria-label','Interview pattern');
      for(const label of ['All patterns',...patternNames,'Sorting','Stacks']) filter.add(new Option(label,label));
      filter.value=pattern;
      filter.onchange=()=>renderPractice('DSA',filter.value);
      list.append(box('lineup',node('strong','Pattern'),filter));
    }
    const recommended=nextProblem(area==='All'?null:area);
    if (pattern==='All patterns') list.append(box('notice',node('strong','Suggested next · '+recommended.title),node('p',recommended.prompt),
      action('Start problem',()=>startChallenge(recommended.id),true)));
    const grid=box('cards');
    for(const p of problems.filter(p=>(area==='All'||p.area===area) && (pattern==='All patterns'||p.topic===pattern))){
      grid.append(box('card',node('span',p.topic+' · '+levels[p.level],'eyebrow'),
        node('h2',p.title),node('p',p.prompt),box('lineup',action(solved[p.id]?'Solved · revisit':'Solve',()=>startChallenge(p.id)))));
    }
    list.append(grid);
  }
  get('practice').replaceChildren(headerBlock('Practice','Run the starter, try a change and check your answer. Hints and references are available when you need them.'),box('lineup space',...buttons),list);
}
