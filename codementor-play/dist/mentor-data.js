'use strict';
// Each prompt has a teaching point, a concrete illustration and an optional lab link.
// Questions and examples stay available even when a model cannot load.
const interviewGuide=(()=>{
 const cards=[];
 let track;
 function add(topic,terms,question,answer,example,hint,link,te){
   cards.push({topic,track,terms,question,answer,example,hint,link,te,level:['Beginner','Intermediate','Advanced'][Math.floor(cards.filter(c=>c.track===track).length/3)]});
 }
 track='DSA';
 add('DSA',/\b(d\s*s\s*a|data structures? (and |& )?algorithms?|data structures?|algorithms?)\b|డీఎస్ఏ|డేటా స్ట్రక్చర్/,
 'What is DSA? Explain with one example of storing and finding data.',
 'DSA means Data Structures and Algorithms. A data structure organizes data. An algorithm is a sequence of steps that solves a problem.',
 'Store 4, 2, 8 in an array. To find 8, compare it with 4, then 2, then 8. The array is the data structure. Linear search is the algorithm. The answer is index 2 because counting starts at 0.',
 'Name one way to store marks and one way to find a mark.','dsa/1',
 'DSA అంటే Data Structures and Algorithms. డేటాను అమర్చే విధానం data structure. సమస్యను పరిష్కరించే దశలను algorithm అంటారు. [4, 2, 8] ఒక array. 8 కోసం ఒక్కొక్క విలువను చూడటం linear search.');
 add('Arrays',/\b(arrays?|arraylist|array index|traversal)\b|అర్రే/,
 'What is an array, and how do you access its last element in Java?',
 'An array stores values of one declared type at numbered positions. Java starts at index 0. For a nonempty array a, the last index is a.length - 1.',
 'int[] a = {5, 3, 8};\nSystem.out.println(a[2]);  // 8\n\nAn index lookup takes O(1) time. Visiting all n elements takes O(n).',
 'If there are three elements, which three indices can you use?','dsa/0',
 'Array ఒకే రకమైన విలువలను వరుసగా ఉంచుతుంది. మొదటి index 0. [5, 3, 8] లో a[2] అంటే 8.');
 add('Stack and queue',/\b(stack[s]?|queue[s]?|lifo|fifo)\b/,
 'How would a stack and a queue process two arrivals differently?',
 'A stack removes the most recent item first (LIFO). A queue removes the earliest item first (FIFO).',
 'Add 5 and then 8. A stack pops 8. A queue removes 5. Undo uses a stack. A line at a ticket counter follows a queue.',
 'Think about a pile of plates and a line of people.','dsa/3','Stack లో చివరిగా పెట్టినది మొదట బయటకు వస్తుంది. Queue లో మొదట పెట్టినది మొదట బయటకు వస్తుంది.');
 add('Binary search',/\bbinary\s*search\b|బైనరీ సెర్చ్/,
 'Why does binary search need sorted data? Explain its time complexity.',
 'Binary search checks the middle value of a sorted range. The order tells you which half can be skipped. Halving the range repeatedly takes O(log n) time.',
 'Find 9 in [1, 4, 6, 9, 12]. The middle value is 6. Discard 6 and everything to its left. Check 9 next. An iterative search needs O(1) extra space.',
 'If the middle is smaller than the target, which side can you discard?','dsa/2','క్రమంగా ఉన్న array లో మధ్య విలువను చూస్తాం. ప్రతి దశలో ఒక సగాన్ని పక్కన పెడతాం. సమయం O(log n).');
 add('Linked lists',/\blinked\s*lists?\b/,
 'How do you reverse a singly linked list without losing nodes?',
 'A linked list connects nodes through references. To reverse one, save the next node before pointing the current node back at the previous one.',
 'For 1 → 2 → 3, save 2, point 1 to null, and move to 2. Continue until the head is 3. This takes O(n) time and O(1) extra space iteratively.',
 'What information would disappear if you changed next first?','list','ప్రతి node తర్వాతి node చిరునామాను ఉంచుతుంది. లింకును మార్చే ముందు తర్వాతి node ను గుర్తుంచుకోండి.');
 add('Sorting',/\b(bubble\s*sort|sorting|sort)\b/,
 'Walk through one pass of bubble sort. What is its worst-case cost?',
 'Sorting puts values in order. Bubble sort compares neighbors and swaps them when the left one is larger. A full pass moves the largest remaining value to the right.',
 'Start with [4, 2, 3]. Swap 4 and 2 to get [2, 4, 3]. Swap 4 and 3 to get [2, 3, 4]. Worst case O(n²) time, O(1) extra space.',
 'Follow the largest value from left to right.','bubble','Bubble sort పక్కపక్కన ఉన్న విలువలను పోల్చి క్రమం తప్పితే మారుస్తుంది. ఒక పూర్తి పాస్ తర్వాత పెద్ద విలువ చివరకు వెళ్తుంది.');
 add('Trees and BSTs',/\b(trees?|bst|inorder|preorder|postorder)\b/,
 'How would you verify that a binary tree is a valid strict BST?',
 'A tree connects parent and child nodes. In a strict binary search tree, every left descendant is smaller and every right descendant is larger than its ancestor at that split.',
 'Carry a lower and upper bound down the tree. A root of 10 with left child 5 and 5’s right child 12 fails the upper bound 10. Checking only parent and child misses the error.',
 'What limit does the root put on every node in its left subtree?','tree','BST లో ఎడమ వైపు ఉన్న అన్ని విలువలు చిన్నవి, కుడి వైపు ఉన్న అన్ని విలువలు పెద్దవి. ప్రతి node కి హద్దులు తనిఖీ చేయాలి.');
 add('BFS and DFS',/\b(graphs?|bfs|dfs|breadth first|depth first)\b/,
 'Which traversal finds a shortest path in an unweighted graph, and why?',
 'BFS uses a queue to visit vertices by distance. DFS follows one path deeply with a stack or recursion. BFS finds a shortest path by edge count in an unweighted graph.',
 'Mark a vertex visited when it joins the queue. Store its parent to reconstruct the path. With adjacency lists both traversals take O(V + E) time.',
 'Which traversal sees all immediate neighbors before vertices two edges away?','bfs','BFS queue తో పొరల వారీగా వెళ్తుంది. DFS ఒక దారిలో లోతుగా వెళ్తుంది. బరువులు లేని graph లో BFS అతి తక్కువ అంచుల దారి ఇస్తుంది.');
 add('Sliding window',/\bsliding\s*window\b/,
 'How would you find the maximum sum of k consecutive items efficiently?',
 'A sliding window reuses information from the previous range. For a fixed-size sum, subtract the outgoing value and add the incoming one.',
 'For [2, 5, 1, 8] with k = 2 the sums are 7, 6, 9. Start the best sum from the first window so negative inputs work too. Time O(n), extra space O(1).',
 'Which two values change when the range moves right by one?','window','మొదటి k విలువల మొత్తాన్ని తీసుకోండి. ఒక స్థానం కదిలినప్పుడు పాత విలువను తీసేసి కొత్త విలువను కలపండి.');
 track='Java';
 add('Core Java',/\b(core\s*)?java\b|జావా/,
 'What is Java, and how does a Java program run?',
 'Java is a programming language. The Java compiler translates source code into bytecode. The Java Virtual Machine (JVM) runs that bytecode.',
 'class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello");\n    }\n}\n\nThe program enters main and prints Hello.',
 'Explain the steps between a .java file and the printed output.','java/0','Java ఒక ప్రోగ్రామింగ్ భాష. కంపైలర్ కోడ్‌ను bytecode గా మారుస్తుంది. JVM ఆ bytecode ను నడుపుతుంది.');
 add('Variables and constants',/\b(variables?|constants?|int|final)\b/,
 'How does a Java variable differ from a final variable?',
 'A variable names a value. A final variable can be assigned only once. A final reference can still point to a mutable object.',
 'int steps = 2;\nsteps = 5;\nfinal int goal = 5;\n\nReassigning goal would cause a compilation error.',
 'Which value should be allowed to change during a game?','java/1','Variable లో విలువను ఉంచుతాం. final variable కి ఒకసారి మాత్రమే విలువ ఇవ్వవచ్చు.');
 add('Loops',/\b(loops?|for loop|while|iteration)\b/,
 'When would you use a for loop or a while loop?',
 'A loop repeats code while a condition holds. A for loop keeps initialization, condition and update together. A while loop is convenient when the number of repetitions is unknown.',
 'for (int i = 0; i < 3; i++) {\n    System.out.println(i);\n}\n\nThe output is 0, 1, 2. When i becomes 3 the condition is false.',
 'What changes after each pass, and what ends the repetition?','java/3','Loop ఒక పనిని మళ్లీ మళ్లీ చేస్తుంది. i విలువ 0 నుంచి మొదలై i < 3 అయితే 0, 1, 2 వస్తాయి.');
 add('OOP',/\b(oops?|object oriented|encapsulation|inheritance|polymorphism|abstraction|classes|class and object)\b/,
 'What are the four principles of object-oriented programming? Give a practical example.',
 'OOP groups state and behavior in objects. Encapsulation controls access, abstraction hides details, inheritance extends a type, and polymorphism lets different types respond to the same operation.',
 'An Account keeps balance private. A deposit method checks the amount. SavingsAccount extends Account and can supply its own interest calculation.',
 'Use a bank account to explain private state and public methods.','objects','OOP లో డేటా, దానిపై పనిచేసే methods ఒక object లో ఉంటాయి. నాలుగు సూత్రాలు encapsulation, abstraction, inheritance, polymorphism.');
 add('Java methods',/\b(void|main|methods?|return|static)\b/,
 'What does public static void main(String[] args) mean?',
 'In this Java entry point, public allows access, static lets the launcher call main without creating an object, and void means the method returns no value. args contains command-line strings.',
 'static int add(int a, int b) { return a + b; }\nstatic void greet() { System.out.println("Hi"); }\n\nadd returns a number. greet prints a message and returns no value.',
 'Does printing text give a value back to the caller?','java/4','void అంటే ఆ method పిలిచిన చోటుకు విలువను తిరిగి ఇవ్వదు. main నుంచి ఈ ప్రోగ్రామ్ మొదలవుతుంది. static వల్ల object అవసరం లేదు.');
 add('Recursion',/\b(recursion|recursive|factorial)\b/,
 'Why does recursion need a base case and a smaller subproblem?',
 'Recursion means a method calls itself. Each call must move toward a stopping condition called the base case.',
 'For nonnegative n, factorial(3) = 3 × factorial(2) = 3 × 2 × 1 × factorial(0) = 6. The base case returns 1 when n is 0.',
 'What happens if the argument never gets smaller?','factorial','ఒక method తనను తానే పిలిస్తే recursion. పిలుపులు ఆగడానికి base case అవసరం.');
 add('Collections and hashing',/\b(hash\s*map|hashing|collections?|hashset|hash table)\b/,
 'How does HashMap find a value, and what happens when keys collide?',
 'A HashMap stores key–value pairs. A hash helps choose a bucket. Equality checks distinguish keys in the same bucket.',
 'Two keys can have the same hash. The map still checks whether they are equal. With a well-distributed hash, lookup takes O(1) expected time.',
 'Why would a hash code alone be insufficient?','collections','HashMap key తో value ను వెతుకుతుంది. ఒకే బకెట్‌లో ఉన్న keys ని equals తో పోలుస్తుంది.');
 add('Multithreading',/\b(threads?|multithreading|concurrency|race condition|synchronized)\b/,
 'How can two threads lose an update when incrementing a shared counter?',
 'Threads can run concurrently and share state. A race condition occurs when the result depends on the timing of operations. A counter increment involves reading, adding and writing.',
 'Both threads can read 5 and write 6. The intended result is 7. Use a synchronized operation or AtomicInteger.incrementAndGet() to make this update atomic.',
 'Walk through two reads before either write happens.','threads','రెండు threads ఒకే విలువ చదివి రాస్తే ఒక మార్పు పోవచ్చు. AtomicInteger లేదా synchronized ఉపయోగించవచ్చు.');
 add('Java Streams',/\b(streams?|stream api|lambda)\b/,
 'Why can a Java Stream filter do no work until a terminal operation runs?',
 'A stream expresses a pipeline over data. Intermediate operations such as filter and map are lazy. A terminal operation requests the result.',
 'List.of(1, 2, 3).stream().filter(x -> x > 1).map(x -> x * 2).toList() produces [4, 6]. The original list stays unchanged.',
 'Name one operation that starts consuming the pipeline.','streams','Stream లో filter విలువలను ఎంచుకుంటుంది. map వాటిని మారుస్తుంది. toList వంటి చివరి ఆపరేషన్ ఫలితాన్ని కోరుతుంది.');
 track='SQL';
 add('SQL',/\b(sql|structured query language|mysql|sqlite|databases?)\b|ఎస్క్యూఎల్/,
 'What is SQL, and how would you retrieve only student names?',
 'SQL means Structured Query Language. It lets you read and change data in relational tables. Rows hold records and columns hold individual fields.',
 'SELECT name FROM students;\n\nFROM chooses the table. SELECT picks the name column for each row.',
 'Which clause selects a column and which names the table?','sql/0','SQL అంటే Structured Query Language. పట్టికల్లోని డేటాను చదవడానికి, మార్చడానికి వాడతాం. SELECT name FROM students; పేర్లను చూపిస్తుంది.');
 add('Filtering rows',/\b(where|select|filter rows)\b/,
 'How would you find the students who scored at least 75?',
 'SELECT chooses the columns to display. WHERE keeps rows that satisfy a condition.',
 'SELECT name, score FROM students WHERE score >= 75;\n\nThe condition includes exactly 75. Use > 75 to exclude it.',
 'Does the phrase “at least” include the boundary?','sql/1','SELECT కాలమ్‌లను ఎంచుకుంటుంది. WHERE షరతుకు సరిపోయే వరుసలను మాత్రమే ఉంచుతుంది.');
 add('Ordering results',/\b(order by|limit|descending|ascending)\b/,
 'How would you find the three highest student scores?',
 'ORDER BY sorts the result. DESC puts higher values first. LIMIT restricts how many rows are returned in SQLite.',
 'SELECT name, score FROM students ORDER BY score DESC, name ASC LIMIT 3;\n\nThe second sorting key orders tied names alphabetically.',
 'What should happen if two marks are equal?','sql/2','ORDER BY ఫలితాలను క్రమంలో ఉంచుతుంది. DESC పెద్ద విలువలను ముందు చూపిస్తుంది. LIMIT వరుసల సంఖ్యను తగ్గిస్తుంది.');
 add('SQL joins',/\b(joins?|inner join|left join|right join)\b/,
 'How does an INNER JOIN differ from a LEFT JOIN?',
 'A JOIN combines rows using a condition. INNER JOIN keeps matching pairs. LEFT JOIN also keeps unmatched left rows with NULLs for the right columns.',
 'SELECT c.name, o.amount FROM customers c LEFT JOIN orders o ON c.id = o.customer_id;\n\nA customer with no order still appears.',
 'Which result must include a customer with no orders?','sql/4','INNER JOIN సరిపోయిన వరుసలను మాత్రమే ఇస్తుంది. LEFT JOIN ఎడమ పట్టికలోని అన్ని వరుసలను ఉంచుతుంది. జత లేకుంటే కుడి విలువలు NULL.');
 add('Grouping and filtering',/\b(group by|having|aggregates?|sum|count)\b/,
 'What is the difference between WHERE and HAVING?',
 'WHERE filters individual rows before grouping. GROUP BY forms groups. HAVING filters the resulting groups.',
 'SELECT dept, COUNT(*) FROM students WHERE score >= 60 GROUP BY dept HAVING COUNT(*) >= 2;\n\nCount qualifying students and show departments with at least two.',
 'Which condition needs a count that exists only after grouping?','sql/3','WHERE మొదట వరుసలను వడపోస్తుంది. GROUP BY సమూహాలు చేస్తుంది. HAVING ఆ సమూహాలను వడపోస్తుంది.');
 add('Database keys',/\b(primary keys?|foreign keys?|candidate keys?)\b/,
 'What is the difference between a primary key and a foreign key?',
 'A primary key uniquely identifies a row. A foreign key links a row to a referenced key and helps enforce valid relationships.',
 'customers.id identifies one customer. orders.customer_id can point to that customer in many different orders.',
 'Which value is unique, and which may repeat for several orders?','revenue','Primary key ఒక వరుసను గుర్తిస్తుంది. Foreign key మరో పట్టికలోని key ని సూచిస్తుంది.');
 add('Window functions',/\b(window functions?|row_number|dense_rank|rank|partition by)\b/,
 'How do RANK and DENSE_RANK handle tied salaries?',
 'A SQL window function calculates across related rows while keeping each result row. RANK leaves gaps after a tie. DENSE_RANK assigns consecutive ranks.',
 'For 90, 90, 70 in descending order, RANK produces 1, 1, 3 and DENSE_RANK produces 1, 1, 2.',
 'What should the third row receive if the first two tie?','ranking','ఒకే విలువ ఉన్నప్పుడు RANK తర్వాత సంఖ్యను దాటవేస్తుంది. DENSE_RANK వరుస సంఖ్యలను ఇస్తుంది.');
 add('Indexes',/\b(database index|indexes|indices|indexing|sql index)\b/,
 'When might adding an index make a database workload slower?',
 'An index can help the database find matching rows quickly. It uses storage and needs maintenance when data changes.',
 'An index on orders.customer_id can help look up one customer’s orders. An insert also needs an index update. Check the query plan on representative data.',
 'Consider the trade-off between reading a row and inserting it.','revenue','Index వెతకడాన్ని వేగవంతం చేయవచ్చు. డేటాను చేర్చేటప్పుడు index కూడా మార్చాలి.');
 add('Running totals',/\b(running total|running sum|cumulative sum)\b/,
 'How would you calculate each account’s running balance separately?',
 'Use SUM as a window function. PARTITION BY starts a new running total for each account. ORDER BY determines which transactions come first.',
 'SUM(delta) OVER (PARTITION BY account_id ORDER BY posted, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)\n\nAdd the opening balance to the running change.',
 'Use a second ordering column for transactions on the same date.','bank','PARTITION BY ప్రతి ఖాతాకు కొత్త మొత్తం మొదలుపెడుతుంది. ORDER BY లావాదేవీల క్రమాన్ని నిర్ణయిస్తుంది.');
 track='HR';
 add('Self-introduction',/\b(introduce yourself|tell me about yourself|self introduction|introduce myself|introduction|hr questions?)\b/,
 'Tell me about yourself in 45 seconds.',
 'Start with what you study, describe one project you contributed to, then explain what kind of role you want.',
 'Try this outline in your own words. “I study ___. I built ___ to solve ___. My contribution was ___. I want to apply ___ in my first role.”',
 'Pick one technical detail you could explain in a follow-up.',null,'మీ చదువు, మీరు చేసిన ప్రాజెక్ట్, అందులో మీ పాత్ర, మీరు కోరుకునే ఉద్యోగం గురించి క్లుప్తంగా చెప్పండి.');
 add('Strengths',/\bstrengths?\b/,'Describe one strength with an example.',
 'Name a skill, show how you used it and explain the result.','Choose an actual assignment. Explain one decision, what changed and how you checked it.','What did someone see you do?',null,'ఒక బలం చెప్పండి. దాన్ని ఎప్పుడు వాడారో, వచ్చిన ఫలితం ఏమిటో చెప్పండి.');
 add('Areas to improve',/\b(weakness|weaknesses|improve myself)\b/,'What is a skill you are working to improve?',
 'Choose a real skill gap and describe the practice you use to close it.','If you are improving communication, explain how you rehearse a project explanation and what feedback you track.','Describe something you do every week.',null,'మీరు మెరుగుపరచుకోవాలనుకునే నైపుణ్యం, దాని కోసం చేస్తున్న సాధన వివరించండి.');
 add('Project explanation',/\b(projects?|final year)\b/,'Explain one project to someone who has never used it.',
 'Name the user, the problem, your own contribution and one test that showed the result.','For a library app, explain who borrows books, how you record loans and how you tested duplicate checkouts. Use your own work.','Which part did you personally implement?',null,'ప్రాజెక్ట్ ఎవరి కోసం, ఏ సమస్యకు, అందులో మీరు చేసిన భాగం, ఫలితాన్ని ఎలా పరీక్షించారో చెప్పండి.');
 add('STAR method',/\b(star method|star format|conflict|behavioral|behavioural)\b/,'Describe a time you handled a disagreement in a team.',
 'STAR stands for Situation, Task, Action and Result. Keep the background short. Spend the most time on your own actions.','Show what the team disagreed about, which evidence you compared, what you decided and what happened.','How did you check whether the decision worked?',null,'పరిస్థితి, బాధ్యత, మీరు తీసుకున్న చర్య, ఫలితం అనే క్రమంలో చెప్పండి.');
 add('Debugging',/\b(bugs?|debugging|mistake|failure)\b/,'Tell me about a bug that was difficult to reproduce.',
 'Explain the symptoms, how you isolated the cause and how you verified the fix.','For a failed login, distinguish a wrong password from a database connection error. Explain one regression test.','What evidence helped you rule out a possible cause?',null,'లోపం, కారణాన్ని ఎలా గుర్తించారు, సరిచేశాక ఎలా పరీక్షించారో చెప్పండి.');
 add('Priorities',/\b(deadlines?|prioriti[sz]e|time management)\b/,'A critical bug appears just before a deadline. What do you do?',
 'Assess user impact, alert the team, agree on scope and verify the highest-risk change first.','Describe when you would postpone an optional feature to protect data or restore core functionality.','Who needs an update, and what trade-off would you explain?',null,'ప్రభావం తెలుసుకుని బృందానికి చెప్పండి. ముఖ్యమైన పనిని ముందు చేసి పరీక్షించండి.');
 add('Ownership',/\b(ownership|responsibility)\b/,'A release you worked on caused a problem. How would you respond?',
 'Take responsibility for your part, help restore service, communicate progress and prevent a repeat.','Describe how you would investigate the root cause and add a test without blaming a teammate.','Separate immediate recovery from long-term prevention.',null,'మీ బాధ్యత తీసుకుని సేవ పునరుద్ధరించండి. కారణాన్ని గుర్తించి మళ్లీ రాకుండా పరీక్ష జోడించండి.');
 add('Role fit',/\b(why (should we )?hire|why this company|why this role|role fit)\b/,'Why should we hire you for this role?',
 'Match one requirement to something you have done and state one skill you are developing.','Use a real project to demonstrate a required skill. Name the feature, the problem you solved and how you tested it.','Which example would help the interviewer trust your claim?',null,'ఉద్యోగానికి అవసరమైన ఒక నైపుణ్యాన్ని మీరు చేసిన నిజమైన పనితో వివరించండి.');
 const extra=[
  ['Linear search',/\blinear search\b/,'Linear search checks elements one by one until it finds the target or runs out of elements.','In [4, 2, 8], finding 8 takes three comparisons. Worst case O(n) time and O(1) extra space.','dsa/1','లక్ష్యం దొరికే వరకు ఒక్కొక్క విలువను చూస్తాం.'],
  ['Complexity',/\b(big o|time complexity|space complexity|complexity|o\(n\))\b/,'Time complexity describes how the work grows with input size. Space complexity describes how memory use grows.','A scan of n values does O(n) work. Keeping a single running total uses O(1) extra space.','dsa/0','ఇన్‌పుట్ పెరిగితే పని, మెమరీ ఎలా పెరుగుతాయో complexity చెబుతుంది.'],
  ['Absolute difference',/\b(absolute difference|positive difference|subtract|subtraction|non negative|positive only)\b/,'Subtract the smaller number from the larger one. Equal values give zero.','int a = 10, b = 20;\nlong difference = Math.abs((long) a - b);\nSystem.out.println(difference); // 10','java/2','చిన్న సంఖ్యను పెద్ద సంఖ్య నుంచి తీసివేయండి. 20 − 10 = 10.'],
  ['Java memory',/\b(jvm|heap memory|stack memory)\b/,'The JVM runs Java bytecode. A method call uses a stack frame. Objects and arrays live on the heap.','Two local variables can hold references to the same heap object. Updating that object is visible through either reference.','memory','JVM bytecode నడుపుతుంది. Method కాల్స్ stack లో, objects heap లో ఉంటాయి.'],
  ['Conditions',/\b(if else|if statement|conditional|conditions?)\b/,'An if statement chooses code based on a true or false condition. The else branch runs when it is false.','if (a >= b) { System.out.println(a - b); }\nelse { System.out.println(b - a); }','java/2','షరతు నిజమైతే if భాగం, లేకుంటే else భాగం నడుస్తుంది.']
 ].map(([topic,terms,answer,example,link,te])=>({topic,terms,answer,example,link,te}));
 const normalize=s=>s.toLowerCase().replace(/[-.,?&!_:/]+/g,' ').replace(/\s+/g,' ').trim();
 const lookup=raw=>{
   const s=normalize(raw);
   if(/\b(?:javascript|java script)\b/.test(s))return null;
   return [...extra,...cards].map(card=>({card,match:s.match(card.terms)||raw.toLowerCase().match(card.terms)}))
     .filter(x=>x.match).sort((a,b)=>score(b)-score(a))[0]?.card||null;
 };
 function score({card,match}){return (['DSA','Core Java','SQL'].includes(card.topic)?0:50)+match[0].length}
 const round=(subject,level)=>cards.filter(x=>x.track===subject&&x.level===level);
 return {cards,lookup,round,normalize};
})();
