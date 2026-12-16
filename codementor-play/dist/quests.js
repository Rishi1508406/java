'use strict';
const adventures=(()=>{
const chapters=[
  {name:'Pine Valley',track:'Core Java',begin:0,end:8},
  {name:'Crystal Ridge',track:'DSA',begin:8,end:14},
  {name:'Amber Bay',track:'SQL',begin:14,end:20}
];
const levels=[];
const route=(goal,params={},holes=[],optional)=>({goal,params,holes,coins:optional||[...new Set([Math.max(1,Math.floor(goal*.27)),Math.ceil(goal*.53),goal-1])].filter(i=>!holes.includes(i)&&i<goal)});
function level(title,topic,task,start,solution,hints,why,cases,extra={}){
 const index=levels.length;
 levels.push({index,chapter:chapters.findIndex(c=>index<c.end),title,topic,task,start,solution,hints,why,cases,...extra});
}
level('First steps','Variables','Help Pip reach the flag on tile 5. Change the value of steps, then run your code.',
'// How far should Pip move?\nint steps = 2;\nmove(steps);',
'int steps = 5;\nmove(steps);',
['An int stores a whole number. Pip starts on tile 0.','Change the number 2 to the number on the flag tile. Then run the code.'],
'Java stores 5 in steps. Calling move(steps) sends that value to the game, so Pip walks five tiles.',[route(5,{},[],[1,2,4])],{requires:'variable'});
level('Two little trails','Addition','Two trails lead to the flag. Add a and b and move the total distance. Solve both routes with the same code.',
'int total = a;\nmove(total);','int total = a + b;\nmove(total);',
['The first trail has a tiles. The second has b tiles.','Use + to add the two variables before you move.'],
'An expression such as a + b uses the current values of both inputs. The same code can solve a different route.',[route(6,{a:2,b:4}),route(4,{a:3,b:1})]);
level('Mind the gap','Sequence','Tile 3 is missing. Walk to tile 2, jump over the gap, then walk to the flag. Collect every coin.',
'move(2);\n// Jump over the water\nmove(1);','move(2);\njump(2);\nmove(1);',
['move(n) walks through each tile. jump(n) lands n tiles ahead without touching tiles in between.','Insert jump(2); between the two move calls. It lands on tile 4.'],
'Java runs statements in order. The same calls in a different order could put Pip in the water.',[route(5,{},[3],[1,2,4])],{tools:['jump(2);','move(1);']});
level('Always positive','If / else','Move the non-negative difference between a and b. Use if and else to subtract the smaller number from the larger one.',
'if (a >= b) {\n    move(a - b);\n} else {\n    move(a - b);\n}','if (a >= b) {\n    move(a - b);\n} else {\n    move(b - a);\n}',
['For a = 10 and b = 20, a - b gives −10. Which subtraction gives 10?','In the else block, b is bigger, so swap a and b there.'],
'When a ≥ b, use a − b. Otherwise use b − a. Equal inputs give zero. This is the absolute difference.',[route(10,{a:10,b:20}),route(5,{a:8,b:3}),route(4,{a:-1,b:3}),route(0,{a:7,b:7},[],[])],{requires:'if'});
level('One step at a time','For loop','Use a for loop to walk one tile at a time. Pip must take exactly n steps on each route.',
'for (int i = 0; i < 2; i++) {\n    move(1);\n}','for (int i = 0; i < n; i++) {\n    move(1);\n}',
['The loop repeats while i is less than the upper limit.','Replace 2 with n. The values of i should go from 0 to n − 1.'],
'The loop starts at 0. Each pass adds 1 to i, and the loop ends as soon as i reaches n.',[route(5,{n:5}),route(7,{n:7})],{requires:'for',stride:1});
level('Skip the river','While loop','Use a while loop and jump(2) to cross every gap. The input jumps tells you how many jumps Pip needs.',
'int left = jumps;\nwhile (left > 1) {\n    jump(2);\n    left--;\n}','int left = jumps;\nwhile (left > 0) {\n    jump(2);\n    left--;\n}',
['A while loop checks its condition before each jump. Watch left when it reaches 1.','Keep going while left > 0. Subtract 1 after every jump.'],
'Decreasing left brings the loop closer to its stopping condition. Forgetting to decrease it would keep the loop running.',[route(8,{jumps:4},[1,3,5,7],[2,4,6]),route(6,{jumps:3},[1,3,5],[2,4])],{requires:'while'});
level('Even or odd','Modulo','If n is even, walk 4 tiles. If it is odd, walk 6. Use the remainder operator % to decide.',
'if (n % 2 == 1) {\n    move(4);\n} else {\n    move(6);\n}','if (n % 2 == 0) {\n    move(4);\n} else {\n    move(6);\n}',
['An even number divides into pairs without a remainder.','Compare n % 2 with 0. This also works with negative numbers.'],
'The % operator returns the remainder. Every even number has remainder zero on division by two.',[route(4,{n:8}),route(6,{n:7}),route(6,{n:-3})],{requires:'mod'});
level('Double the distance','Methods','The game calls move(twice(pairs)). Complete the method so it returns twice the number of pairs.',
'static int twice(int pairs) {\n    return pairs;\n}','static int twice(int pairs) {\n    return pairs * 2;\n}',
['Each pair contains two tiles. Your method needs to return a number.','Try multiplying pairs by 2 in the return statement.'],
'The result of the method replaces the call twice(pairs). That number becomes the argument of move.',[route(6,{pairs:3}),route(4,{pairs:2}),route(8,{pairs:4})],{method:true});
level('Pick a stepping stone','Array index','Read the distance stored at index i of trail. The first element has index 0.',
'int steps = trail[0];\nmove(steps);','int steps = trail[i];\nmove(steps);',
['An array stores multiple values under one name. Square brackets choose a position.','Replace 0 inside the brackets with i.'],
'An index tells Java which element to read. The last valid index is trail.length − 1.',[route(5,{trail:[2,5,4],i:1}),route(7,{trail:[1,3,7],i:2})]);
level('Gather the pieces','Array sum','Add all the distances in trail. Make one move using the total.',
'int sum = 0;\nfor (int x : trail) {\n    sum = x;\n}\nmove(sum);','int sum = 0;\nfor (int x : trail) {\n    sum += x;\n}\nmove(sum);',
['The current code throws away the previous total on each pass.','Use sum += x; to add x to the running total.'],
'A running total uses one variable and visits each item once. Time O(n), extra space O(1).',[route(6,{trail:[2,1,3]}),route(5,{trail:[1,2,1,1]}),route(8,{trail:[8]})],{single:true});
level('Highest peak','Maximum','Find the largest value in trail and walk that many tiles. The array is never empty.',
'int best = trail[0];\nfor (int x : trail) {\n    if (x < best) best = x;\n}\nmove(best);','int best = trail[0];\nfor (int x : trail) {\n    if (x > best) best = x;\n}\nmove(best);',
['Only change best when a larger value appears.','Which comparison means that x is greater than best?'],
'After each comparison, best is the maximum of all the values seen so far. One scan takes O(n) time.',[route(7,{trail:[2,7,3]}),route(4,{trail:[4,1,3]}),route(6,{trail:[1,6]})]);
level('Find the key','Linear search','Find the first index of key in trail. Move to that index. A match is guaranteed.',
'int pos = 0;\nfor (int i=0; i<trail.length; i++) {\n    if (trail[i] == key) {\n        pos = i;\n        // Stop at the first match\n    }\n}\nmove(pos);','int pos = 0;\nfor (int i=0; i<trail.length; i++) {\n    if (trail[i] == key) {\n        pos = i;\n        break;\n    }\n}\nmove(pos);',
['The current loop can overwrite the first match with a later one.','Write break; immediately after pos = i; to leave the loop.'],
'Linear search checks items in order. The break statement exits the loop at the first match.',[route(3,{trail:[8,4,9,2,2,2],key:2}),route(5,{trail:[9,8,2,1,5,7],key:7})],{single:true});
level('Middle of the pack','Sorting','Find the median of an odd number of distances. Sort the array first and move by its middle value.',
'// Sort trail here\nint mid = trail.length / 2;\nmove(trail[mid]);','Arrays.sort(trail);\nint mid = trail.length / 2;\nmove(trail[mid]);',
['The middle value of an unsorted array may be too high or too low.','Place Arrays.sort(trail); before you read the middle value.'],
'Arrays.sort puts the distances in ascending order. With an odd length, integer division by 2 gives the middle index.',[route(6,{trail:[6,1,9]}),route(4,{trail:[8,3,2,4,6]})],{tools:['Arrays.sort(trail);']});
level('Best pair','Sliding window','Walk the largest sum of two neighboring values in trail. Check every adjacent pair.',
'int best = 0;\nfor (int i=1; i<trail.length; i++) {\n    int pair = trail[i];\n    best = Math.max(best, pair);\n}\nmove(best);','int best = 0;\nfor (int i=1; i<trail.length; i++) {\n    int pair = trail[i-1] + trail[i];\n    best = Math.max(best, pair);\n}\nmove(best);',
['Each pair ends at i. Its other value is one position earlier.','Compute trail[i-1] + trail[i] inside the loop.'],
'A window of width two visits each neighboring pair once. This takes O(n) time and O(1) extra space.',[route(7,{trail:[4,1,2,5]}),route(6,{trail:[5,1,1,1]}),route(5,{trail:[2,3]})]);
const data=[
 {paths:[[1,'pine',2,1],[2,'lake',5,2],[3,'pine',3,1],[4,'lake',1,3],[5,'pine',1,2]],guides:[[1,'Mira'],[2,'Pip'],[3,'Jo']]},
 {paths:[[1,'lake',4,3],[2,'pine',3,1],[3,'lake',2,1],[4,'pine',2,2],[5,'lake',3,3],[6,'lake',1,3]],guides:[[1,'Mira'],[2,'Pip'],[3,'Jo']]}
];
function sql(title,topic,task,start,answer,tips,why,goals){
 level(title,topic,task,start,answer,tips,why,goals.map((n,i)=>({...route(n),tables:data[i]})),{sql:true});
}
sql('Choose a path','WHERE','Return just the steps value for the path with id 2. Pip moves by the single number your query returns.',
'SELECT steps\nFROM paths\nWHERE id = 1;','SELECT steps\nFROM paths\nWHERE id = 2;',
['WHERE filters rows. Read the id column in the table.','Change the condition to id = 2.'],
'SELECT chooses the steps column. WHERE restricts the result to the route with the requested id.',[5,3]);
sql('Longest trail','ORDER BY','Return the highest steps value. Try ordering from largest to smallest and keeping only the first row.',
'SELECT steps FROM paths\nORDER BY steps ASC\nLIMIT 1;','SELECT steps FROM paths\nORDER BY steps DESC\nLIMIT 1;',
['Ascending order puts the smallest value first.','Replace ASC with DESC before LIMIT 1.'],
'DESC puts larger values first. LIMIT 1 returns a single row. MAX(steps) would also solve this.',[5,4]);
sql('Lake count','COUNT','Count the paths in the lake zone. Return one number.',
"SELECT COUNT(*) FROM paths\nWHERE zone = 'pine';","SELECT COUNT(*) FROM paths\nWHERE zone = 'lake';",
['COUNT(*) counts the rows that remain after filtering.',"Filter with WHERE zone = 'lake'."],
'COUNT(*) counts matching paths regardless of each path’s length.',[2,4]);
sql('Add the trails','SUM','Return the sum of steps for all paths in the pine zone.',
"SELECT COUNT(*) FROM paths\nWHERE zone = 'pine';","SELECT SUM(steps) FROM paths\nWHERE zone = 'pine';",
['Counting rows gives the number of paths. This mission needs their total length.','Use SUM(steps) in the SELECT list.'],
'SUM adds the values in one column, after WHERE selects the relevant paths.',[6,5]);
sql('Pip’s routes','JOIN','Join guides to paths. Return the sum of steps for the guide named Pip.',
"SELECT SUM(p.steps)\nFROM paths p\nJOIN guides g ON g.id = p.id\nWHERE g.name = 'Pip';","SELECT SUM(p.steps)\nFROM paths p\nJOIN guides g ON g.id = p.guide_id\nWHERE g.name = 'Pip';",
['A path has both its own id and a reference to a guide.','Match g.id with p.guide_id in the ON condition.'],
'The join associates each path with its guide. Filtering by name before summing counts exactly Pip’s paths.',[6,2]);
sql('Treasure summit','GROUP BY','Group the paths by guide. Return the largest total number of steps collected by any one guide.',
'SELECT SUM(steps) AS total\nFROM paths\nGROUP BY id\nORDER BY total DESC\nLIMIT 1;','SELECT SUM(steps) AS total\nFROM paths\nGROUP BY guide_id\nORDER BY total DESC\nLIMIT 1;',
['Each guide can lead more than one path. Grouping by the path id leaves one path per group.','Use GROUP BY guide_id, then sort the totals in descending order.'],
'Each group produces one sum. Sorting those sums and keeping the first gives the largest total.',[6,8]);
return {chapters,levels};
})();
