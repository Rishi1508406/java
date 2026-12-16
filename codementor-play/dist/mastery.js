'use strict';

const advancedLessons = {
  streams: {
    area:'Java',title:'Java Streams',subtitle:'Filter, transform and collect',
    concept:'A stream is a pipeline over a source. Intermediate operations are lazy. The terminal operation toList() asks for the result. For each score, filter first decides whether map should run.',
    code:`import java.util.List;

class Main {
    public static void main(String[] args) {
        List<Integer> marks = List.of(45, 82, 61, 90);
        List<Integer> result = marks.stream()
            .filter(score -> {
                boolean keep = score >= 60;
                return keep;
            })
            .map(score -> {
                int bonus = score + 5;
                return bonus;
            })
            .toList();
        System.out.println(result);
    }
}`,
    tip:'Try a threshold of 80. Watch keep for each score, then predict the new list.',
    quiz:['Which score skips map at the original threshold?',['45','61','82'],0,'45 is below 60, so the filter rejects it.'],
    answer:'The original result is [87, 66, 95]. At 80 it becomes [87, 95]. The source list keeps its four original values.'
  },
  objects:{
    area:'Java',title:'OOP & references',subtitle:'What does an assignment copy?',
    concept:'A class defines the fields and behavior of its objects. An object variable holds a reference. Assigning a to b copies the reference, so both variables can reach the same object.',
    quiz:['How many Student objects are created in the example?',['One','Two','Three'],1,'There are two calls to new Student. The assignment to b reuses the first object.'],
    answer:'a.score becomes 78. Replace b = a with b = new Student("Dev", 68) to give b its own fields.'
  },
  collections:{
    area:'Java',title:'Collections internals',subtitle:'How a hash table groups keys',
    concept:'A HashMap uses hashes to narrow a search to a bucket, then compares keys for equality. This small table models separate chaining with four lists. Real HashMap also spreads hashes, resizes, and can convert crowded buckets into trees.',
    code:`import java.util.*;

class Main {
    public static void main(String[] args) {
        List<List<Integer>> table = new ArrayList<>();
        for (int i=0; i<4; i++) table.add(new ArrayList<>());
        int[] keys = {2, 6, 3, 10, 2};
        int[] sizes = new int[4];
        for (int key : keys) {
            int bucket = Math.floorMod(key, 4);
            List<Integer> chain = table.get(bucket);
            if (!chain.contains(key)) {
                chain.add(key);
                sizes[bucket]++;
            }
        }
        System.out.println(table);
    }
}`,
    tip:'Change 10 to 11. Follow the sizes array to see which chain grows.',
    quiz:['Why do 2 and 6 share a bucket here?',['Same key','Same remainder modulo 4','Same index in keys'],1,'2 and 6 both leave remainder 2. Equality still distinguishes them.'],
    answer:'The original table is [[], [], [2, 6, 10], [3]]. The repeated 2 leaves the sizes unchanged.'
  },
  threads:{
    area:'Java',title:'Multithreading',subtitle:'Shared state and join',
    concept:'Two workers share a counter. AtomicInteger makes each increment atomic. join() makes the main thread wait for the worker to finish. The player follows main, so observe the completed total in Output.',
    code:`import java.util.concurrent.atomic.AtomicInteger;

class Main {
    public static void main(String[] args) throws Exception {
        AtomicInteger total = new AtomicInteger();
        Runnable work = () -> {
            for (int i=0; i<1000; i++) total.incrementAndGet();
        };
        Thread a = new Thread(work);
        Thread b = new Thread(work);
        a.start();
        b.start();
        a.join();
        b.join();
        int count = total.get();
        System.out.println(count);
    }
}`,
    tip:'Change each worker to 500 increments. Which line guarantees the second worker has finished?',
    quiz:['What makes each increment atomic?',['start()','join()','incrementAndGet()'],2,'join waits for completion. AtomicInteger protects the individual update.'],
    answer:'The original total is 2000. Changing 1000 to 500 gives 1000. The order of individual worker updates may vary.'
  },
  memory:{
    area:'Java',title:'JVM memory',subtitle:'Stack frames and the heap',
    concept:'A method call has its own stack frame. An array is a heap object. A parameter receives a copy of the array reference. It can change an element, while assigning a different array to the parameter only changes the local copy.',
    code:`class Main {
    static void change(int[] a) {
        a[0] = 8;
        a = new int[]{99};
        a[0] = 21;
    }

    public static void main(String[] args) {
        int[] numbers = {3};
        change(numbers);
        System.out.println(numbers[0]);
    }
}`,
    tip:'Open Stack inside change. Compare a[0] right before return with numbers[0] back in main.',
    quiz:['What prints in main?',['3','8','21'],1,'The first assignment updates the shared array. The later assignments affect another object.'],
    answer:'The original heap object still holds 8. After change returns, the second array is eligible for collection if no reference to it survives.'
  },
  window:{
    area:'DSA',title:'Sliding window',subtitle:'Maximum sum of k consecutive values',
    concept:'Keep a running sum for a fixed-size window. Add the new value on the right and remove the old value on the left. Compare with best only when the window is full. Each value enters once and leaves at most once, giving O(n) time and O(1) extra space.',
    code:`class Main {
    public static void main(String[] args) {
        int[] a = {2, 1, 5, 1, 3, 2};
        int k = 3;
        int left = 0, sum = 0;
        int best = Integer.MIN_VALUE;
        for (int right = 0; right < a.length; right++) {
            sum += a[right];
            if (right - left + 1 > k) {
                sum -= a[left];
                left++;
            }
            if (right - left + 1 == k) {
                best = Math.max(best, sum);
            }
        }
        System.out.println(best);
    }
}`,
    tip:'Move left and right through the array. Then change k from 3 to 2 and compare the best sums.',
    quiz:['After [2, 1, 5], which full window comes next?',['[1, 5, 1]','[5, 1, 3]','[1, 5]'],0,'Remove 2 and add the next 1. The width remains three.'],
    answer:'The four full sums are 8, 7, 9 and 6. With k = 2 the maximum is 6. Initialize best below every possible sum to handle negative values.'
  },
  hr:{
    area:'SQL',title:'Joins & window functions',subtitle:'Rank salaries within each team',
    concept:'Match each employee to a team using team_id. DENSE_RANK calculates a position within each partition, preserving one result per employee. The final ORDER BY controls display order. Equal salaries receive equal rank.',
    sql:true,code:`SELECT t.name AS team, e.name, e.salary,
       DENSE_RANK() OVER (
           PARTITION BY t.id
           ORDER BY e.salary DESC
       ) AS rank_in_team
FROM employees e
JOIN teams t ON e.team_id = t.id
ORDER BY team, rank_in_team, e.name;`,
    tip:'In the result, compare Anika, Diya and Kabir. Replace DENSE_RANK with RANK and run again.',
    quiz:['Two engineers tie for first. What is the next DENSE_RANK?',['1','2','3'],1,'Dense ranks skip no position after a tie. RANK would give the next salary rank 3.'],
    answer:'Anika and Diya both earn 92000 and rank first. Kabir ranks second. The join omits Finance because it has no employees.'
  },
  revenue:{
    area:'SQL',title:'E-commerce revenue',subtitle:'Include customers with zero sales',
    sql:true,code:`SELECT c.name, COALESCE(SUM(o.amount), 0) AS spend
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.id, c.name
ORDER BY spend DESC, c.name;`,
    concept:'Filtering paid orders in ON allows customers with no matching orders to survive. SUM on an empty match returns NULL, which COALESCE turns into zero.',
    tip:'Move the paid test into WHERE. Check whether Kavya still appears.',
    quiz:['Which function replaces a missing total with zero?',['AVG','COUNT','COALESCE'],2,'COALESCE returns its first non-null argument.'],
    answer:'Spend is Ali 2100, Uma 1600, Ria 700 and Kavya 0. A WHERE filter on paid orders removes Kavya.'
  },
  bank:{
    area:'SQL',title:'Banking balances',subtitle:'A running sum per account',sql:true,
    code:`SELECT a.owner, t.posted, t.delta,
       a.opening_balance + SUM(t.delta) OVER (
           PARTITION BY a.id ORDER BY t.posted, t.id
           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS balance
FROM accounts a
JOIN transactions t ON t.account_id = a.id
ORDER BY a.id, t.posted, t.id;`,
    concept:'A window ordered by date and transaction ID accumulates deposits and withdrawals separately per account. The unique ID breaks ties on the same date.',
    tip:'Change the inner ORDER BY to descending. Predict which transaction contributes first.',
    quiz:['What restarts the running total for each account?',['PARTITION BY a.id','ORDER BY t.id','JOIN'],0,'PARTITION BY defines independent groups for the window function.'],
    answer:'Ira ends at 1350 and Ravi at 2125. Kim has no transaction row in the inner join.'
  }
};
for (const [key,lessonData] of Object.entries(advancedLessons)) {
  examples[key]={...examples[key],...lessonData};
}
if(typeof module!=='undefined') module.exports=advancedLessons;
