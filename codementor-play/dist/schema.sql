
CREATE TABLE students(name TEXT, dept TEXT, score INTEGER);
INSERT INTO students VALUES
  ('Asha','CS',82), ('Dev','IT',67), ('Kiran','CS',91),
  ('Meera','IT',76), ('Ravi','CS',58);
CREATE TABLE departments(code TEXT, title TEXT);
INSERT INTO departments VALUES
  ('CS','Computer Science'), ('IT','Information Technology');
CREATE TABLE books(id INTEGER PRIMARY KEY, title TEXT);
INSERT INTO books VALUES (1,'Java Basics'), (2,'Database Design'), (3,'Algorithms'), (4,'Networks');
CREATE TABLE loans(book_id INTEGER, student TEXT, returned INTEGER);
INSERT INTO loans VALUES (1,'Asha',1),(2,'Dev',0),(1,'Kiran',0),(3,'Meera',1),(1,'Dev',1);
CREATE TABLE teams(id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO teams VALUES (1,'Engineering'), (2,'Product'), (3,'Support'), (4,'Finance');
CREATE TABLE employees(id INTEGER PRIMARY KEY, name TEXT, team_id INTEGER REFERENCES teams(id), salary INTEGER, hired TEXT);
INSERT INTO employees VALUES
    (1,'Anika',1,92000,'2022-05-10'),(2,'Kabir',1,82000,'2024-06-12'),
    (3,'Diya',1,92000,'2022-04-14'),(4,'Neil',2,71000,'2025-01-11'),
    (5,'Sara',2,65000,'2025-03-17'),(6,'Jaya',3,55000,'2025-04-01'),
    (7,'Aarav',3,61000,'2022-09-23'),(8,'Arjun',1,74000,'2025-08-04');
CREATE TABLE customers(id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES (1,'Uma','Tirupati'),(2,'Ali','Bengaluru'),(3,'Ria','Chennai'),(4,'Kavya','Pune');
CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), amount INTEGER, status TEXT, ordered TEXT);
INSERT INTO orders VALUES
    (101,1,1200,'paid','2026-07-02'),(102,1,900,'cancelled','2026-07-05'),
    (103,2,1500,'paid','2026-08-02'),(104,1,400,'paid','2026-08-06'),
    (105,3,700,'paid','2026-08-08'),(106,2,600,'paid','2026-08-11');
CREATE TABLE accounts(id INTEGER PRIMARY KEY, owner TEXT, opening_balance INTEGER);
INSERT INTO accounts VALUES (1,'Ira',1000),(2,'Ravi',2000),(3,'Kim',100);
CREATE TABLE transactions(id INTEGER PRIMARY KEY, account_id INTEGER REFERENCES accounts(id), delta INTEGER, posted TEXT);
INSERT INTO transactions VALUES
    (1,1,700,'2026-10-05'),(2,2,-100,'2026-10-06'),(3,1,-350,'2026-10-07'),
    (4,2,300,'2026-10-07'),(5,2,-75,'2026-10-12');
