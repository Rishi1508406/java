'use strict';

const examples = {
  tree: {
    title: 'Binary tree',
    code: `class Main {
    static class Node {
        int value;
        Node left, right;

        Node(int value) {
            this.value = value;
        }
    }

    public static void main(String[] args) {
        Node root = new Node(10);
        root.left = new Node(5);
        root.right = new Node(20);
        root.left.left = new Node(3);
        root.left.right = new Node(7);
        inorder(root);
    }

    static void inorder(Node node) {
        if (node == null) return;
        inorder(node.left);
        System.out.print(node.value + " ");
        inorder(node.right);
    }
}`,
    tip: 'A left child appears on the left of its parent. Change 7 to 12 and check which value prints before 10.'
  },
  bubble: {
    title: 'Bubble sort',
    code: `import java.util.Arrays;

class Main {
    public static void main(String[] args) {
        int[] a = {5, 2, 4, 1};
        for (int pass = 0; pass < a.length - 1; pass++) {
            for (int j = 0; j < a.length - 1 - pass; j++) {
                if (a[j] > a[j + 1]) {
                    int temp = a[j];
                    a[j] = a[j + 1];
                    a[j + 1] = temp;
                }
            }
            System.out.println(Arrays.toString(a));
        }
    }
}`,
    tip: 'Watch temp during the swap. The last position is fixed after the first pass.'
  },
  list: {
    title: 'Reverse a linked list',
    code: `class Main {
    static class Node {
        int data;
        Node next;
        Node(int data) {
            this.data = data;
        }
    }

    public static void main(String[] args) {
        Node head = new Node(3);
        head.next = new Node(8);
        head.next.next = new Node(5);
        Node current = head;
        Node previous = null;
        while (current != null) {
            Node next = current.next;
            current.next = previous;
            previous = current;
            current = next;
        }
        head = previous;
        for (Node p = head; p != null; p = p.next) {
            System.out.print(p.data + " ");
        }
    }
}`,
    tip: 'The drawing follows head. Watch the head chain shrink, then see the reversed chain when head is reassigned.'
  },
  search: {
    title: 'Binary search',
    stdin: '11',
    code: `import java.util.Scanner;

class Main {
    public static void main(String[] args) {
        int[] a = {2, 4, 7, 9, 11, 15, 20};
        int target = new Scanner(System.in).nextInt();
        int low = 0;
        int high = a.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (a[mid] == target) {
                System.out.println(mid);
                return;
            }
            if (a[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        System.out.println(-1);
    }
}`,
    tip: 'Change the input to 8. Watch the search stop when low crosses high.'
  },
  factorial: {
    title: 'Recursive factorial',
    stdin: '4',
    code: `import java.util.Scanner;

class Main {
    static long factorial(int n) {
        if (n == 0) return 1;
        long smaller = factorial(n - 1);
        return n * smaller;
    }

    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        if (n >= 0 && n <= 20) {
            long result = factorial(n);
            System.out.println(result);
        } else {
            System.out.println("Choose 0 to 20");
        }
    }
}`,
    tip: 'Open the call stack. Each call waits for the next smaller factorial until n reaches 0.'
  },
  count: {
    title: 'Loops & counters',
    code: `class Main {
    public static void main(String[] args) {
        int[] scores = {82, 67, 91, 76, 58};
        int count = 0;
        for (int i = 0; i < scores.length; i++) {
            if (scores[i] >= 75) {
                count++;
            }
        }
        System.out.println(count);
    }
}`,
    tip: 'Predict how many scores reach 75. Check the same student scores in the SQL editor.'
  },
  objects: {
    title: 'Objects & references',
    code: `class Main {
    static class Student {
        String name;
        int score;

        Student(String name, int score) {
            this.name = name;
            this.score = score;
        }
    }

    public static void main(String[] args) {
        Student a = new Student("Dev", 68);
        Student b = a;
        b.score += 10;
        Student c = new Student("Asha", 85);
        System.out.println(a.score);
    }
}`,
    tip: 'a and b refer to one object. Predict a.score after b.score changes.'
  },
  bfs: {
    title: 'Graph · breadth-first search',
    code: `class Main {
    public static void main(String[] args) {
        int[][] graph = {
            {0, 1, 1, 0, 0},
            {1, 0, 0, 1, 1},
            {1, 0, 0, 0, 1},
            {0, 1, 0, 0, 0},
            {0, 1, 1, 0, 0}
        };
        boolean[] visited = new boolean[graph.length];
        int[] queue = new int[graph.length];
        int head = 0, tail = 0;
        queue[tail++] = 0;
        visited[0] = true;
        while (head < tail) {
            int u = queue[head++];
            System.out.print(u + " ");
            for (int v = 0; v < graph.length; v++) {
                if (graph[u][v] == 1 && !visited[v]) {
                    visited[v] = true;
                    queue[tail++] = v;
                }
            }
        }
    }
}`,
    tip: 'The queue stores vertices waiting for a turn. The active range starts at head and ends just before tail.'
  },
  dfs: {
    title: 'Graph · depth-first search',
    code: `class Main {
    static void visit(int[][] graph, boolean[] visited, int u) {
        visited[u] = true;
        System.out.print(u + " ");
        for (int v = 0; v < graph.length; v++) {
            if (graph[u][v] == 1 && !visited[v]) {
                visit(graph, visited, v);
            }
        }
    }

    public static void main(String[] args) {
        int[][] graph = {
            {0, 1, 1, 0, 0},
            {1, 0, 0, 1, 1},
            {1, 0, 0, 0, 1},
            {0, 1, 0, 0, 0},
            {0, 1, 1, 0, 0}
        };
        boolean[] visited = new boolean[graph.length];
        visit(graph, visited, 0);
    }
}`,
    tip: 'Compare this visit order with BFS on the same graph. Open Stack to see each suspended call.'
  },
  filter: {
    title: 'Student scores',
    sql: true,
    code: `SELECT name, score
FROM students
WHERE score >= 75
ORDER BY score DESC;`,
    tip: 'Change the threshold and inspect the rows before and after WHERE.'
  },
  grouped: {
    title: 'Department averages',
    sql: true,
    code: `SELECT d.title, COUNT(*) AS total,
       ROUND(AVG(s.score), 1) AS average
FROM students AS s
JOIN departments AS d ON d.code = s.dept
GROUP BY d.title
HAVING COUNT(*) >= 2
ORDER BY average DESC;`,
    tip: 'Change the minimum count to 3. See which group survives HAVING.'
  },
  books: {
    title: 'Library loans',
    sql: true,
    code: `SELECT b.title, COUNT(l.book_id) AS loans
FROM books AS b
LEFT JOIN loans AS l ON b.id = l.book_id
GROUP BY b.id, b.title
ORDER BY loans DESC, b.title;`,
    tip: 'Replace LEFT JOIN with INNER JOIN. What happens to books with zero loans?'
  },
  ranking: {
    title: 'Rank within a group',
    sql: true,
    code: `SELECT dept, name, score,
       DENSE_RANK() OVER (
           PARTITION BY dept
           ORDER BY score DESC
       ) AS position
FROM students
ORDER BY dept, position;`,
    tip: 'Each department gets its own ranking. Remove PARTITION BY dept to rank the whole class.'
  }
};
if (typeof module !== 'undefined') module.exports = examples;
