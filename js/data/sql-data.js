window.L3D = window.L3D || {};
(function() {
  "use strict";

/* ------------------------------------------------------------------ */
/* Sample database (from SQL from Zero, chapter 3)                      */
/* ------------------------------------------------------------------ */
const SEED = `PRAGMA foreign_keys = ON;
CREATE TABLE departments (
  dept_id   INT PRIMARY KEY,
  dept_name VARCHAR(50) NOT NULL
);
CREATE TABLE employees (
  emp_id     INT PRIMARY KEY,
  name       VARCHAR(50) NOT NULL,
  dept_id    INT REFERENCES departments(dept_id),
  manager_id INT,
  salary     INT,
  hire_date  DATE,
  email      VARCHAR(100)
);
CREATE TABLE orders (
  order_id   INT PRIMARY KEY,
  emp_id     INT REFERENCES employees(emp_id),
  amount     DECIMAL(10,2),
  order_date DATE,
  status     VARCHAR(20)
);
INSERT INTO departments (dept_id, dept_name) VALUES
  (10, 'Sales'), (20, 'Engineering'), (30, 'HR'), (40, 'Marketing');
INSERT INTO employees (emp_id, name, dept_id, manager_id, salary, hire_date, email) VALUES
  (1, 'Asha', 20, NULL, 120000, '2019-03-01', 'asha@co.com'),
  (2, 'Ravi', 20, 1, 85000, '2021-06-15', 'ravi@co.com'),
  (3, 'Meena', 10, 1, 70000, '2020-01-10', NULL),
  (4, 'John', 10, 3, 55000, '2023-09-01', 'john@co.com'),
  (5, 'Priya', NULL, 1, 60000, '2024-02-20', 'priya@co.com'),
  (6, 'Karthik', 30, 1, NULL, '2022-11-05', 'karthik@co.com');
INSERT INTO orders (order_id, emp_id, amount, order_date, status) VALUES
  (101, 3, 500.00, '2026-01-05', 'shipped'),
  (102, 3, 250.00, '2026-01-20', 'cancelled'),
  (103, 4, 900.00, '2026-02-02', 'shipped'),
  (104, 4, NULL, '2026-02-10', 'pending'),
  (105, 2, 300.00, '2026-03-01', 'shipped');`;

const BIG_ORDERS = `-- Builds a 200,000-row test table (takes a few seconds)
DROP TABLE IF EXISTS big_orders;
CREATE TABLE big_orders (
  order_id   INTEGER PRIMARY KEY,
  emp_id     INT,
  amount     DECIMAL(10,2),
  order_date DATE,
  status     VARCHAR(20)
);
INSERT INTO big_orders
WITH RECURSIVE seq(n) AS (
  SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < 200000
)
SELECT n,
       1 + abs(random()) % 5000,
       round(abs(random()) % 100000 / 100.0, 2),
       date('2026-10-01', '-' || (abs(random()) % 1825) || ' days'),
       CASE abs(random()) % 10 WHEN 0 THEN 'cancelled'
                               WHEN 1 THEN 'pending'
                               ELSE 'shipped' END
FROM seq;
SELECT COUNT(*) AS rows_created FROM big_orders;`;

/* ------------------------------------------------------------------ */
/* Lessons. ex.run === false means "dialect only, not runnable here".   */
/* ------------------------------------------------------------------ */
const SEED_CREATE = SEED.slice(SEED.indexOf('CREATE TABLE'), SEED.indexOf('INSERT INTO')).trim();
const SEED_INSERT = SEED.slice(SEED.indexOf('INSERT INTO')).trim();

/* Tutorial Workbook dataset (SQL in Depth: Tutorial Workbook, appendix A) */
const WB_SEED = `PRAGMA foreign_keys = ON;
DROP TABLE IF EXISTS salary_audit;
DROP TABLE IF EXISTS orders_archive;
DROP TABLE IF EXISTS staging_orders;
DROP TABLE IF EXISTS staging_employees;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id   INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL
);
CREATE TABLE employees (
  emp_id     INT PRIMARY KEY,
  name       VARCHAR(30) NOT NULL,
  dept_id    INT,
  manager_id INT,
  salary     INT,
  hire_date  DATE,
  email      VARCHAR(50),
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id),
  FOREIGN KEY (manager_id) REFERENCES employees(emp_id)
);
CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  name        VARCHAR(30) NOT NULL,
  city        VARCHAR(30),
  state       VARCHAR(2),
  segment     VARCHAR(10),
  phone       VARCHAR(20)
);
CREATE TABLE orders (
  order_id    INT PRIMARY KEY,
  customer_id INT,
  emp_id      INT,
  amount      DECIMAL(10,2),
  order_date  DATE,
  status      VARCHAR(10),
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (emp_id) REFERENCES employees(emp_id)
);
CREATE TABLE staging_employees (
  emp_id INT, name VARCHAR(30), dept_id INT, manager_id INT, salary INT, loaded_at INT
);
CREATE TABLE staging_orders (
  order_id INT PRIMARY KEY, status VARCHAR(10)
);
CREATE TABLE orders_archive (
  order_id INT PRIMARY KEY, customer_id INT, emp_id INT,
  amount DECIMAL(10,2), order_date DATE, status VARCHAR(10)
);
CREATE TABLE salary_audit (
  emp_id INT, old_salary INT, new_salary INT, changed_at TIMESTAMP
);

INSERT INTO departments (dept_id, dept_name) VALUES
  (10, 'Sales'), (20, 'Engineering'), (30, 'HR'), (40, 'Marketing'),
  (50, 'Finance'), (60, 'Support'), (70, 'Legal'), (80, 'Operations');
INSERT INTO employees (emp_id, name, dept_id, manager_id, salary, hire_date, email) VALUES
  (1, 'Asha', 20, NULL, 150000, '2015-04-01', 'asha@co.com'),
  (2, 'Ravi', 20, 1, 95000, '2018-06-15', 'ravi@co.com'),
  (3, 'Meena', 10, 1, 90000, '2017-01-10', NULL),
  (4, 'John', 10, 3, 60000, '2021-09-01', 'john@co.com'),
  (5, 'Priya', NULL, 1, 65000, '2023-02-20', 'priya@co.com'),
  (6, 'Karthik', 30, 1, NULL, '2022-11-05', 'karthik@co.com'),
  (7, 'Lena', 20, 2, 80000, '2019-03-11', 'lena@co.com'),
  (8, 'Arjun', 20, 2, 80000, '2020-07-01', 'arjun@co.com'),
  (9, 'Sara', 20, 7, 70000, '2022-01-17', 'sara@co.com'),
  (10, 'David', 10, 3, 60000, '2022-05-23', 'david@co.com'),
  (11, 'Fatima', 10, 4, 52000, '2024-03-04', 'fatima@co.com'),
  (12, 'Vikram', 50, 1, 88000, '2016-08-22', 'vikram@co.com'),
  (13, 'Nisha', 50, 12, 64000, '2021-10-12', 'nisha@co.com'),
  (14, 'Omar', 60, 1, 58000, '2020-02-14', 'omar@co.com'),
  (15, 'Grace', 60, 14, 45000, '2025-01-06', 'grace@co.com');
INSERT INTO customers (customer_id, name, city, state, segment, phone) VALUES
  (201, 'Acme Corp', 'Chennai', 'TN', 'Premium', '9840011111'),
  (202, 'Bright Ltd', 'Coimbatore', 'TN', 'Standard', '9840022222'),
  (203, 'Cobalt Inc', 'Chennai', 'TN', 'Standard', '9840033333'),
  (204, 'Delta Foods', 'Bengaluru', 'KA', 'Premium', '9840044444'),
  (205, 'Evergreen', 'Mysuru', 'KA', 'Standard', '9840055555'),
  (206, 'Futura', 'Mumbai', 'MH', 'Premium', '+91-22-5550123'),
  (207, 'Globex', 'Pune', 'MH', 'Standard', '9840077777'),
  (208, 'Helix', 'Chennai', 'TN', 'Standard', '9840088888'),
  (209, 'Indigo', 'Madurai', 'TN', 'Standard', '9840099999'),
  (210, 'Juniper', 'Bengaluru', 'KA', 'Premium', '9840010101'),
  (211, 'Kappa', 'Mumbai', 'MH', 'Standard', '9840012121'),
  (212, 'Lumen', 'Pune', 'MH', 'Standard', '9840013131');
INSERT INTO orders (order_id, customer_id, emp_id, amount, order_date, status) VALUES
  (1001, 201, 3, 500.00, '2026-01-05', 'shipped'),
  (1002, 201, 4, 250.00, '2026-01-05', 'cancelled'),
  (1003, 202, 4, 900.00, '2026-01-12', 'shipped'),
  (1004, 201, 10, NULL, '2026-01-20', 'pending'),
  (1005, 203, 3, 300.00, '2026-02-02', 'shipped'),
  (1006, 201, 10, 750.00, '2026-02-02', 'shipped'),
  (1007, 204, 11, 120.00, '2026-02-10', 'shipped'),
  (1008, 201, 4, 640.00, '2026-02-18', 'shipped'),
  (1009, 205, 3, 410.00, '2026-03-01', 'cancelled'),
  (1010, 201, 11, 220.00, '2026-03-03', 'shipped'),
  (1011, 206, 10, 980.00, '2026-03-09', 'shipped'),
  (1012, 201, 3, 330.00, '2026-03-15', 'pending'),
  (1013, 207, 4, 150.00, '2026-03-21', 'shipped'),
  (1014, 201, 2, 870.00, '2026-03-28', 'shipped'),
  (1015, 208, 10, 460.00, '2026-04-02', 'shipped');
INSERT INTO staging_employees (emp_id, name, dept_id, manager_id, salary, loaded_at) VALUES
  (7, 'Lena', 20, 2, 84000, 1),
  (9, 'Sara', 20, 7, 70000, 1),
  (16, 'Hana', 50, 12, 61000, 1),
  (17, 'Ibrahim', 60, 14, 47000, 1),
  (16, 'Hana', 50, 12, 62000, 2);
INSERT INTO staging_orders (order_id, status) VALUES
  (1004, 'shipped'), (1012, 'shipped'), (1002, 'refunded');`;

const SEEDS = { guide: SEED, workbook: WB_SEED };
const DB_NAMES = { guide: 'Guide database', workbook: 'Workbook database' };

const WORKBOOK = { id: 'workbook', name: 'Tutorial Workbook', level: 'Workbook', data: 'workbook', parts: [
 { name: 'The dataset', topics: [
  { id: 'wb-dataset', title: '0. The tutorial dataset',
    plain: 'The workbook has its own, larger dataset: 8 departments, 15 employees in a four-level hierarchy, 12 customers and 15 orders, plus small staging tables. When you open a workbook topic, the console switches to this <b>Workbook database</b> automatically.',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Table</th><th>Rows</th><th>What it holds</th></tr>
<tr><td>departments</td><td class="num">8</td><td>10 Sales … 80 Operations; 40, 70 and 80 have no staff</td></tr>
<tr><td>employees</td><td class="num">15</td><td>Asha at the top, then managers, staff and two more levels</td></tr>
<tr><td>customers</td><td class="num">12</td><td>city, state, segment (Premium / Standard), phone</td></tr>
<tr><td>orders</td><td class="num">15</td><td>each order has a customer and the employee who took it</td></tr>
<tr><td>staging_employees</td><td class="num">5</td><td>incoming records for upserts; employee 16 appears twice</td></tr>
<tr><td>staging_orders</td><td class="num">3</td><td>new statuses for the bulk-update chapter</td></tr>
<tr><td>orders_archive, salary_audit</td><td class="num">0</td><td>start empty; filled in chapters 6 and 9</td></tr></table></div>
<h2>Rows to remember</h2><div class="tbl-wrap"><table class="t"><tr><th>Row(s)</th><th>What is special</th><th>Used in</th></tr>
<tr><td>departments 40, 70, 80</td><td>no employees</td><td>anti-joins, NOT IN trap</td></tr>
<tr><td>employee 5, Priya</td><td>no department (NULL)</td><td>NOT IN trap, NULL groups</td></tr>
<tr><td>employee 6, Karthik</td><td>salary is NULL</td><td>aggregates, triggers</td></tr>
<tr><td>Lena and Arjun; John and David</td><td>same salary in one department</td><td>ranking ties</td></tr>
<tr><td>customer 201, Acme Corp</td><td>owns 8 of the 15 orders</td><td>data skew, parameter sniffing</td></tr>
<tr><td>customers 209 to 212</td><td>no orders</td><td>anti-joins</td></tr>
<tr><td>orders 1001/1002, 1005/1006</td><td>two orders on the same date</td><td>window frame ties</td></tr>
<tr><td>order 1004</td><td>amount is NULL</td><td>NULLs in SUM and LAG</td></tr>
<tr><td>customer 206</td><td>phone '+91-22-5550123'</td><td>implicit conversion</td></tr>
<tr><td>staging employee 16</td><td>appears twice</td><td>duplicate keys in upserts</td></tr></table></div>`,
    tips: ['Several chapters change data. Most examples here end with ROLLBACK so you can run them again. If your data drifts, press <b>Reset database</b> or run the setup script below.'],
    examples: [
      { t: 'The setup script: build the whole workbook database', sql: WB_SEED.replace('PRAGMA foreign_keys = ON;\n', '') + '\n\nSELECT (SELECT COUNT(*) FROM employees) AS employees,\n       (SELECT COUNT(*) FROM customers) AS customers,\n       (SELECT COUNT(*) FROM orders) AS orders;', expect: '15 employees, 12 customers, 15 orders.' },
      { t: 'Look at the core tables', sql: 'SELECT * FROM departments;\nSELECT * FROM employees;\nSELECT * FROM customers;\nSELECT * FROM orders;' },
      { t: 'The staging tables', sql: 'SELECT * FROM staging_employees;\nSELECT * FROM staging_orders;' }
    ],
    dialects: [
      { db: 'SQL Server', code: '-- Same script, except:\n--   salary_audit.changed_at is DATETIME2 (TIMESTAMP means a row version there)\n--   DROP TABLE IF EXISTS needs SQL Server 2016 or later' },
      { db: 'Oracle', code: "-- VARCHAR2 instead of VARCHAR, DATE '2026-01-05' literals,\n-- and one INSERT per row (multi-row VALUES needs Oracle 23ai)\nALTER SESSION SET NLS_DATE_FORMAT = 'YYYY-MM-DD';\nINSERT INTO departments (dept_id, dept_name) VALUES (10, 'Sales');\nINSERT INTO departments (dept_id, dept_name) VALUES (20, 'Engineering');\n-- ...\nCOMMIT;" }
    ] }
 ]},
 { name: 'Advanced querying', topics: [
  { id: 'wb-subq', title: '1. Subqueries in depth',
    body: `<h2>Rows to watch</h2><ul><li>Sales averages 65,500 and Engineering 95,000, so "above my department's average" differs from "above the company average".</li>
<li>Ravi earns exactly 95,000, the Engineering average: a boundary case for <code>&gt;</code>.</li><li>Acme Corp (201) has 8 orders, so joining customers to orders repeats Acme 8 times.</li>
<li>Priya's dept_id is NULL, which breaks NOT IN. Departments 40, 70 and 80 have no employees.</li></ul>`,
    examples: [
      { t: '1.1 Derived table: above own department average', sql: 'SELECT e.name, e.dept_id, e.salary, d.avg_salary\nFROM employees e\nJOIN (SELECT dept_id, AVG(salary) AS avg_salary\n      FROM employees\n      GROUP BY dept_id) d\n  ON d.dept_id = e.dept_id\nWHERE e.salary > d.avg_salary\nORDER BY e.dept_id, e.salary DESC;', expect: 'Meena, Asha, Vikram, Omar. Ravi equals his average, so <code>&gt;</code> leaves him out.' },
      { t: '1.2 The same question as a correlated subquery', sql: 'SELECT e.name, e.dept_id, e.salary\nFROM employees e\nWHERE e.salary > (SELECT AVG(e2.salary)\n                  FROM employees e2\n                  WHERE e2.dept_id = e.dept_id)\nORDER BY e.dept_id, e.salary DESC;' },
      { t: '1.3 EXISTS vs JOIN: customers who have ordered', sql: '-- EXISTS: each customer once (8 rows)\nSELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (SELECT 1 FROM orders o\n              WHERE o.customer_id = c.customer_id)\nORDER BY c.customer_id;\n\n-- JOIN: one row per order (15 rows)\nSELECT c.customer_id, c.name\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nORDER BY c.customer_id;', expect: 'The join returns 15 rows: Acme appears 8 times.' },
      { t: '1.4 Anti-join, and the NOT IN trap', sql: '-- correct: Marketing, Legal, Operations\nSELECT d.dept_id, d.dept_name\nFROM departments d\nWHERE NOT EXISTS (SELECT 1 FROM employees e\n                  WHERE e.dept_id = d.dept_id)\nORDER BY d.dept_id;\n\n-- the trap: no rows at all\nSELECT d.dept_id, d.dept_name\nFROM departments d\nWHERE d.dept_id NOT IN (SELECT dept_id FROM employees)\nORDER BY d.dept_id;' },
      { t: '1.5 A subquery in the SELECT list', sql: 'SELECT e.emp_id, e.name,\n       (SELECT COUNT(*) FROM orders o\n        WHERE o.emp_id = e.emp_id) AS order_count\nFROM employees e\nWHERE e.dept_id = 10 OR e.emp_id = 2\nORDER BY e.emp_id;' }
    ],
    warn: ['If the question is "which customers", use EXISTS or IN. Adding DISTINCT to a join hides the repeats but still builds all 15 rows first.', 'NOT IN returns nothing when the subquery holds a NULL. Use NOT EXISTS, or add <code>WHERE dept_id IS NOT NULL</code> inside the subquery.'],
    tips: ['On 20 million rows a SELECT-list subquery may run once per output row. Aggregate once and LEFT JOIN instead.'] },
  { id: 'wb-cte', title: '2. Common table expressions (CTEs)',
    body: '<h2>Rows to watch</h2><ul><li>Meena, John and David each took 4 orders, so joining employees to orders repeats their salaries.</li><li>The manager chain is four levels deep: Fatima → John → Meena → Asha.</li></ul>',
    examples: [
      { t: '2.1 Chaining steps: departments above the company average', sql: 'WITH dept_avg AS (\n  SELECT dept_id, AVG(salary) AS avg_salary\n  FROM employees\n  WHERE dept_id IS NOT NULL\n  GROUP BY dept_id\n),\ncompany AS (\n  SELECT AVG(salary) AS company_avg FROM employees\n)\nSELECT d.dept_name, a.avg_salary, c.company_avg\nFROM dept_avg a\nJOIN departments d ON d.dept_id = a.dept_id\nCROSS JOIN company c\nWHERE a.avg_salary > c.company_avg\nORDER BY a.avg_salary DESC;', expect: 'Engineering 95000 and Finance 76000, against 75500.' },
      { t: '2.2 The fan-out trap', sql: 'SELECT SUM(e.salary) AS total_salary\nFROM employees e\nJOIN orders o ON o.emp_id = e.emp_id;\n\nSELECT e.name, e.salary, COUNT(*) AS times_repeated\nFROM employees e\nJOIN orders o ON o.emp_id = e.emp_id\nGROUP BY e.name, e.salary\nORDER BY e.name;', expect: '1039000, because each salary is added once per order.' },
      { t: '2.2 The fix: one row per employee first', sql: 'WITH order_counts AS (\n  SELECT emp_id, COUNT(*) AS orders_taken\n  FROM orders\n  GROUP BY emp_id\n)\nSELECT SUM(e.salary) AS total_salary\nFROM employees e\nJOIN order_counts oc ON oc.emp_id = e.emp_id;', expect: '357000.' },
      { t: '2.3 Recursive CTE: the full organisation chart', sql: "WITH RECURSIVE org (emp_id, name, lvl, path) AS (\n  SELECT emp_id, name, 1, CAST(name AS VARCHAR(200))\n  FROM employees\n  WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.emp_id, e.name, o.lvl + 1,\n         CAST(o.path || ' > ' || e.name AS VARCHAR(200))\n  FROM employees e\n  JOIN org o ON e.manager_id = o.emp_id\n)\nSELECT name, lvl, path FROM org ORDER BY path;" }
    ],
    dialects: [
      { db: 'PostgreSQL', code: "WITH RECURSIVE org (emp_id, name, lvl, path) AS (\n  SELECT emp_id, name, 1, CAST(name AS VARCHAR(200))\n  FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.emp_id, e.name, o.lvl + 1,\n         CAST(o.path || ' > ' || e.name AS VARCHAR(200))\n  FROM employees e JOIN org o ON e.manager_id = o.emp_id\n)\nSELECT name, lvl, path FROM org ORDER BY path;" },
      { db: 'MySQL', code: "WITH RECURSIVE org (emp_id, name, lvl, path) AS (\n  SELECT emp_id, name, 1, CAST(name AS CHAR(200))\n  FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.emp_id, e.name, o.lvl + 1,\n         CONCAT(o.path, ' > ', e.name)\n  FROM employees e JOIN org o ON e.manager_id = o.emp_id\n)\nSELECT name, lvl, path FROM org ORDER BY path;" },
      { db: 'SQL Server', code: "WITH org (emp_id, name, lvl, path) AS (\n  SELECT emp_id, name, 1, CAST(name AS VARCHAR(200))\n  FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.emp_id, e.name, o.lvl + 1,\n         CAST(o.path + ' > ' + e.name AS VARCHAR(200))\n  FROM employees e JOIN org o ON e.manager_id = o.emp_id\n)\nSELECT name, lvl, path FROM org ORDER BY path;" },
      { db: 'Oracle', code: "WITH org (emp_id, name, lvl, path) AS (\n  SELECT emp_id, name, 1, CAST(name AS VARCHAR2(200))\n  FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.emp_id, e.name, o.lvl + 1,\n         CAST(o.path || ' > ' || e.name AS VARCHAR2(200))\n  FROM employees e JOIN org o ON e.manager_id = o.emp_id\n)\nSELECT name, lvl, path FROM org ORDER BY path;" }
    ],
    warn: ['The CAST matters. A recursive CTE takes its column types from the anchor query. Without the CAST the path is only as wide as the longest single name: PostgreSQL and SQL Server raise a type error, MySQL fails with "Data too long".'] },
  { id: 'wb-window', title: '3. Window functions',
    body: '<h2>Rows to watch</h2><ul><li>Engineering: Lena and Arjun both earn 80,000. Sales: John and David both earn 60,000.</li><li>Orders 1001 and 1002 share a date; so do 1005 and 1006.</li><li>Order 1004 has a NULL amount.</li></ul>',
    examples: [
      { t: '3.1 ROW_NUMBER, RANK and DENSE_RANK side by side', sql: 'SELECT name, dept_id, salary,\n       ROW_NUMBER() OVER (PARTITION BY dept_id\n                          ORDER BY salary DESC, emp_id) AS row_num,\n       RANK()       OVER (PARTITION BY dept_id\n                          ORDER BY salary DESC) AS rnk,\n       DENSE_RANK() OVER (PARTITION BY dept_id\n                          ORDER BY salary DESC) AS dense_rnk\nFROM employees\nWHERE dept_id IN (10, 20)\nORDER BY dept_id, salary DESC, emp_id;', expect: 'Lena and Arjun: ROW_NUMBER 3 and 4, RANK 3 and 3 (then 5), DENSE_RANK 3 and 3 (then 4).' },
      { t: '3.2 The "top 2 per department" trap, and the RANK fix', sql: '-- trap: John and David tie, only one is returned\nWITH ranked AS (\n  SELECT name, dept_id, salary,\n         ROW_NUMBER() OVER (PARTITION BY dept_id\n                            ORDER BY salary DESC) AS rn\n  FROM employees\n  WHERE dept_id = 10\n)\nSELECT name, salary, rn FROM ranked WHERE rn <= 2;\n\n-- fix: RANK keeps both\nWITH ranked AS (\n  SELECT name, dept_id, salary,\n         RANK() OVER (PARTITION BY dept_id\n                      ORDER BY salary DESC) AS rnk\n  FROM employees\n  WHERE dept_id = 10\n)\nSELECT name, salary, rnk FROM ranked WHERE rnk <= 2\nORDER BY rnk, name;' },
      { t: '3.3 Share of the department total', sql: 'SELECT name, dept_id, salary,\n       SUM(salary) OVER (PARTITION BY dept_id) AS dept_total,\n       ROUND(100.0 * salary\n             / SUM(salary) OVER (PARTITION BY dept_id), 1) AS pct\nFROM employees\nWHERE dept_id IN (50, 60)\nORDER BY dept_id, salary DESC;' },
      { t: '3.4 LAG: compare with the previous order', sql: 'SELECT order_id, order_date, amount,\n       LAG(order_date) OVER (ORDER BY order_date, order_id) AS prev_date,\n       LAG(amount)     OVER (ORDER BY order_date, order_id) AS prev_amount,\n       julianday(order_date)\n         - julianday(LAG(order_date) OVER (ORDER BY order_date, order_id)) AS days_between\nFROM orders\nWHERE customer_id = 201\nORDER BY order_date, order_id;' },
      { t: '3.5 Running totals: the default frame trap', sql: 'SELECT order_id, order_date, amount,\n       SUM(amount) OVER (ORDER BY order_date) AS default_frame,\n       SUM(amount) OVER (ORDER BY order_date, order_id\n                         ROWS BETWEEN UNBOUNDED PRECEDING\n                                  AND CURRENT ROW) AS rows_frame\nFROM orders\nWHERE order_id <= 1006\nORDER BY order_date, order_id;', expect: 'Orders 1001 and 1002 both get 750 with the default frame; the ROWS frame grows one row at a time.' }
    ],
    dialects: [
      { db: 'Days between dates', code: '-- MySQL\nDATEDIFF(order_date, prev_date)\n-- PostgreSQL, Oracle\norder_date - prev_date\n-- SQL Server\nDATEDIFF(day, prev_date, order_date)\n-- SQLite\njulianday(order_date) - julianday(prev_date)' }
    ],
    warn: ['ROW_NUMBER must give every row a different number, so it breaks ties arbitrarily, and the answer can change after a data load. Use RANK() if both should appear, or add a deliberate tie-breaker such as hire_date.', 'With ORDER BY and no frame, the default RANGE frame treats rows with the same date as one block. Write ROWS BETWEEN and add a unique tie-breaker.'] },
  { id: 'wb-condagg', title: '4. Conditional aggregation and set operations',
    body: '<h2>Rows to watch</h2><ul><li>Most orders are shipped; 1002 and 1009 are cancelled; 1004 and 1012 are pending.</li><li>Meena (3) and John (4) each have both shipped and cancelled orders.</li></ul>',
    examples: [
      { t: '4.1 Several counts in one pass', sql: "SELECT c.name,\n       COUNT(o.order_id) AS orders,\n       SUM(CASE WHEN o.status = 'shipped'   THEN 1 ELSE 0 END) AS shipped,\n       SUM(CASE WHEN o.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled,\n       SUM(CASE WHEN o.status = 'pending'   THEN 1 ELSE 0 END) AS pending,\n       SUM(CASE WHEN o.status = 'shipped'\n                THEN o.amount ELSE 0 END) AS shipped_value\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name\nORDER BY orders DESC, c.name;" },
      { t: '4.2 The trap: COUNT inside CASE', sql: "SELECT COUNT(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS looks_right,\n       COUNT(CASE WHEN status = 'shipped' THEN 1 END)        AS is_right\nFROM orders;", expect: '15 and 11. COUNT counts every non-NULL value, and 0 is not NULL.' },
      { t: '4.3 INTERSECT and EXCEPT', sql: "-- reps with both a shipped and a cancelled order\nSELECT emp_id FROM orders WHERE status = 'shipped'\nINTERSECT\nSELECT emp_id FROM orders WHERE status = 'cancelled'\nORDER BY emp_id;\n\n-- reps who never had an order cancelled\nSELECT emp_id FROM orders\nEXCEPT\nSELECT emp_id FROM orders WHERE status = 'cancelled'\nORDER BY emp_id;" },
      { t: '4.3 UNION removes duplicates, UNION ALL keeps them', sql: "SELECT 'UNION' AS kind, COUNT(*) AS cities\nFROM (SELECT city FROM customers WHERE state = 'TN'\n      UNION\n      SELECT city FROM customers WHERE segment = 'Premium') u\nUNION ALL\nSELECT 'UNION ALL', COUNT(*)\nFROM (SELECT city FROM customers WHERE state = 'TN'\n      UNION ALL\n      SELECT city FROM customers WHERE segment = 'Premium') ua;", expect: '5 and 9.' }
    ],
    tips: ['PostgreSQL (and SQLite) also accept <code>COUNT(*) FILTER (WHERE o.status = \'shipped\')</code>. The CASE form works in all four databases.'] }
 ]},
 { name: 'Writing data at scale', topics: [
  { id: 'wb-upsert', title: '5. Upsert: insert if new, update if it exists',
    body: '<h2>Rows to watch</h2><ul><li>Lena (7) exists with 80,000; staging says 84,000, so she should be updated.</li><li>Sara (9) exists and the staging row is identical.</li><li>Hana (16) and Ibrahim (17) are new. Hana appears twice in staging (61,000 then 62,000): this is the trap.</li></ul>',
    examples: [
      { t: '5.1 Upserting one existing and one new row', sql: "BEGIN;\nINSERT INTO employees (emp_id, name, dept_id, manager_id, salary)\nVALUES (7, 'Lena', 20, 2, 84000),\n       (16, 'Hana', 50, 12, 61000)\nON CONFLICT (emp_id) DO UPDATE\nSET name = EXCLUDED.name,\n    dept_id = EXCLUDED.dept_id,\n    manager_id = EXCLUDED.manager_id,\n    salary = EXCLUDED.salary;\n\nSELECT emp_id, name, dept_id, salary, hire_date, email\nFROM employees WHERE emp_id IN (7, 16) ORDER BY emp_id;\nROLLBACK;", expect: 'Lena keeps her hire_date and email; Hana is new, so those are NULL.' },
      { t: '5.2 Batch upsert from staging: the duplicate-key trap', sql: "BEGIN;\nINSERT INTO employees (emp_id, name, dept_id, manager_id, salary)\nSELECT emp_id, name, dept_id, manager_id, salary\nFROM staging_employees\nWHERE true   -- SQLite needs a WHERE before ON CONFLICT here\nON CONFLICT (emp_id) DO UPDATE\nSET name = EXCLUDED.name, dept_id = EXCLUDED.dept_id,\n    manager_id = EXCLUDED.manager_id, salary = EXCLUDED.salary;\n\nSELECT emp_id, name, salary FROM employees\nWHERE emp_id IN (7, 9, 16, 17) ORDER BY emp_id;\nROLLBACK;", expect: 'Like MySQL, SQLite silently keeps whichever Hana row came last. PostgreSQL stops with "cannot affect row a second time".' },
      { t: '5.3 The fix: keep one row per key, then upsert', sql: "BEGIN;\nINSERT INTO employees (emp_id, name, dept_id, manager_id, salary)\nSELECT emp_id, name, dept_id, manager_id, salary\nFROM (SELECT s.*,\n             ROW_NUMBER() OVER (PARTITION BY emp_id\n                                ORDER BY loaded_at DESC) AS rn\n      FROM staging_employees s) latest\nWHERE rn = 1\nON CONFLICT (emp_id) DO UPDATE\nSET name = EXCLUDED.name, dept_id = EXCLUDED.dept_id,\n    manager_id = EXCLUDED.manager_id, salary = EXCLUDED.salary;\n\nSELECT emp_id, name, dept_id, salary FROM employees\nWHERE emp_id IN (7, 9, 16, 17) ORDER BY emp_id;\nROLLBACK;", expect: 'Lena 84000, Sara unchanged, Hana once with 62000, Ibrahim inserted.' }
    ],
    dialects: [
      { db: 'MySQL', code: "INSERT INTO employees (emp_id, name, dept_id, manager_id, salary)\nVALUES (7, 'Lena', 20, 2, 84000),\n       (16, 'Hana', 50, 12, 61000) AS new\nON DUPLICATE KEY UPDATE\n  name = new.name, dept_id = new.dept_id,\n  manager_id = new.manager_id, salary = new.salary;" },
      { db: 'SQL Server', code: "MERGE INTO employees WITH (HOLDLOCK) AS t\nUSING (VALUES (7, 'Lena', 20, 2, 84000),\n              (16, 'Hana', 50, 12, 61000))\n      AS s (emp_id, name, dept_id, manager_id, salary)\n   ON t.emp_id = s.emp_id\nWHEN MATCHED THEN\n  UPDATE SET t.name = s.name, t.dept_id = s.dept_id,\n             t.manager_id = s.manager_id, t.salary = s.salary\nWHEN NOT MATCHED THEN\n  INSERT (emp_id, name, dept_id, manager_id, salary)\n  VALUES (s.emp_id, s.name, s.dept_id, s.manager_id, s.salary);" },
      { db: 'Oracle', code: "MERGE INTO employees t\nUSING (SELECT 7 AS emp_id, 'Lena' AS name, 20 AS dept_id,\n              2 AS manager_id, 84000 AS salary FROM dual\n       UNION ALL\n       SELECT 16, 'Hana', 50, 12, 61000 FROM dual) s\n   ON (t.emp_id = s.emp_id)\nWHEN MATCHED THEN\n  UPDATE SET t.name = s.name, t.dept_id = s.dept_id,\n             t.manager_id = s.manager_id, t.salary = s.salary\nWHEN NOT MATCHED THEN\n  INSERT (emp_id, name, dept_id, manager_id, salary)\n  VALUES (s.emp_id, s.name, s.dept_id, s.manager_id, s.salary);" },
      { db: 'PostgreSQL error (5.2)', code: 'ERROR: ON CONFLICT DO UPDATE command cannot affect row a second time' }
    ],
    body2: '',
    warn: ['The race condition: two sessions both check "is employee 18 there? No", then both insert. One fails with a duplicate-key error, or you get two rows if there is no key. A native upsert checks and writes in one atomic step.'] },
  { id: 'wb-bulk', title: '6. Bulk insert and bulk update',
    body: '<h2>Rows to watch</h2><ul><li>Orders 1001 to 1004 are dated before 1 February 2026: the "old" orders to archive.</li><li>staging_orders holds new statuses for 1002, 1004 and 1012.</li><li>Eleven orders are shipped: enough to see batched deletes take several rounds.</li></ul><p>These examples end with ROLLBACK so you can run them again. Replace it with COMMIT to keep the change.</p>',
    examples: [
      { t: '6.1 Multi-row INSERT: three orders, one statement', sql: "BEGIN;\nINSERT INTO orders (order_id, customer_id, emp_id, amount, order_date, status)\nVALUES (1016, 202, 4, 310.00, '2026-04-05', 'pending'),\n       (1017, 209, 11, 95.00, '2026-04-06', 'pending'),\n       (1018, 201, 3, 1200.00, '2026-04-06', 'shipped');\nSELECT COUNT(*) AS orders_now FROM orders;\nROLLBACK;", expect: '18.' },
      { t: '6.2 INSERT … SELECT: archive old orders in one transaction', sql: "BEGIN;\nINSERT INTO orders_archive\n  (order_id, customer_id, emp_id, amount, order_date, status)\nSELECT order_id, customer_id, emp_id, amount, order_date, status\nFROM orders\nWHERE order_date < '2026-02-01';\n\nDELETE FROM orders WHERE order_date < '2026-02-01';\n\nSELECT (SELECT COUNT(*) FROM orders_archive) AS archived,\n       (SELECT COUNT(*) FROM orders) AS still_in_orders;\nROLLBACK;", expect: '4 archived, 11 left.' },
      { t: '6.3 Bulk update from a staging table', sql: "BEGIN;\nUPDATE orders\nSET status = s.status\nFROM staging_orders s\nWHERE s.order_id = orders.order_id;\n\nSELECT order_id, status FROM orders\nWHERE order_id IN (1002, 1004, 1012) ORDER BY order_id;\nROLLBACK;", expect: 'refunded, shipped, shipped.' },
      { t: '6.4 The trap: a correlated UPDATE without a filter', sql: 'BEGIN;\nUPDATE orders\nSET status = (SELECT s.status FROM staging_orders s\n              WHERE s.order_id = orders.order_id);\n\nSELECT status, COUNT(*) AS orders\nFROM orders GROUP BY status ORDER BY status;\nROLLBACK;', expect: 'Twelve orders lose their status (NULL).' },
      { t: '6.5 Deleting in batches of four', sql: "BEGIN;\nDELETE FROM orders\nWHERE order_id IN (SELECT order_id FROM orders\n                   WHERE status = 'shipped'\n                   ORDER BY order_id\n                   LIMIT 4);\nSELECT COUNT(*) AS shipped_left FROM orders WHERE status = 'shipped';\nROLLBACK;", expect: '7 left after one round. The job repeats until a round deletes 0 rows.' }
    ],
    dialects: [
      { db: 'MySQL', code: "UPDATE orders o\nJOIN staging_orders s ON s.order_id = o.order_id\nSET o.status = s.status;\n\nDELETE FROM orders\nWHERE status = 'shipped'\nORDER BY order_id\nLIMIT 4;" },
      { db: 'SQL Server', code: "UPDATE o\nSET o.status = s.status\nFROM orders o\nJOIN staging_orders s ON s.order_id = o.order_id;\n\nDELETE TOP (4) FROM orders WHERE status = 'shipped';" },
      { db: 'Oracle', code: "MERGE INTO orders o\nUSING staging_orders s\n   ON (o.order_id = s.order_id)\nWHEN MATCHED THEN UPDATE SET o.status = s.status;\n\nDELETE FROM orders WHERE status = 'shipped' AND ROWNUM <= 4;" }
    ],
    warn: ['Copy and delete must be in one transaction, with exactly the same condition. Otherwise a failure leaves orders duplicated or lost.', 'A correlated UPDATE with no WHERE changes every row; rows without a staging match get NULL. Restrict it with <code>WHERE EXISTS (SELECT 1 FROM staging_orders s WHERE s.order_id = orders.order_id)</code>.'],
    tips: ['Oracle before 23ai needs one INSERT per row (or INSERT ALL) and DATE literals.'] }
 ]},
 { name: 'Database objects', topics: [
  { id: 'wb-views', title: '7. Views',
    body: '<h2>Rows to watch</h2><ul><li>Meena has no email and Priya has no department, so a directory view needs a LEFT JOIN to keep everyone.</li><li>Sales (10) has four employees.</li></ul>',
    examples: [
      { t: '7.1 A directory view', sql: "DROP VIEW IF EXISTS employee_directory;\nCREATE VIEW employee_directory AS\nSELECT e.emp_id, e.name, d.dept_name, e.email\nFROM employees e\nLEFT JOIN departments d ON d.dept_id = e.dept_id;\n\nSELECT name, dept_name, email\nFROM employee_directory\nWHERE dept_name = 'Sales'\nORDER BY name;" },
      { t: '7.1 A view stores no data: a new employee shows up at once', sql: "BEGIN;\nINSERT INTO employees (emp_id, name, dept_id, manager_id, salary, email)\nVALUES (16, 'Hana', 10, 3, 61000, 'hana@co.com');\n\nSELECT name, dept_name FROM employee_directory\nWHERE dept_name = 'Sales' ORDER BY name;\nROLLBACK;", expect: 'Run the previous example first. Hana appears immediately.' },
      { t: '7.3 A stored summary goes stale', sql: "DROP TABLE IF EXISTS dept_salary_summary;\nCREATE TABLE dept_salary_summary AS\nSELECT dept_id, COUNT(*) AS headcount, SUM(salary) AS total_salary\nFROM employees\nWHERE dept_id IS NOT NULL\nGROUP BY dept_id;\n\nBEGIN;\nINSERT INTO employees (emp_id, name, dept_id, manager_id, salary)\nVALUES (16, 'Hana', 10, 3, 61000);\nSELECT * FROM dept_salary_summary WHERE dept_id = 10;  -- still 4 people\nROLLBACK;", expect: 'The summary still says 4 people and 262000 until it is rebuilt.' }
    ],
    dialects: [
      { db: '7.2 WITH CHECK OPTION', code: "CREATE VIEW sales_staff AS\nSELECT emp_id, name, dept_id, salary\nFROM employees\nWHERE dept_id = 10\nWITH CHECK OPTION;\n\nUPDATE sales_staff SET salary = 55000 WHERE emp_id = 11;  -- allowed\nUPDATE sales_staff SET dept_id = 20 WHERE emp_id = 11;    -- rejected\n-- PostgreSQL: new row violates check option for view \"sales_staff\"\n-- MySQL:      CHECK OPTION failed 'wb.sales_staff'\n-- (SQLite has no WITH CHECK OPTION)" },
      { db: 'PostgreSQL materialized view', code: 'CREATE MATERIALIZED VIEW dept_salary_summary AS\nSELECT dept_id, COUNT(*) AS headcount, SUM(salary) AS total_salary\nFROM employees\nWHERE dept_id IS NOT NULL\nGROUP BY dept_id;\n\nREFRESH MATERIALIZED VIEW dept_salary_summary;   -- 4 → 5 people' },
      { db: 'Oracle materialized view', code: "CREATE MATERIALIZED VIEW dept_salary_summary\nREFRESH COMPLETE ON DEMAND\nAS\nSELECT dept_id, COUNT(*) AS headcount, SUM(salary) AS total_salary\nFROM employees\nWHERE dept_id IS NOT NULL\nGROUP BY dept_id;\n-- refresh: EXEC DBMS_MVIEW.REFRESH('DEPT_SALARY_SUMMARY');" }
    ],
    warn: ['A materialized view (or summary table) is a snapshot. Until it is refreshed it shows the old numbers. SQL Server indexed views stay current automatically, but slow down every write.'] },
  { id: 'wb-procs', title: '8. Stored procedures and functions',
    plain: 'SQLite has no stored procedures, so the runnable examples do the same work as plain SQL. The procedure code for each database is in the tabs.',
    body: '<h2>Rows to watch</h2><ul><li>Sales (10) has four salaries: 90,000, 60,000, 60,000 and 52,000. A 5% raise should affect exactly four rows.</li></ul>',
    examples: [
      { t: '8.1 What give_raise(10, 5) does', sql: 'BEGIN;\nUPDATE employees\nSET salary = salary * (1 + 5 / 100.0)\nWHERE dept_id = 10;\nSELECT changes() AS employees_updated;\n\nSELECT emp_id, name, salary FROM employees\nWHERE dept_id = 10 ORDER BY emp_id;\nROLLBACK;', expect: '4 rows: 94500, 63000, 63000, 54600.' },
      { t: '8.2 A per-row "function" vs one set-based join', sql: '-- runs a COUNT once per department, like a scalar function\nSELECT dept_id, dept_name,\n       (SELECT COUNT(*) FROM employees e WHERE e.dept_id = d.dept_id) AS headcount\nFROM departments d\nORDER BY dept_id;\n\n-- reads employees once\nSELECT d.dept_id, d.dept_name, COALESCE(c.n, 0) AS headcount\nFROM departments d\nLEFT JOIN (SELECT dept_id, COUNT(*) AS n FROM employees GROUP BY dept_id) c\n  ON c.dept_id = d.dept_id\nORDER BY d.dept_id;' }
    ],
    dialects: [
      { db: 'PostgreSQL', code: "CREATE PROCEDURE give_raise(\n  p_dept_id INT,\n  p_percent NUMERIC,\n  INOUT p_updated INT)\nLANGUAGE plpgsql\nAS $$\nBEGIN\n  UPDATE employees\n  SET salary = salary * (1 + p_percent / 100)\n  WHERE dept_id = p_dept_id;\n  GET DIAGNOSTICS p_updated = ROW_COUNT;\nEND;\n$$;\n\nCALL give_raise(10, 5, NULL);   -- p_updated = 4\n\nCREATE FUNCTION dept_headcount(p_dept_id INT) RETURNS INT\nLANGUAGE sql STABLE\nAS $$\n  SELECT COUNT(*)::INT FROM employees WHERE dept_id = p_dept_id;\n$$;" },
      { db: 'MySQL', code: "DELIMITER //\nCREATE PROCEDURE give_raise(\n  IN p_dept_id INT,\n  IN p_percent DECIMAL(5,2),\n  OUT p_updated INT)\nBEGIN\n  DECLARE EXIT HANDLER FOR SQLEXCEPTION\n  BEGIN\n    ROLLBACK;\n    RESIGNAL;\n  END;\n  START TRANSACTION;\n  UPDATE employees\n  SET salary = salary * (1 + p_percent / 100)\n  WHERE dept_id = p_dept_id;\n  SET p_updated = ROW_COUNT();\n  COMMIT;\nEND //\nDELIMITER ;\n\nCALL give_raise(10, 5, @n);\nSELECT @n AS employees_updated;   -- 4\n\nCREATE FUNCTION dept_headcount(p_dept_id INT) RETURNS INT\nREADS SQL DATA\nRETURN (SELECT COUNT(*) FROM employees WHERE dept_id = p_dept_id);" },
      { db: 'move_employee (PostgreSQL)', code: "CREATE PROCEDURE move_employee(p_emp_id INT, p_dept_id INT)\nLANGUAGE plpgsql\nAS $$\nBEGIN\n  UPDATE employees SET dept_id = p_dept_id WHERE emp_id = p_emp_id;\n  IF NOT FOUND THEN\n    RAISE EXCEPTION 'Employee % not found', p_emp_id;\n  END IF;\nEND;\n$$;\n\nCALL move_employee(5, 40);" },
      { db: 'move_employee (MySQL)', code: "DELIMITER //\nCREATE PROCEDURE move_employee(IN p_emp_id INT, IN p_dept_id INT)\nBEGIN\n  UPDATE employees SET dept_id = p_dept_id WHERE emp_id = p_emp_id;\n  IF ROW_COUNT() = 0 THEN\n    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Employee not found';\n  END IF;\nEND //\nDELIMITER ;\n\nCALL move_employee(5, 40);" }
    ],
    warn: ['A function in the SELECT list runs once per row: 8 times here, 20 million times on a big table, each running its own COUNT. The LEFT JOIN version reads the table once.'] },
  { id: 'wb-triggers', title: '9. Triggers',
    body: '<h2>Rows to watch</h2><ul><li>Sales has four employees, so one UPDATE changes four salaries at once.</li><li>Karthik\'s salary is NULL: a test for NULL-safe comparisons.</li></ul>',
    examples: [
      { t: '9.1 An audit trigger (SQLite), then a raise for Sales', sql: "BEGIN;\nCREATE TRIGGER trg_employees_salary_audit\nAFTER UPDATE OF salary ON employees\nFOR EACH ROW\nWHEN OLD.salary IS NOT NEW.salary      -- NULL-safe comparison\nBEGIN\n  INSERT INTO salary_audit (emp_id, old_salary, new_salary, changed_at)\n  VALUES (OLD.emp_id, OLD.salary, NEW.salary, datetime('now'));\nEND;\n\nUPDATE employees SET salary = salary * 1.05 WHERE dept_id = 10;\nSELECT emp_id, old_salary, new_salary FROM salary_audit ORDER BY emp_id;\n\n-- three more statements\nUPDATE employees SET email = 'meena@co.com' WHERE emp_id = 3;\nUPDATE employees SET salary = salary WHERE dept_id = 20;\nUPDATE employees SET salary = 70000 WHERE emp_id = 6;\nSELECT emp_id, old_salary, new_salary FROM salary_audit ORDER BY emp_id;\nROLLBACK;", expect: 'Four audit rows, then only one more: Karthik NULL → 70000.' }
    ],
    dialects: [
      { db: 'PostgreSQL', code: "CREATE FUNCTION log_salary_change() RETURNS trigger\nLANGUAGE plpgsql AS $$\nBEGIN\n  INSERT INTO salary_audit (emp_id, old_salary, new_salary, changed_at)\n  VALUES (OLD.emp_id, OLD.salary, NEW.salary, now());\n  RETURN NEW;\nEND;\n$$;\n\nCREATE TRIGGER trg_employees_salary_audit\nAFTER UPDATE OF salary ON employees\nFOR EACH ROW\nWHEN (OLD.salary IS DISTINCT FROM NEW.salary)\nEXECUTE FUNCTION log_salary_change();" },
      { db: 'MySQL', code: "DELIMITER //\nCREATE TRIGGER trg_employees_salary_audit\nAFTER UPDATE ON employees\nFOR EACH ROW\nBEGIN\n  IF NOT (OLD.salary <=> NEW.salary) THEN\n    INSERT INTO salary_audit (emp_id, old_salary, new_salary, changed_at)\n    VALUES (OLD.emp_id, OLD.salary, NEW.salary, NOW());\n  END IF;\nEND //\nDELIMITER ;" },
      { db: 'SQL Server (the wrong way)', code: "CREATE TRIGGER trg_salary_audit_wrong ON employees AFTER UPDATE AS\nBEGIN\n  DECLARE @id INT, @old INT, @new INT;\n  SELECT @id = d.emp_id, @old = d.salary, @new = i.salary\n  FROM deleted d JOIN inserted i ON i.emp_id = d.emp_id;\n  INSERT INTO salary_audit VALUES (@id, @old, @new, SYSDATETIME());\nEND;\n-- For the Sales raise, deleted and inserted hold four rows;\n-- only the last one is logged, with no error." },
      { db: 'BEFORE trigger (PostgreSQL)', code: "CREATE FUNCTION lower_email() RETURNS trigger\nLANGUAGE plpgsql AS $$\nBEGIN\n  NEW.email := LOWER(NEW.email);\n  RETURN NEW;\nEND;\n$$;\n\nCREATE TRIGGER trg_lower_email\nBEFORE INSERT OR UPDATE OF email ON employees\nFOR EACH ROW\nEXECUTE FUNCTION lower_email();" }
    ],
    tips: ['With a plain <code>OLD.salary &lt;&gt; NEW.salary</code>, Karthik\'s change would be missed, because NULL &lt;&gt; 70000 is unknown, not true.', 'SQLite triggers can\'t assign to NEW, so a "clean the value" trigger is written as an AFTER INSERT trigger that runs an UPDATE.'] }
 ]},
 { name: 'Performance', topics: [
  { id: 'wb-index-work', title: '10. How indexes work',
    body: '<h2>Rows to watch</h2><ul><li>dept_id has five departments with staff, plus Priya\'s NULL.</li><li>Salaries above 80,000 belong to Meena, Asha, Ravi and Vikram: spread across departments.</li></ul>',
    examples: [
      { t: '10.1 What an index on dept_id contains', sql: 'SELECT dept_id, emp_id AS points_to_emp\nFROM employees\nORDER BY dept_id, emp_id;', expect: 'All the Engineering entries sit together. SQLite, MySQL and SQL Server sort NULL first; PostgreSQL and Oracle last.' },
      { t: '10.2 A composite index (dept_id, salary) and the leftmost rule', sql: "WITH idx AS (\n  SELECT ROW_NUMBER() OVER (ORDER BY dept_id, salary, emp_id) AS position,\n         dept_id, salary, name\n  FROM employees\n  WHERE dept_id IS NOT NULL\n)\nSELECT 'dept_id = 20' AS search, MIN(position) AS first_pos,\n       MAX(position) AS last_pos, COUNT(*) AS matches\nFROM idx WHERE dept_id = 20\nUNION ALL\nSELECT 'dept_id = 20 AND salary > 80000', MIN(position), MAX(position), COUNT(*)\nFROM idx WHERE dept_id = 20 AND salary > 80000\nUNION ALL\nSELECT 'salary > 80000', MIN(position), MAX(position), COUNT(*)\nFROM idx WHERE salary > 80000;", expect: 'The first two find one contiguous block. salary &gt; 80000 is spread from position 4 to 12.' },
      { t: '10.3 Seek or scan: reading the plan', sql: 'CREATE INDEX IF NOT EXISTS ix_emp_dept_salary ON employees (dept_id, salary);\n\nEXPLAIN QUERY PLAN SELECT name, salary FROM employees WHERE dept_id = 20;\nEXPLAIN QUERY PLAN SELECT name, salary FROM employees WHERE salary > 80000;', expect: 'SEARCH for the first column, SCAN for the second.' },
      { t: '10.4 Covering index: no trip back to the table', sql: 'CREATE INDEX IF NOT EXISTS ix_emp_dept_cover ON employees (dept_id, name, salary);\n\nEXPLAIN QUERY PLAN SELECT name, salary FROM employees WHERE dept_id = 20;\nEXPLAIN QUERY PLAN SELECT name, salary, email FROM employees WHERE dept_id = 20;', expect: 'COVERING INDEX for the first; asking for email needs the table.' }
    ],
    dialects: [
      { db: 'PostgreSQL plans', code: 'SET enable_seqscan = off;   -- tutorial only, never in production\nEXPLAIN (COSTS OFF) SELECT name, salary FROM employees WHERE dept_id = 20;\n--  Index Scan using ix_emp_dept_salary on employees\n--    Index Cond: (dept_id = 20)\n\nCREATE INDEX ix_emp_dept_cover ON employees (dept_id) INCLUDE (name, salary);\n--  Index Only Scan using ix_emp_dept_cover on employees' },
      { db: 'MySQL plans', code: 'EXPLAIN FORMAT=TREE SELECT name, salary FROM employees WHERE dept_id = 20;\n-- -> Index lookup on employees using ix_emp_dept_salary (dept_id=20)\n\nEXPLAIN FORMAT=TREE SELECT name, salary FROM employees WHERE salary > 80000;\n-- -> Filter: (employees.salary > 80000)\n--     -> Table scan on employees' }
    ],
    tips: ['In PostgreSQL both plans say "Index Cond", but for salary &gt; 80000 it walks the whole index because salary is the second column. MySQL says it plainly: Table scan.'] },
  { id: 'wb-index-choose', title: '11. Checking and choosing indexes',
    body: '<h2>Rows to watch</h2><ul><li>status has only three values, and 11 of 15 orders are shipped.</li><li>customer_id is skewed: Acme has 8 orders.</li><li>phone is text, and one value is \'+91-22-5550123\'.</li></ul>',
    examples: [
      { t: '11.1 Which indexes exist on orders?', sql: "PRAGMA index_list('orders');", expect: 'Only the primary key, as in PostgreSQL, SQL Server and Oracle. MySQL would also have indexes on the two foreign key columns.' },
      { t: '11.2 Selectivity: is an index worth it?', sql: 'SELECT COUNT(DISTINCT order_id) AS distinct_order_ids,\n       COUNT(DISTINCT customer_id) AS distinct_customers,\n       COUNT(DISTINCT status) AS distinct_statuses,\n       COUNT(*) AS total_rows\nFROM orders;\n\nSELECT status, COUNT(*) AS orders,\n       ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM orders), 1) AS pct\nFROM orders\nGROUP BY status\nORDER BY orders DESC;', expect: 'shipped is 73% of the table: an index on status alone is wasted.' },
      { t: '11.3 A function hides the column from the index', sql: "CREATE INDEX IF NOT EXISTS ix_emp_email ON employees (email);\n\nEXPLAIN QUERY PLAN SELECT name FROM employees WHERE email = 'ravi@co.com';\nEXPLAIN QUERY PLAN SELECT name FROM employees WHERE LOWER(email) = 'ravi@co.com';\n\n-- fix: index the expression itself\nCREATE INDEX IF NOT EXISTS ix_emp_email_lower ON employees (LOWER(email));\nEXPLAIN QUERY PLAN SELECT name FROM employees WHERE LOWER(email) = 'ravi@co.com';" },
      { t: '11.3 A number compared with a text column', sql: "CREATE INDEX IF NOT EXISTS ix_cust_phone ON customers (phone);\n\nEXPLAIN QUERY PLAN SELECT name FROM customers WHERE phone = '9840011111';\nEXPLAIN QUERY PLAN SELECT name FROM customers WHERE phone = 9840011111;", expect: 'Compare the plans in SQLite, then see the tabs for MySQL (table scan) and PostgreSQL (error).' }
    ],
    dialects: [
      { db: 'MySQL', code: "SELECT index_name, column_name, seq_in_index\nFROM information_schema.statistics\nWHERE table_schema = DATABASE() AND table_name = 'orders'\nORDER BY index_name, seq_in_index;\n-- customer_id, emp_id, PRIMARY: InnoDB indexes foreign keys automatically\n\nEXPLAIN FORMAT=TREE SELECT name FROM customers WHERE phone = 9840011111;\n-- -> Filter: (customers.phone = 9840011111)\n--     -> Table scan on customers" },
      { db: 'PostgreSQL', code: "SELECT indexname, indexdef FROM pg_indexes\nWHERE tablename = 'orders' ORDER BY indexname;\n-- orders_pkey only\n\nSELECT name FROM customers WHERE phone = 9840011111;\n-- ERROR: operator does not exist: character varying = bigint" }
    ],
    tips: ["If pending orders are rare, a partial index holds only them: <code>CREATE INDEX ix_orders_pending ON orders (order_date) WHERE status = 'pending';</code> (PostgreSQL, SQL Server, SQLite)."] },
  { id: 'wb-analysis', title: '12. Query analysis: reading what the database did',
    body: '<h2>Rows to watch</h2><ul><li>Customer 201 (Acme) has 8 of the 15 orders; customer 208 (Helix) has 1. They are the "big" and "small" test values.</li></ul>',
    examples: [
      { t: '12.1 Rows read vs rows returned', sql: 'EXPLAIN QUERY PLAN\nSELECT order_id, amount FROM orders WHERE customer_id = 208;\n\nSELECT order_id, amount FROM orders WHERE customer_id = 208;', expect: 'SCAN: all 15 rows read to return 1.' },
      { t: '12.2 Skew: the big value and the small value', sql: 'SELECT customer_id, COUNT(*) AS orders,\n       ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM orders), 1) AS pct\nFROM orders\nGROUP BY customer_id\nORDER BY orders DESC, customer_id;' },
      { t: '12.3 How the database knows: statistics', sql: 'CREATE INDEX IF NOT EXISTS ix_orders_customer ON orders (customer_id);\nANALYZE;\nSELECT * FROM sqlite_stat1;', expect: 'SQLite stores row counts and average rows per value; PostgreSQL also keeps the most common values (201 at 53%).' }
    ],
    dialects: [
      { db: 'PostgreSQL plan (12.1)', code: 'EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS)\nSELECT order_id, amount FROM orders WHERE customer_id = 208;\n--  Seq Scan on orders (actual rows=1 loops=1)\n--    Filter: (customer_id = 208)\n--    Rows Removed by Filter: 14' },
      { db: 'PostgreSQL: custom vs generic plan', code: "PREPARE by_customer(int) AS\n  SELECT order_id, amount FROM orders WHERE customer_id = $1;\n\nSET plan_cache_mode = force_custom_plan;\nEXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF) EXECUTE by_customer(201);\n--  ... rows=8 ... (actual rows=8)\n\nSET plan_cache_mode = force_generic_plan;\nEXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF) EXECUTE by_customer(201);\n--  ... rows=2 ... (actual rows=8)   <- the guess behind parameter sniffing" }
    ],
    tips: ['Always test with a "big" value (201) and a "small" one (208). A plan perfect for one can be terrible for the other.'] },
  { id: 'wb-slow', title: '13. Diagnosing a slow query, step by step',
    plain: 'The "Acme orders" page shows shipped orders for 2026 and is slow. Measure, read the plan, fix all three causes, measure again.',
    examples: [
      { t: 'The slow query and its plan', sql: "SELECT *\nFROM orders\nWHERE customer_id = 201\n  AND strftime('%Y', order_date) = '2026'\n  AND status = 'shipped'\nORDER BY order_date DESC;\n\nEXPLAIN QUERY PLAN\nSELECT *\nFROM orders\nWHERE customer_id = 201\n  AND strftime('%Y', order_date) = '2026'\n  AND status = 'shipped'\nORDER BY order_date DESC;", expect: 'A SCAN plus a temporary B-tree for the sort.' },
      { t: 'Step 5: fix all three, then measure again', sql: "CREATE INDEX IF NOT EXISTS ix_orders_cust_status_date\n  ON orders (customer_id, status, order_date, amount);\n\nEXPLAIN QUERY PLAN\nSELECT order_id, order_date, amount\nFROM orders\nWHERE customer_id = 201\n  AND status = 'shipped'\n  AND order_date >= '2026-01-01' AND order_date < '2027-01-01'\nORDER BY order_date DESC;\n\nSELECT order_id, order_date, amount\nFROM orders\nWHERE customer_id = 201\n  AND status = 'shipped'\n  AND order_date >= '2026-01-01' AND order_date < '2027-01-01'\nORDER BY order_date DESC;", expect: 'SEARCH using the covering index and no sort step.' }
    ],
    dialects: [
      { db: 'PostgreSQL', code: "CREATE INDEX ix_orders_cust_status_date\n  ON orders (customer_id, status, order_date) INCLUDE (amount);\n-- before: Sort -> Seq Scan, Rows Removed by Filter: 10\n-- after:  Index Scan Backward using ix_orders_cust_status_date" },
      { db: 'MySQL', code: 'CREATE INDEX ix_orders_cust_status_date\n  ON orders (customer_id, status, order_date, amount);\n-- after: Covering index range scan ... (reverse)' }
    ],
    body: '<h2>The three causes</h2><ul><li>No index on customer_id.</li><li><code>EXTRACT(YEAR FROM order_date)</code> (here strftime) hides order_date from any index.</li><li><code>SELECT *</code> asks for every column, so no index can cover the query.</li></ul>' },
  { id: 'wb-perf', title: '14. Critical performance problems: the mechanics',
    examples: [
      { t: '14.1 A per-row lookup vs one join', sql: "-- like a scalar function: one lookup per order (15 times)\nSELECT COUNT(*) AS premium_orders FROM orders o\nWHERE (SELECT segment FROM customers c\n       WHERE c.customer_id = o.customer_id) = 'Premium';\n\n-- set-based: reads customers once\nSELECT COUNT(*) AS premium_orders\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nWHERE c.segment = 'Premium';", expect: 'Both give 10.' },
      { t: '14.2 A new table has no statistics', sql: "DROP TABLE IF EXISTS premium_ids;\nCREATE TABLE premium_ids AS\nSELECT customer_id FROM customers WHERE segment = 'Premium';\n\nSELECT * FROM sqlite_stat1 WHERE tbl = 'premium_ids';   -- nothing yet\nANALYZE premium_ids;\nSELECT * FROM sqlite_stat1 WHERE tbl = 'premium_ids';" },
      { t: '14.4 Deep paging: OFFSET vs keyset', sql: 'SELECT order_id, order_date FROM orders\nORDER BY order_id\nLIMIT 5 OFFSET 10;\n\nSELECT order_id, order_date FROM orders\nWHERE order_id > 1010   -- last order_id on page 2\nORDER BY order_id\nLIMIT 5;', expect: 'Same rows. OFFSET reads 15 and throws away 10; keyset seeks to 1011 and reads 5.' }
    ],
    dialects: [
      { db: '14.1 PostgreSQL function', code: "CREATE SEQUENCE fn_calls;\nCREATE FUNCTION is_premium(p_customer_id INT) RETURNS BOOLEAN\nLANGUAGE plpgsql VOLATILE AS $$\nBEGIN\n  PERFORM nextval('fn_calls');   -- count the call\n  RETURN EXISTS (SELECT 1 FROM customers\n                 WHERE customer_id = p_customer_id\n                   AND segment = 'Premium');\nEND;\n$$;\n\nSELECT COUNT(*) FROM orders WHERE is_premium(customer_id);   -- 10\nSELECT last_value AS function_calls FROM fn_calls;           -- 15" },
      { db: '14.3 Related columns', code: "-- PostgreSQL expects 1 row, gets 3: it multiplies 3/12 by 5/12\nEXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF)\nSELECT * FROM customers WHERE city = 'Chennai' AND state = 'TN';\n\nCREATE STATISTICS st_city_state (dependencies) ON city, state FROM customers;\nANALYZE customers;\n-- now expects 3 rows" },
      { db: '14.5 Blocking timeline (MySQL)', code: "-- Session A (no index on status)\nBEGIN;\nUPDATE orders SET status = 'held' WHERE status = 'pending';\n-- 2 rows match, but every row is scanned and locked\n\n-- Session B\nUPDATE orders SET amount = 99 WHERE order_id = 1013;   -- waits\n\n-- Session A\nCOMMIT;   -- now B runs\n-- With an index on status, A locks only the two pending rows." }
    ],
    warn: ['Fifteen hidden lookups on 15 rows become 20 million on a big table, and the optimizer can\'t see inside a function to plan anything better.', 'Before ANALYZE, a fresh table\'s row estimate is a guess, sometimes hundreds of times off. Gather statistics after filling staging or temporary tables.'] },
  { id: 'wb-inlist', title: '15. Case study: a list of IDs from the application',
    plain: 'The application wants the orders of customers 201, 204 and 206. Instead of building a new IN (…) string each time, send the list as one parameter so the SQL text never changes. In SQLite, a JSON array with <code>json_each</code> plays that role.',
    examples: [
      { t: '15.1 The list as one JSON parameter', sql: "SELECT order_id, customer_id, amount\nFROM orders\nWHERE customer_id IN (SELECT value FROM json_each('[201, 204, 206]'))\nORDER BY order_id;", expect: '10 orders.' },
      { t: '15.1 Duplicates in the list: IN vs JOIN', sql: "SELECT COUNT(*) AS rows_with_in\nFROM orders\nWHERE customer_id IN (SELECT value FROM json_each('[201, 204, 204, 206]'));\n\nSELECT COUNT(*) AS rows_with_join\nFROM orders o\nJOIN json_each('[201, 204, 204, 206]') ids ON ids.value = o.customer_id;", expect: '10 and 11: the join matches Delta Foods\' order twice.' }
    ],
    dialects: [
      { db: 'PostgreSQL', code: '-- From C# (Npgsql): WHERE customer_id = ANY(@ids), with @ids an int[]\nSELECT order_id, customer_id, amount\nFROM orders\nWHERE customer_id = ANY(ARRAY[201, 204, 206])\nORDER BY order_id;' },
      { db: 'MySQL', code: "-- From C#: pass the list as one JSON string parameter\nSELECT o.order_id, o.customer_id, o.amount\nFROM orders o\nJOIN JSON_TABLE('[201, 204, 206]', '$[*]'\n       COLUMNS (id INT PATH '$')) ids\n  ON ids.id = o.customer_id\nORDER BY o.order_id;" },
      { db: 'SQL Server', code: '-- From C#: a table-valued parameter of type dbo.IdList\nSELECT o.order_id, o.customer_id, o.amount\nFROM orders o\nJOIN @ids i ON i.Id = o.customer_id\nORDER BY o.order_id;' }
    ],
    tips: ['De-duplicate the list in C# (<code>ids.Distinct()</code>) or give the TVP type a primary key, so a join can\'t repeat rows.'] }
 ]}
]};

const TRACKS = [
{ id: 'zero', name: 'SQL from Zero', level: 'Beginner', parts: [
 { name: 'Getting started', topics: [
  { id: 'start', title: 'Start here: how this bench works',
    plain: 'Pick a topic on the left. Every example has a <b>Run</b> button that copies it into the SQL console and runs it against a real SQLite database inside your browser. Edit anything and press <b>Ctrl+Enter</b>.',
    body: `<p>Three tracks: <b>SQL from Zero</b> (beginner), <b>SQL in Depth</b> (advanced) and the <b>Tutorial Workbook</b>, which has its own larger dataset. Every topic ends with <b>Try it yourself</b> questions that check your answer. To build the tables yourself, open <a href="#create-db" data-id="create-db">Create the database yourself</a>.</p>
<p>The database holds the same three small tables both guides use, so you can check every result by hand. Nothing you do here can harm a real system. If you change or delete data, press <b>Reset database</b> to get the original rows back.</p>
<p>The console runs <b>SQLite</b>. Almost everything in the beginner guide works unchanged. Where MySQL, PostgreSQL, SQL Server or Oracle spell things differently, the lesson shows each version in tabs; those tabs are for reading only.</p>
<h2>The sample tables, live</h2><div id="sampleData"><p class="empty">Loading…</p></div>`,
    tips: ['The "awkward" rows are on purpose: Marketing has no employees, Priya has no department, Karthik\'s salary is unknown, Meena has no email and order 104 has no amount. Most SQL surprises come from gaps like these.'],
    examples: [
      { t: 'Look at every table', sql: 'SELECT * FROM departments;\nSELECT * FROM employees;\nSELECT * FROM orders;' }
    ] },
  { id: 'create-db', title: 'Create the database yourself',
    plain: 'The bench starts with the sample tables already loaded, but you can build them yourself with CREATE TABLE and INSERT. Run the three steps in order. The same scripts work in MySQL, PostgreSQL, SQL Server and SQLite.',
    body: '<p>Your database is <b>saved in this browser</b> after every run, so tables you create are still there when you come back. <b>Reset database</b> brings back the original sample at any time.</p>',
    examples: [
      { t: 'Step 1: start with an empty database', sql: 'DROP VIEW IF EXISTS employee_directory;\nDROP TABLE IF EXISTS orders_strict;\nDROP TABLE IF EXISTS orders;\nDROP TABLE IF EXISTS employees;\nDROP TABLE IF EXISTS departments;\n\nSELECT name, type FROM sqlite_master;', expect: 'The three sample tables are gone. Drop the child table (orders) before the parents it points to.' },
      { t: 'Step 2: create the three tables', sql: SEED_CREATE + "\n\nSELECT name FROM sqlite_master WHERE type = 'table';", expect: 'If you see "table already exists", run Step 1 first.' },
      { t: 'Step 3: fill them with the sample rows', sql: SEED_INSERT + '\n\nSELECT (SELECT COUNT(*) FROM departments) AS departments,\n       (SELECT COUNT(*) FROM employees) AS employees,\n       (SELECT COUNT(*) FROM orders) AS orders;', expect: '4 departments, 6 employees, 5 orders.' },
      { t: 'See how any table was created', sql: "SELECT name, sql FROM sqlite_master WHERE type = 'table';" }
    ],
    dialects: [
      { db: 'Oracle', code: "-- Oracle (before 23ai) needs one INSERT per row and DATE literals:\nINSERT INTO departments (dept_id, dept_name) VALUES (10, 'Sales');\nINSERT INTO employees (emp_id, name, dept_id, manager_id, salary, hire_date, email)\nVALUES (1, 'Asha', 20, NULL, 120000, DATE '2019-03-01', 'asha@co.com');" },
      { db: 'Create a new database', code: '-- MySQL\nCREATE DATABASE company;\nUSE company;\n-- PostgreSQL (psql)\nCREATE DATABASE company;\n\\c company\n-- SQL Server\nCREATE DATABASE company;\nGO\nUSE company;\n-- SQLite: a database is one file; this console keeps it in your browser' }
    ],
    tips: ['In SQLite, foreign keys are enforced only after <code>PRAGMA foreign_keys = ON;</code>. This console turns it on for you.'] },
  { id: 'what-is-sql', title: 'What is a database, and what is SQL?',
    plain: 'A database is an organized collection of information stored in <b>tables</b>. SQL (Structured Query Language) is the language you use to ask it questions and change its data. One instruction is called a <b>query</b>.',
    think: 'A database is a well-organized library. SQL is how you ask the librarian for exactly the books you need, instead of walking every shelf yourself.',
    body: `<ul><li>A <b>table</b> holds one kind of thing (employees). Each <b>row</b> is one record, each <b>column</b> one piece of information, each <b>value</b> is where they meet.</li>
<li><b>Keywords</b> such as <code>SELECT</code>, <code>FROM</code>, <code>WHERE</code> aren't case-sensitive, but are written in capitals so they stand out.</li>
<li>Text goes in single quotes: <code>'Ravi'</code>. Numbers don't: <code>60000</code>.</li>
<li>A semicolon <code>;</code> ends a query. Spaces and new lines don't matter.</li>
<li><code>--</code> starts a comment that the database ignores.</li></ul>`,
    syntax: 'SELECT column FROM table;',
    examples: [
      { t: 'Your first query', sql: 'SELECT name FROM employees;', expect: 'Six names: Asha, Ravi, Meena, John, Priya, Karthik.' },
      { t: 'Comments and line breaks', sql: '-- This is a comment. The query lists names and salaries.\nSELECT name, salary\nFROM employees;' }
    ] },
  { id: 'words', title: 'Words you will meet',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Word</th><th>Meaning in plain words</th></tr>
<tr><td>Database</td><td>An organized collection of data, stored in tables</td></tr>
<tr><td>Table</td><td>A grid of rows and columns that holds one kind of thing</td></tr>
<tr><td>Row (record)</td><td>One item in a table, such as one employee</td></tr>
<tr><td>Column (field)</td><td>One piece of information every row has, such as salary</td></tr>
<tr><td>Query</td><td>An instruction or question written in SQL</td></tr>
<tr><td>Clause</td><td>One part of a query that starts with a keyword, such as the WHERE clause</td></tr>
<tr><td>Result set</td><td>The table of rows a query gives back</td></tr>
<tr><td>Data type</td><td>The kind of value a column holds: number, text, date…</td></tr>
<tr><td>NULL</td><td>A marker meaning "unknown" or "missing". Not zero, not empty text</td></tr>
<tr><td>Primary key</td><td>A column whose value is unique for every row (like emp_id)</td></tr>
<tr><td>Foreign key</td><td>A column pointing to a primary key in another table (employees.dept_id)</td></tr>
<tr><td>Join</td><td>Combining rows from two tables that belong together</td></tr>
<tr><td>Aggregate</td><td>A calculation over many rows giving one answer (a count, a total)</td></tr>
<tr><td>Alias</td><td>A temporary nickname for a column or table inside a query</td></tr>
<tr><td>Constraint</td><td>A rule the database enforces, such as "can't be empty"</td></tr>
<tr><td>Transaction</td><td>A group of changes that succeed together or are undone together</td></tr>
<tr><td>Index</td><td>A sorted lookup structure that finds rows quickly, like a book's index</td></tr></table></div>` }
 ]},
 { name: 'Reading data', topics: [
  { id: 'select', title: 'Choosing columns: SELECT and FROM',
    plain: '<code>SELECT</code> says which columns you want to see. <code>FROM</code> says which table they come from.',
    syntax: 'SELECT column1, column2, expression AS alias\nFROM table_name AS t;',
    examples: [
      { t: 'Two columns', sql: 'SELECT name, salary\nFROM employees;' },
      { t: 'Every column with *', sql: 'SELECT * FROM employees;', expect: 'Handy for exploring a table for the first time.' },
      { t: 'Calculations and aliases', sql: 'SELECT name,\n       salary * 12 AS annual_salary\nFROM employees;', expect: 'Karthik gets <b>NULL</b>: unknown × 12 is still unknown.' },
      { t: 'Table alias', sql: 'SELECT e.name, e.salary\nFROM employees AS e;' }
    ],
    warn: ['Don\'t use <code>SELECT *</code> in application code. It fetches columns you don\'t need, can expose private columns, and breaks code when someone adds a column. Name the columns you need.',
      'Without an alias a calculated column gets a strange name. And you can\'t use a column alias inside <code>WHERE</code>, because WHERE runs before SELECT creates the alias.'] },
  { id: 'distinct', title: 'DISTINCT: remove repeats',
    plain: '<code>DISTINCT</code> removes duplicate rows from the result, so each value appears once.',
    syntax: 'SELECT DISTINCT column FROM table;',
    examples: [
      { t: 'Distinct departments', sql: 'SELECT DISTINCT dept_id\nFROM employees;', expect: 'Four rows instead of six: 20, 10, NULL, 30.' },
      { t: 'DISTINCT applies to the whole row', sql: 'SELECT DISTINCT dept_id, name\nFROM employees;', expect: 'Still six rows, because every dept_id + name pair is different.' }
    ],
    warn: ['If a query returns unexpected duplicates, don\'t just add DISTINCT to hide them. Find out why they appear (often a join). DISTINCT also makes big queries slower.'] },
  { id: 'data-types', title: 'Kinds of data (data types)',
    plain: 'Every column has a data type that says what kind of value it can hold.',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Kind of data</th><th>Common types</th><th>Use for</th></tr>
<tr><td>Whole numbers</td><td>INT, BIGINT</td><td>IDs, counts, quantities</td></tr>
<tr><td>Exact decimals</td><td>DECIMAL(10,2)</td><td>Money and anything that must not round</td></tr>
<tr><td>Approximate decimals</td><td>FLOAT, REAL</td><td>Scientific measurements</td></tr>
<tr><td>Text</td><td>VARCHAR(n), CHAR(n)</td><td>Names, emails, codes</td></tr>
<tr><td>Dates and times</td><td>DATE, DATETIME, TIMESTAMP</td><td>Hire dates, order times</td></tr>
<tr><td>True or false</td><td>BOOLEAN (BIT in SQL Server)</td><td>Yes/no flags</td></tr></table></div>`,
    examples: [
      { t: 'Numbers stored as text sort wrongly', sql: "SELECT v FROM (\n  SELECT '100' AS v UNION ALL SELECT '9' UNION ALL SELECT '25'\n)\nORDER BY v;", expect: "As text, '100' comes before '9', just like apple before banana." },
      { t: 'The same values as numbers', sql: 'SELECT v FROM (\n  SELECT 100 AS v UNION ALL SELECT 9 UNION ALL SELECT 25\n)\nORDER BY v;' }
    ],
    warn: ['Dates stored as text like <code>01/02/2026</code> can\'t be compared or sorted correctly, and nobody knows if it means 1 February or 2 January. Money stored as FLOAT gains tiny rounding errors. Use DECIMAL for money.'] },
  { id: 'where', title: 'Choosing rows: WHERE',
    plain: '<code>WHERE</code> keeps only the rows that pass a test. Everything else is left out.',
    think: 'WHERE works like a sieve. Pour all the rows in; only the ones that fit the condition come through.',
    syntax: 'SELECT columns\nFROM table\nWHERE condition;\n\n-- comparison signs:  =  <> (or !=)  >  <  >=  <=',
    examples: [
      { t: 'Salary above 60,000', sql: 'SELECT name, salary\nFROM employees\nWHERE salary > 60000;', expect: 'Asha, Ravi, Meena. Karthik is missing: unknown can\'t be shown to be greater than 60,000.' },
      { t: 'Comparing text', sql: "SELECT emp_id, email FROM employees WHERE name = 'Ravi';" }
    ],
    warn: ['Forgetting WHERE returns every row. On a 10-million-row table that is slow. With UPDATE or DELETE, a missing WHERE changes or deletes every row.'] },
  { id: 'and-or', title: 'AND, OR and brackets',
    plain: '<code>AND</code> means both conditions must be true. <code>OR</code> means at least one must be true.',
    syntax: 'WHERE (condition1 OR condition2) AND condition3',
    examples: [
      { t: 'Correct: with brackets', sql: 'SELECT name\nFROM employees\nWHERE (dept_id = 10 OR dept_id = 20)\n  AND salary > 80000;', expect: 'Asha and Ravi.' },
      { t: 'Wrong: without brackets', sql: 'SELECT name\nFROM employees\nWHERE dept_id = 10 OR dept_id = 20 AND salary > 80000;', expect: 'Asha, Ravi, Meena and John. <b>Wrong!</b>' }
    ],
    warn: ['SQL does AND before OR, just as maths does × before +. Without brackets the database reads it as "dept 10, OR (dept 20 AND salary > 80000)". No error, believable result. Always use brackets when you mix AND and OR.'] },
  { id: 'in-between', title: 'IN and BETWEEN',
    plain: '<code>IN</code> matches any value in a list. <code>BETWEEN</code> matches a range, including both ends.',
    syntax: "WHERE column IN (value1, value2, ...)\nWHERE column BETWEEN low AND high",
    examples: [
      { t: 'IN: a list of values', sql: 'SELECT name FROM employees\nWHERE dept_id IN (10, 20);', expect: 'Asha, Ravi, Meena, John. Shorter than dept_id = 10 OR dept_id = 20.' },
      { t: 'BETWEEN: January orders', sql: "SELECT order_id, amount\nFROM orders\nWHERE order_date BETWEEN '2026-01-01' AND '2026-01-31';", expect: 'Orders 101 and 102.' },
      { t: 'The NOT IN trap', sql: 'SELECT dept_name FROM departments\nWHERE dept_id NOT IN (SELECT dept_id FROM employees);', expect: 'You expect Marketing, but get <b>nothing</b>: Priya\'s dept_id is NULL.' }
    ],
    warn: ['<code>NOT IN</code> breaks when the list contains NULL. Use <code>NOT EXISTS</code> instead.',
      "BETWEEN can miss the last day when the column stores a time: '2026-01-31' means midnight at the start of that day. Safer: <code>order_date &gt;= '2026-01-01' AND order_date &lt; '2026-02-01'</code>."] },
  { id: 'like', title: 'LIKE: search inside text',
    plain: '<code>LIKE</code> finds text matching a pattern. <code>%</code> means any number of characters, <code>_</code> means exactly one character.',
    syntax: "WHERE column LIKE 'pattern'",
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Pattern</th><th>Means</th><th>Matches in our data</th></tr>
<tr><td>'R%'</td><td>starts with R</td><td>Ravi</td></tr><tr><td>'%a'</td><td>ends with a</td><td>Asha, Meena, Priya</td></tr>
<tr><td>'%ar%'</td><td>contains "ar"</td><td>Karthik</td></tr><tr><td>'_ohn'</td><td>one letter, then "ohn"</td><td>John</td></tr></table></div>`,
    examples: [
      { t: 'Starts with R', sql: "SELECT name FROM employees\nWHERE name LIKE 'R%';" },
      { t: 'Ends with a', sql: "SELECT name FROM employees\nWHERE name LIKE '%a';" },
      { t: 'One letter then "ohn"', sql: "SELECT name FROM employees\nWHERE name LIKE '_ohn';" }
    ],
    warn: ["<code>WHERE name = 'R%'</code> (= instead of LIKE) looks for the literal text R% and finds nothing. Case sensitivity differs: PostgreSQL's LIKE is case-sensitive, MySQL and SQL Server usually aren't. A pattern starting with % can't use an index, so it reads every row."] },
  { id: 'null', title: 'NULL: when a value is missing',
    plain: 'NULL means "we don\'t know this value". It is not zero and not empty text. Use <code>IS NULL</code> / <code>IS NOT NULL</code>, never <code>= NULL</code>.',
    syntax: "WHERE column IS NULL\nWHERE column IS NOT NULL\nCOALESCE(column, 'fallback')",
    examples: [
      { t: 'Who has no email?', sql: 'SELECT name\nFROM employees\nWHERE email IS NULL;', expect: 'Meena.' },
      { t: 'The = NULL mistake', sql: 'SELECT name FROM employees\nWHERE email = NULL;', expect: 'No rows at all.' },
      { t: 'Replace NULL with COALESCE', sql: "SELECT name, COALESCE(email, 'no email') AS email\nFROM employees;" },
      { t: '<> drops NULLs too', sql: 'SELECT name, salary FROM employees\nWHERE salary <> 70000;', expect: '4 people, not 5. Add <code>OR salary IS NULL</code> to include Karthik.' }
    ],
    warn: ['Any calculation with NULL gives NULL: <code>salary * 12</code> for Karthik is NULL.'] },
  { id: 'order-by', title: 'ORDER BY: sort the result',
    plain: '<code>ORDER BY</code> sorts the result. <code>ASC</code> is smallest first (the default), <code>DESC</code> largest first.',
    syntax: 'SELECT columns FROM table\nORDER BY column1 [ASC|DESC], column2 [ASC|DESC];',
    examples: [
      { t: 'Highest salary first', sql: 'SELECT name, salary\nFROM employees\nORDER BY salary DESC;', expect: 'Where Karthik\'s NULL lands depends on the database. SQLite, SQL Server and MySQL put it last here; PostgreSQL and Oracle first.' },
      { t: 'Sort by two columns', sql: 'SELECT name, dept_id, salary\nFROM employees\nORDER BY dept_id, salary DESC;' }
    ],
    warn: ['Without ORDER BY the order of rows is not guaranteed and can change after data changes. When two rows tie, add a unique column (emp_id) as the last sort column.'] },
  { id: 'limit', title: 'Getting only the first few rows',
    plain: 'Each database has its own words for "give me only the first N rows". Always pair it with ORDER BY.',
    syntax: 'SELECT ... ORDER BY ... LIMIT n;',
    examples: [
      { t: 'Top 3 earners (SQLite, MySQL, PostgreSQL)', sql: 'SELECT name, salary\nFROM employees\nORDER BY salary DESC\nLIMIT 3;', expect: 'Asha, Ravi, Meena.' },
      { t: 'Skip rows with OFFSET', sql: 'SELECT name, salary\nFROM employees\nORDER BY salary DESC\nLIMIT 3 OFFSET 3;' }
    ],
    dialects: [
      { db: 'MySQL / PostgreSQL / SQLite', code: 'SELECT name, salary FROM employees\nORDER BY salary DESC\nLIMIT 3;' },
      { db: 'SQL Server', code: 'SELECT TOP 3 name, salary FROM employees\nORDER BY salary DESC;' },
      { db: 'Oracle / standard SQL', code: 'SELECT name, salary FROM employees\nORDER BY salary DESC\nFETCH FIRST 3 ROWS ONLY;' }
    ],
    warn: ['"Top 3" without ORDER BY is just "any 3". The database returns whichever rows it reaches first.'] },
  { id: 'aggregates', title: 'Aggregates: COUNT, SUM, AVG, MIN, MAX',
    plain: 'An aggregate function looks at many rows and returns one answer: a count, a total, an average.',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Function</th><th>What it gives</th><th>On employees.salary</th></tr>
<tr><td>COUNT(*)</td><td>number of rows</td><td class="num">6</td></tr><tr><td>COUNT(salary)</td><td>rows where salary is not NULL</td><td class="num">5</td></tr>
<tr><td>SUM(salary)</td><td>total</td><td class="num">390000</td></tr><tr><td>AVG(salary)</td><td>average</td><td class="num">78000</td></tr>
<tr><td>MIN(salary)</td><td>smallest</td><td class="num">55000</td></tr><tr><td>MAX(salary)</td><td>largest</td><td class="num">120000</td></tr></table></div>`,
    syntax: 'SELECT COUNT(*), SUM(col), AVG(col), MIN(col), MAX(col)\nFROM table;',
    examples: [
      { t: 'Count and average', sql: 'SELECT COUNT(*) AS total_people,\n       AVG(salary) AS average_salary\nFROM employees;', expect: '6 people, average 78000.' },
      { t: 'All six at once', sql: 'SELECT COUNT(*), COUNT(salary), SUM(salary),\n       AVG(salary), MIN(salary), MAX(salary)\nFROM employees;' },
      { t: 'Treat unknown as zero', sql: 'SELECT AVG(COALESCE(salary, 0)) AS avg_with_zero\nFROM employees;', expect: '65000 instead of 78000.' }
    ],
    warn: ['Aggregates skip NULL (except COUNT(*)). Decide whether unknown should count as zero. Also, SUM over no rows gives NULL, not 0: use <code>COALESCE(SUM(amount), 0)</code>.'] },
  { id: 'group-by', title: 'GROUP BY: one answer per group',
    plain: '<code>GROUP BY</code> splits rows into groups that share a value, then calculates the aggregate once per group.',
    think: 'A pile of exam papers. GROUP BY class means: sort the papers into one pile per class, then count or average each pile.',
    syntax: 'SELECT group_column, AGG(col)\nFROM table\nGROUP BY group_column;',
    examples: [
      { t: 'Headcount and average per department', sql: 'SELECT dept_id,\n       COUNT(*) AS headcount,\n       AVG(salary) AS avg_salary\nFROM employees\nGROUP BY dept_id;', expect: 'Priya\'s NULL forms its own group; HR\'s average is NULL because its only salary is unknown.' }
    ],
    warn: ['Every column in SELECT must be in GROUP BY or inside an aggregate. <code>SELECT dept_id, name, AVG(salary) … GROUP BY dept_id</code> asks for "the" name of a department with two names. Most databases raise an error; some MySQL setups (and SQLite) silently pick one.'] },
  { id: 'having', title: 'HAVING: filter the groups',
    plain: '<code>WHERE</code> removes rows <i>before</i> the piles are made. <code>HAVING</code> removes whole piles <i>after</i> they are counted.',
    syntax: 'SELECT group_column, AGG(col)\nFROM table\nWHERE row_condition\nGROUP BY group_column\nHAVING group_condition;',
    examples: [
      { t: 'Departments with 2+ people', sql: 'SELECT dept_id, COUNT(*) AS headcount\nFROM employees\nGROUP BY dept_id\nHAVING COUNT(*) >= 2;', expect: 'Departments 10 and 20.' },
      { t: 'WHERE and HAVING together', sql: 'SELECT dept_id, COUNT(*) AS well_paid\nFROM employees\nWHERE salary > 60000\nGROUP BY dept_id\nHAVING COUNT(*) >= 1;' },
      { t: 'Aggregate in WHERE fails', sql: 'SELECT dept_id FROM employees\nWHERE COUNT(*) >= 2\nGROUP BY dept_id;', expect: 'An error: the piles don\'t exist yet when WHERE runs.' }
    ],
    warn: ['Don\'t put plain row filters in HAVING (like <code>HAVING dept_id = 10</code>). It works, but groups every row first and then throws most away. Put row filters in WHERE.'] },
  { id: 'inner-join', title: 'JOIN: combining tables (INNER JOIN)',
    plain: 'A join puts rows from two tables side by side using a matching rule, such as <code>employees.dept_id = departments.dept_id</code>. <b>INNER JOIN</b> keeps only rows that match.',
    think: 'A guest list and a seating chart. A join matches each guest to a table. The join type decides what happens to guests without a table and tables without guests.',
    body: '<p>Data is split into tables so each fact is stored once. A <b>primary key</b> identifies each row in its table; a <b>foreign key</b> points to a primary key in another table.</p>',
    syntax: 'SELECT a.col, b.col\nFROM table_a a\nINNER JOIN table_b b ON a.key = b.key;',
    examples: [
      { t: 'Employees with their department name', sql: 'SELECT e.name, d.dept_name\nFROM employees e\nINNER JOIN departments d ON e.dept_id = d.dept_id;', expect: '5 rows. Priya (no department) and Marketing (no employees) are missing.' }
    ],
    warn: ['Rows disappear silently with INNER JOIN. A headcount built this way says 5 instead of 6. Use LEFT JOIN when unmatched rows still matter.'] },
  { id: 'left-join', title: 'LEFT JOIN: keep everything from the first table',
    plain: 'A <code>LEFT JOIN</code> keeps every row from the left table. When there is no match on the right, its columns become NULL.',
    syntax: 'SELECT a.col, b.col\nFROM table_a a\nLEFT JOIN table_b b ON a.key = b.key;',
    examples: [
      { t: 'All departments and their people', sql: 'SELECT d.dept_name, e.name\nFROM departments d\nLEFT JOIN employees e ON e.dept_id = d.dept_id;', expect: 'Marketing appears with NULL.' },
      { t: 'Find rows with no match', sql: 'SELECT d.dept_name\nFROM departments d\nLEFT JOIN employees e ON e.dept_id = d.dept_id\nWHERE e.emp_id IS NULL;', expect: 'Marketing.' },
      { t: 'Wrong: WHERE on the right table', sql: 'SELECT d.dept_name, e.name\nFROM departments d\nLEFT JOIN employees e ON e.dept_id = d.dept_id\nWHERE e.salary > 60000;', expect: 'Marketing disappears.' },
      { t: 'Right: condition inside ON', sql: 'SELECT d.dept_name, e.name\nFROM departments d\nLEFT JOIN employees e ON e.dept_id = d.dept_id\n                     AND e.salary > 60000;' }
    ],
    warn: ['A WHERE condition on the second table quietly turns a LEFT JOIN into an INNER JOIN. Put the condition in the ON clause instead.'] },
  { id: 'other-joins', title: 'RIGHT, FULL OUTER and self joins',
    plain: 'A RIGHT JOIN keeps every row from the second table. A FULL OUTER JOIN keeps every row from both. A self join joins a table to itself with two aliases.',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Join (employees first)</th><th>Rows</th><th>Left out</th></tr>
<tr><td>INNER JOIN</td><td class="num">5</td><td>Priya and Marketing</td></tr><tr><td>LEFT JOIN</td><td class="num">6</td><td>Marketing</td></tr>
<tr><td>RIGHT JOIN</td><td class="num">6</td><td>Priya</td></tr><tr><td>FULL OUTER JOIN</td><td class="num">7</td><td>Nobody</td></tr></table></div>`,
    examples: [
      { t: 'RIGHT JOIN', sql: 'SELECT e.name, d.dept_name\nFROM employees e\nRIGHT JOIN departments d ON e.dept_id = d.dept_id;' },
      { t: 'FULL OUTER JOIN', sql: 'SELECT e.name, d.dept_name\nFROM employees e\nFULL OUTER JOIN departments d ON e.dept_id = d.dept_id;', expect: '7 rows: nobody is left out.' },
      { t: 'Self join: who is my manager?', sql: 'SELECT e.name AS employee, m.name AS manager\nFROM employees e\nLEFT JOIN employees m ON e.manager_id = m.emp_id;' }
    ],
    tips: ['MySQL has no FULL OUTER JOIN. Combine a LEFT JOIN and a RIGHT JOIN with UNION.'] },
  { id: 'join-traps', title: 'Two dangerous join mistakes',
    plain: 'Forgetting the join condition pairs every row with every row. Joining one row to many repeats it, which inflates totals ("fan-out").',
    examples: [
      { t: 'Missing join condition (cross join)', sql: 'SELECT COUNT(*) AS row_count\nFROM employees, departments;', expect: '6 × 4 = 24 meaningless rows. On real tables: billions.' },
      { t: 'Fan-out: totals too big', sql: 'SELECT SUM(e.salary)\nFROM employees e\nJOIN orders o ON o.emp_id = e.emp_id;', expect: '335000, but the true total for those three people is 210000.' },
      { t: 'Fix: count each employee once', sql: 'SELECT SUM(salary)\nFROM employees\nWHERE emp_id IN (SELECT emp_id FROM orders);', expect: '210000.' }
    ],
    tips: ['Count rows before and after adding a join. If the number grows unexpectedly, you have fan-out.'] },
  { id: 'subqueries', title: 'Subqueries and EXISTS',
    plain: 'A subquery is a query inside another query. The inner query runs first and its answer is used by the outer one. <code>EXISTS</code> checks whether a subquery finds at least one row.',
    syntax: 'WHERE col > (SELECT AGG(col) FROM ...)\nWHERE NOT EXISTS (SELECT 1 FROM ... WHERE ...)',
    examples: [
      { t: 'Above the average salary', sql: 'SELECT name, salary\nFROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees);', expect: 'Asha and Ravi.' },
      { t: 'Departments with no employees', sql: 'SELECT d.dept_name\nFROM departments d\nWHERE NOT EXISTS (SELECT 1 FROM employees e\n                  WHERE e.dept_id = d.dept_id);', expect: 'Marketing. Unlike NOT IN, this works despite Priya\'s NULL.' }
    ],
    warn: ['A subquery used with = that returns more than one row fails with an error. If it returns no rows, the comparison quietly matches nothing. Subqueries that refer to the outer query can run once per outer row.'] },
  { id: 'case', title: 'CASE: if-then-else inside a query',
    plain: '<code>CASE</code> checks conditions in order and returns the value for the first one that is true.',
    syntax: "CASE\n  WHEN condition1 THEN value1\n  WHEN condition2 THEN value2\n  ELSE default_value\nEND",
    examples: [
      { t: 'Salary bands', sql: "SELECT name,\n       CASE\n         WHEN salary IS NULL THEN 'Unknown'\n         WHEN salary >= 100000 THEN 'High'\n         WHEN salary >= 70000 THEN 'Mid'\n         ELSE 'Low'\n       END AS salary_band\nFROM employees;" }
    ],
    warn: ['The first true condition wins: if "Mid" came before "High", Asha would be Mid. Handle NULL first, or Karthik falls through to ELSE. Without ELSE, unmatched rows get NULL.'] },
  { id: 'union', title: 'UNION and UNION ALL',
    plain: '<code>UNION</code> stacks the rows of two queries and removes duplicates. <code>UNION ALL</code> keeps duplicates and is faster.',
    syntax: 'SELECT a, b FROM t1\nUNION ALL\nSELECT a, b FROM t2;',
    examples: [
      { t: 'High earners and recent hires', sql: "SELECT name, 'High earner' AS reason FROM employees WHERE salary > 80000\nUNION ALL\nSELECT name, 'Hired recently' FROM employees WHERE hire_date >= '2023-01-01';" }
    ],
    warn: ['Both queries must return the same number of columns in the same order. Columns match by position, not by name, so swapping two text columns mixes up data with no error.'] },
  { id: 'query-order', title: 'The order SQL follows',
    plain: 'You write SELECT first, but the database runs the parts in a different order. That explains many confusing errors.',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Step</th><th>Clause</th><th>What happens</th></tr>
<tr><td class="num">1</td><td>FROM / JOIN</td><td>gather the rows</td></tr><tr><td class="num">2</td><td>WHERE</td><td>keep rows that pass</td></tr>
<tr><td class="num">3</td><td>GROUP BY</td><td>make the piles</td></tr><tr><td class="num">4</td><td>HAVING</td><td>keep piles that pass</td></tr>
<tr><td class="num">5</td><td>SELECT</td><td>calculate columns, create aliases</td></tr><tr><td class="num">6</td><td>ORDER BY</td><td>sort</td></tr>
<tr><td class="num">7</td><td>LIMIT / TOP</td><td>cut to N rows</td></tr></table></div>
<ul><li>An alias can't be used in WHERE (step 2 runs before step 5).</li><li>COUNT and SUM can't be used in WHERE but can in HAVING.</li><li>ORDER BY can use aliases because it runs after SELECT.</li><li>LIMIT comes last, so "top 3" needs ORDER BY.</li></ul>`,
    examples: [
      { t: 'ORDER BY can use an alias', sql: 'SELECT name, salary * 12 AS annual\nFROM employees\nORDER BY annual DESC;' },
      { t: 'The cheat-sheet shape', sql: 'SELECT d.dept_name, COUNT(*) AS headcount\nFROM employees e\nJOIN departments d ON d.dept_id = e.dept_id\nWHERE e.salary IS NOT NULL\nGROUP BY d.dept_name\nHAVING COUNT(*) >= 1\nORDER BY headcount DESC\nLIMIT 10;' }
    ] }
 ]},
 { name: 'Changing data safely', topics: [
  { id: 'insert', title: 'INSERT: add new rows',
    plain: '<code>INSERT</code> adds a new row. The first bracket lists the columns, the second gives the values in the same order.',
    syntax: 'INSERT INTO table (col1, col2, ...)\nVALUES (value1, value2, ...);',
    examples: [
      { t: 'Add Lena, then check', sql: "INSERT INTO employees\n  (emp_id, name, dept_id, manager_id, salary, hire_date, email)\nVALUES (7, 'Lena', 40, 1, 65000, '2026-10-01', 'lena@co.com');\n\nSELECT * FROM employees;", expect: 'Run it twice and the second run fails: emp_id 7 already exists. Use Reset database to start over.' }
    ],
    warn: ['Always list the columns. <code>INSERT INTO employees VALUES (...)</code> depends on the exact column order; if someone adds or reorders a column, the insert fails or, worse, puts values in the wrong column.'] },
  { id: 'update', title: 'UPDATE: change existing rows',
    plain: '<code>UPDATE</code> changes values in rows that already exist. <code>WHERE</code> decides which rows.',
    syntax: 'UPDATE table\nSET col1 = value1, col2 = value2\nWHERE condition;',
    examples: [
      { t: '5% raise for Sales (undone at the end)', sql: 'BEGIN;\nUPDATE employees\nSET salary = salary * 1.05\nWHERE dept_id = 10;\n\nSELECT name, salary FROM employees WHERE dept_id = 10;\nROLLBACK;', expect: 'The ROLLBACK undoes the change, so you can run it again.' }
    ],
    warn: ['UPDATE without WHERE changes every row. <code>UPDATE employees SET salary = 50000;</code> gives all six people the same salary, and there is no undo button.'] },
  { id: 'delete', title: 'DELETE: remove rows',
    plain: '<code>DELETE</code> removes the rows that match the WHERE condition.',
    syntax: 'DELETE FROM table\nWHERE condition;',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Command</th><th>Removes</th><th>WHERE?</th><th>Undo?</th></tr>
<tr><td>DELETE</td><td>matching rows</td><td>Yes</td><td>Yes, inside a transaction</td></tr>
<tr><td>TRUNCATE TABLE</td><td>every row; table stays</td><td>No</td><td>Depends on the database</td></tr>
<tr><td>DROP TABLE</td><td>the whole table</td><td>No</td><td>Usually no</td></tr></table></div>
<h2>The golden habit before any UPDATE or DELETE</h2><ol><li>Write the WHERE condition first.</li><li>Run it as a SELECT and look at exactly which rows come back.</li><li>Only then change SELECT into UPDATE or DELETE, inside a transaction.</li></ol>`,
    examples: [
      { t: 'Step 1 and 2: check what will be affected', sql: "SELECT * FROM orders WHERE status = 'cancelled';" },
      { t: 'Step 3: delete inside a transaction', sql: "BEGIN;\nDELETE FROM orders WHERE status = 'cancelled';\nSELECT * FROM orders;\nROLLBACK;" },
      { t: 'Foreign keys block orphans', sql: 'DELETE FROM employees WHERE emp_id = 3;', expect: 'An error: orders 101 and 102 still point to Meena.' }
    ],
    warn: ['DELETE without WHERE removes every row. Deleting a row other rows point to leaves "orphans", unless a foreign key stops you.'] },
  { id: 'constraints', title: 'Constraints: rules that protect your data',
    plain: 'A constraint is a rule the database checks every time data is added or changed. If new data breaks the rule, the database refuses it.',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Constraint</th><th>The rule</th><th>Without it</th></tr>
<tr><td>PRIMARY KEY</td><td>unique, never empty ID</td><td>the same order saved twice</td></tr>
<tr><td>FOREIGN KEY</td><td>value must exist in another table</td><td>orders for an employee who doesn't exist</td></tr>
<tr><td>NOT NULL</td><td>can't be empty</td><td>orders with no date vanish from reports</td></tr>
<tr><td>UNIQUE</td><td>no two rows share the value</td><td>two employees with one email</td></tr>
<tr><td>CHECK</td><td>value must pass a test</td><td>negative amounts, typos like 'shiped'</td></tr>
<tr><td>DEFAULT</td><td>value used when none is given</td><td>every program must remember to supply it</td></tr></table></div>`,
    examples: [
      { t: 'A table with rules', sql: "DROP TABLE IF EXISTS orders_strict;\nCREATE TABLE orders_strict (\n  order_id   INT PRIMARY KEY,                       -- unique, never empty\n  emp_id     INT NOT NULL REFERENCES employees(emp_id),\n  amount     DECIMAL(10,2) CHECK (amount >= 0),     -- no negatives\n  order_date DATE NOT NULL DEFAULT CURRENT_DATE,    -- today if not given\n  status     VARCHAR(20) NOT NULL\n             CHECK (status IN ('pending', 'shipped', 'cancelled'))\n);\nINSERT INTO orders_strict (order_id, emp_id, amount, status)\nVALUES (1, 2, 120.00, 'pending');\nSELECT * FROM orders_strict;" },
      { t: 'Break the CHECK rule', sql: "INSERT INTO orders_strict (order_id, emp_id, amount, status)\nVALUES (2, 2, -5, 'shiped');", expect: 'Refused. Run the previous example first.' },
      { t: 'Break the FOREIGN KEY rule', sql: "INSERT INTO orders_strict (order_id, emp_id, amount, status)\nVALUES (3, 99, 10, 'pending');", expect: 'Refused: there is no employee 99.' }
    ],
    tips: ['It is far easier to block bad data than to clean it up months later.'] },
  { id: 'transactions', title: 'Transactions: all or nothing',
    plain: 'A transaction groups several changes into one unit. Either all are saved (<code>COMMIT</code>) or none are (<code>ROLLBACK</code>).',
    think: 'Moving money between two accounts takes two steps. If the system fails after the first, the money must not vanish.',
    syntax: 'BEGIN TRANSACTION;\n  -- changes...\nCOMMIT;    -- save everything\n-- or\nROLLBACK;  -- undo everything since BEGIN',
    examples: [
      { t: 'Try changes, then undo them', sql: "BEGIN TRANSACTION;\nUPDATE employees SET dept_id = 20 WHERE emp_id = 4;\nUPDATE orders SET status = 'pending' WHERE emp_id = 4 AND status = 'shipped';\nSELECT name, dept_id FROM employees WHERE emp_id = 4;\nSELECT * FROM orders WHERE emp_id = 4;\nROLLBACK;\nSELECT name, dept_id FROM employees WHERE emp_id = 4;", expect: 'After ROLLBACK, John is back in department 10.' }
    ],
    dialects: [
      { db: 'SQL Server / SQLite', code: 'BEGIN TRANSACTION;' }, { db: 'MySQL', code: 'START TRANSACTION;' }, { db: 'PostgreSQL', code: 'BEGIN;' }
    ],
    warn: ['Most tools save each statement immediately ("autocommit"). Don\'t leave a transaction open: changed rows stay locked and other queries wait. Never wait for a person to click something inside a transaction.'] },
  { id: 'parameters', title: 'Running SQL safely from an application',
    plain: 'When a program uses something a user typed, it must pass the value separately as a <b>parameter</b>, never glue the text into the SQL.',
    syntax: "-- Safe: the ? (@email in SQL Server) is filled in separately\nSELECT emp_id, name FROM employees WHERE email = ?;",
    examples: [
      { t: 'What injection does', sql: "-- The program built: WHERE email = '<user input>'\n-- and the user typed:  ' OR '1'='1\nSELECT emp_id, name FROM employees\nWHERE email = '' OR '1'='1';", expect: 'Every row comes back.' }
    ],
    warn: ["SQL injection is one of the most common security holes. Parameters prevent it completely and also stop names like O'Brien from breaking the query."] }
 ]},
 { name: 'A first look at speed', topics: [
  { id: 'index-intro', title: 'Why big tables are slow, and what an index is',
    plain: 'An index is a sorted list of one or more columns where each entry points to the full row. Because it is sorted, the database jumps straight to the value instead of reading the whole table (a "full table scan").',
    think: 'A dictionary has guide words at the top of each page. To find "ball" you jump to the right page instead of reading every page.',
    syntax: 'CREATE INDEX IX_table_column ON table (column);',
    examples: [
      { t: 'Before and after an index', sql: "EXPLAIN QUERY PLAN\nSELECT name FROM employees WHERE email = 'ravi@co.com';\n\nCREATE INDEX IF NOT EXISTS IX_employees_email ON employees (email);\n\nEXPLAIN QUERY PLAN\nSELECT name FROM employees WHERE email = 'ravi@co.com';", expect: 'The plan changes from <b>SCAN</b> (read everything) to <b>SEARCH … USING INDEX</b>.' },
      { t: 'A function on the column loses the index', sql: "EXPLAIN QUERY PLAN\nSELECT name FROM employees WHERE LOWER(email) = 'ravi@co.com';", expect: 'Back to SCAN (run the previous example first).' }
    ],
    body: '<h2>Three simple rules</h2><ol><li>Index the columns you search and join by often, especially on large tables.</li><li>Keep the searched column "bare": <code>WHERE LOWER(email) = …</code> can\'t use an index on email.</li><li>Don\'t index everything. Every INSERT, UPDATE and DELETE must update every index.</li></ol>',
    warn: ["A search starting with a wildcard (<code>LIKE '%co.com'</code>) can't use an index, just as a dictionary can't find every word ending in -ing."] }
 ]},
 { name: 'Review', topics: [
  { id: 'bugs-basic', title: 'Spot the bug: queries that look right but aren\'t',
    plain: 'Every query here runs without an error, which is why these bugs are hard to find. Run each one, guess the problem, then open the answer.',
    bugs: [
      { t: 'The missing email that can\'t be found', sql: 'SELECT name FROM employees\nWHERE email = NULL;', a: 'No rows: a comparison with NULL is never true. Fix: <code>WHERE email IS NULL</code>.' },
      { t: 'The high earners who aren\'t', sql: 'SELECT name FROM employees\nWHERE dept_id = 10 OR dept_id = 20 AND salary > 80000;', a: 'AND runs before OR. Fix: <code>WHERE (dept_id = 10 OR dept_id = 20) AND salary &gt; 80000</code>.' },
      { t: 'The "empty departments" query that finds nothing', sql: 'SELECT dept_name FROM departments\nWHERE dept_id NOT IN (SELECT dept_id FROM employees);', a: 'Priya\'s NULL dept_id makes every NOT IN test unknown. Fix: <code>NOT EXISTS</code>.' },
      { t: 'The LEFT JOIN that lost a row', sql: 'SELECT d.dept_name, e.name\nFROM departments d\nLEFT JOIN employees e ON e.dept_id = d.dept_id\nWHERE e.salary > 60000;', a: 'Marketing\'s e.salary is NULL and WHERE drops it. Fix: move the condition into ON.' },
      { t: 'The total that is too big', sql: 'SELECT SUM(e.salary)\nFROM employees e\nJOIN orders o ON o.emp_id = e.emp_id;', a: '335000 instead of 210000: employees with two orders are counted twice. Fix: <code>WHERE emp_id IN (SELECT emp_id FROM orders)</code>.' },
      { t: 'The monthly report that misses a day', sql: "-- imagine created_at stores a date AND a time\nSELECT SUM(amount) FROM orders\nWHERE order_date BETWEEN '2026-01-01' AND '2026-01-31';", a: "'2026-01-31' means midnight at the start of the 31st. Fix: <code>&gt;= '2026-01-01' AND &lt; '2026-02-01'</code>." }
    ] },
  { id: 'cheat-basic', title: 'Cheat sheet',
    syntax: 'SELECT   columns or calculations   -- what to show\nFROM     table                     -- where from\nJOIN     other_table ON condition  -- combine tables (optional)\nWHERE    condition                 -- which rows (optional)\nGROUP BY columns                   -- make groups (optional)\nHAVING   condition                 -- which groups (optional)\nORDER BY columns                   -- sort (optional)\nLIMIT    n;                        -- how many (TOP n in SQL Server)\n\nINSERT INTO table (col1, col2) VALUES (value1, value2);\nUPDATE table SET col1 = value1 WHERE condition;\nDELETE FROM table WHERE condition;',
    body: `<h2>Ten habits that prevent most problems</h2><ol>
<li>Name the columns you need instead of <code>SELECT *</code>.</li><li>Use <code>IS NULL</code>, never <code>= NULL</code>.</li>
<li>Use brackets whenever you mix AND and OR.</li><li>Always use ORDER BY when order matters, especially with LIMIT or TOP.</li>
<li>Use NOT EXISTS instead of NOT IN with a subquery.</li><li>Count rows before and after every join.</li>
<li>Run the WHERE as a SELECT before any UPDATE or DELETE, and use a transaction.</li><li>Always list the columns in INSERT.</li>
<li>Use parameters for every value from a user or program.</li><li>Keep searched columns bare so indexes can be used.</li></ol>` }
 ]}
]},
{ id: 'depth', name: 'SQL in Depth', level: 'Advanced', parts: [
 { name: 'Advanced querying', topics: [
  { id: 'subq-deep', title: 'Subqueries in depth',
    plain: 'Four kinds: a <b>scalar</b> subquery returns one value, a <b>list</b> subquery one column, a <b>derived table</b> a whole table, and a <b>correlated</b> subquery runs once per outer row.',
    examples: [
      { t: 'Derived table: above own department average', sql: 'SELECT e.name, e.salary, d.avg_salary\nFROM employees e\nJOIN (SELECT dept_id, AVG(salary) AS avg_salary\n      FROM employees\n      GROUP BY dept_id) d\n  ON d.dept_id = e.dept_id\nWHERE e.salary > d.avg_salary;', expect: 'Asha and Meena.' },
      { t: 'Correlated subquery, same question', sql: 'SELECT e.name, e.salary\nFROM employees e\nWHERE e.salary > (SELECT AVG(e2.salary)\n                  FROM employees e2\n                  WHERE e2.dept_id = e.dept_id);' },
      { t: 'IN vs EXISTS vs JOIN', sql: '-- 1. IN\nSELECT name FROM employees\nWHERE emp_id IN (SELECT emp_id FROM orders);\n\n-- 2. EXISTS\nSELECT name FROM employees e\nWHERE EXISTS (SELECT 1 FROM orders o WHERE o.emp_id = e.emp_id);\n\n-- 3. JOIN\nSELECT e.name FROM employees e\nJOIN orders o ON o.emp_id = e.emp_id;', expect: 'IN and EXISTS return 3 people once each. The JOIN returns 5 rows.' },
      { t: 'Subquery in the SELECT list', sql: 'SELECT e.name,\n       (SELECT COUNT(*) FROM orders o\n        WHERE o.emp_id = e.emp_id) AS order_count\nFROM employees e;' },
      { t: 'Better on big tables: aggregate once, then join', sql: 'SELECT e.name, COALESCE(t.order_count, 0) AS order_count\nFROM employees e\nLEFT JOIN (SELECT emp_id, COUNT(*) AS order_count\n           FROM orders GROUP BY emp_id) t\n  ON t.emp_id = e.emp_id;' }
    ],
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Question</th><th>Best choice</th><th>Why</th></tr>
<tr><td>Has at least one match</td><td>EXISTS or IN</td><td>each outer row once; can stop at first match</td></tr>
<tr><td>Has no match</td><td>NOT EXISTS</td><td>safe with NULLs</td></tr>
<tr><td>Need columns from both tables</td><td>JOIN</td><td>only a join returns the second table's columns</td></tr></table></div>`,
    tips: ['Oracle doesn\'t accept AS before a table alias: write <code>) d</code>, not <code>) AS d</code>.'],
    warn: ['A subquery in the SELECT list can run once per output row: 500,000 rows means 500,000 small queries. Aggregate once and join instead.'] },
  { id: 'cte', title: 'Common table expressions (CTEs)',
    plain: 'A CTE names a query step with <code>WITH</code> so the main query can use it like a table. Several CTEs can be chained.',
    syntax: 'WITH step1 AS (\n  SELECT ...\n),\nstep2 AS (\n  SELECT ... FROM step1 ...\n)\nSELECT ... FROM step2;',
    examples: [
      { t: 'Chaining steps', sql: 'WITH dept_avg AS (\n  SELECT dept_id, AVG(salary) AS avg_salary\n  FROM employees\n  GROUP BY dept_id\n),\nabove_avg AS (\n  SELECT e.name, e.dept_id, e.salary\n  FROM employees e\n  JOIN dept_avg a ON a.dept_id = e.dept_id\n  WHERE e.salary > a.avg_salary\n)\nSELECT d.dept_name, x.name, x.salary\nFROM above_avg x\nJOIN departments d ON d.dept_id = x.dept_id;' },
      { t: 'Fixing join fan-out with a CTE', sql: "WITH order_totals AS (\n  SELECT emp_id, COUNT(*) AS order_count, SUM(amount) AS total_amount\n  FROM orders\n  WHERE status <> 'cancelled'\n  GROUP BY emp_id\n)\nSELECT e.name,\n       COALESCE(t.order_count, 0) AS orders,\n       COALESCE(t.total_amount, 0) AS sales\nFROM employees e\nLEFT JOIN order_totals t ON t.emp_id = e.emp_id;" }
    ],
    tips: ['A CTE is not automatically cached. SQL Server re-runs it each time it is referenced; PostgreSQL 12+ inlines it unless you write <code>AS MATERIALIZED</code>. For a heavy result used several times, use a temporary table.'] },
  { id: 'recursive-cte', title: 'Recursive CTEs: walking a hierarchy',
    plain: 'A recursive CTE has a starting query and a query that joins the CTE to itself, joined by UNION ALL. It repeats until no new rows appear.',
    examples: [
      { t: 'The management chain', sql: 'WITH RECURSIVE chain (emp_id, name, lvl) AS (\n  SELECT emp_id, name, 1\n  FROM employees\n  WHERE manager_id IS NULL                -- start: the top manager\n  UNION ALL\n  SELECT e.emp_id, e.name, c.lvl + 1\n  FROM employees e\n  JOIN chain c ON e.manager_id = c.emp_id -- next level down\n  WHERE c.lvl < 50                        -- guard against loops\n)\nSELECT name, lvl FROM chain ORDER BY lvl, name;', expect: 'Asha 1; Karthik, Meena, Priya, Ravi 2; John 3.' },
      { t: 'Counting 1 to 10', sql: 'WITH RECURSIVE n(x) AS (\n  SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 10\n)\nSELECT x FROM n;' }
    ],
    dialects: [
      { db: 'MySQL / PostgreSQL / SQLite', code: 'WITH RECURSIVE chain (emp_id, name, lvl) AS ( ... )' },
      { db: 'SQL Server / Oracle', code: 'WITH chain (emp_id, name, lvl) AS (   -- no RECURSIVE keyword\n  ...\n)\nSELECT name, lvl FROM chain ORDER BY lvl, name;\n-- SQL Server: OPTION (MAXRECURSION n) changes the 100-level limit' }
    ],
    warn: ['Bad data can loop forever (A manages B, B manages A). Always add a guard like <code>WHERE c.lvl &lt; 50</code>. The column is called lvl because LEVEL is reserved in Oracle. In this console an endless loop would freeze the page, so keep the guard.'] },
  { id: 'window-rank', title: 'Window functions: ranking and top N per group',
    plain: 'A window function calculates over related rows but, unlike GROUP BY, keeps every row. <code>PARTITION BY</code> sets the groups, <code>ORDER BY</code> the order inside each.',
    syntax: 'FUNCTION() OVER (PARTITION BY col ORDER BY col)',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Function</th><th>Salaries 100, 90, 90, 80 get</th><th>Use when</th></tr>
<tr><td>ROW_NUMBER()</td><td>1, 2, 3, 4</td><td>exactly one row per position</td></tr>
<tr><td>RANK()</td><td>1, 2, 2, 4</td><td>ties share a rank, then a gap</td></tr>
<tr><td>DENSE_RANK()</td><td>1, 2, 2, 3</td><td>ties share a rank, no gap</td></tr></table></div>`,
    examples: [
      { t: 'Top earner per department', sql: 'WITH ranked AS (\n  SELECT name, dept_id, salary,\n         ROW_NUMBER() OVER (PARTITION BY dept_id\n                            ORDER BY salary DESC) AS rn\n  FROM employees\n)\nSELECT name, dept_id, salary\nFROM ranked\nWHERE rn = 1;', expect: 'Meena (10), Asha (20), Karthik (30) and Priya (no department).' },
      { t: 'Three ranking functions side by side', sql: 'SELECT name, salary,\n       ROW_NUMBER() OVER (ORDER BY salary DESC) AS row_num,\n       RANK()       OVER (ORDER BY salary DESC) AS rnk,\n       DENSE_RANK() OVER (ORDER BY salary DESC) AS dense\nFROM employees\nWHERE salary IS NOT NULL;' }
    ],
    warn: ['Window functions can\'t be used in WHERE, because they are calculated after it. Wrap the query in a CTE or subquery, as above.'] },
  { id: 'window-agg', title: 'Window aggregates, LAG/LEAD and running totals',
    plain: 'Aggregates such as SUM can run over a window. <code>LAG</code> and <code>LEAD</code> look at the previous or next row. A frame (<code>ROWS BETWEEN …</code>) says which rows to include.',
    examples: [
      { t: 'Share of the department', sql: 'SELECT name, dept_id, salary,\n       ROUND(100.0 * salary\n             / SUM(salary) OVER (PARTITION BY dept_id), 1) AS pct_of_dept\nFROM employees\nWHERE dept_id IN (10, 20);' },
      { t: 'Previous order amount with LAG', sql: 'SELECT order_id, order_date, amount,\n       LAG(amount) OVER (ORDER BY order_date) AS previous_amount\nFROM orders;' },
      { t: 'Running total', sql: 'SELECT order_id, order_date, amount,\n       SUM(amount) OVER (ORDER BY order_date, order_id\n                         ROWS BETWEEN UNBOUNDED PRECEDING\n                                  AND CURRENT ROW) AS running_total\nFROM orders;' }
    ],
    warn: ['With ORDER BY but no frame, the default is RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, which gives rows with the same date the same running total. Write ROWS BETWEEN explicitly and add a unique tie-breaker.'] },
  { id: 'cond-agg', title: 'Conditional aggregation',
    plain: 'Put a CASE inside an aggregate to count or sum only some rows. This turns rows into columns ("pivoting") in a single pass over the table.',
    examples: [
      { t: 'Orders by status per employee', sql: "SELECT emp_id,\n       COUNT(*) AS total_orders,\n       SUM(CASE WHEN status = 'shipped'   THEN 1 ELSE 0 END) AS shipped,\n       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled\nFROM orders\nGROUP BY emp_id;" },
      { t: 'Shorter: FILTER (PostgreSQL, SQLite)', sql: "SELECT emp_id,\n       COUNT(*) FILTER (WHERE status = 'shipped') AS shipped\nFROM orders\nGROUP BY emp_id;" }
    ],
    warn: ['Writing one query per category reads the table several times, and the queries drift apart when someone changes one and not the others.'] },
  { id: 'set-ops', title: 'Set operations: UNION, INTERSECT, EXCEPT',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Operation</th><th>Returns</th><th>Notes</th></tr>
<tr><td>UNION</td><td>rows in either query, duplicates removed</td><td>sorts or hashes to de-duplicate</td></tr>
<tr><td>UNION ALL</td><td>rows in either query, all kept</td><td>fastest</td></tr>
<tr><td>INTERSECT</td><td>rows in both</td><td>MySQL from 8.0.31</td></tr>
<tr><td>EXCEPT</td><td>rows in the first but not the second</td><td>MINUS in Oracle before 21c</td></tr></table></div>`,
    examples: [
      { t: 'Both a shipped and a cancelled order', sql: "SELECT emp_id FROM orders WHERE status = 'shipped'\nINTERSECT\nSELECT emp_id FROM orders WHERE status = 'cancelled';", expect: '3.' },
      { t: 'Orders, but never a cancelled one', sql: "SELECT emp_id FROM orders\nEXCEPT\nSELECT emp_id FROM orders WHERE status = 'cancelled';", expect: '2 and 4.' }
    ],
    warn: ['Columns match by position. INTERSECT and EXCEPT remove duplicates and treat NULLs as equal, unlike = in WHERE.'] }
 ]},
 { name: 'Writing data at scale', topics: [
  { id: 'upsert', title: 'Upsert: insert if new, update if it exists',
    plain: 'An upsert saves a row whether or not it exists: same key → update, otherwise insert. It needs a primary key or unique constraint.',
    examples: [
      { t: 'Upsert Lena (SQLite / PostgreSQL syntax)', sql: "INSERT INTO employees (emp_id, name, dept_id, salary)\nVALUES (7, 'Lena', 40, 65000)\nON CONFLICT (emp_id) DO UPDATE\nSET name = EXCLUDED.name,\n    dept_id = EXCLUDED.dept_id,\n    salary = EXCLUDED.salary;\n\nSELECT * FROM employees WHERE emp_id = 7;", expect: 'Change the salary and run again: the row updates instead of failing.' },
      { t: 'Insert only if missing', sql: "INSERT INTO employees (emp_id, name, dept_id, salary)\nVALUES (7, 'Lena', 40, 99999)\nON CONFLICT (emp_id) DO NOTHING;\n\nSELECT * FROM employees WHERE emp_id = 7;" }
    ],
    dialects: [
      { db: 'MySQL 8.0.19+', code: "INSERT INTO employees (emp_id, name, dept_id, salary)\nVALUES (7, 'Lena', 40, 65000) AS new\nON DUPLICATE KEY UPDATE\n  name = new.name,\n  dept_id = new.dept_id,\n  salary = new.salary;" },
      { db: 'PostgreSQL / SQLite', code: "INSERT INTO employees (emp_id, name, dept_id, salary)\nVALUES (7, 'Lena', 40, 65000)\nON CONFLICT (emp_id) DO UPDATE\nSET name = EXCLUDED.name,\n    dept_id = EXCLUDED.dept_id,\n    salary = EXCLUDED.salary;" },
      { db: 'SQL Server', code: "MERGE INTO employees WITH (HOLDLOCK) AS t\nUSING (VALUES (7, 'Lena', 40, 65000))\n      AS s (emp_id, name, dept_id, salary)\n   ON t.emp_id = s.emp_id\nWHEN MATCHED THEN\n  UPDATE SET t.name = s.name, t.dept_id = s.dept_id,\n             t.salary = s.salary\nWHEN NOT MATCHED THEN\n  INSERT (emp_id, name, dept_id, salary)\n  VALUES (s.emp_id, s.name, s.dept_id, s.salary);" },
      { db: 'Oracle', code: "MERGE INTO employees t\nUSING (SELECT 7 AS emp_id, 'Lena' AS name,\n              40 AS dept_id, 65000 AS salary\n       FROM dual) s\n   ON (t.emp_id = s.emp_id)\nWHEN MATCHED THEN\n  UPDATE SET t.name = s.name, t.dept_id = s.dept_id,\n             t.salary = s.salary\nWHEN NOT MATCHED THEN\n  INSERT (emp_id, name, dept_id, salary)\n  VALUES (s.emp_id, s.name, s.dept_id, s.salary);" }
    ],
    warn: ['"Update, and if 0 rows changed, insert" has a race condition: two users can both insert. Use the native upsert, which checks and writes in one atomic step (SQL Server MERGE needs HOLDLOCK).',
      'Duplicate keys in the source break MERGE and ON CONFLICT. De-duplicate first, for example keeping the newest row per key with ROW_NUMBER().',
      'Avoid MySQL\'s INSERT IGNORE (hides other errors) and REPLACE INTO (deletes and re-inserts, firing delete triggers and resetting columns).'] },
  { id: 'bulk', title: 'Bulk insert and bulk update',
    plain: 'Row-by-row inserts are slow because of a round trip, a commit and parsing per row. Use one transaction, multi-row INSERT, INSERT … SELECT, or the database\'s bulk tools.',
    examples: [
      { t: 'Multi-row INSERT (undone at the end)', sql: "BEGIN;\nINSERT INTO orders (order_id, emp_id, amount, order_date, status) VALUES\n  (106, 2, 120.00, '2026-03-05', 'pending'),\n  (107, 3, 640.00, '2026-03-06', 'shipped'),\n  (108, 4,  75.50, '2026-03-06', 'shipped');\nSELECT * FROM orders;\nROLLBACK;" },
      { t: 'INSERT … SELECT: copy inside the database', sql: "DROP TABLE IF EXISTS orders_archive;\nCREATE TABLE orders_archive AS SELECT * FROM orders WHERE 0;\n\nINSERT INTO orders_archive (order_id, emp_id, amount, order_date, status)\nSELECT order_id, emp_id, amount, order_date, status\nFROM orders\nWHERE order_date < '2026-02-01';\n\nSELECT * FROM orders_archive;" },
      { t: 'Bulk update with a staging table', sql: "DROP TABLE IF EXISTS staging_orders;\nCREATE TABLE staging_orders (order_id INT PRIMARY KEY, status VARCHAR(20));\nINSERT INTO staging_orders VALUES (104, 'shipped'), (102, 'pending');\n\nBEGIN;\nUPDATE orders\nSET status = s.status\nFROM staging_orders s\nWHERE s.order_id = orders.order_id;\nSELECT * FROM orders;\nROLLBACK;" }
    ],
    dialects: [
      { db: 'MySQL', code: 'UPDATE orders o\nJOIN staging_orders s ON s.order_id = o.order_id\nSET o.status = s.status;\n\n-- batched delete: repeat until 0 rows affected\nDELETE FROM orders WHERE order_date < \'2020-01-01\' LIMIT 5000;' },
      { db: 'PostgreSQL', code: "UPDATE orders o\nSET status = s.status\nFROM staging_orders s\nWHERE s.order_id = o.order_id;\n\nCOPY orders (order_id, emp_id, amount, order_date, status)\nFROM '/data/orders.csv' WITH (FORMAT csv, HEADER true);" },
      { db: 'SQL Server', code: "UPDATE o\nSET o.status = s.status\nFROM orders o\nJOIN staging_orders s ON s.order_id = o.order_id;\n\nWHILE 1 = 1\nBEGIN\n  DELETE TOP (5000) FROM orders WHERE order_date < '2020-01-01';\n  IF @@ROWCOUNT = 0 BREAK;\nEND" },
      { db: 'Oracle', code: "MERGE INTO orders o\nUSING staging_orders s\n   ON (o.order_id = s.order_id)\nWHEN MATCHED THEN UPDATE SET o.status = s.status;\n\nINSERT /*+ APPEND */ INTO orders\nSELECT * FROM orders_external;\nCOMMIT;" },
      { db: 'C# SqlBulkCopy', code: 'using var bulk = new SqlBulkCopy(conn, SqlBulkCopyOptions.TableLock, null)\n{\n    DestinationTableName = "dbo.orders",\n    BatchSize = 10_000,\n    BulkCopyTimeout = 0  // no timeout for large loads\n};\nforeach (DataColumn c in table.Columns)\n    bulk.ColumnMappings.Add(c.ColumnName, c.ColumnName);\nawait bulk.WriteToServerAsync(table);' }
    ],
    tips: ['Batch big UPDATEs and DELETEs (a few thousand rows at a time) so locks are short, and index the WHERE column so each batch doesn\'t scan the table.'],
    warn: ['SqlBulkCopy and BULK INSERT skip triggers and CHECK/FOREIGN KEY checks by default; the constraints are then marked "not trusted". Enable the check options or re-validate afterwards.'] }
 ]},
 { name: 'Database objects', topics: [
  { id: 'views', title: 'Views',
    plain: 'A view is a saved SELECT with a name. You query it like a table, but it usually stores no data: each use runs the saved query.',
    think: 'A saved filter in a spreadsheet. The data lives in the original sheet; the view just shows it a particular way.',
    examples: [
      { t: 'Create and use a view', sql: "DROP VIEW IF EXISTS employee_directory;\nCREATE VIEW employee_directory AS\nSELECT e.emp_id, e.name, d.dept_name, e.email\nFROM employees e\nLEFT JOIN departments d ON d.dept_id = e.dept_id;\n\nSELECT name, email\nFROM employee_directory\nWHERE dept_name = 'Sales';" }
    ],
    dialects: [
      { db: 'Change a view', code: '-- MySQL, PostgreSQL, Oracle\nCREATE OR REPLACE VIEW employee_directory AS ...;\n-- SQL Server\nCREATE OR ALTER VIEW employee_directory AS ...;' },
      { db: 'WITH CHECK OPTION', code: 'CREATE VIEW sales_staff AS\nSELECT emp_id, name, dept_id, salary\nFROM employees\nWHERE dept_id = 10\nWITH CHECK OPTION;\n\nUPDATE sales_staff SET salary = 60000 WHERE emp_id = 4;  -- allowed\nUPDATE sales_staff SET dept_id = 20 WHERE emp_id = 4;   -- rejected' },
      { db: 'PostgreSQL materialized', code: 'CREATE MATERIALIZED VIEW dept_salary_summary AS\nSELECT dept_id, COUNT(*) AS headcount, SUM(salary) AS total_salary\nFROM employees\nGROUP BY dept_id;\n\nREFRESH MATERIALIZED VIEW dept_salary_summary;  -- re-run when needed' },
      { db: 'SQL Server indexed view', code: 'CREATE VIEW dbo.dept_salary_summary\nWITH SCHEMABINDING\nAS\nSELECT dept_id,\n       COUNT_BIG(*) AS headcount,              -- required\n       SUM(ISNULL(salary, 0)) AS total_salary  -- no nullable SUM\nFROM dbo.employees\nGROUP BY dept_id;\nGO\nCREATE UNIQUE CLUSTERED INDEX IX_dept_salary_summary\nON dbo.dept_salary_summary (dept_id);' }
    ],
    body: '<p>Views hide complexity, give a security boundary (grant the view, not the table), define business logic once, and keep a stable interface. Materialized and indexed views store their result for expensive summaries; MySQL has neither, so use a summary table refreshed on a schedule.</p>',
    warn: ['Views can hide performance problems: a query on a view still runs everything inside it, and views on views produce plans nobody can read. ORDER BY inside a view doesn\'t guarantee result order. Indexed views slow down every write to their base tables.'] },
  { id: 'procedures', title: 'Stored procedures and functions',
    plain: 'A stored procedure is a named program saved in the database. It takes parameters, runs several statements with transactions and error handling, and returns values. SQLite has no stored procedures, so these examples are for reading.',
    dialects: [
      { db: 'SQL Server', code: "CREATE OR ALTER PROCEDURE dbo.give_raise\n  @dept_id INT,\n  @percent DECIMAL(5,2),\n  @updated INT OUTPUT\nAS\nBEGIN\n  SET NOCOUNT ON;\n  BEGIN TRY\n    BEGIN TRANSACTION;\n    UPDATE dbo.employees\n    SET salary = salary * (1 + @percent / 100)\n    WHERE dept_id = @dept_id;\n    SET @updated = @@ROWCOUNT;\n    COMMIT;\n  END TRY\n  BEGIN CATCH\n    IF @@TRANCOUNT > 0 ROLLBACK;\n    THROW;   -- re-raise the error to the caller\n  END CATCH\nEND;\n\nDECLARE @n INT;\nEXEC dbo.give_raise @dept_id = 10, @percent = 5, @updated = @n OUTPUT;\nSELECT @n AS employees_updated;   -- 2" },
      { db: 'PostgreSQL', code: "CREATE OR REPLACE PROCEDURE give_raise(\n  p_dept_id INT,\n  p_percent NUMERIC,\n  INOUT p_updated INT)\nLANGUAGE plpgsql\nAS $$\nBEGIN\n  UPDATE employees\n  SET salary = salary * (1 + p_percent / 100)\n  WHERE dept_id = p_dept_id;\n  GET DIAGNOSTICS p_updated = ROW_COUNT;\nEND;\n$$;\n\nCALL give_raise(10, 5, NULL);   -- returns p_updated = 2" },
      { db: 'MySQL', code: "DELIMITER //\nCREATE PROCEDURE give_raise(\n  IN p_dept_id INT,\n  IN p_percent DECIMAL(5,2),\n  OUT p_updated INT)\nBEGIN\n  DECLARE EXIT HANDLER FOR SQLEXCEPTION\n  BEGIN\n    ROLLBACK;\n    RESIGNAL;   -- re-raise the error\n  END;\n  START TRANSACTION;\n  UPDATE employees\n  SET salary = salary * (1 + p_percent / 100)\n  WHERE dept_id = p_dept_id;\n  SET p_updated = ROW_COUNT();\n  COMMIT;\nEND //\nDELIMITER ;\n\nCALL give_raise(10, 5, @n);\nSELECT @n AS employees_updated;" },
      { db: 'Oracle', code: "CREATE OR REPLACE PROCEDURE give_raise (\n  p_dept_id IN NUMBER,\n  p_percent IN NUMBER,\n  p_updated OUT NUMBER\n) AS\nBEGIN\n  UPDATE employees\n  SET salary = salary * (1 + p_percent / 100)\n  WHERE dept_id = p_dept_id;\n  p_updated := SQL%ROWCOUNT;\n  COMMIT;\nEXCEPTION\n  WHEN OTHERS THEN\n    ROLLBACK;\n    RAISE;\nEND;\n/" },
      { db: 'Call from C#', code: 'using var cmd = new SqlCommand("dbo.give_raise", conn)\n{\n    CommandType = CommandType.StoredProcedure\n};\ncmd.Parameters.Add("@dept_id", SqlDbType.Int).Value = 10;\nvar pct = cmd.Parameters.Add("@percent", SqlDbType.Decimal);\npct.Precision = 5; pct.Scale = 2; pct.Value = 5m;\nvar updated = cmd.Parameters.Add("@updated", SqlDbType.Int);\nupdated.Direction = ParameterDirection.Output;\ncmd.ExecuteNonQuery();\nConsole.WriteLine($"Employees updated: {updated.Value}");' }
    ],
    examples: [
      { t: 'The same work as plain SQL you can run here', sql: 'BEGIN;\nUPDATE employees\nSET salary = salary * (1 + 5 / 100.0)\nWHERE dept_id = 10;\nSELECT changes() AS employees_updated;\nROLLBACK;', expect: '2.' }
    ],
    body: `<div class="tbl-wrap"><table class="t"><tr><th></th><th>Stored procedure</th><th>Function</th></tr>
<tr><td>Called</td><td>EXEC / CALL, as its own statement</td><td>inside a query: SELECT fn(x)</td></tr>
<tr><td>Returns</td><td>output parameters, result sets</td><td>one value, or a table</td></tr>
<tr><td>Changes data</td><td>yes</td><td>generally no</td></tr></table></div>`,
    warn: ["Dynamic SQL inside a procedure brings SQL injection back: <code>EXEC('… WHERE name = ''' + @name + '''')</code>. Use sp_executesql with parameters, EXECUTE … USING, or prepared statements.",
      'Scalar functions in WHERE or SELECT run once per row: 10 million rows means 10 million calls. Prefer joins or inline table-valued functions.'] },
  { id: 'triggers', title: 'Triggers',
    plain: 'A trigger is code the database runs automatically when rows are inserted, updated or deleted. Nobody calls it; it fires as a side effect.',
    examples: [
      { t: 'An audit log of salary changes (SQLite)', sql: "DROP TABLE IF EXISTS salary_audit;\nCREATE TABLE salary_audit (\n  emp_id INT, old_salary INT, new_salary INT, changed_at TIMESTAMP\n);\n\nDROP TRIGGER IF EXISTS trg_employees_salary_audit;\nCREATE TRIGGER trg_employees_salary_audit\nAFTER UPDATE OF salary ON employees\nFOR EACH ROW\nWHEN OLD.salary IS NOT NEW.salary\nBEGIN\n  INSERT INTO salary_audit (emp_id, old_salary, new_salary, changed_at)\n  VALUES (OLD.emp_id, OLD.salary, NEW.salary, datetime('now'));\nEND;\n\nUPDATE employees SET salary = salary * 1.05 WHERE dept_id = 10;\nSELECT emp_id, old_salary, new_salary FROM salary_audit;", expect: 'Meena 70000 → 73500, John 55000 → 57750. Reset database afterwards to restore salaries.' }
    ],
    dialects: [
      { db: 'SQL Server', code: "CREATE OR ALTER TRIGGER trg_employees_salary_audit\nON dbo.employees\nAFTER UPDATE\nAS\nBEGIN\n  SET NOCOUNT ON;\n  IF NOT UPDATE(salary) RETURN;\n  -- inserted = new rows, deleted = old rows; may contain MANY rows\n  INSERT INTO dbo.salary_audit (emp_id, old_salary, new_salary, changed_at)\n  SELECT d.emp_id, d.salary, i.salary, SYSDATETIME()\n  FROM deleted d\n  JOIN inserted i ON i.emp_id = d.emp_id\n  WHERE ISNULL(d.salary, -1) <> ISNULL(i.salary, -1);\nEND;" },
      { db: 'PostgreSQL', code: "CREATE OR REPLACE FUNCTION log_salary_change() RETURNS trigger\nLANGUAGE plpgsql AS $$\nBEGIN\n  INSERT INTO salary_audit (emp_id, old_salary, new_salary, changed_at)\n  VALUES (OLD.emp_id, OLD.salary, NEW.salary, now());\n  RETURN NEW;\nEND;\n$$;\n\nCREATE TRIGGER trg_employees_salary_audit\nAFTER UPDATE OF salary ON employees\nFOR EACH ROW\nWHEN (OLD.salary IS DISTINCT FROM NEW.salary)\nEXECUTE FUNCTION log_salary_change();" },
      { db: 'MySQL', code: "DELIMITER //\nCREATE TRIGGER trg_employees_salary_audit\nAFTER UPDATE ON employees\nFOR EACH ROW\nBEGIN\n  IF NOT (OLD.salary <=> NEW.salary) THEN   -- <=> is NULL-safe =\n    INSERT INTO salary_audit (emp_id, old_salary, new_salary, changed_at)\n    VALUES (OLD.emp_id, OLD.salary, NEW.salary, NOW());\n  END IF;\nEND //\nDELIMITER ;" },
      { db: 'Oracle', code: "CREATE OR REPLACE TRIGGER trg_employees_salary_audit\nAFTER UPDATE OF salary ON employees\nFOR EACH ROW\nWHEN (DECODE(OLD.salary, NEW.salary, 1, 0) = 0)   -- NULL-safe compare\nBEGIN\n  INSERT INTO salary_audit (emp_id, old_salary, new_salary, changed_at)\n  VALUES (:OLD.emp_id, :OLD.salary, :NEW.salary, SYSTIMESTAMP);\nEND;\n/" }
    ],
    body: '<p><b>Good uses:</b> audit trails that must catch every change, rules constraints can\'t express, keeping a summary in sync. <b>Often better:</b> constraints for simple rules, application code for workflows, built-in temporal/history features.</p>',
    warn: ['The single-row trigger bug (SQL Server): <code>SELECT @old = salary FROM deleted</code> assumes one row. SQL Server fires once per statement, so a 500-row UPDATE logs only one row. Treat inserted and deleted as tables.',
      'Triggers hide work, run once per row on bulk loads, can cascade, and roll back the statement if they fail. Never call email or HTTP from a trigger.'] }
 ]},
 { name: 'Performance', topics: [
  { id: 'index-work', title: 'How indexes work',
    plain: 'An index is a separate, sorted copy of some columns, stored as a <b>B-tree</b>: a root page of signposts, and leaf pages with every value in order, each pointing to its row. Even 10 million rows need only 3–4 levels.',
    think: 'A composite index on (dept_id, salary) is a phone book sorted by last name, then first name. Finding "Sharma" is easy, "Sharma, Ravi" easier. Finding everyone called "Ravi" means reading the whole book.',
    body: `<h2>The leftmost rule</h2><div class="tbl-wrap"><table class="t"><tr><th>Query</th><th>Can it use (dept_id, salary)?</th></tr>
<tr><td>WHERE dept_id = 20</td><td>Yes, a seek</td></tr><tr><td>WHERE dept_id = 20 AND salary &gt; 100000</td><td>Yes, the best case</td></tr>
<tr><td>WHERE salary &gt; 100000</td><td>No: salaries are scattered across departments</td></tr></table></div>
<p>Put columns compared with <code>=</code> first and the range column last. If you search by each column separately and together, create <code>(dept_id, salary)</code> and <code>(salary)</code>. Don't also add <code>(dept_id)</code>: it's a duplicate.</p>`,
    examples: [
      { t: 'Leftmost rule in a query plan', sql: "CREATE INDEX IF NOT EXISTS IX_emp_dept_salary ON employees (dept_id, salary);\n\nEXPLAIN QUERY PLAN SELECT name FROM employees WHERE dept_id = 20;\nEXPLAIN QUERY PLAN SELECT name FROM employees WHERE dept_id = 20 AND salary > 100000;\nEXPLAIN QUERY PLAN SELECT name FROM employees WHERE salary > 100000;", expect: 'The first two SEARCH using the index; the last one SCANs.' },
      { t: 'Covering index: no trip back to the table', sql: "CREATE INDEX IF NOT EXISTS IX_emp_dept_cover ON employees (dept_id, name, salary);\n\nEXPLAIN QUERY PLAN\nSELECT name, salary FROM employees WHERE dept_id = 20;", expect: 'SEARCH … USING <b>COVERING INDEX</b>: the answer comes from the index alone.' }
    ],
    dialects: [
      { db: 'SQL Server', code: 'CREATE INDEX IX_BigTable_FilterCol\nON dbo.BigTable (FilterCol)\nINCLUDE (ColA, ColB, ColC)   -- carried along, not searchable\nWITH (ONLINE = ON);         -- keep the table usable (Enterprise / Azure)' },
      { db: 'PostgreSQL', code: 'CREATE INDEX CONCURRENTLY ix_emp_dept_cover\nON employees (dept_id) INCLUDE (name, salary);' },
      { db: 'MySQL / Oracle', code: '-- no INCLUDE: add the extra columns to the end of the key\nCREATE INDEX ix_emp_dept_cover ON employees (dept_id, name, salary);' }
    ],
    tips: ['SQL Server and MySQL InnoDB store the table itself as a clustered index on the primary key. PostgreSQL and Oracle store an unsorted heap, and every index points to a row location.'],
    warn: ['Indexes are not free: each is an extra copy on disk, and every INSERT, DELETE and indexed UPDATE must maintain it. Add indexes that real, frequent queries need.'] },
  { id: 'index-choose', title: 'Checking and choosing indexes',
    plain: 'First check which indexes exist and whether your column is the first one in the key. Then decide whether an index will help.',
    examples: [
      { t: 'List indexes (SQLite)', sql: "PRAGMA index_list('employees');" },
      { t: 'Columns of one index', sql: "CREATE INDEX IF NOT EXISTS IX_emp_dept_salary ON employees (dept_id, salary);\nPRAGMA index_info('IX_emp_dept_salary');" },
      { t: 'Index exists but isn\'t used: function on the column', sql: "CREATE INDEX IF NOT EXISTS IX_emp_hire ON employees (hire_date);\n\n-- uses SCAN\nEXPLAIN QUERY PLAN\nSELECT name FROM employees WHERE strftime('%Y', hire_date) = '2021';\n\n-- uses SEARCH\nEXPLAIN QUERY PLAN\nSELECT name FROM employees\nWHERE hire_date >= '2021-01-01' AND hire_date < '2022-01-01';" }
    ],
    dialects: [
      { db: 'SQL Server', code: "EXEC sp_helpindex 'dbo.employees';" }, { db: 'MySQL', code: 'SHOW INDEX FROM employees;' },
      { db: 'PostgreSQL', code: "SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'employees';" },
      { db: 'Oracle', code: "SELECT index_name, column_name, column_position\nFROM user_ind_columns WHERE table_name = 'EMPLOYEES';" }
    ],
    body: `<h2>When an index exists but isn't used</h2><div class="tbl-wrap"><table class="t"><tr><th>Cause</th><th>Example</th><th>Fix</th></tr>
<tr><td>Function on the column</td><td>YEAR(hire_date) = 2021</td><td>a date range</td></tr>
<tr><td>Maths on the column</td><td>salary * 12 &gt; 1000000</td><td>salary &gt; 1000000 / 12.0</td></tr>
<tr><td>Type mismatch</td><td>text column vs a number; VARCHAR vs NVARCHAR</td><td>match the column type exactly</td></tr>
<tr><td>Leading wildcard</td><td>LIKE '%co.com'</td><td>full-text search, or search from the start</td></tr>
<tr><td>Not the first column</td><td>index (dept_id, hire_date), search on hire_date</td><td>an index starting with hire_date</td></tr>
<tr><td>OR across two columns</td><td>dept_id = 10 OR email = 'x'</td><td>two queries with UNION ALL</td></tr>
<tr><td>Most of the table matches</td><td>status = 'shipped' (90%)</td><td>nothing: a scan is cheaper</td></tr>
<tr><td>Stale statistics</td><td>estimates far from actual rows</td><td>refresh statistics</td></tr></table></div>
<h2>Checklist before creating an index</h2><ol><li>Is the table large (about 100,000+ rows) or growing toward that?</li><li>Do frequent or important queries search, join or sort on this column?</li><li>Does a typical search return only a small share of rows?</li><li>Is the table read much more often than changed?</li><li>Is there no existing index already starting with this column?</li></ol>`,
    tips: ["For a few-value column where you only search the rare value, index just those rows: <code>CREATE INDEX IX_orders_pending ON orders (order_date) WHERE status = 'pending';</code> (filtered index in SQL Server, partial index in PostgreSQL and SQLite)."] },
  { id: 'query-analysis', title: 'Query analysis on a large table',
    plain: 'A query that takes 2 ms on a small test table can take 20 seconds in production. Build realistic data, read the plan, measure, and see how the cost grows.',
    examples: [
      { t: 'Step 1: build big_orders (200,000 rows)', sql: BIG_ORDERS, expect: 'Takes a few seconds. Each result shows how long its statement took.' },
      { t: 'Step 2: measure without an index', sql: "EXPLAIN QUERY PLAN\nSELECT order_id, amount FROM big_orders WHERE emp_id = 42;\n\nSELECT order_id, amount FROM big_orders WHERE emp_id = 42;", expect: 'SCAN big_orders. Note the time.' },
      { t: 'Step 3: add the index and measure again', sql: "CREATE INDEX IF NOT EXISTS ix_big_orders_emp ON big_orders (emp_id);\n\nEXPLAIN QUERY PLAN\nSELECT order_id, amount FROM big_orders WHERE emp_id = 42;\n\nSELECT order_id, amount FROM big_orders WHERE emp_id = 42;", expect: 'SEARCH using the index, and a much smaller time.' },
      { t: 'Refresh statistics', sql: 'ANALYZE big_orders;' }
    ],
    dialects: [
      { db: 'MySQL 8.0.18+', code: 'EXPLAIN ANALYZE SELECT ...;\nANALYZE TABLE big_orders;' },
      { db: 'PostgreSQL', code: 'EXPLAIN (ANALYZE, BUFFERS) SELECT ...;\nANALYZE big_orders;' },
      { db: 'SQL Server', code: 'SET STATISTICS IO, TIME ON;\n-- then run the query with "Include Actual Execution Plan" (Ctrl+M)\nUPDATE STATISTICS dbo.big_orders;' },
      { db: 'Oracle', code: "SELECT /*+ GATHER_PLAN_STATISTICS */ ...;\nSELECT * FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(NULL, NULL, 'ALLSTATS LAST'));\nEXEC DBMS_STATS.GATHER_TABLE_STATS(USER, 'BIG_ORDERS');" }
    ],
    body: `<h2>The numbers that matter</h2><ul><li><b>Rows read vs rows returned</b>: far more read than returned means a missing or unusable index.</li>
<li><b>Pages read</b>: total work done; the best number to compare before and after.</li><li><b>Estimated vs actual rows</b>: a big gap means the optimizer guessed wrong.</li>
<li><b>CPU vs elapsed time</b>: elapsed much bigger means waiting (locks, disk, network).</li><li><b>Spills to disk</b>: a sort or hash ran out of memory.</li></ul>
<h2>How the cost grows</h2><p>Run the query at 10k, 100k, 1M and 10M rows. Flat means it seeks and will stay fast. Growing with the table means it scans. Growing faster than the table usually means a sort or hash no longer fits in memory.</p>`,
    warn: ['EXPLAIN ANALYZE really runs the statement. On an UPDATE or DELETE it changes data: wrap it in BEGIN … ROLLBACK.', '"Index Scan" means opposite things: good in PostgreSQL (uses the index), but in SQL Server it reads the whole index.'] },
  { id: 'slow-query', title: 'Diagnosing a slow query, step by step',
    plain: 'Don\'t guess. Follow the same six steps: find it, measure it, see where time goes, read the plan, fix the cause, measure again.',
    body: `<ol><li><b>Find</b> the slow query: sort the server's query stats by total time. A 50 ms query run 100,000 times a day costs more than one 10-second report.</li>
<li><b>Measure</b> it with the real parameter values: pages read, CPU time, elapsed time. Run twice; use the second run.</li>
<li><b>Where does the time go?</b> Reading too much, planning, waiting on locks, sorting, sending too much, or too many calls.</li>
<li><b>Read the plan</b>: table scans on big tables, key lookups repeated many times, thick arrows early and thin at the end, warnings.</li>
<li><b>Fix</b> the cause you found, one change at a time.</li><li><b>Measure again</b> and compare with step 2.</li></ol>
<h2>Worked example: a slow orders page</h2><p>On 10 million rows this took about 4 seconds and read 60,000 pages to return 35 rows. The fix: turn <code>YEAR()</code> into a date range, select only needed columns, and add a matching index. Afterwards: about 4 pages and 1 ms, and the sort disappeared because the index already delivers rows in date order.</p>`,
    examples: [
      { t: 'Before (needs big_orders)', sql: "EXPLAIN QUERY PLAN\nSELECT *\nFROM big_orders\nWHERE emp_id = 42\n  AND strftime('%Y', order_date) = '2026'\n  AND status = 'shipped'\nORDER BY order_date DESC;" },
      { t: 'After: date range + matching index', sql: "CREATE INDEX IF NOT EXISTS IX_big_emp_status_date\n  ON big_orders (emp_id, status, order_date, amount);\n\nEXPLAIN QUERY PLAN\nSELECT order_id, order_date, amount\nFROM big_orders\nWHERE emp_id = 42\n  AND status = 'shipped'\n  AND order_date >= '2026-01-01' AND order_date < '2027-01-01'\nORDER BY order_date DESC;", expect: 'No "USE TEMP B-TREE FOR ORDER BY" step: the sort is gone.' }
    ],
    dialects: [
      { db: 'SQL Server: top queries', code: 'SELECT TOP 10\n  qs.execution_count,\n  qs.total_elapsed_time / qs.execution_count / 1000 AS avg_ms,\n  qs.total_logical_reads / qs.execution_count AS avg_pages_read,\n  SUBSTRING(st.text, 1, 200) AS query_text\nFROM sys.dm_exec_query_stats qs\nCROSS APPLY sys.dm_exec_sql_text(qs.sql_handle) st\nORDER BY qs.total_elapsed_time DESC;' },
      { db: 'SQL Server: who is blocking', code: 'SELECT r.session_id, r.wait_type, r.blocking_session_id,\n       SUBSTRING(t.text, 1, 200) AS query_text\nFROM sys.dm_exec_requests r\nCROSS APPLY sys.dm_exec_sql_text(r.sql_handle) t\nWHERE r.session_id <> @@SPID;' },
      { db: 'PostgreSQL: top queries', code: 'SELECT query, calls,\n       round(mean_exec_time::numeric, 1) AS avg_ms,\n       round(total_exec_time::numeric) AS total_ms\nFROM pg_stat_statements\nORDER BY total_exec_time DESC\nLIMIT 10;' },
      { db: 'MySQL: top queries', code: 'SELECT DIGEST_TEXT, COUNT_STAR AS calls,\n       AVG_TIMER_WAIT / 1e9 AS avg_ms,\n       SUM_ROWS_EXAMINED, SUM_ROWS_SENT\nFROM performance_schema.events_statements_summary_by_digest\nORDER BY SUM_TIMER_WAIT DESC\nLIMIT 10;' }
    ] },
  { id: 'perf-problems', title: 'Critical performance problems',
    plain: 'The query is correct, an index exists, it was fast in testing, and yet production is slow. These are the usual reasons.',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>#</th><th>Problem</th><th>Main symptom</th><th>Main fix</th></tr>
<tr><td>1</td><td>Parameter sniffing</td><td>slow for some values, or suddenly</td><td>recompile, optimise for unknown, split queries</td></tr>
<tr><td>2</td><td>Implicit conversion</td><td>scan despite an index</td><td>identical types; exact parameter types</td></tr>
<tr><td>3</td><td>Key lookups at scale</td><td>index plan slow for many rows</td><td>covering index; fewer columns</td></tr>
<tr><td>4</td><td>Scalar functions</td><td>slow in proportion to rows</td><td>inline the logic as a join or expression</td></tr>
<tr><td>5</td><td>Row-by-row loops</td><td>jobs take hours</td><td>one set-based statement, or large batches</td></tr>
<tr><td>6</td><td>Temp data without statistics</td><td>plan built for 1 row</td><td>temp tables; ANALYZE after filling</td></tr>
<tr><td>7</td><td>Skewed or related columns</td><td>estimates off by 100×</td><td>histograms, multi-column statistics</td></tr>
<tr><td>8</td><td>Spills to disk</td><td>big sorts and groups very slow</td><td>sort less; index for order; fix estimates</td></tr>
<tr><td>9</td><td>Blocking and escalation</td><td>slow only when busy</td><td>index UPDATE/DELETE filters; short transactions</td></tr>
<tr><td>10</td><td>Catch-all search</td><td>every search slow</td><td>build SQL per filter set, or recompile</td></tr>
<tr><td>11</td><td>Deep paging and counts</td><td>later pages slower</td><td>keyset pagination; avoid exact totals</td></tr>
<tr><td>12</td><td>Unindexed foreign keys</td><td>slow deletes, blocked child table</td><td>index foreign key columns</td></tr>
<tr><td>13</td><td>Too many indexes</td><td>slow writes, large database</td><td>remove unused and duplicate indexes</td></tr></table></div>`,
    examples: [
      { t: 'Deep paging with OFFSET (needs big_orders)', sql: 'SELECT order_id, amount FROM big_orders\nORDER BY order_id\nLIMIT 20 OFFSET 150000;', expect: 'Reads and throws away 150,000 rows.' },
      { t: 'Keyset pagination: continue from the last id', sql: 'SELECT order_id, amount\nFROM big_orders\nWHERE order_id > 150000   -- the last id on the previous page\nORDER BY order_id\nLIMIT 20;' },
      { t: 'Row-by-row vs set-based', sql: "-- one statement instead of a cursor loop\nBEGIN;\nUPDATE big_orders SET status = 'shipped' WHERE status = 'pending';\nSELECT changes() AS rows_updated;\nROLLBACK;" },
      { t: 'Yes/no question: EXISTS, not COUNT', sql: 'SELECT CASE WHEN EXISTS (SELECT 1 FROM big_orders WHERE emp_id = 42)\n            THEN 1 ELSE 0 END AS has_orders;' }
    ],
    dialects: [
      { db: 'Parameter sniffing fixes', code: '-- SQL Server\nSELECT ... OPTION (RECOMPILE);\nSELECT ... OPTION (OPTIMIZE FOR (@emp_id UNKNOWN));\n-- PostgreSQL\nSET plan_cache_mode = force_custom_plan;' },
      { db: 'Implicit conversion (C#)', code: '// Slow: sent as NVARCHAR, column is VARCHAR(100)\ncmd.Parameters.AddWithValue("@email", email);\n// Fast: matches the column exactly\ncmd.Parameters.Add("@email", SqlDbType.VarChar, 100).Value = email;' },
      { db: 'Catch-all search', code: 'SELECT order_id, amount FROM big_orders\nWHERE (@emp_id IS NULL OR emp_id = @emp_id)\n  AND (@status IS NULL OR status = @status)\n  AND (@from IS NULL OR order_date >= @from);\n-- Fix: build SQL with only the supplied filters, or OPTION (RECOMPILE)' },
      { db: 'Find unused indexes', code: '-- MySQL\nSELECT * FROM sys.schema_unused_indexes;\n-- PostgreSQL\nSELECT * FROM pg_stat_user_indexes WHERE idx_scan = 0;\n-- SQL Server: sys.dm_db_index_usage_stats\n-- Oracle 12.2+: DBA_INDEX_USAGE' }
    ],
    warn: ['Usage counters reset when the server restarts. Check over a full business cycle (including month-end jobs) before dropping an index.'] },
  { id: 'in-list', title: 'Case study: a long IN list built in C#',
    plain: 'Joining IDs into the SQL text is not slow in C#; the database is. Each different list is new SQL text, so it is re-planned every call, long lists plan slowly, and it opens the door to SQL injection.',
    dialects: [
      { db: 'The problem', code: 'var sql = "SELECT ColA, ColB, ColC FROM BigTable WHERE FilterCol IN ("\n        + string.Join(",", ids) + ")";' },
      { db: 'Fix 1: covering index', code: 'CREATE INDEX IX_BigTable_FilterCol\nON dbo.BigTable (FilterCol)\nINCLUDE (ColA, ColB, ColC);' },
      { db: 'Fix 2: table-valued parameter', code: 'CREATE TYPE dbo.IdList AS TABLE (Id INT PRIMARY KEY);\n\nvar table = new DataTable();\ntable.Columns.Add("Id", typeof(int));\nforeach (var id in ids.Distinct()) table.Rows.Add(id);\n\nusing var cmd = new SqlCommand(@"\n    SELECT t.ColA, t.ColB, t.ColC\n    FROM dbo.BigTable t\n    JOIN @Ids i ON i.Id = t.FilterCol;", conn);\nvar p = cmd.Parameters.AddWithValue("@Ids", table);\np.SqlDbType = SqlDbType.Structured;\np.TypeName = "dbo.IdList";' },
      { db: 'PostgreSQL (Npgsql)', code: 'using var cmd = new NpgsqlCommand(\n    "SELECT cola, colb, colc FROM big_table WHERE filter_col = ANY(@ids)",\n    conn);\ncmd.Parameters.AddWithValue("ids", ids.Distinct().ToArray());  // int[]' }
    ],
    examples: [
      { t: 'The SQL idea: join to a list instead of a giant IN', sql: "WITH ids(id) AS (VALUES (2), (3), (4))\nSELECT o.order_id, o.emp_id, o.amount\nFROM orders o\nJOIN ids i ON i.id = o.emp_id;" }
    ],
    tips: ['Match the TVP column type to FilterCol exactly. For tens of thousands of IDs, bulk-load them into a temp table and join. For large results, stream with SqlDataReader.'] }
 ]},
 { name: 'Review', topics: [
  { id: 'bugs-adv', title: 'Spot the bug: advanced edition',
    plain: 'These run without errors and usually pass testing. The problems appear with large data, concurrency or unusual input.',
    bugs: [
      { t: 'A function around an indexed column', sql: "SELECT order_id FROM orders WHERE strftime('%Y', order_date) = '2026';\nSELECT emp_id FROM employees WHERE LOWER(email) = 'ravi@co.com';", a: 'The index is sorted by the raw column, so the function is calculated on every row: a full scan. Use a date range; store emails in one consistent case.' },
      { t: 'A number compared with a text column', sql: '-- phone_number is a VARCHAR column with an index\nSELECT name FROM customers WHERE phone_number = 9876543210;', a: "SQL Server converts the column on every row (CONVERT_IMPLICIT), so no index, and it may fail one day on '+91-98…'. Quote the value." },
      { t: 'The C# parameter that switches off the index', sql: 'cmd.CommandText = "SELECT emp_id FROM employees WHERE email = @email";\ncmd.Parameters.AddWithValue("@email", email);', a: 'AddWithValue sends NVARCHAR; against a VARCHAR column this forces a conversion. Use <code>Parameters.Add("@email", SqlDbType.VarChar, 100)</code>.' },
      { t: 'The search box', sql: "SELECT emp_id, name FROM employees WHERE name LIKE '%' + @search + '%';", a: 'A leading % can\'t use an index. Use "starts with", or full-text search.' },
      { t: 'OR across two columns', sql: 'SELECT emp_id, name FROM employees WHERE emp_id = @id OR email = @email;', a: 'No single index answers "this OR that", so it often scans. Run two indexed queries and UNION them.' },
      { t: 'One query for every search option', sql: 'SELECT emp_id, name, salary FROM employees\nWHERE (@dept_id IS NULL OR dept_id = @dept_id)\n  AND (@name IS NULL OR name = @name);', a: 'One plan must serve every combination, so it scans. Add OPTION (RECOMPILE) or build SQL with only the filled-in conditions.' },
      { t: 'Counting when you need yes or no', sql: 'SELECT COUNT(*) FROM orders WHERE emp_id = @id;  -- then: if (count > 0)', a: 'EXISTS stops at the first match: <code>SELECT CASE WHEN EXISTS (…) THEN 1 ELSE 0 END</code>.' },
      { t: 'One query per row from a loop', sql: 'foreach (var id in employeeIds)\n    cmd.CommandText = "SELECT SUM(amount) FROM orders WHERE emp_id = @id";', a: '10,000 employees means 10,000 round trips. One query: <code>SELECT emp_id, SUM(amount) FROM orders GROUP BY emp_id</code>.' },
      { t: 'Page 5,000 of the results', run: false, sql: 'SELECT order_id, amount FROM orders\nORDER BY order_id\nOFFSET 100000 ROWS FETCH NEXT 20 ROWS ONLY;', a: 'Deep pages read and discard every earlier row. Keyset: <code>WHERE order_id &gt; @last_id ORDER BY order_id</code>.' },
      { t: 'A one-row DELETE that takes 30 seconds', sql: 'DELETE FROM employees WHERE emp_id = 7;', a: 'The foreign key check scans orders because orders.emp_id has no index. SQL Server and PostgreSQL don\'t index foreign keys automatically.' },
      { t: 'The audit trigger that misses changes', sql: 'SELECT @id = d.emp_id, @old = d.salary, @new = i.salary\nFROM deleted d JOIN inserted i ON i.emp_id = d.emp_id;', a: 'SQL Server triggers fire once per statement; variables hold one row of many. Insert from inserted/deleted as tables.' }
    ] },
  { id: 'cheat-adv', title: 'Cheat sheet: four databases side by side',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Task</th><th>MySQL</th><th>PostgreSQL</th><th>SQL Server</th><th>Oracle</th></tr>
<tr><td>First N rows</td><td>LIMIT n</td><td>LIMIT n / FETCH FIRST</td><td>TOP (n)</td><td>FETCH FIRST n ROWS ONLY</td></tr>
<tr><td>Recursive CTE</td><td>WITH RECURSIVE</td><td>WITH RECURSIVE</td><td>WITH</td><td>WITH</td></tr>
<tr><td>Upsert</td><td>ON DUPLICATE KEY UPDATE</td><td>ON CONFLICT DO UPDATE</td><td>MERGE … HOLDLOCK</td><td>MERGE</td></tr>
<tr><td>Rows only in first query</td><td>EXCEPT (8.0.31+)</td><td>EXCEPT</td><td>EXCEPT</td><td>MINUS / EXCEPT (21c)</td></tr>
<tr><td>Bulk load</td><td>LOAD DATA INFILE</td><td>COPY</td><td>BULK INSERT / SqlBulkCopy</td><td>SQL*Loader</td></tr>
<tr><td>Update with join</td><td>UPDATE … JOIN … SET</td><td>UPDATE … SET … FROM</td><td>UPDATE … FROM … JOIN</td><td>MERGE</td></tr>
<tr><td>Measure a query</td><td>EXPLAIN ANALYZE</td><td>EXPLAIN (ANALYZE, BUFFERS)</td><td>SET STATISTICS IO, TIME ON</td><td>DBMS_XPLAN.DISPLAY_CURSOR</td></tr>
<tr><td>Refresh statistics</td><td>ANALYZE TABLE</td><td>ANALYZE</td><td>UPDATE STATISTICS</td><td>DBMS_STATS</td></tr>
<tr><td>Online index build</td><td>ALGORITHM=INPLACE, LOCK=NONE</td><td>CONCURRENTLY</td><td>WITH (ONLINE = ON)</td><td>ONLINE</td></tr>
<tr><td>Change a view</td><td>CREATE OR REPLACE</td><td>CREATE OR REPLACE</td><td>CREATE OR ALTER</td><td>CREATE OR REPLACE</td></tr>
<tr><td>Materialized view</td><td>summary table</td><td>MATERIALIZED VIEW</td><td>indexed view</td><td>MATERIALIZED VIEW</td></tr></table></div>` }
 ]}
]},
WORKBOOK
];

/* ------------------------------------------------------------------ */
/* Practice questions. sol = model answer, compared against yours.     */
/* check = a query run after your SQL (for INSERT/UPDATE/DDL answers). */
/* ordered = row order must match. answer = a "think" question.        */
/* ------------------------------------------------------------------ */
const PRACTICE = {
 'start': [
  { q: 'Show every column of the <code>orders</code> table.', sol: 'SELECT * FROM orders;' },
  { q: 'Show only the department names.', sol: 'SELECT dept_name FROM departments;' } ],
 'create-db': [
  { q: "Create a table <code>products</code>: product_id INT primary key, name VARCHAR(50) NOT NULL, price DECIMAL(10,2). Insert (1, 'Pen', 1.50), (2, 'Notebook', 3.25) and (3, 'Bag', 24.00).", hint: 'Start with DROP TABLE IF EXISTS products; so you can run it again. Then CREATE TABLE, then one INSERT with three rows.', sol: "DROP TABLE IF EXISTS products;\nCREATE TABLE products (\n  product_id INT PRIMARY KEY,\n  name       VARCHAR(50) NOT NULL,\n  price      DECIMAL(10,2)\n);\nINSERT INTO products (product_id, name, price) VALUES\n  (1, 'Pen', 1.50), (2, 'Notebook', 3.25), (3, 'Bag', 24.00);", check: 'SELECT * FROM products ORDER BY product_id;' },
  { q: "Create a table <code>customers</code> (customer_id INT primary key, name VARCHAR(50) NOT NULL, city VARCHAR(50)) with the rows (1, 'Anu', 'Chennai') and (2, 'Vikram', 'Bengaluru'). Then list the customers in Chennai.", sol: "DROP TABLE IF EXISTS customers;\nCREATE TABLE customers (\n  customer_id INT PRIMARY KEY,\n  name        VARCHAR(50) NOT NULL,\n  city        VARCHAR(50)\n);\nINSERT INTO customers (customer_id, name, city) VALUES\n  (1, 'Anu', 'Chennai'), (2, 'Vikram', 'Bengaluru');\nSELECT * FROM customers WHERE city = 'Chennai';" },
  { q: "Create the same <code>customers</code> table, add a <code>phone</code> column with ALTER TABLE, and finish with <code>SELECT name FROM pragma_table_info('customers');</code> to list its columns.", hint: 'ALTER TABLE customers ADD COLUMN phone VARCHAR(20);', sol: "DROP TABLE IF EXISTS customers;\nCREATE TABLE customers (\n  customer_id INT PRIMARY KEY,\n  name        VARCHAR(50) NOT NULL,\n  city        VARCHAR(50)\n);\nALTER TABLE customers ADD COLUMN phone VARCHAR(20);\nSELECT name FROM pragma_table_info('customers');", ordered: true } ],
 'what-is-sql': [
  { q: 'List the email of every employee.', sol: 'SELECT email FROM employees;' },
  { q: "List each order's id and status.", sol: 'SELECT order_id, status FROM orders;' } ],
 'words': [
  { q: 'Show only the primary key column of <code>departments</code>.', sol: 'SELECT dept_id FROM departments;' },
  { q: "<code>employees.dept_id</code> is a foreign key. Show each employee's name next to it.", sol: 'SELECT name, dept_id FROM employees;' },
  { q: 'Which word means "a group of changes that succeed together or are undone together", and which means "a rule the database enforces"?', answer: 'A transaction, and a constraint.' } ],
 'select': [
  { q: "Show each employee's name and their salary plus 5,000, named <code>new_salary</code>.", sol: 'SELECT name, salary + 5000 AS new_salary\nFROM employees;' },
  { q: "Show each order's id, amount, and the amount with 10% tax (amount * 1.1) named <code>with_tax</code>.", sol: 'SELECT order_id, amount, amount * 1.1 AS with_tax\nFROM orders;' },
  { q: 'Using the table alias <code>o</code>, show o.order_id and o.status from orders.', sol: 'SELECT o.order_id, o.status\nFROM orders AS o;' } ],
 'distinct': [
  { q: 'List each different order status once.', sol: 'SELECT DISTINCT status FROM orders;' },
  { q: 'List each employee id that has at least one order, once each.', sol: 'SELECT DISTINCT emp_id FROM orders;' } ],
 'data-types': [
  { q: "Show each employee's name and the storage type of their salary, using <code>typeof(salary)</code>.", hint: 'typeof() is a SQLite function that returns integer, real, text, blob or null.', sol: 'SELECT name, typeof(salary) FROM employees;' },
  { q: "Sort the text values '10', '2' and '33' as numbers (2, 10, 33) using CAST.", hint: 'ORDER BY CAST(v AS INTEGER)', sol: "SELECT v FROM (\n  SELECT '10' AS v UNION ALL SELECT '2' UNION ALL SELECT '33'\n)\nORDER BY CAST(v AS INTEGER);", ordered: true },
  { q: 'Which type would you choose for an order amount in rupees, and why not FLOAT?', answer: 'DECIMAL(10,2). FLOAT stores approximate values, so tiny rounding errors add up to wrong totals.' } ],
 'where': [
  { q: 'Employees hired on or after 2022-01-01: name and hire_date.', sol: "SELECT name, hire_date FROM employees\nWHERE hire_date >= '2022-01-01';" },
  { q: 'All orders with an amount below 400.', sol: 'SELECT * FROM orders WHERE amount < 400;' },
  { q: 'Employees not in department 20: name and dept_id. Before you check, predict whether Priya appears.', sol: 'SELECT name, dept_id FROM employees\nWHERE dept_id <> 20;' } ],
 'and-or': [
  { q: 'Shipped orders with an amount above 400.', sol: "SELECT * FROM orders\nWHERE status = 'shipped' AND amount > 400;" },
  { q: 'Employees in Sales (10) or HR (30) hired after 2021-01-01: name only.', hint: 'Put brackets around the OR.', sol: "SELECT name FROM employees\nWHERE (dept_id = 10 OR dept_id = 30)\n  AND hire_date > '2021-01-01';" } ],
 'in-between': [
  { q: "Orders whose status is 'pending' or 'cancelled', using IN.", sol: "SELECT * FROM orders\nWHERE status IN ('pending', 'cancelled');" },
  { q: 'Employees earning between 60,000 and 90,000: name and salary.', sol: 'SELECT name, salary FROM employees\nWHERE salary BETWEEN 60000 AND 90000;' },
  { q: 'Employees hired in 2020 or 2021, using the safe range (&gt;= and &lt;): name and hire_date.', sol: "SELECT name, hire_date FROM employees\nWHERE hire_date >= '2020-01-01' AND hire_date < '2022-01-01';" } ],
 'like': [
  { q: "Names that contain the letter 'e'.", sol: "SELECT name FROM employees WHERE name LIKE '%e%';" },
  { q: 'Names with exactly four letters.', hint: 'Four underscores: _ matches exactly one character.', sol: "SELECT name FROM employees WHERE name LIKE '____';" },
  { q: "Emails that start with 'k' or 'p'.", sol: "SELECT email FROM employees\nWHERE email LIKE 'k%' OR email LIKE 'p%';" } ],
 'null': [
  { q: 'Employees whose salary is unknown.', sol: 'SELECT name FROM employees WHERE salary IS NULL;' },
  { q: "Each order's id and amount, showing 0 instead of NULL (call it amount).", sol: 'SELECT order_id, COALESCE(amount, 0) AS amount FROM orders;' },
  { q: 'Names of the employees who have a department.', sol: 'SELECT name FROM employees WHERE dept_id IS NOT NULL;' } ],
 'order-by': [
  { q: 'All orders sorted by amount, largest first.', sol: 'SELECT * FROM orders ORDER BY amount DESC;', ordered: true },
  { q: 'Employees by hire date, oldest first: name and hire_date.', sol: 'SELECT name, hire_date FROM employees ORDER BY hire_date;', ordered: true } ],
 'limit': [
  { q: 'The two most recent orders: order_id and order_date.', sol: 'SELECT order_id, order_date FROM orders\nORDER BY order_date DESC\nLIMIT 2;' },
  { q: 'The lowest-paid employee whose salary is known: name and salary.', sol: 'SELECT name, salary FROM employees\nWHERE salary IS NOT NULL\nORDER BY salary\nLIMIT 1;' } ],
 'aggregates': [
  { q: 'How many orders are there, and how many have an amount? (two columns)', sol: 'SELECT COUNT(*), COUNT(amount) FROM orders;' },
  { q: 'The total and the average order amount.', sol: 'SELECT SUM(amount), AVG(amount) FROM orders;' },
  { q: 'The earliest and the latest hire date.', sol: 'SELECT MIN(hire_date), MAX(hire_date) FROM employees;' } ],
 'group-by': [
  { q: 'Number of orders per status.', sol: 'SELECT status, COUNT(*) FROM orders GROUP BY status;' },
  { q: 'Total order amount per employee: emp_id and total.', sol: 'SELECT emp_id, SUM(amount) AS total FROM orders GROUP BY emp_id;' } ],
 'having': [
  { q: 'Employee ids with more than one order.', sol: 'SELECT emp_id FROM orders\nGROUP BY emp_id\nHAVING COUNT(*) > 1;' },
  { q: 'Statuses whose total amount is above 500: status and total.', sol: 'SELECT status, SUM(amount) AS total FROM orders\nGROUP BY status\nHAVING SUM(amount) > 500;' } ],
 'inner-join': [
  { q: 'Each order with the name of the employee who made it: order_id, name, amount.', sol: 'SELECT o.order_id, e.name, o.amount\nFROM orders o\nJOIN employees e ON e.emp_id = o.emp_id;' },
  { q: 'Names of the employees in Engineering, using a join to departments.', sol: "SELECT e.name\nFROM employees e\nJOIN departments d ON d.dept_id = e.dept_id\nWHERE d.dept_name = 'Engineering';" } ],
 'left-join': [
  { q: 'Every employee with their order ids; employees without orders show NULL. Columns name and order_id.', sol: 'SELECT e.name, o.order_id\nFROM employees e\nLEFT JOIN orders o ON o.emp_id = e.emp_id;' },
  { q: 'Employees who have no orders at all.', sol: 'SELECT e.name\nFROM employees e\nLEFT JOIN orders o ON o.emp_id = e.emp_id\nWHERE o.order_id IS NULL;' } ],
 'other-joins': [
  { q: "Each employee's name and their manager's salary: employee and manager_salary.", sol: 'SELECT e.name AS employee, m.salary AS manager_salary\nFROM employees e\nLEFT JOIN employees m ON m.emp_id = e.manager_id;' },
  { q: 'Every employee name and every department name with FULL OUTER JOIN (7 rows).', sol: 'SELECT e.name, d.dept_name\nFROM employees e\nFULL OUTER JOIN departments d ON d.dept_id = e.dept_id;' } ],
 'join-traps': [
  { q: "Each employee's name and how many orders they made, with all 6 employees listed once.", hint: 'LEFT JOIN, GROUP BY, and COUNT(o.order_id) rather than COUNT(*).', sol: 'SELECT e.name, COUNT(o.order_id) AS orders\nFROM employees e\nLEFT JOIN orders o ON o.emp_id = e.emp_id\nGROUP BY e.emp_id, e.name;' },
  { q: 'Total salary of the employees with at least one shipped order, counting each person once.', sol: "SELECT SUM(salary) FROM employees\nWHERE emp_id IN (SELECT emp_id FROM orders WHERE status = 'shipped');" } ],
 'subqueries': [
  { q: 'Orders whose amount is above the average amount.', sol: 'SELECT * FROM orders\nWHERE amount > (SELECT AVG(amount) FROM orders);' },
  { q: 'Employees who have at least one order, using EXISTS: name only.', sol: 'SELECT name FROM employees e\nWHERE EXISTS (SELECT 1 FROM orders o WHERE o.emp_id = e.emp_id);' },
  { q: 'The name of the highest-paid employee, using a subquery with MAX.', sol: 'SELECT name FROM employees\nWHERE salary = (SELECT MAX(salary) FROM employees);' } ],
 'case': [
  { q: "Each order with a size label: 'Unknown' if the amount is NULL, 'Large' if 500 or more, otherwise 'Small'. Columns order_id and size.", sol: "SELECT order_id,\n       CASE\n         WHEN amount IS NULL THEN 'Unknown'\n         WHEN amount >= 500 THEN 'Large'\n         ELSE 'Small'\n       END AS size\nFROM orders;" },
  { q: "Count the employees hired before 2022 and from 2022 on, labelled 'Before 2022' and '2022 or later'.", sol: "SELECT CASE WHEN hire_date < '2022-01-01' THEN 'Before 2022'\n            ELSE '2022 or later' END AS era,\n       COUNT(*) AS people\nFROM employees\nGROUP BY era;" } ],
 'union': [
  { q: 'One column listing every employee name and every department name (10 rows).', sol: 'SELECT name FROM employees\nUNION\nSELECT dept_name FROM departments;' },
  { q: 'Employee ids that either earn over 80,000 or have a shipped order, without duplicates.', sol: "SELECT emp_id FROM employees WHERE salary > 80000\nUNION\nSELECT emp_id FROM orders WHERE status = 'shipped';" } ],
 'query-order': [
  { q: 'Departments (dept_id) with an average salary above 70,000, as <code>avg_sal</code>, highest first.', sol: 'SELECT dept_id, AVG(salary) AS avg_sal\nFROM employees\nGROUP BY dept_id\nHAVING AVG(salary) > 70000\nORDER BY avg_sal DESC;', ordered: true },
  { q: 'The top 2 employees by annual salary (salary * 12 AS annual), using the alias in ORDER BY: name and annual.', sol: 'SELECT name, salary * 12 AS annual\nFROM employees\nORDER BY annual DESC\nLIMIT 2;', ordered: true },
  { q: 'Why does <code>WHERE annual &gt; 1000000</code> fail when annual is a SELECT alias?', answer: 'WHERE runs before SELECT, so the alias doesn\'t exist yet. Repeat the expression (salary * 12 &gt; 1000000) or wrap the query in a subquery or CTE.' } ],
 'insert': [
  { q: "Add department 50, 'Finance'.", sol: "INSERT INTO departments (dept_id, dept_name) VALUES (50, 'Finance');", check: 'SELECT * FROM departments ORDER BY dept_id;' },
  { q: "Add order 106 for employee 5: amount 75.00, date 2026-04-01, status 'pending'.", sol: "INSERT INTO orders (order_id, emp_id, amount, order_date, status)\nVALUES (106, 5, 75.00, '2026-04-01', 'pending');", check: 'SELECT * FROM orders ORDER BY order_id;' } ],
 'update': [
  { q: "Change the status of order 104 to 'cancelled'.", sol: "UPDATE orders SET status = 'cancelled' WHERE order_id = 104;", check: 'SELECT * FROM orders ORDER BY order_id;' },
  { q: "Set Karthik's (emp_id 6) salary to 58000.", sol: 'UPDATE employees SET salary = 58000 WHERE emp_id = 6;', check: 'SELECT emp_id, salary FROM employees ORDER BY emp_id;' } ],
 'delete': [
  { q: 'Delete every pending order.', sol: "DELETE FROM orders WHERE status = 'pending';", check: 'SELECT * FROM orders ORDER BY order_id;' },
  { q: 'Delete the orders made before 2026-02-01.', sol: "DELETE FROM orders WHERE order_date < '2026-02-01';", check: 'SELECT * FROM orders ORDER BY order_id;' } ],
 'constraints': [
  { q: "Create a table <code>projects</code>: project_id INT primary key, name VARCHAR(50) NOT NULL UNIQUE, budget DECIMAL(10,2) with CHECK (budget &gt; 0). Insert (1, 'Website', 5000).", sol: "DROP TABLE IF EXISTS projects;\nCREATE TABLE projects (\n  project_id INT PRIMARY KEY,\n  name       VARCHAR(50) NOT NULL UNIQUE,\n  budget     DECIMAL(10,2) CHECK (budget > 0)\n);\nINSERT INTO projects (project_id, name, budget) VALUES (1, 'Website', 5000);", check: 'SELECT * FROM projects;' },
  { q: "Create a table <code>tasks</code> (task_id INT primary key, title VARCHAR(50) NOT NULL, status VARCHAR(20) NOT NULL DEFAULT 'open'). Insert task 1, 'Write report', without giving a status.", sol: "DROP TABLE IF EXISTS tasks;\nCREATE TABLE tasks (\n  task_id INT PRIMARY KEY,\n  title   VARCHAR(50) NOT NULL,\n  status  VARCHAR(20) NOT NULL DEFAULT 'open'\n);\nINSERT INTO tasks (task_id, title) VALUES (1, 'Write report');", check: 'SELECT * FROM tasks;' } ],
 'transactions': [
  { q: 'In a transaction, delete all orders and count them. Then ROLLBACK and count again. The last SELECT should show 5.', sol: 'BEGIN;\nDELETE FROM orders;\nSELECT COUNT(*) FROM orders;\nROLLBACK;\nSELECT COUNT(*) AS order_count FROM orders;' },
  { q: "In a transaction, set Ravi's (emp_id 2) salary to 90000, then COMMIT.", sol: 'BEGIN;\nUPDATE employees SET salary = 90000 WHERE emp_id = 2;\nCOMMIT;', check: 'SELECT emp_id, salary FROM employees ORDER BY emp_id;' } ],
 'parameters': [
  { q: "Search for the name O'Brien without breaking the query (no rows come back; the point is no error). Show name.", hint: "Inside single quotes, write a quote as two quotes: 'O''Brien'.", sol: "SELECT name FROM employees WHERE name = 'O''Brien';" },
  { q: "Treat <code>' OR '1'='1</code> as plain text: find employees whose email equals it, so no rows come back. Show emp_id and name.", sol: "SELECT emp_id, name FROM employees\nWHERE email = ''' OR ''1''=''1';" } ],
 'index-intro': [
  { q: 'Create an index <code>IX_orders_emp_id</code> on orders (emp_id), then show the plan for <code>SELECT * FROM orders WHERE emp_id = 3</code>.', sol: 'CREATE INDEX IF NOT EXISTS IX_orders_emp_id ON orders (emp_id);\nEXPLAIN QUERY PLAN SELECT * FROM orders WHERE emp_id = 3;' },
  { q: "Show the plan for <code>SELECT name FROM employees WHERE email LIKE '%co.com'</code>. Does it SCAN or SEARCH?", sol: "EXPLAIN QUERY PLAN SELECT name FROM employees WHERE email LIKE '%co.com';" } ],
 'bugs-basic': [
  { q: 'Fix bug 3: list the departments with no employees, using NOT EXISTS.', sol: 'SELECT dept_name FROM departments d\nWHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.dept_id = d.dept_id);' },
  { q: 'Fix bug 4: every department with its employees earning over 60,000, keeping Marketing. Columns dept_name and name.', sol: 'SELECT d.dept_name, e.name\nFROM departments d\nLEFT JOIN employees e ON e.dept_id = d.dept_id\n                     AND e.salary > 60000;' },
  { q: 'Fix bug 5: the total salary of employees who have orders, each counted once.', sol: 'SELECT SUM(salary) FROM employees\nWHERE emp_id IN (SELECT emp_id FROM orders);' } ],
 'cheat-basic': [
  { q: 'Per department name: how many employees have a known salary, and their average salary. Keep departments with at least 2 such people; highest average first.', sol: 'SELECT d.dept_name, COUNT(*) AS people, AVG(e.salary) AS avg_salary\nFROM employees e\nJOIN departments d ON d.dept_id = e.dept_id\nWHERE e.salary IS NOT NULL\nGROUP BY d.dept_name\nHAVING COUNT(*) >= 2\nORDER BY avg_salary DESC;', ordered: true },
  { q: 'Employees whose shipped orders total more than 600: name and total.', sol: "SELECT e.name, SUM(o.amount) AS total\nFROM employees e\nJOIN orders o ON o.emp_id = e.emp_id\nWHERE o.status = 'shipped'\nGROUP BY e.emp_id, e.name\nHAVING SUM(o.amount) > 600;" },
  { q: "Employees missing an email or a salary, labelled 'no email' or 'no salary'. Columns name and problem.", sol: "SELECT name,\n       CASE WHEN email IS NULL THEN 'no email' ELSE 'no salary' END AS problem\nFROM employees\nWHERE email IS NULL OR salary IS NULL;" } ],
 'subq-deep': [
  { q: 'With a derived table, show each department name and its headcount (departments with employees only).', sol: 'SELECT d.dept_name, c.headcount\nFROM departments d\nJOIN (SELECT dept_id, COUNT(*) AS headcount\n      FROM employees GROUP BY dept_id) c\n  ON c.dept_id = d.dept_id;' },
  { q: "With a correlated subquery, list the orders whose amount is above that employee's own average order amount: order_id, emp_id, amount.", sol: 'SELECT o.order_id, o.emp_id, o.amount\nFROM orders o\nWHERE o.amount > (SELECT AVG(o2.amount) FROM orders o2\n                  WHERE o2.emp_id = o.emp_id);' },
  { q: 'Employees with no orders, using NOT EXISTS: name only.', sol: 'SELECT name FROM employees e\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.emp_id = e.emp_id);' } ],
 'cte': [
  { q: 'Using a CTE named <code>dept_count</code>, list every department name with its headcount, showing 0 for Marketing.', sol: 'WITH dept_count AS (\n  SELECT dept_id, COUNT(*) AS n\n  FROM employees\n  GROUP BY dept_id\n)\nSELECT d.dept_name, COALESCE(c.n, 0) AS headcount\nFROM departments d\nLEFT JOIN dept_count c ON c.dept_id = d.dept_id;' },
  { q: 'With two CTEs: first the total shipped amount per employee, then only totals above 400. Show name and total.', sol: "WITH shipped AS (\n  SELECT emp_id, SUM(amount) AS total\n  FROM orders\n  WHERE status = 'shipped'\n  GROUP BY emp_id\n),\nbig AS (\n  SELECT * FROM shipped WHERE total > 400\n)\nSELECT e.name, b.total\nFROM big b\nJOIN employees e ON e.emp_id = b.emp_id;" } ],
 'recursive-cte': [
  { q: 'Generate the numbers 1 to 5 next to their squares: n and square.', sol: 'WITH RECURSIVE nums(n) AS (\n  SELECT 1 UNION ALL SELECT n + 1 FROM nums WHERE n < 5\n)\nSELECT n, n * n AS square FROM nums;' },
  { q: 'Everyone who reports to Meena (emp_id 3), directly or indirectly. Names only.', sol: 'WITH RECURSIVE team(emp_id, name) AS (\n  SELECT emp_id, name FROM employees WHERE manager_id = 3\n  UNION ALL\n  SELECT e.emp_id, e.name\n  FROM employees e\n  JOIN team t ON e.manager_id = t.emp_id\n)\nSELECT name FROM team;' },
  { q: "Every date in January 2026 (31 rows), using <code>date(d, '+1 day')</code>.", sol: "WITH RECURSIVE days(d) AS (\n  SELECT '2026-01-01'\n  UNION ALL\n  SELECT date(d, '+1 day') FROM days WHERE d < '2026-01-31'\n)\nSELECT d FROM days;" } ],
 'window-rank': [
  { q: 'Rank the orders by amount, highest first, with RANK(). Skip NULL amounts. Columns order_id, amount, rnk.', sol: 'SELECT order_id, amount,\n       RANK() OVER (ORDER BY amount DESC) AS rnk\nFROM orders\nWHERE amount IS NOT NULL;' },
  { q: "Each employee's most recent order, using ROW_NUMBER: emp_id, order_id, order_date.", sol: 'WITH ranked AS (\n  SELECT emp_id, order_id, order_date,\n         ROW_NUMBER() OVER (PARTITION BY emp_id\n                            ORDER BY order_date DESC) AS rn\n  FROM orders\n)\nSELECT emp_id, order_id, order_date FROM ranked WHERE rn = 1;' } ],
 'window-agg': [
  { q: "Each employee's salary next to their department's average: name, dept_id, salary, dept_avg.", sol: 'SELECT name, dept_id, salary,\n       AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg\nFROM employees;' },
  { q: "Each order with the next order's amount by date, using LEAD: order_id, amount, next_amount.", sol: 'SELECT order_id, amount,\n       LEAD(amount) OVER (ORDER BY order_date) AS next_amount\nFROM orders;' },
  { q: 'A running count of hires in hire-date order: name, hire_date, hires_so_far.', sol: 'SELECT name, hire_date,\n       COUNT(*) OVER (ORDER BY hire_date\n                      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS hires_so_far\nFROM employees;' } ],
 'cond-agg': [
  { q: 'One row with the number of employees in Sales (10), Engineering (20) and HR (30) as three columns.', sol: 'SELECT SUM(CASE WHEN dept_id = 10 THEN 1 ELSE 0 END) AS sales,\n       SUM(CASE WHEN dept_id = 20 THEN 1 ELSE 0 END) AS engineering,\n       SUM(CASE WHEN dept_id = 30 THEN 1 ELSE 0 END) AS hr\nFROM employees;' },
  { q: 'Per employee: total shipped amount and total cancelled amount, using ELSE 0. Columns emp_id, shipped_amount, cancelled_amount.', sol: "SELECT emp_id,\n       SUM(CASE WHEN status = 'shipped'   THEN amount ELSE 0 END) AS shipped_amount,\n       SUM(CASE WHEN status = 'cancelled' THEN amount ELSE 0 END) AS cancelled_amount\nFROM orders\nGROUP BY emp_id;" } ],
 'set-ops': [
  { q: 'Department ids that never appear in employees, using EXCEPT.', sol: 'SELECT dept_id FROM departments\nEXCEPT\nSELECT dept_id FROM employees;' },
  { q: 'Employee ids that are managers (appear in manager_id) and also have orders, using INTERSECT.', sol: 'SELECT manager_id FROM employees\nINTERSECT\nSELECT emp_id FROM orders;' } ],
 'upsert': [
  { q: "Upsert department 30 with the name 'People Ops'. It exists, so it should be updated.", sol: "INSERT INTO departments (dept_id, dept_name)\nVALUES (30, 'People Ops')\nON CONFLICT (dept_id) DO UPDATE\nSET dept_name = EXCLUDED.dept_name;", check: 'SELECT * FROM departments ORDER BY dept_id;' },
  { q: "Insert department 40 'Brand' only if it is missing. It isn't, so nothing should change.", sol: "INSERT INTO departments (dept_id, dept_name)\nVALUES (40, 'Brand')\nON CONFLICT (dept_id) DO NOTHING;", check: 'SELECT * FROM departments ORDER BY dept_id;' },
  { q: 'Why is "UPDATE, and if 0 rows changed, INSERT" unsafe with two users?', answer: 'Both can see "0 rows updated" at the same moment and both insert: a duplicate-key error, or two rows if there is no key. A native upsert checks and writes in one atomic step.' } ],
 'bulk': [
  { q: "Insert departments 50 'Finance', 60 'Legal' and 70 'Support' with one INSERT.", sol: "INSERT INTO departments (dept_id, dept_name) VALUES\n  (50, 'Finance'), (60, 'Legal'), (70, 'Support');", check: 'SELECT * FROM departments ORDER BY dept_id;' },
  { q: 'Copy every shipped order into a new table <code>shipped_orders</code> with CREATE TABLE … AS SELECT.', sol: "DROP TABLE IF EXISTS shipped_orders;\nCREATE TABLE shipped_orders AS\nSELECT * FROM orders WHERE status = 'shipped';", check: 'SELECT * FROM shipped_orders ORDER BY order_id;' } ],
 'views': [
  { q: 'Create a view <code>order_details</code> with order_id, employee name, amount and status. Then select its shipped rows.', sol: "DROP VIEW IF EXISTS order_details;\nCREATE VIEW order_details AS\nSELECT o.order_id, e.name, o.amount, o.status\nFROM orders o\nJOIN employees e ON e.emp_id = o.emp_id;\n\nSELECT * FROM order_details WHERE status = 'shipped';" },
  { q: 'Create a view <code>dept_summary</code> (dept_name, headcount, total_salary) and select from it, highest total_salary first.', sol: 'DROP VIEW IF EXISTS dept_summary;\nCREATE VIEW dept_summary AS\nSELECT d.dept_name, COUNT(*) AS headcount, SUM(e.salary) AS total_salary\nFROM employees e\nJOIN departments d ON d.dept_id = e.dept_id\nGROUP BY d.dept_name;\n\nSELECT * FROM dept_summary ORDER BY total_salary DESC;', ordered: true } ],
 'procedures': [
  { q: 'Do the work of give_raise for Engineering (dept 20) at 10%.', hint: 'Careful: 10 / 100 is 0 in integer maths. Write 100.0, or simply salary * 1.10.', sol: 'UPDATE employees\nSET salary = salary * (1 + 10 / 100.0)\nWHERE dept_id = 20;', check: 'SELECT emp_id, salary FROM employees ORDER BY emp_id;' },
  { q: 'Without changing anything, count how many employees give_raise would update for Sales (dept 10).', sol: 'SELECT COUNT(*) FROM employees WHERE dept_id = 10;' } ],
 'triggers': [
  { q: "Create a table <code>deleted_orders</code> (order_id INT, deleted_at TEXT) and an AFTER DELETE trigger on orders that logs each deleted order_id with <code>datetime('now')</code>. Then delete order 102.", sol: "DROP TABLE IF EXISTS deleted_orders;\nCREATE TABLE deleted_orders (order_id INT, deleted_at TEXT);\n\nDROP TRIGGER IF EXISTS trg_log_deleted_orders;\nCREATE TRIGGER trg_log_deleted_orders\nAFTER DELETE ON orders\nFOR EACH ROW\nBEGIN\n  INSERT INTO deleted_orders (order_id, deleted_at)\n  VALUES (OLD.order_id, datetime('now'));\nEND;\n\nDELETE FROM orders WHERE order_id = 102;", check: 'SELECT order_id FROM deleted_orders;' },
  { q: "Create a BEFORE INSERT trigger on orders that rejects a negative amount. Then insert a valid order 106 (emp 2, amount 10, '2026-04-01', 'pending').", hint: "Inside the trigger: SELECT RAISE(ABORT, 'negative amount') WHERE NEW.amount < 0;", sol: "DROP TRIGGER IF EXISTS trg_no_negative;\nCREATE TRIGGER trg_no_negative\nBEFORE INSERT ON orders\nFOR EACH ROW\nBEGIN\n  SELECT RAISE(ABORT, 'negative amount') WHERE NEW.amount < 0;\nEND;\n\nINSERT INTO orders (order_id, emp_id, amount, order_date, status)\nVALUES (106, 2, 10, '2026-04-01', 'pending');", check: "SELECT (SELECT COUNT(*) FROM orders) AS orders,\n       (SELECT COUNT(*) FROM sqlite_master\n        WHERE type = 'trigger' AND tbl_name = 'orders') AS triggers_on_orders;" } ],
 'index-work': [
  { q: "Create a composite index <code>IX_orders_emp_date</code> on orders (emp_id, order_date), then show the plan for <code>SELECT order_id FROM orders WHERE emp_id = 3 AND order_date &gt;= '2026-01-10'</code>.", sol: "CREATE INDEX IF NOT EXISTS IX_orders_emp_date ON orders (emp_id, order_date);\nEXPLAIN QUERY PLAN\nSELECT order_id FROM orders WHERE emp_id = 3 AND order_date >= '2026-01-10';" },
  { q: "With the same index, show the plan for <code>SELECT order_id FROM orders WHERE order_date &gt;= '2026-01-10'</code>. Why can't it seek?", sol: "CREATE INDEX IF NOT EXISTS IX_orders_emp_date ON orders (emp_id, order_date);\nEXPLAIN QUERY PLAN\nSELECT order_id FROM orders WHERE order_date >= '2026-01-10';" },
  { q: 'You search by dept_id alone, by salary alone, and by both. Which indexes do you create?', answer: 'Two: (dept_id, salary) serves dept_id alone and both together; (salary) serves salary alone. A third index on (dept_id) would be a duplicate.' } ],
 'index-choose': [
  { q: "Create a partial index <code>IX_orders_pending</code> on orders (order_date) for pending orders only, then show the plan for <code>SELECT order_id FROM orders WHERE status = 'pending' AND order_date &gt; '2026-01-01'</code>.", sol: "CREATE INDEX IF NOT EXISTS IX_orders_pending ON orders (order_date) WHERE status = 'pending';\nEXPLAIN QUERY PLAN\nSELECT order_id FROM orders WHERE status = 'pending' AND order_date > '2026-01-01';" },
  { q: "Create <code>IX_orders_status</code> on orders (status), then list the indexes on orders with PRAGMA index_list.", sol: "CREATE INDEX IF NOT EXISTS IX_orders_status ON orders (status);\nPRAGMA index_list('orders');" } ],
 'query-analysis': [
  { q: 'How many big_orders rows are there per status? (Build big_orders first with Step 1.)', sol: 'SELECT status, COUNT(*) FROM big_orders GROUP BY status;' },
  { q: "Create an index <code>ix_big_emp_date</code> on big_orders (emp_id, order_date), then show the plan for employee 7's orders in March 2026.", sol: "CREATE INDEX IF NOT EXISTS ix_big_emp_date ON big_orders (emp_id, order_date);\nEXPLAIN QUERY PLAN\nSELECT order_id, amount FROM big_orders\nWHERE emp_id = 7 AND order_date >= '2026-03-01' AND order_date < '2026-04-01';" } ],
 'slow-query': [
  { q: 'Count the big_orders from 2025 using a date range instead of a function on order_date.', sol: "SELECT COUNT(*) FROM big_orders\nWHERE order_date >= '2025-01-01' AND order_date < '2026-01-01';" },
  { q: 'The 5 largest shipped orders of employee 42 in big_orders: order_id and amount.', sol: "SELECT order_id, amount FROM big_orders\nWHERE emp_id = 42 AND status = 'shipped'\nORDER BY amount DESC\nLIMIT 5;", ordered: true } ],
 'perf-problems': [
  { q: 'Keyset pagination: the 10 big_orders after order_id 500, in order: order_id and amount.', sol: 'SELECT order_id, amount FROM big_orders\nWHERE order_id > 500\nORDER BY order_id\nLIMIT 10;', ordered: true },
  { q: 'Set-based, one query: the total amount per status in big_orders.', sol: 'SELECT status, SUM(amount) AS total FROM big_orders GROUP BY status;' },
  { q: 'Match each symptom to a problem number in the table: (a) page 1 is fast, page 2,000 is slow; (b) a job that updates one row per loop takes hours; (c) deleting one employee takes 30 seconds.', answer: '(a) 11, deep paging: use keyset pagination. (b) 5, row-by-row processing: one set-based UPDATE, or large batches. (c) 12, an unindexed foreign key: index orders.emp_id.' } ],
 'in-list': [
  { q: 'Return the orders of employees 3 and 4 by joining orders to a VALUES list in a CTE: order_id and emp_id.', sol: 'WITH ids(id) AS (VALUES (3), (4))\nSELECT o.order_id, o.emp_id\nFROM orders o\nJOIN ids i ON i.id = o.emp_id;' },
  { q: "Names of the employees whose ids are in the JSON list '[1, 4, 6]', using <code>json_each</code>.", hint: "SELECT value FROM json_each('[1, 4, 6]') gives one row per id.", sol: "SELECT name FROM employees\nWHERE emp_id IN (SELECT value FROM json_each('[1, 4, 6]'));" } ],
 'bugs-adv': [
  { q: 'Fix bug 1: count the orders from 2026 without wrapping order_date in a function.', sol: "SELECT COUNT(*) FROM orders\nWHERE order_date >= '2026-01-01' AND order_date < '2027-01-01';" },
  { q: 'Fix bug 7: answer "does employee 3 have any orders?" with EXISTS, returning 1 or 0.', sol: 'SELECT CASE WHEN EXISTS (SELECT 1 FROM orders WHERE emp_id = 3)\n            THEN 1 ELSE 0 END AS has_orders;' },
  { q: 'Fix bug 8: the total order amount for every employee in one query: emp_id and total.', sol: 'SELECT emp_id, SUM(amount) AS total FROM orders GROUP BY emp_id;' } ],
 'cheat-adv': [
  { q: 'The second-highest salary, using DENSE_RANK.', sol: 'WITH r AS (\n  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS dr\n  FROM employees WHERE salary IS NOT NULL\n)\nSELECT DISTINCT salary FROM r WHERE dr = 2;' },
  { q: 'The highest-paid employee in each department, using ROW_NUMBER in a CTE: dept_name and name.', sol: 'WITH ranked AS (\n  SELECT d.dept_name, e.name,\n         ROW_NUMBER() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rn\n  FROM employees e\n  JOIN departments d ON d.dept_id = e.dept_id\n)\nSELECT dept_name, name FROM ranked WHERE rn = 1;' },
  { q: "Order totals per month, using <code>strftime('%Y-%m', order_date)</code>: month and total, in month order.", sol: "SELECT strftime('%Y-%m', order_date) AS month, SUM(amount) AS total\nFROM orders\nGROUP BY month\nORDER BY month;", ordered: true } ],

 /* Workbook exercises (from the PDF, with SQLite answers) */
 'wb-dataset': [
  { q: 'How many customers are there in each state? Columns state and customers.', sol: 'SELECT state, COUNT(*) AS customers FROM customers GROUP BY state;' },
  { q: 'Show the staging_employees rows for emp_id 16. Why are there two?', sol: 'SELECT * FROM staging_employees WHERE emp_id = 16;' },
  { q: 'Which departments have no employees, and which customers have no orders? (Answer from the "Rows to remember" table.)', answer: 'Departments 40 (Marketing), 70 (Legal) and 80 (Operations). Customers 209 to 212 (Indigo, Juniper, Kappa, Lumen).' } ],
 'wb-subq': [
  { q: 'Exercise 1.1: list the customers with at least one cancelled order, each once: customer_id and name.', sol: "SELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (SELECT 1 FROM orders o\n              WHERE o.customer_id = c.customer_id\n                AND o.status = 'cancelled')\nORDER BY c.customer_id;" },
  { q: 'Exercise 1.2: list the customers with no orders, using NOT EXISTS: customer_id, name, city.', sol: 'SELECT c.customer_id, c.name, c.city\nFROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM orders o\n                  WHERE o.customer_id = c.customer_id)\nORDER BY c.customer_id;' },
  { q: 'Exercise 1.3: with NOT EXISTS, list the departments where no employee earns less than 60,000: dept_id and dept_name. Predict the result first.', sol: 'SELECT d.dept_id, d.dept_name\nFROM departments d\nWHERE NOT EXISTS (SELECT 1 FROM employees e\n                  WHERE e.dept_id = d.dept_id\n                    AND e.salary < 60000)\nORDER BY d.dept_id;' } ],
 'wb-cte': [
  { q: 'Exercise 2.1: starting from Fatima (emp_id 11), walk upwards and list every manager above her with their distance: name and steps (Fatima herself is 0).', hint: 'Join on m.emp_id = u.manager_id to walk up instead of down.', sol: 'WITH RECURSIVE up (emp_id, name, manager_id, steps) AS (\n  SELECT emp_id, name, manager_id, 0\n  FROM employees\n  WHERE emp_id = 11\n  UNION ALL\n  SELECT m.emp_id, m.name, m.manager_id, u.steps + 1\n  FROM employees m\n  JOIN up u ON m.emp_id = u.manager_id\n)\nSELECT name, steps FROM up ORDER BY steps;', ordered: true },
  { q: 'Exercise 2.2: with a recursive CTE, count how many people are at each level of the organisation: lvl and people.', sol: 'WITH RECURSIVE org (emp_id, lvl) AS (\n  SELECT emp_id, 1 FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.emp_id, o.lvl + 1\n  FROM employees e\n  JOIN org o ON e.manager_id = o.emp_id\n)\nSELECT lvl, COUNT(*) AS people\nFROM org\nGROUP BY lvl\nORDER BY lvl;' },
  { q: 'Exercise 2.3: for every Sales employee (dept 10), show name, salary, orders taken, and the total of their non-cancelled orders, without repeating the salary. Use 0 when there is nothing.', sol: "WITH totals AS (\n  SELECT emp_id,\n         COUNT(*) AS orders_taken,\n         SUM(CASE WHEN status <> 'cancelled' THEN amount END) AS sales\n  FROM orders\n  GROUP BY emp_id\n)\nSELECT e.name, e.salary,\n       COALESCE(t.orders_taken, 0) AS orders_taken,\n       COALESCE(t.sales, 0) AS sales\nFROM employees e\nLEFT JOIN totals t ON t.emp_id = e.emp_id\nWHERE e.dept_id = 10\nORDER BY e.emp_id;" } ],
 'wb-window': [
  { q: "Exercise 3.1: for every employee with a department, show name, dept_id, salary, the department's average salary (dept_avg) and the difference (diff).", sol: 'SELECT name, dept_id, salary,\n       AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg,\n       salary - AVG(salary) OVER (PARTITION BY dept_id) AS diff\nFROM employees\nWHERE dept_id IS NOT NULL\nORDER BY dept_id, salary DESC;' },
  { q: "Exercise 3.2: one row per customer with their most recent order: customer_id, order_id, order_date, amount.", sol: 'WITH ranked AS (\n  SELECT customer_id, order_id, order_date, amount,\n         ROW_NUMBER() OVER (PARTITION BY customer_id\n                            ORDER BY order_date DESC, order_id DESC) AS rn\n  FROM orders\n)\nSELECT customer_id, order_id, order_date, amount\nFROM ranked\nWHERE rn = 1\nORDER BY customer_id;' },
  { q: "Exercise 3.3: number Acme Corp's (201) orders 1, 2, 3 … in date order (order_no), with a running count of shipped orders (shipped_so_far). Columns order_id, order_date, status, order_no, shipped_so_far.", sol: "SELECT order_id, order_date, status,\n       ROW_NUMBER() OVER (ORDER BY order_date, order_id) AS order_no,\n       SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END)\n         OVER (ORDER BY order_date, order_id\n               ROWS BETWEEN UNBOUNDED PRECEDING\n                        AND CURRENT ROW) AS shipped_so_far\nFROM orders\nWHERE customer_id = 201\nORDER BY order_date, order_id;", ordered: true } ],
 'wb-condagg': [
  { q: 'Exercise 4.1: for every department with staff: dept_name, headcount, how many earn 80,000 or more (high_earners) and how many have an unknown salary (unknown_salary), in one query.', sol: 'SELECT d.dept_name,\n       COUNT(*) AS headcount,\n       SUM(CASE WHEN e.salary >= 80000 THEN 1 ELSE 0 END) AS high_earners,\n       SUM(CASE WHEN e.salary IS NULL THEN 1 ELSE 0 END) AS unknown_salary\nFROM departments d\nJOIN employees e ON e.dept_id = d.dept_id\nGROUP BY d.dept_id, d.dept_name\nORDER BY d.dept_id;' },
  { q: "Exercise 4.2: using EXCEPT, find the customers in state 'TN' who have no orders (customer_id).", sol: "SELECT customer_id FROM customers WHERE state = 'TN'\nEXCEPT\nSELECT customer_id FROM orders\nORDER BY customer_id;" } ],
 'wb-upsert': [
  { q: "Exercise 5.1: customer 205 (Evergreen) moves to the Premium segment, and a new customer arrives: 213, 'Mosaic', 'Chennai', 'TN', 'Standard', '9840014141'. Save both with one upsert that only updates segment for existing rows.", sol: "INSERT INTO customers (customer_id, name, city, state, segment, phone)\nVALUES (205, 'Evergreen', 'Mysuru', 'KA', 'Premium', '9840055555'),\n       (213, 'Mosaic', 'Chennai', 'TN', 'Standard', '9840014141')\nON CONFLICT (customer_id) DO UPDATE\nSET segment = EXCLUDED.segment;", check: 'SELECT customer_id, name, city, segment FROM customers\nWHERE customer_id IN (205, 213) ORDER BY customer_id;' },
  { q: "Exercise 5.2: insert the staging employees who don't exist yet, keeping the newest row for each, without touching existing employees. Use no upsert syntax (works in all four databases).", hint: 'ROW_NUMBER() OVER (PARTITION BY emp_id ORDER BY loaded_at DESC), keep rn = 1, and add NOT EXISTS.', sol: 'INSERT INTO employees (emp_id, name, dept_id, manager_id, salary)\nSELECT emp_id, name, dept_id, manager_id, salary\nFROM (SELECT s.emp_id, s.name, s.dept_id, s.manager_id, s.salary,\n             ROW_NUMBER() OVER (PARTITION BY s.emp_id\n                                ORDER BY s.loaded_at DESC) AS rn\n      FROM staging_employees s) latest\nWHERE rn = 1\n  AND NOT EXISTS (SELECT 1 FROM employees e\n                  WHERE e.emp_id = latest.emp_id);', check: 'SELECT emp_id, name, salary FROM employees\nWHERE emp_id IN (7, 16, 17) ORDER BY emp_id;' },
  { q: 'Exercise 5.3: in example 5.2, MySQL (and SQLite) kept Hana at 62,000. Why, and how would you make it deterministic without ROW_NUMBER?', answer: 'Rows were processed in the order they were read: the 61,000 row inserted Hana, then the 62,000 row updated her. That order isn\'t guaranteed. ORDER BY loaded_at in the source SELECT makes the newest row arrive last, but de-duplicating the source (5.3) is clearer and works everywhere.' } ],
 'wb-bulk': [
  { q: 'Exercise 6.1: move every cancelled order to orders_archive, safely (copy and delete in one transaction).', sol: "BEGIN;\nINSERT INTO orders_archive\n  (order_id, customer_id, emp_id, amount, order_date, status)\nSELECT order_id, customer_id, emp_id, amount, order_date, status\nFROM orders WHERE status = 'cancelled';\nDELETE FROM orders WHERE status = 'cancelled';\nCOMMIT;", check: "SELECT (SELECT group_concat(order_id) FROM orders_archive) AS archived,\n       (SELECT COUNT(*) FROM orders WHERE status = 'cancelled') AS cancelled_left;" },
  { q: 'Exercise 6.2: fix the trap from 6.4, so the correlated UPDATE only touches orders that have a staging row. It must work in all four databases.', sol: 'UPDATE orders\nSET status = (SELECT s.status FROM staging_orders s\n              WHERE s.order_id = orders.order_id)\nWHERE EXISTS (SELECT 1 FROM staging_orders s\n              WHERE s.order_id = orders.order_id);', check: 'SELECT status, COUNT(*) AS orders\nFROM orders GROUP BY status ORDER BY status;' },
  { q: 'Exercise 6.3: there are 11 shipped orders. How many DELETE statements does a batched delete with a batch size of 3 run before it stops?', answer: 'Five: 3 + 3 + 3 + 2 rows, then a fifth run that deletes 0 rows and ends the loop.' } ],
 'wb-views': [
  { q: 'Exercise 7.1: create a view <code>customer_order_summary</code> (customer_id, name, orders, shipped_value) with one row per customer who has orders. Then list name, orders and shipped_value for customers whose shipped value is above 500, highest first.', sol: "DROP VIEW IF EXISTS customer_order_summary;\nCREATE VIEW customer_order_summary AS\nSELECT c.customer_id, c.name,\n       COUNT(*) AS orders,\n       SUM(CASE WHEN o.status = 'shipped' THEN o.amount ELSE 0 END) AS shipped_value\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name;\n\nSELECT name, orders, shipped_value\nFROM customer_order_summary\nWHERE shipped_value > 500\nORDER BY shipped_value DESC;", ordered: true },
  { q: "Exercise 7.2: the view sales_staff has WITH CHECK OPTION and WHERE dept_id = 10. Which succeed? (1) UPDATE sales_staff SET salary = 66000 WHERE emp_id = 4; (2) INSERT INTO sales_staff (emp_id, name, dept_id, salary) VALUES (18, 'Mira', 20, 50000); (3) UPDATE sales_staff SET salary = 70000 WHERE emp_id = 2;", answer: '(1) succeeds: John stays in Sales. (2) fails: a row with dept_id 20 wouldn\'t be visible through the view. (3) succeeds but changes nothing: Ravi is in Engineering, so the UPDATE matches 0 rows.' } ],
 'wb-procs': [
  { q: 'Exercise 8.1: give Support (dept 60) a 10% raise, as give_raise(60, 10) would. Predict the new salaries first.', sol: 'UPDATE employees\nSET salary = salary * (1 + 10 / 100.0)\nWHERE dept_id = 60;', check: 'SELECT emp_id, name, salary FROM employees\nWHERE dept_id = 60 ORDER BY emp_id;' },
  { q: 'Exercise 8.2: do what move_employee(5, 40) does: move Priya (5) into Marketing (40).', sol: 'UPDATE employees SET dept_id = 40 WHERE emp_id = 5;', check: 'SELECT e.name, d.dept_name\nFROM employees e JOIN departments d ON d.dept_id = e.dept_id\nWHERE e.emp_id = 5;' },
  { q: 'Why does move_employee check "not found" if the foreign key already protects dept_id?', answer: 'The foreign key catches a wrong department (99 fails). It can\'t catch a wrong employee id: that UPDATE just matches 0 rows silently. The "not found" check turns that into an error.' } ],
 'wb-triggers': [
  { q: 'Exercise 9.1: create the NULL-safe audit trigger from 9.1, then run these three statements: (1) UPDATE employees SET salary = salary + 1000 WHERE dept_id = 50; (2) UPDATE employees SET name = \'Arjun K\' WHERE emp_id = 8; (3) UPDATE employees SET salary = NULL WHERE emp_id = 15;', hint: 'Predict first: how many audit rows will there be?', sol: "DROP TRIGGER IF EXISTS trg_employees_salary_audit;\nCREATE TRIGGER trg_employees_salary_audit\nAFTER UPDATE OF salary ON employees\nFOR EACH ROW\nWHEN OLD.salary IS NOT NEW.salary\nBEGIN\n  INSERT INTO salary_audit (emp_id, old_salary, new_salary, changed_at)\n  VALUES (OLD.emp_id, OLD.salary, NEW.salary, datetime('now'));\nEND;\n\nUPDATE employees SET salary = salary + 1000 WHERE dept_id = 50;\nUPDATE employees SET name = 'Arjun K' WHERE emp_id = 8;\nUPDATE employees SET salary = NULL WHERE emp_id = 15;", check: 'SELECT emp_id, old_salary, new_salary FROM salary_audit ORDER BY emp_id;' },
  { q: "Exercise 9.2: write a trigger that stores every new employee's email in lower case, and test it with (16, 'Hana', 50, 12, 61000, 'HANA@CO.COM').", hint: 'SQLite can\'t assign to NEW, so use AFTER INSERT and UPDATE the new row.', sol: "DROP TRIGGER IF EXISTS trg_lower_email;\nCREATE TRIGGER trg_lower_email\nAFTER INSERT ON employees\nFOR EACH ROW\nBEGIN\n  UPDATE employees SET email = LOWER(NEW.email) WHERE emp_id = NEW.emp_id;\nEND;\n\nINSERT INTO employees (emp_id, name, dept_id, manager_id, salary, email)\nVALUES (16, 'Hana', 50, 12, 61000, 'HANA@CO.COM');", check: 'SELECT emp_id, name, email FROM employees WHERE emp_id = 16;' } ],
 'wb-index-work': [
  { q: "Exercise 10.1: an index exists on orders (customer_id, order_date). Which can seek? (1) customer_id = 201; (2) customer_id = 201 AND order_date &gt;= '2026-03-01'; (3) order_date &gt;= '2026-03-01'; (4) customer_id = 201 ORDER BY order_date.", answer: '(1) yes, on customer_id. (2) yes, on both columns. (3) no: order_date is the second column, so March orders are scattered. (4) yes, and no sort is needed, because inside customer 201 the entries are already in date order.' },
  { q: "Exercise 10.2: the best index for <code>SELECT order_date, amount FROM orders WHERE customer_id = ? AND status = 'shipped' ORDER BY order_date</code> is (customer_id, status, order_date) INCLUDE (amount). Show its entries for customer 201, in index order: customer_id, status, order_date, amount.", sol: 'SELECT customer_id, status, order_date, amount\nFROM orders\nWHERE customer_id = 201\nORDER BY customer_id, status, order_date;', ordered: true },
  { q: 'Exercise 10.3: list the entries of an index on customers (state, city): state, city, customer_id in index order. Does it help WHERE city = \'Chennai\'?', sol: 'SELECT state, city, customer_id\nFROM customers\nORDER BY state, city, customer_id;', ordered: true } ],
 'wb-index-choose': [
  { q: 'Exercise 11.1: how selective is customers.segment? Show segment, customers and pct (share of all customers, 1 decimal), largest first.', sol: 'SELECT segment, COUNT(*) AS customers,\n       ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM customers), 1) AS pct\nFROM customers\nGROUP BY segment\nORDER BY customers DESC;', ordered: true },
  { q: 'Exercise 11.2: rewrite <code>WHERE amount * 1.18 &gt; 1000</code> so the column is bare, and return order_id and amount.', sol: 'SELECT order_id, amount FROM orders\nWHERE amount > 1000 / 1.18\nORDER BY order_id;' },
  { q: "Exercise 11.2 (part 2): count the customers whose phone starts with '9840' using LIKE instead of SUBSTRING.", sol: "SELECT COUNT(*) AS with_like FROM customers\nWHERE phone LIKE '9840%';" },
  { q: 'Exercise 11.3: which foreign key columns in the four core tables would you index in PostgreSQL, SQL Server or Oracle?', answer: 'orders.customer_id, orders.emp_id, employees.dept_id and employees.manager_id. Each is used in joins and checked whenever a parent row is deleted. MySQL creates these indexes automatically.' } ],
 'wb-analysis': [
  { q: 'Count the orders for the "big" customer 201 and the "small" customer 208 in one query: customer_id and orders.', sol: 'SELECT customer_id, COUNT(*) AS orders\nFROM orders\nWHERE customer_id IN (201, 208)\nGROUP BY customer_id;' },
  { q: 'Exercise 12.1: in the plan for customer 208, how many rows were read and returned, and what single change would read only the matching row?', answer: '15 read, 1 returned. An index on orders (customer_id) lets the database seek straight to customer 208.' },
  { q: 'Exercise 12.2: with 20 million orders and the same distribution, roughly how many belong to the "small" customer 208?', answer: 'About 1 in 15 (6.7%): roughly 1.3 million rows. "Small" is relative; that needs a covering index and probably paging.' } ],
 'wb-slow': [
  { q: "Rewrite the slow query so it is index-friendly: Acme's (201) shipped orders in 2026, newest first, returning only order_id, order_date and amount.", sol: "SELECT order_id, order_date, amount\nFROM orders\nWHERE customer_id = 201\n  AND status = 'shipped'\n  AND order_date >= '2026-01-01' AND order_date < '2027-01-01'\nORDER BY order_date DESC;", ordered: true },
  { q: 'Exercise 13.1: a plan for <code>WHERE amount * 1.18 &gt; 1000</code> shows a Seq Scan with "Rows Removed by Filter: 12". What is wrong, and what is the fix?', answer: 'The filter is on a calculated value that isn\'t in any index, so every row must be checked. Rewrite it as amount &gt; 1000 / 1.18 so the column is bare and an index on amount can be used.' } ],
 'wb-perf': [
  { q: 'Keyset pagination: the 5 orders after order_id 1005, in order: order_id and order_date.', sol: 'SELECT order_id, order_date FROM orders\nWHERE order_id > 1005\nORDER BY order_id\nLIMIT 5;', ordered: true },
  { q: 'Set-based: count the orders placed by Premium customers with one join.', sol: "SELECT COUNT(*) AS premium_orders\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nWHERE c.segment = 'Premium';" },
  { q: "Exercise 14.1: match each symptom to its cause. A: an export job gets slower every page. B: a join to a freshly loaded staging table picks a terrible plan. C: WHERE dbo.fn_region(customer_id) = 'South' takes minutes. D: an UPDATE of 3 rows makes others wait. E: the plan expects 1 row for city = 'Pune' AND state = 'MH' but gets 50,000.", answer: 'A: deep OFFSET (use keyset paging). B: missing statistics (gather them after loading). C: a scalar function per row (use a join). D: blocking (index the WHERE column, keep transactions short). E: related columns (multi-column or extended statistics).' } ],
 'wb-inlist': [
  { q: "Count the orders of customers 201, 204 and 206 with the list sent as one JSON value: <code>IN (SELECT value FROM json_each('[201, 204, 206]'))</code>.", sol: "SELECT COUNT(*) AS orders\nFROM orders\nWHERE customer_id IN (SELECT value FROM json_each('[201, 204, 206]'));" },
  { q: "The list arrives with a duplicate: '[201, 204, 204, 206]'. Count the rows with a JOIN to json_each and see the extra row.", sol: "SELECT COUNT(*) AS rows_returned\nFROM orders o\nJOIN json_each('[201, 204, 204, 206]') ids ON ids.value = o.customer_id;" },
  { q: 'Exercise 15.1: why does ANY / IN return 10 rows for that list while a JOIN (JSON_TABLE, TVP) returns 11?', answer: 'IN and ANY only ask "is this value in the list?", so duplicates don\'t matter. A join is a real join: Delta Foods\' order matches 204 twice. De-duplicate in C# (ids.Distinct()) or give the TVP a primary key.' } ]
};

/* ------------------------------------------------------------------ */
/* More practice at four levels. [level, question, model answer, opts] */
/* e = easy, i = intermediate, a = advanced, h = hard                  */
/* ------------------------------------------------------------------ */
const LEVELS = { e: 'easy', i: 'intermediate', a: 'advanced', h: 'hard' };
const EXTRA = {
 'start': [
  ['e', 'Show the name and hire_date of every employee.', `SELECT name, hire_date FROM employees;`],
  ['i', 'How many rows does each sample table have? One row with three columns: departments, employees, orders.', `SELECT (SELECT COUNT(*) FROM departments) AS departments,
       (SELECT COUNT(*) FROM employees) AS employees,
       (SELECT COUNT(*) FROM orders) AS orders;`],
  ['a', 'List each table with its row count as two columns, table_name and row_count, using UNION ALL.', `SELECT 'departments' AS table_name, COUNT(*) AS row_count FROM departments
UNION ALL
SELECT 'employees', COUNT(*) FROM employees
UNION ALL
SELECT 'orders', COUNT(*) FROM orders;`],
  ['h', "Every employee's name with their department name and their manager's name in one query (6 rows, NULL where missing).", `SELECT e.name, d.dept_name, m.name AS manager
FROM employees e
LEFT JOIN departments d ON d.dept_id = e.dept_id
LEFT JOIN employees m ON m.emp_id = e.manager_id;`] ],
 'create-db': [
  ['e', "Create a table <code>cities</code> (city_id INT primary key, name VARCHAR(50) NOT NULL) and insert (1, 'Chennai') and (2, 'Pune').", `DROP TABLE IF EXISTS cities;
CREATE TABLE cities (
  city_id INT PRIMARY KEY,
  name    VARCHAR(50) NOT NULL
);
INSERT INTO cities (city_id, name) VALUES (1, 'Chennai'), (2, 'Pune');`, { check: 'SELECT * FROM cities ORDER BY city_id;' }],
  ['i', "Create <code>cities</code> with (1, 'Chennai'), then a table <code>branches</code> (branch_id INT primary key, city_id INT that REFERENCES cities). Insert branch (100, 1).", `DROP TABLE IF EXISTS branches;
DROP TABLE IF EXISTS cities;
CREATE TABLE cities (city_id INT PRIMARY KEY, name VARCHAR(50) NOT NULL);
CREATE TABLE branches (
  branch_id INT PRIMARY KEY,
  city_id   INT REFERENCES cities(city_id)
);
INSERT INTO cities (city_id, name) VALUES (1, 'Chennai');
INSERT INTO branches (branch_id, city_id) VALUES (100, 1);`, { check: 'SELECT * FROM branches;', hint: 'Create the parent table (cities) before the child (branches), and drop them in the opposite order.' }],
  ['a', 'Make a copy of employees called <code>emp_copy</code> with CREATE TABLE … AS SELECT, then delete the people without a department from the copy only.', `DROP TABLE IF EXISTS emp_copy;
CREATE TABLE emp_copy AS SELECT * FROM employees;
DELETE FROM emp_copy WHERE dept_id IS NULL;`, { check: 'SELECT emp_id FROM emp_copy ORDER BY emp_id;' }],
  ['h', 'Create <code>dept_stats</code> (dept_id INT PRIMARY KEY, headcount INT NOT NULL, total_salary INT) and fill it with one INSERT … SELECT from employees (skip the NULL department).', `DROP TABLE IF EXISTS dept_stats;
CREATE TABLE dept_stats (
  dept_id      INT PRIMARY KEY,
  headcount    INT NOT NULL,
  total_salary INT
);
INSERT INTO dept_stats (dept_id, headcount, total_salary)
SELECT dept_id, COUNT(*), SUM(salary)
FROM employees
WHERE dept_id IS NOT NULL
GROUP BY dept_id;`, { check: 'SELECT * FROM dept_stats ORDER BY dept_id;' }] ],
 'what-is-sql': [
  ['e', 'List every department name.', `SELECT dept_name FROM departments;`],
  ['i', "List each employee's name and email, with a comment line above the query.", `-- names and emails
SELECT name, email FROM employees;`],
  ['a', 'Write it on one line in lower case: the names of employees earning more than 80,000. Keywords are not case-sensitive.', `select name from employees where salary > 80000;`],
  ['h', "Each order's id and its status in capitals, using UPPER(status).", `SELECT order_id, UPPER(status) FROM orders;`] ],
 'words': [
  ['e', 'Show the foreign key column of orders that points to employees, next to each order id.', `SELECT order_id, emp_id FROM orders;`],
  ['i', 'Use an aggregate: count the employees.', `SELECT COUNT(*) FROM employees;`],
  ['a', 'Use a table alias <code>e</code> and a column alias <code>employee_name</code> to list the names.', `SELECT e.name AS employee_name FROM employees e;`],
  ['h', 'Use a join, an aggregate and an alias together: each department name with its employee count as headcount (departments with staff only).', `SELECT d.dept_name, COUNT(*) AS headcount
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
GROUP BY d.dept_name;`] ],
 'select': [
  ['e', 'Show every column of departments.', `SELECT * FROM departments;`],
  ['i', 'Name, salary, and salary / 12.0 rounded to 2 decimals as <code>monthly</code>.', `SELECT name, salary, ROUND(salary / 12.0, 2) AS monthly
FROM employees;`],
  ['a', "A contact column like 'Asha &lt;asha@co.com&gt;' for each employee, using ||. (What happens for Meena?)", `SELECT name || ' <' || email || '>' AS contact
FROM employees;`],
  ['h', 'Name, salary, and a <code>raise</code> column that is salary * 1.1, or 0 when the salary is unknown.', `SELECT name, salary, COALESCE(salary * 1.1, 0) AS raise
FROM employees;`] ],
 'distinct': [
  ['e', 'List each distinct manager_id (including NULL).', `SELECT DISTINCT manager_id FROM employees;`],
  ['i', 'How many different statuses do the orders have? Use COUNT(DISTINCT …).', `SELECT COUNT(DISTINCT status) FROM orders;`],
  ['a', 'List each distinct pair of emp_id and status from orders.', `SELECT DISTINCT emp_id, status FROM orders;`],
  ['h', 'How many different employees have at least one order that is not cancelled?', `SELECT COUNT(DISTINCT emp_id) FROM orders
WHERE status <> 'cancelled';`] ],
 'data-types': [
  ['e', 'The storage type of order_date for each order: order_id and typeof(order_date).', `SELECT order_id, typeof(order_date) FROM orders;`],
  ['i', "Each order's id and amount as a whole number, using CAST(amount AS INTEGER).", `SELECT order_id, CAST(amount AS INTEGER) FROM orders;`],
  ['a', "Each employee's name and hire year as a number: CAST(strftime('%Y', hire_date) AS INTEGER) AS hire_year.", `SELECT name, CAST(strftime('%Y', hire_date) AS INTEGER) AS hire_year
FROM employees;`],
  ['h', "Return two columns: the result (1 or 0) of '9' &gt; '10' compared as text, and of 9 &gt; 10 compared as numbers.", `SELECT '9' > '10' AS text_compare, 9 > 10 AS number_compare;`] ],
 'where': [
  ['e', 'The employee whose emp_id is 4 (all columns).', `SELECT * FROM employees WHERE emp_id = 4;`],
  ['i', 'Orders that are not shipped.', `SELECT * FROM orders WHERE status <> 'shipped';`],
  ['a', 'Employees whose salary is above 60,000 or unknown: name and salary.', `SELECT name, salary FROM employees
WHERE salary > 60000 OR salary IS NULL;`],
  ['h', 'Employees hired in 2021 or later who earn below 90,000, leaving out Ravi (emp_id 2): name only.', `SELECT name FROM employees
WHERE hire_date >= '2021-01-01'
  AND salary < 90000
  AND emp_id <> 2;`] ],
 'and-or': [
  ['e', 'Employees in department 20 earning above 100,000: name.', `SELECT name FROM employees
WHERE dept_id = 20 AND salary > 100000;`],
  ['i', 'Orders that are pending, or shipped with an amount above 400.', `SELECT * FROM orders
WHERE status = 'pending'
   OR (status = 'shipped' AND amount > 400);`],
  ['a', 'Employees in neither Sales (10) nor HR (30), including those with no department: name.', `SELECT name FROM employees
WHERE dept_id NOT IN (10, 30) OR dept_id IS NULL;`],
  ['h', 'Orders from employee 3 or 4 that are not cancelled and either have no amount or an amount of at least 500: order_id.', `SELECT order_id FROM orders
WHERE emp_id IN (3, 4)
  AND status <> 'cancelled'
  AND (amount IS NULL OR amount >= 500);`] ],
 'in-between': [
  ['e', 'Employees whose emp_id is 1, 3 or 5: name.', `SELECT name FROM employees WHERE emp_id IN (1, 3, 5);`],
  ['i', 'Orders with an amount between 250 and 500, both ends included: order_id and amount.', `SELECT order_id, amount FROM orders
WHERE amount BETWEEN 250 AND 500;`],
  ['a', 'Employees whose dept_id is not 10 or 20, using NOT IN: name. (Why is Priya missing?)', `SELECT name FROM employees WHERE dept_id NOT IN (10, 20);`],
  ['h', 'Orders placed in February 2026 (safe date range) plus any order with an amount over 800: order_id.', `SELECT order_id FROM orders
WHERE (order_date >= '2026-02-01' AND order_date < '2026-03-01')
   OR amount > 800;`] ],
 'like': [
  ['e', "Names ending with 'a'.", `SELECT name FROM employees WHERE name LIKE '%a';`],
  ['i', "Emails that contain the letter 'r'.", `SELECT email FROM employees WHERE email LIKE '%r%';`],
  ['a', "Names whose second letter is 'a'.", `SELECT name FROM employees WHERE name LIKE '_a%';`],
  ['h', 'Names that start with a vowel (A, E, I, O or U).', `SELECT name FROM employees
WHERE name LIKE 'A%' OR name LIKE 'E%' OR name LIKE 'I%'
   OR name LIKE 'O%' OR name LIKE 'U%';`] ],
 'null': [
  ['e', 'Employees who have no manager: name.', `SELECT name FROM employees WHERE manager_id IS NULL;`],
  ['i', 'In one row: how many employees have no email, and how many have no salary.', `SELECT COUNT(*) - COUNT(email)  AS no_email,
       COUNT(*) - COUNT(salary) AS no_salary
FROM employees;`, { hint: 'COUNT(column) skips NULLs, COUNT(*) does not.' }],
  ['a', "Each employee's name and salary, showing the text 'unknown' when the salary is NULL.", `SELECT name, COALESCE(CAST(salary AS TEXT), 'unknown') AS salary
FROM employees;`],
  ['h', 'The average salary treating unknown as 0, next to the normal average, both rounded to whole numbers.', `SELECT ROUND(AVG(COALESCE(salary, 0))) AS avg_with_zero,
       ROUND(AVG(salary)) AS avg_known
FROM employees;`] ],
 'order-by': [
  ['e', 'Departments sorted by name, A to Z.', `SELECT * FROM departments ORDER BY dept_name;`, { ordered: true }],
  ['i', 'Orders sorted by status, then by amount largest first: order_id, status, amount.', `SELECT order_id, status, amount FROM orders
ORDER BY status, amount DESC;`, { ordered: true }],
  ['a', 'Employees with unknown salaries first, then by salary highest first: name and salary.', `SELECT name, salary FROM employees
ORDER BY salary IS NULL DESC, salary DESC;`, { ordered: true, hint: 'salary IS NULL is 1 or 0, so you can sort on it.' }],
  ['h', 'Employees sorted by department name (no department last), then by name: name and dept_name.', `SELECT e.name, d.dept_name
FROM employees e
LEFT JOIN departments d ON d.dept_id = e.dept_id
ORDER BY d.dept_name IS NULL, d.dept_name, e.name;`, { ordered: true }] ],
 'limit': [
  ['e', 'The first 3 employees by emp_id: emp_id and name.', `SELECT emp_id, name FROM employees ORDER BY emp_id LIMIT 3;`, { ordered: true }],
  ['i', 'The single largest order: order_id and amount.', `SELECT order_id, amount FROM orders ORDER BY amount DESC LIMIT 1;`],
  ['a', 'The 2nd and 3rd highest-paid employees, using LIMIT and OFFSET: name and salary.', `SELECT name, salary FROM employees
ORDER BY salary DESC
LIMIT 2 OFFSET 1;`, { ordered: true }],
  ['h', 'The most recently hired employee in department 10 and in department 20, as two LIMIT 1 queries combined with UNION ALL: name and dept_id.', `SELECT * FROM (SELECT name, dept_id FROM employees
               WHERE dept_id = 10 ORDER BY hire_date DESC LIMIT 1)
UNION ALL
SELECT * FROM (SELECT name, dept_id FROM employees
               WHERE dept_id = 20 ORDER BY hire_date DESC LIMIT 1);`, { hint: 'Each part needs its own ORDER BY and LIMIT, so wrap each one in a subquery.' }] ],
 'aggregates': [
  ['e', 'The highest salary.', `SELECT MAX(salary) FROM employees;`],
  ['i', 'The total amount of the shipped orders.', `SELECT SUM(amount) FROM orders WHERE status = 'shipped';`],
  ['a', 'In one row: the number of orders, the number of different employees with orders, and the average amount rounded to 2 decimals.', `SELECT COUNT(*), COUNT(DISTINCT emp_id), ROUND(AVG(amount), 2)
FROM orders;`],
  ['h', 'The gap between the highest and lowest known salary, and the share of employees with a known salary as a percent with 1 decimal.', `SELECT MAX(salary) - MIN(salary) AS salary_range,
       ROUND(100.0 * COUNT(salary) / COUNT(*), 1) AS pct_known
FROM employees;`] ],
 'group-by': [
  ['e', 'The number of employees per dept_id.', `SELECT dept_id, COUNT(*) FROM employees GROUP BY dept_id;`],
  ['i', 'The average salary per dept_id, rounded to whole numbers.', `SELECT dept_id, ROUND(AVG(salary)) FROM employees GROUP BY dept_id;`],
  ['a', 'Per employee with orders: emp_id, number of orders and their largest amount.', `SELECT emp_id, COUNT(*), MAX(amount) FROM orders GROUP BY emp_id;`],
  ['h', 'Per department name (staffed departments, via a join): headcount, total salary and the most recent hire date.', `SELECT d.dept_name, COUNT(*) AS headcount, SUM(e.salary) AS total_salary,
       MAX(e.hire_date) AS newest_hire
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
GROUP BY d.dept_name;`] ],
 'having': [
  ['e', 'The dept_ids with exactly 2 employees.', `SELECT dept_id FROM employees GROUP BY dept_id HAVING COUNT(*) = 2;`],
  ['i', 'Employees (emp_id) whose orders total at least 750.', `SELECT emp_id FROM orders GROUP BY emp_id HAVING SUM(amount) >= 750;`],
  ['a', 'Departments (dept_id, not NULL) whose average known salary is below 100,000.', `SELECT dept_id FROM employees
WHERE dept_id IS NOT NULL
GROUP BY dept_id
HAVING AVG(salary) < 100000;`],
  ['h', 'Statuses with more than one order and an average amount above 400: status, orders, avg_amount (2 decimals).', `SELECT status, COUNT(*) AS orders, ROUND(AVG(amount), 2) AS avg_amount
FROM orders
GROUP BY status
HAVING COUNT(*) > 1 AND AVG(amount) > 400;`] ],
 'inner-join': [
  ['e', 'The names of departments that have at least one employee, using a join and DISTINCT.', `SELECT DISTINCT d.dept_name
FROM departments d
JOIN employees e ON e.dept_id = d.dept_id;`],
  ['i', 'Shipped orders with the employee name and department name: order_id, name, dept_name.', `SELECT o.order_id, e.name, d.dept_name
FROM orders o
JOIN employees e ON e.emp_id = o.emp_id
JOIN departments d ON d.dept_id = e.dept_id
WHERE o.status = 'shipped';`],
  ['a', 'The total order amount per department name (join orders → employees → departments).', `SELECT d.dept_name, SUM(o.amount) AS total
FROM orders o
JOIN employees e ON e.emp_id = o.emp_id
JOIN departments d ON d.dept_id = e.dept_id
GROUP BY d.dept_name;`],
  ['h', "Each order with the employee's name and their manager's name: order_id, employee, manager.", `SELECT o.order_id, e.name AS employee, m.name AS manager
FROM orders o
JOIN employees e ON e.emp_id = o.emp_id
JOIN employees m ON m.emp_id = e.manager_id;`] ],
 'left-join': [
  ['e', 'Every department and how many employees it has, including Marketing with 0.', `SELECT d.dept_name, COUNT(e.emp_id) AS headcount
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id
GROUP BY d.dept_name;`],
  ['i', 'Every employee with the total amount of their orders, 0 when they have none: name and total.', `SELECT e.name, COALESCE(SUM(o.amount), 0) AS total
FROM employees e
LEFT JOIN orders o ON o.emp_id = e.emp_id
GROUP BY e.emp_id, e.name;`],
  ['a', 'Departments with no employee earning over 60,000: put the salary test in ON, then keep rows with no match.', `SELECT d.dept_name
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id AND e.salary > 60000
WHERE e.emp_id IS NULL;`],
  ['h', "Each employee: name, department name (or 'No department') and the number of their orders that are not cancelled.", `SELECT e.name,
       COALESCE(d.dept_name, 'No department') AS dept_name,
       COUNT(o.order_id) AS open_orders
FROM employees e
LEFT JOIN departments d ON d.dept_id = e.dept_id
LEFT JOIN orders o ON o.emp_id = e.emp_id AND o.status <> 'cancelled'
GROUP BY e.emp_id, e.name, d.dept_name;`] ],
 'other-joins': [
  ['e', 'Every department with its employees using RIGHT JOIN from employees to departments: dept_name and name (6 rows).', `SELECT d.dept_name, e.name
FROM employees e
RIGHT JOIN departments d ON d.dept_id = e.dept_id;`],
  ['i', "Each employee who has a manager, with the manager's name (inner self join): employee and manager.", `SELECT e.name AS employee, m.name AS manager
FROM employees e
JOIN employees m ON m.emp_id = e.manager_id;`],
  ['a', "Each manager's name and how many people report directly to them.", `SELECT m.name AS manager, COUNT(*) AS reports
FROM employees e
JOIN employees m ON m.emp_id = e.manager_id
GROUP BY m.emp_id, m.name;`],
  ['h', "Employees who earn less than 70% of their own manager's salary: employee, salary, manager_salary.", `SELECT e.name AS employee, e.salary, m.salary AS manager_salary
FROM employees e
JOIN employees m ON m.emp_id = e.manager_id
WHERE e.salary < 0.7 * m.salary;`] ],
 'join-traps': [
  ['e', 'Count the rows you get when you join employees to orders.', `SELECT COUNT(*)
FROM employees e
JOIN orders o ON o.emp_id = e.emp_id;`],
  ['i', 'Count the rows of departments CROSS JOIN employees.', `SELECT COUNT(*) FROM departments CROSS JOIN employees;`],
  ['a', 'The true average salary of employees who have orders, each person counted once.', `SELECT AVG(salary) FROM employees
WHERE emp_id IN (SELECT emp_id FROM orders);`],
  ['h', 'The wrong and right totals side by side: wrong_total (SUM over the join) and right_total (each employee once).', `SELECT (SELECT SUM(e.salary) FROM employees e
        JOIN orders o ON o.emp_id = e.emp_id) AS wrong_total,
       (SELECT SUM(salary) FROM employees
        WHERE emp_id IN (SELECT emp_id FROM orders)) AS right_total;`] ],
 'subqueries': [
  ['e', "Employees in the same department as John (find his dept_id with a subquery): name.", `SELECT name FROM employees
WHERE dept_id = (SELECT dept_id FROM employees WHERE name = 'John');`],
  ['i', 'Employees who earn less than the average known salary: name and salary.', `SELECT name, salary FROM employees
WHERE salary < (SELECT AVG(salary) FROM employees);`],
  ['a', 'Department names whose employees have at least one shipped order (nested IN subqueries).', `SELECT dept_name FROM departments
WHERE dept_id IN (SELECT dept_id FROM employees
                  WHERE emp_id IN (SELECT emp_id FROM orders
                                   WHERE status = 'shipped'));`],
  ['h', "Each employee's name, their number of orders, and their share of all orders as a percent with 1 decimal, using subqueries in SELECT.", `SELECT e.name,
       (SELECT COUNT(*) FROM orders o WHERE o.emp_id = e.emp_id) AS orders,
       ROUND(100.0 * (SELECT COUNT(*) FROM orders o WHERE o.emp_id = e.emp_id)
             / (SELECT COUNT(*) FROM orders), 1) AS pct
FROM employees e;`] ],
 'case': [
  ['e', "Each employee's name and 'Yes' or 'No' for whether they have an email (has_email).", `SELECT name, CASE WHEN email IS NULL THEN 'No' ELSE 'Yes' END AS has_email
FROM employees;`],
  ['i', "Order statuses in friendly words: 'Done' for shipped, 'Waiting' for pending, 'Stopped' otherwise: order_id and label.", `SELECT order_id,
       CASE status WHEN 'shipped' THEN 'Done'
                   WHEN 'pending' THEN 'Waiting'
                   ELSE 'Stopped' END AS label
FROM orders;`],
  ['a', 'Count the employees in each salary band: High (100,000+), Mid (70,000+), Low, Unknown.', `SELECT CASE WHEN salary IS NULL THEN 'Unknown'
            WHEN salary >= 100000 THEN 'High'
            WHEN salary >= 70000 THEN 'Mid'
            ELSE 'Low' END AS band,
       COUNT(*) AS people
FROM employees
GROUP BY band;`],
  ['h', 'Sort employees with Sales first, then Engineering, then everyone else, by name inside each group, using CASE in ORDER BY: name and dept_id.', `SELECT name, dept_id FROM employees
ORDER BY CASE dept_id WHEN 10 THEN 1 WHEN 20 THEN 2 ELSE 3 END, name;`, { ordered: true }] ],
 'union': [
  ['e', 'All emp_ids from employees and orders combined, without duplicates.', `SELECT emp_id FROM employees
UNION
SELECT emp_id FROM orders;`],
  ['i', 'Combine the same two lists with UNION ALL and count the rows.', `SELECT COUNT(*) FROM (
  SELECT emp_id FROM employees
  UNION ALL
  SELECT emp_id FROM orders
);`],
  ['a', "One list of names with a kind column: 'employee' or 'department'. Columns kind and name.", `SELECT 'employee' AS kind, name FROM employees
UNION ALL
SELECT 'department', dept_name FROM departments;`],
  ['h', "Every employee labelled 'has orders' or 'no orders', built from two queries with UNION ALL: name and label.", `SELECT name, 'has orders' AS label FROM employees
WHERE emp_id IN (SELECT emp_id FROM orders)
UNION ALL
SELECT name, 'no orders' FROM employees
WHERE emp_id NOT IN (SELECT emp_id FROM orders);`] ],
 'query-order': [
  ['e', 'Name and salary * 12 AS annual, sorted by annual, smallest first.', `SELECT name, salary * 12 AS annual FROM employees ORDER BY annual;`, { ordered: true }],
  ['i', 'Employees per dept_id, keeping groups with more than 1 person, sorted by dept_id.', `SELECT dept_id, COUNT(*) FROM employees
GROUP BY dept_id
HAVING COUNT(*) > 1
ORDER BY dept_id;`, { ordered: true }],
  ['a', 'Use a subquery so you can filter on an alias: employees whose annual salary (salary * 12) is above 1,000,000: name and annual.', `SELECT * FROM (
  SELECT name, salary * 12 AS annual FROM employees
)
WHERE annual > 1000000;`],
  ['h', 'Using WHERE, GROUP BY, HAVING, ORDER BY and LIMIT: among employees hired before 2024, the dept_id with the highest total salary, keeping only totals above 100,000.', `SELECT dept_id, SUM(salary) AS total
FROM employees
WHERE hire_date < '2024-01-01'
GROUP BY dept_id
HAVING SUM(salary) > 100000
ORDER BY total DESC
LIMIT 1;`] ],
 'insert': [
  ['e', "Add department 60, 'Legal'.", `INSERT INTO departments (dept_id, dept_name) VALUES (60, 'Legal');`, { check: 'SELECT * FROM departments ORDER BY dept_id;' }],
  ['i', "Add two orders with one INSERT: (106, 2, 120.00, '2026-03-05', 'pending') and (107, 6, 80.00, '2026-03-06', 'shipped').", `INSERT INTO orders (order_id, emp_id, amount, order_date, status) VALUES
  (106, 2, 120.00, '2026-03-05', 'pending'),
  (107, 6, 80.00, '2026-03-06', 'shipped');`, { check: 'SELECT * FROM orders ORDER BY order_id;' }],
  ['a', "Add employee 7, 'Lena': department 20, manager 2, salary 65000, hired 2026-10-01, no email.", `INSERT INTO employees (emp_id, name, dept_id, manager_id, salary, hire_date)
VALUES (7, 'Lena', 20, 2, 65000, '2026-10-01');`, { check: 'SELECT * FROM employees ORDER BY emp_id;' }],
  ['h', "With INSERT … SELECT, copy every shipped order as a new 'pending' order: order_id + 100, same employee and amount, date '2026-04-01'.", `INSERT INTO orders (order_id, emp_id, amount, order_date, status)
SELECT order_id + 100, emp_id, amount, '2026-04-01', 'pending'
FROM orders
WHERE status = 'shipped';`, { check: 'SELECT * FROM orders ORDER BY order_id;' }] ],
 'update': [
  ['e', "Rename department 40 to 'Brand'.", `UPDATE departments SET dept_name = 'Brand' WHERE dept_id = 40;`, { check: 'SELECT * FROM departments ORDER BY dept_id;' }],
  ['i', 'Give everyone in Engineering (dept 20) a 10% raise.', `UPDATE employees SET salary = salary * 1.1 WHERE dept_id = 20;`, { check: 'SELECT emp_id, salary FROM employees ORDER BY emp_id;' }],
  ['a', "Give employees without an email one: their name in lower case followed by '@co.com'.", `UPDATE employees
SET email = LOWER(name) || '@co.com'
WHERE email IS NULL;`, { check: 'SELECT emp_id, email FROM employees ORDER BY emp_id;' }],
  ['h', "Set every pending order's amount to the average amount of the shipped orders (use a subquery).", `UPDATE orders
SET amount = (SELECT AVG(amount) FROM orders WHERE status = 'shipped')
WHERE status = 'pending';`, { check: 'SELECT order_id, amount FROM orders ORDER BY order_id;' }] ],
 'delete': [
  ['e', 'Delete order 105.', `DELETE FROM orders WHERE order_id = 105;`, { check: 'SELECT order_id FROM orders ORDER BY order_id;' }],
  ['i', 'Delete the orders that have no amount.', `DELETE FROM orders WHERE amount IS NULL;`, { check: 'SELECT order_id FROM orders ORDER BY order_id;' }],
  ['a', 'Delete the orders made by employees in Sales (dept 10), using a subquery on employees.', `DELETE FROM orders
WHERE emp_id IN (SELECT emp_id FROM employees WHERE dept_id = 10);`, { check: 'SELECT order_id FROM orders ORDER BY order_id;' }],
  ['h', 'Delete every employee who has no orders and nobody reporting to them.', `DELETE FROM employees
WHERE emp_id NOT IN (SELECT emp_id FROM orders)
  AND emp_id NOT IN (SELECT manager_id FROM employees
                     WHERE manager_id IS NOT NULL);`, { check: 'SELECT emp_id FROM employees ORDER BY emp_id;', hint: 'NOT IN breaks if its list holds a NULL, and Asha\'s manager_id is NULL.' }] ],
 'constraints': [
  ['e', "Create a table <code>colours</code> with name VARCHAR(20) as the primary key, and insert 'red' and 'blue'.", `DROP TABLE IF EXISTS colours;
CREATE TABLE colours (name VARCHAR(20) PRIMARY KEY);
INSERT INTO colours (name) VALUES ('red'), ('blue');`, { check: 'SELECT * FROM colours ORDER BY name;' }],
  ['i', 'Create <code>ratings</code> (id INT PRIMARY KEY, stars INT CHECK (stars BETWEEN 1 AND 5)) and insert (1, 4) and (2, 5).', `DROP TABLE IF EXISTS ratings;
CREATE TABLE ratings (
  id    INT PRIMARY KEY,
  stars INT CHECK (stars BETWEEN 1 AND 5)
);
INSERT INTO ratings (id, stars) VALUES (1, 4), (2, 5);`, { check: 'SELECT * FROM ratings ORDER BY id;' }],
  ['a', "Create <code>accounts</code> (account_id INT PRIMARY KEY, email VARCHAR(100) NOT NULL UNIQUE, balance DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (balance &gt;= 0)) and insert account (1, 'a@co.com') using the default balance.", `DROP TABLE IF EXISTS accounts;
CREATE TABLE accounts (
  account_id INT PRIMARY KEY,
  email      VARCHAR(100) NOT NULL UNIQUE,
  balance    DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (balance >= 0)
);
INSERT INTO accounts (account_id, email) VALUES (1, 'a@co.com');`, { check: 'SELECT * FROM accounts;' }],
  ['h', "Create <code>assignments</code> (emp_id INT REFERENCES employees, project VARCHAR(30) NOT NULL) with a two-column primary key (emp_id, project). Insert (1, 'Web'), (1, 'App') and (2, 'Web').", `DROP TABLE IF EXISTS assignments;
CREATE TABLE assignments (
  emp_id  INT REFERENCES employees(emp_id),
  project VARCHAR(30) NOT NULL,
  PRIMARY KEY (emp_id, project)
);
INSERT INTO assignments (emp_id, project) VALUES (1, 'Web'), (1, 'App'), (2, 'Web');`, { check: 'SELECT * FROM assignments ORDER BY emp_id, project;' }] ],
 'transactions': [
  ['e', 'Start a transaction, delete order 101, then ROLLBACK. Finish by counting the orders.', `BEGIN;
DELETE FROM orders WHERE order_id = 101;
ROLLBACK;
SELECT COUNT(*) FROM orders;`],
  ['i', "In one transaction, add department 50 'Finance' and move Priya (5) into it, then COMMIT.", `BEGIN;
INSERT INTO departments (dept_id, dept_name) VALUES (50, 'Finance');
UPDATE employees SET dept_id = 50 WHERE emp_id = 5;
COMMIT;`, { check: 'SELECT e.name, d.dept_name FROM employees e JOIN departments d ON d.dept_id = e.dept_id ORDER BY e.emp_id;' }],
  ['a', "Use a SAVEPOINT: BEGIN, set order 104 to 'shipped', SAVEPOINT s1, delete all orders, ROLLBACK TO s1, then COMMIT.", `BEGIN;
UPDATE orders SET status = 'shipped' WHERE order_id = 104;
SAVEPOINT s1;
DELETE FROM orders;
ROLLBACK TO s1;
COMMIT;`, { check: 'SELECT order_id, status FROM orders ORDER BY order_id;', hint: 'ROLLBACK TO undoes only the work after the savepoint.' }],
  ['h', "In one committed transaction, move all of John's (4) orders to Ravi (2) and set John's salary to NULL.", `BEGIN;
UPDATE orders SET emp_id = 2 WHERE emp_id = 4;
UPDATE employees SET salary = NULL WHERE emp_id = 4;
COMMIT;`, { check: `SELECT (SELECT group_concat(emp_id) FROM (SELECT emp_id FROM orders ORDER BY order_id)) AS order_emps,
       (SELECT salary FROM employees WHERE emp_id = 4) AS john_salary;` }] ],
 'parameters': [
  ['e', "Find the employee whose name is exactly 'Ravi': emp_id and name.", `SELECT emp_id, name FROM employees WHERE name = 'Ravi';`],
  ['i', "A user searched for 'ee'. Find names containing it with LIKE.", `SELECT name FROM employees WHERE name LIKE '%ee%';`],
  ['a', "A user typed a % sign. Find names that contain a real '%' using LIKE … ESCAPE (no rows, no error).", `SELECT name FROM employees WHERE name LIKE '%\\%%' ESCAPE '\\';`, { hint: "Pick an escape character, such as \\, and put it before the % you mean literally." }],
  ['h', 'Why is escaping quotes by hand (doubling them) still worse than using parameters?', null, { answer: 'Escaping by hand is easy to forget or get wrong in one place, it differs between databases, and it doesn\'t help the database reuse plans. A parameter keeps the value completely separate from the SQL text, so injection is impossible and the same plan is reused for every value.' }] ],
 'index-intro': [
  ['e', 'Create an index <code>IX_emp_name</code> on employees (name), then list the indexes on employees with PRAGMA index_list.', `CREATE INDEX IF NOT EXISTS IX_emp_name ON employees (name);
PRAGMA index_list('employees');`],
  ['i', 'Show the plan for <code>SELECT * FROM orders WHERE order_id = 103</code>. Which index does the primary key give you?', `EXPLAIN QUERY PLAN SELECT * FROM orders WHERE order_id = 103;`],
  ['a', 'Create <code>IX_emp_hire</code> on employees (hire_date) and show the plan for the employees hired in 2021, written as a date range.', `CREATE INDEX IF NOT EXISTS IX_emp_hire ON employees (hire_date);
EXPLAIN QUERY PLAN
SELECT name FROM employees
WHERE hire_date >= '2021-01-01' AND hire_date < '2022-01-01';`],
  ['h', 'Create <code>IX_emp_salary</code> on employees (salary), then show the plan for <code>WHERE salary &gt; 1000000 / 12.0</code> (the index-friendly form of salary * 12 &gt; 1000000).', `CREATE INDEX IF NOT EXISTS IX_emp_salary ON employees (salary);
EXPLAIN QUERY PLAN
SELECT name FROM employees WHERE salary > 1000000 / 12.0;`] ],
 'bugs-basic': [
  ['e', 'Fix bug 1: find the employee with no email.', `SELECT name FROM employees WHERE email IS NULL;`],
  ['i', 'Fix bug 2: Sales or Engineering staff earning over 80,000.', `SELECT name FROM employees
WHERE (dept_id = 10 OR dept_id = 20) AND salary > 80000;`],
  ['a', 'Fix bug 6: the total amount of the January 2026 orders, with a safe date range.', `SELECT SUM(amount) FROM orders
WHERE order_date >= '2026-01-01' AND order_date < '2026-02-01';`],
  ['h', 'Find the departments with no employees two ways (LEFT JOIN … IS NULL and NOT EXISTS) and combine them with INTERSECT, so the answer appears only if both agree.', `SELECT d.dept_name
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id
WHERE e.emp_id IS NULL
INTERSECT
SELECT d.dept_name
FROM departments d
WHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.dept_id = d.dept_id);`] ],
 'cheat-basic': [
  ['e', 'Names of employees hired in 2023 or later, sorted by name.', `SELECT name FROM employees
WHERE hire_date >= '2023-01-01'
ORDER BY name;`, { ordered: true }],
  ['i', 'Per status: the number of orders and the total amount (0 if there are no amounts).', `SELECT status, COUNT(*) AS orders, COALESCE(SUM(amount), 0) AS total
FROM orders
GROUP BY status;`],
  ['a', 'The department name with the most employees (on a tie, the alphabetically first), with GROUP BY, ORDER BY and LIMIT.', `SELECT d.dept_name, COUNT(*) AS headcount
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
GROUP BY d.dept_name
ORDER BY headcount DESC, d.dept_name
LIMIT 1;`],
  ['h', 'For every employee: name, department name, manager name, number of orders, and total shipped amount (0 if none), without join fan-out.', `SELECT e.name, d.dept_name, m.name AS manager,
       (SELECT COUNT(*) FROM orders o WHERE o.emp_id = e.emp_id) AS orders,
       (SELECT COALESCE(SUM(amount), 0) FROM orders o
        WHERE o.emp_id = e.emp_id AND o.status = 'shipped') AS shipped_total
FROM employees e
LEFT JOIN departments d ON d.dept_id = e.dept_id
LEFT JOIN employees m ON m.emp_id = e.manager_id;`] ],
 'subq-deep': [
  ['e', 'Employees whose salary is the highest in their own department (correlated subquery): name and dept_id.', `SELECT e.name, e.dept_id FROM employees e
WHERE e.salary = (SELECT MAX(e2.salary) FROM employees e2
                  WHERE e2.dept_id = e.dept_id);`],
  ['i', 'Using a derived table of total salary per dept_id, return the average of those totals.', `SELECT AVG(total) FROM (
  SELECT dept_id, SUM(salary) AS total
  FROM employees
  GROUP BY dept_id
) t;`],
  ['a', 'Departments (dept_id) whose average salary is above the company average, with a subquery inside HAVING.', `SELECT dept_id FROM employees
GROUP BY dept_id
HAVING AVG(salary) > (SELECT AVG(salary) FROM employees);`],
  ['h', "Each order's amount next to that employee's average order amount, from a derived table joined on emp_id: order_id, amount, emp_avg.", `SELECT o.order_id, o.amount, a.emp_avg
FROM orders o
JOIN (SELECT emp_id, AVG(amount) AS emp_avg
      FROM orders GROUP BY emp_id) a
  ON a.emp_id = o.emp_id;`] ],
 'cte': [
  ['e', 'With a CTE named <code>rich</code>, list the employees earning over 80,000.', `WITH rich AS (
  SELECT name, salary FROM employees WHERE salary > 80000
)
SELECT * FROM rich;`],
  ['i', 'A CTE of total order amount per employee, then the name of the employee with the largest total.', `WITH totals AS (
  SELECT emp_id, SUM(amount) AS total FROM orders GROUP BY emp_id
)
SELECT e.name, t.total
FROM totals t
JOIN employees e ON e.emp_id = t.emp_id
ORDER BY t.total DESC
LIMIT 1;`],
  ['a', 'Two CTEs (headcount per department, average salary per department) joined into one result with the department name.', `WITH counts AS (
  SELECT dept_id, COUNT(*) AS headcount FROM employees GROUP BY dept_id
),
avgs AS (
  SELECT dept_id, AVG(salary) AS avg_salary FROM employees GROUP BY dept_id
)
SELECT d.dept_name, c.headcount, a.avg_salary
FROM departments d
JOIN counts c ON c.dept_id = d.dept_id
JOIN avgs a ON a.dept_id = d.dept_id;`],
  ['h', "Using CTEs, each employee's salary as a percent of their department's total salary (1 decimal), for employees with a known salary and a department.", `WITH dept_total AS (
  SELECT dept_id, SUM(salary) AS total FROM employees GROUP BY dept_id
)
SELECT e.name, ROUND(100.0 * e.salary / t.total, 1) AS pct
FROM employees e
JOIN dept_total t ON t.dept_id = e.dept_id
WHERE e.salary IS NOT NULL;`] ],
 'recursive-cte': [
  ['e', 'Count down from 10 to 1 with a recursive CTE.', `WITH RECURSIVE n(x) AS (
  SELECT 10 UNION ALL SELECT x - 1 FROM n WHERE x > 1
)
SELECT x FROM n;`],
  ['i', "Each employee with their level in the hierarchy (Asha is 1): name and lvl.", `WITH RECURSIVE chain(emp_id, name, lvl) AS (
  SELECT emp_id, name, 1 FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.emp_id, e.name, c.lvl + 1
  FROM employees e JOIN chain c ON e.manager_id = c.emp_id
)
SELECT name, lvl FROM chain;`],
  ['a', "Each employee with the path from the top, like 'Asha > Meena > John': name and path.", `WITH RECURSIVE chain(emp_id, name, path) AS (
  SELECT emp_id, name, name FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.emp_id, e.name, c.path || ' > ' || e.name
  FROM employees e JOIN chain c ON e.manager_id = c.emp_id
)
SELECT name, path FROM chain;`],
  ['h', "The total salary of each manager's whole team (everyone below them, at any depth): manager and team_salary.", `WITH RECURSIVE team(root, emp_id) AS (
  SELECT manager_id, emp_id FROM employees WHERE manager_id IS NOT NULL
  UNION ALL
  SELECT t.root, e.emp_id
  FROM employees e JOIN team t ON e.manager_id = t.emp_id
)
SELECT m.name AS manager, SUM(e.salary) AS team_salary
FROM team t
JOIN employees m ON m.emp_id = t.root
JOIN employees e ON e.emp_id = t.emp_id
GROUP BY m.emp_id, m.name;`, { hint: 'Carry the starting manager (root) through every recursive step.' }] ],
 'window-rank': [
  ['e', 'Number the employees 1, 2, 3 … by hire date with ROW_NUMBER: name, hire_date, n.', `SELECT name, hire_date, ROW_NUMBER() OVER (ORDER BY hire_date) AS n
FROM employees;`],
  ['i', 'Rank employees by salary inside each department with DENSE_RANK (known salaries only): name, dept_id, salary, rnk.', `SELECT name, dept_id, salary,
       DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
FROM employees
WHERE salary IS NOT NULL;`],
  ['a', 'The second-highest-paid employee, using ROW_NUMBER: name and salary.', `WITH r AS (
  SELECT name, salary, ROW_NUMBER() OVER (ORDER BY salary DESC) AS rn
  FROM employees WHERE salary IS NOT NULL
)
SELECT name, salary FROM r WHERE rn = 2;`],
  ['h', 'For each department with at least two known salaries, the gap between the top and the second salary: dept_id and gap.', `WITH r AS (
  SELECT dept_id, salary,
         ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT a.dept_id, a.salary - b.salary AS gap
FROM r a
JOIN r b ON b.dept_id = a.dept_id AND b.rn = 2
WHERE a.rn = 1;`] ],
 'window-agg': [
  ['e', 'Each order with the grand total of all amounts next to it: order_id, amount, grand_total.', `SELECT order_id, amount, SUM(amount) OVER () AS grand_total
FROM orders;`],
  ['i', 'Each order with how many orders the same employee made: order_id, emp_id, emp_orders.', `SELECT order_id, emp_id, COUNT(*) OVER (PARTITION BY emp_id) AS emp_orders
FROM orders;`],
  ['a', "Each order's change from the previous order's amount by date (amount - LAG(amount)): order_id and change.", `SELECT order_id, amount - LAG(amount) OVER (ORDER BY order_date) AS change
FROM orders;`],
  ['h', 'A two-order moving average by date: the average of the current and previous amount (ROWS BETWEEN 1 PRECEDING AND CURRENT ROW), 2 decimals: order_id and moving_avg.', `SELECT order_id,
       ROUND(AVG(amount) OVER (ORDER BY order_date
                               ROWS BETWEEN 1 PRECEDING AND CURRENT ROW), 2) AS moving_avg
FROM orders;`] ],
 'cond-agg': [
  ['e', 'One row: the number of shipped orders and the number of other orders.', `SELECT SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS shipped,
       SUM(CASE WHEN status <> 'shipped' THEN 1 ELSE 0 END) AS other
FROM orders;`],
  ['i', 'Per emp_id: total amount of orders before February 2026 and from February on, as two columns (ELSE 0).', `SELECT emp_id,
       SUM(CASE WHEN order_date < '2026-02-01' THEN amount ELSE 0 END) AS before_feb,
       SUM(CASE WHEN order_date >= '2026-02-01' THEN amount ELSE 0 END) AS from_feb
FROM orders
GROUP BY emp_id;`],
  ['a', 'Per department name (staffed departments): how many were hired before 2022 and how many from 2022 on.', `SELECT d.dept_name,
       SUM(CASE WHEN e.hire_date < '2022-01-01' THEN 1 ELSE 0 END) AS before_2022,
       SUM(CASE WHEN e.hire_date >= '2022-01-01' THEN 1 ELSE 0 END) AS from_2022
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
GROUP BY d.dept_name;`],
  ['h', 'One row: total shipped amount, total cancelled amount, and the shipped share of all known amounts as a percent (1 decimal).', `SELECT SUM(CASE WHEN status = 'shipped' THEN amount ELSE 0 END) AS shipped,
       SUM(CASE WHEN status = 'cancelled' THEN amount ELSE 0 END) AS cancelled,
       ROUND(100.0 * SUM(CASE WHEN status = 'shipped' THEN amount ELSE 0 END)
             / SUM(amount), 1) AS shipped_pct
FROM orders;`] ],
 'set-ops': [
  ['e', 'All dept_ids found in departments or employees, without duplicates.', `SELECT dept_id FROM departments
UNION
SELECT dept_id FROM employees;`],
  ['i', 'emp_ids that have orders but are not managers, using EXCEPT.', `SELECT emp_id FROM orders
EXCEPT
SELECT manager_id FROM employees;`],
  ['a', 'Department names that have staff, using INTERSECT between all departments and a join.', `SELECT dept_name FROM departments
INTERSECT
SELECT d.dept_name FROM employees e JOIN departments d ON d.dept_id = e.dept_id;`],
  ['h', 'emp_ids that are in exactly one of two lists: "has an order" and "earns over 80,000".', `SELECT * FROM (SELECT emp_id FROM orders
               EXCEPT
               SELECT emp_id FROM employees WHERE salary > 80000)
UNION
SELECT * FROM (SELECT emp_id FROM employees WHERE salary > 80000
               EXCEPT
               SELECT emp_id FROM orders);`, { hint: '(A EXCEPT B) UNION (B EXCEPT A). Wrap each half in a subquery.' }] ],
 'upsert': [
  ['e', "Upsert department 50 'Finance'. It's new, so it gets inserted.", `INSERT INTO departments (dept_id, dept_name)
VALUES (50, 'Finance')
ON CONFLICT (dept_id) DO UPDATE SET dept_name = EXCLUDED.dept_name;`, { check: 'SELECT * FROM departments ORDER BY dept_id;' }],
  ['i', "Upsert employee 2 ('Ravi') with salary 90000, updating only the salary.", `INSERT INTO employees (emp_id, name, salary)
VALUES (2, 'Ravi', 90000)
ON CONFLICT (emp_id) DO UPDATE SET salary = EXCLUDED.salary;`, { check: 'SELECT emp_id, name, dept_id, salary FROM employees ORDER BY emp_id;' }],
  ['a', "Upsert departments 10 'Sales & Marketing' and 60 'Legal' in one statement.", `INSERT INTO departments (dept_id, dept_name)
VALUES (10, 'Sales & Marketing'), (60, 'Legal')
ON CONFLICT (dept_id) DO UPDATE SET dept_name = EXCLUDED.dept_name;`, { check: 'SELECT * FROM departments ORDER BY dept_id;' }],
  ['h', "Upsert order 104 with amount 450, but only replace the amount if the stored one is NULL. Then upsert order 101 with 999 the same way: it must stay 500.", `INSERT INTO orders (order_id, emp_id, amount, order_date, status)
VALUES (104, 4, 450, '2026-02-10', 'pending')
ON CONFLICT (order_id) DO UPDATE SET amount = EXCLUDED.amount
WHERE orders.amount IS NULL;

INSERT INTO orders (order_id, emp_id, amount, order_date, status)
VALUES (101, 3, 999, '2026-01-05', 'shipped')
ON CONFLICT (order_id) DO UPDATE SET amount = EXCLUDED.amount
WHERE orders.amount IS NULL;`, { check: 'SELECT order_id, amount FROM orders ORDER BY order_id;', hint: 'ON CONFLICT … DO UPDATE accepts its own WHERE.' }] ],
 'bulk': [
  ['e', "Insert departments 50 'Finance' and 60 'Legal' with one multi-row INSERT.", `INSERT INTO departments (dept_id, dept_name) VALUES (50, 'Finance'), (60, 'Legal');`, { check: 'SELECT * FROM departments ORDER BY dept_id;' }],
  ['i', 'Create <code>orders_q1</code> as a copy of the orders dated January to March 2026, then count it.', `DROP TABLE IF EXISTS orders_q1;
CREATE TABLE orders_q1 AS
SELECT * FROM orders
WHERE order_date >= '2026-01-01' AND order_date < '2026-04-01';
SELECT COUNT(*) FROM orders_q1;`],
  ['a', 'Create staging_salaries (emp_id, salary) holding (3, 72000) and (4, 57000), then update employees from it with one UPDATE … FROM.', `DROP TABLE IF EXISTS staging_salaries;
CREATE TABLE staging_salaries (emp_id INT PRIMARY KEY, salary INT);
INSERT INTO staging_salaries VALUES (3, 72000), (4, 57000);

UPDATE employees
SET salary = s.salary
FROM staging_salaries s
WHERE s.emp_id = employees.emp_id;`, { check: 'SELECT emp_id, salary FROM employees ORDER BY emp_id;' }],
  ['h', 'Archive in one transaction: create orders_archive with the same columns as orders (no rows), move the orders dated before 2026-02-01 into it, and delete them from orders.', `DROP TABLE IF EXISTS orders_archive;
CREATE TABLE orders_archive AS SELECT * FROM orders WHERE 0;
BEGIN;
INSERT INTO orders_archive SELECT * FROM orders WHERE order_date < '2026-02-01';
DELETE FROM orders WHERE order_date < '2026-02-01';
COMMIT;`, { check: 'SELECT (SELECT COUNT(*) FROM orders_archive) AS archived, (SELECT COUNT(*) FROM orders) AS remaining;' }] ],
 'views': [
  ['e', 'Create a view <code>sales_people</code> with the name and salary of department 10, then select from it.', `DROP VIEW IF EXISTS sales_people;
CREATE VIEW sales_people AS
SELECT name, salary FROM employees WHERE dept_id = 10;
SELECT * FROM sales_people;`],
  ['i', 'Create a view <code>order_totals</code> (emp_id, total) and use it to list employee names whose total is above 500.', `DROP VIEW IF EXISTS order_totals;
CREATE VIEW order_totals AS
SELECT emp_id, SUM(amount) AS total FROM orders GROUP BY emp_id;

SELECT e.name, t.total
FROM order_totals t
JOIN employees e ON e.emp_id = t.emp_id
WHERE t.total > 500;`],
  ['a', 'Create a view <code>active_orders</code> (orders that are not cancelled), then count them per status from the view.', `DROP VIEW IF EXISTS active_orders;
CREATE VIEW active_orders AS
SELECT * FROM orders WHERE status <> 'cancelled';
SELECT status, COUNT(*) FROM active_orders GROUP BY status;`],
  ['h', "Create a view <code>employee_report</code> (name, dept_name, manager, orders) and select the people with at least one order from it.", `DROP VIEW IF EXISTS employee_report;
CREATE VIEW employee_report AS
SELECT e.name, d.dept_name, m.name AS manager,
       (SELECT COUNT(*) FROM orders o WHERE o.emp_id = e.emp_id) AS orders
FROM employees e
LEFT JOIN departments d ON d.dept_id = e.dept_id
LEFT JOIN employees m ON m.emp_id = e.manager_id;

SELECT * FROM employee_report WHERE orders > 0;`] ],
 'procedures': [
  ['e', "Without changing data, show what Sales salaries would be after a 5% raise: name and new_salary.", `SELECT name, salary * 1.05 AS new_salary FROM employees WHERE dept_id = 10;`],
  ['i', 'The work of a procedure delete_cancelled(): remove the cancelled orders and report how many with changes().', `DELETE FROM orders WHERE status = 'cancelled';
SELECT changes() AS removed;`],
  ['a', 'The work of move_employee(4, 20): move John to Engineering and make Ravi (2) his manager, in one UPDATE.', `UPDATE employees SET dept_id = 20, manager_id = 2 WHERE emp_id = 4;`, { check: 'SELECT emp_id, dept_id, manager_id FROM employees ORDER BY emp_id;' }],
  ['h', "A reusable 'function' as a CTE: each employee's bonus is 10% of salary, 0 for unknown salaries, capped at 10,000: name and bonus.", `WITH bonus AS (
  SELECT name, MIN(COALESCE(salary * 0.1, 0), 10000) AS bonus
  FROM employees
)
SELECT * FROM bonus;`, { hint: 'In SQLite, MIN(a, b) with two arguments returns the smaller one.' }] ],
 'triggers': [
  ['e', "Create a trigger that sets a new order's status to 'pending' when it is inserted with no status (AFTER INSERT, then UPDATE). Insert order 106 (emp 2, 50, '2026-04-01', NULL).", `DROP TRIGGER IF EXISTS trg_default_status;
CREATE TRIGGER trg_default_status
AFTER INSERT ON orders
FOR EACH ROW
WHEN NEW.status IS NULL
BEGIN
  UPDATE orders SET status = 'pending' WHERE order_id = NEW.order_id;
END;

INSERT INTO orders (order_id, emp_id, amount, order_date, status)
VALUES (106, 2, 50, '2026-04-01', NULL);`, { check: 'SELECT order_id, status FROM orders WHERE order_id = 106;' }],
  ['i', "Create emp_log (emp_id INT, action TEXT) and an AFTER INSERT trigger on employees that logs 'hired'. Insert employee 7 'Lena' in department 20.", `DROP TABLE IF EXISTS emp_log;
CREATE TABLE emp_log (emp_id INT, action TEXT);
DROP TRIGGER IF EXISTS trg_emp_hired;
CREATE TRIGGER trg_emp_hired
AFTER INSERT ON employees
FOR EACH ROW
BEGIN
  INSERT INTO emp_log (emp_id, action) VALUES (NEW.emp_id, 'hired');
END;

INSERT INTO employees (emp_id, name, dept_id) VALUES (7, 'Lena', 20);`, { check: 'SELECT * FROM emp_log;' }],
  ['a', "Create a BEFORE UPDATE OF status trigger that stops any change away from 'shipped'. Then change order 104 from pending to 'shipped': that must still work.", `DROP TRIGGER IF EXISTS trg_keep_shipped;
CREATE TRIGGER trg_keep_shipped
BEFORE UPDATE OF status ON orders
FOR EACH ROW
WHEN OLD.status = 'shipped' AND NEW.status <> 'shipped'
BEGIN
  SELECT RAISE(ABORT, 'shipped orders cannot change status');
END;

UPDATE orders SET status = 'shipped' WHERE order_id = 104;`, { check: "SELECT (SELECT group_concat(status) FROM (SELECT status FROM orders ORDER BY order_id)) AS statuses,\n       (SELECT COUNT(*) FROM sqlite_master WHERE type = 'trigger' AND tbl_name = 'orders') AS triggers;" }],
  ['h', 'Keep a summary in sync: create dept_counts (dept_id PRIMARY KEY, headcount) filled from employees, plus an AFTER INSERT trigger on employees that adds 1 to the right row. Then insert employee 7 into department 20.', `DROP TABLE IF EXISTS dept_counts;
CREATE TABLE dept_counts (dept_id INT PRIMARY KEY, headcount INT NOT NULL);
INSERT INTO dept_counts
SELECT dept_id, COUNT(*) FROM employees WHERE dept_id IS NOT NULL GROUP BY dept_id;

DROP TRIGGER IF EXISTS trg_count_hire;
CREATE TRIGGER trg_count_hire
AFTER INSERT ON employees
FOR EACH ROW
BEGIN
  UPDATE dept_counts SET headcount = headcount + 1 WHERE dept_id = NEW.dept_id;
END;

INSERT INTO employees (emp_id, name, dept_id) VALUES (7, 'Lena', 20);`, { check: 'SELECT * FROM dept_counts ORDER BY dept_id;' }] ],
 'index-work': [
  ['e', "Create <code>IX_orders_status</code> on orders (status) and show the plan for <code>WHERE status = 'pending'</code>.", `CREATE INDEX IF NOT EXISTS IX_orders_status ON orders (status);
EXPLAIN QUERY PLAN SELECT * FROM orders WHERE status = 'pending';`],
  ['i', 'Create <code>IX_emp_dept_name</code> on employees (dept_id, name) and show the plan for <code>SELECT name FROM employees WHERE dept_id = 10</code>.', `CREATE INDEX IF NOT EXISTS IX_emp_dept_name ON employees (dept_id, name);
EXPLAIN QUERY PLAN SELECT name FROM employees WHERE dept_id = 10;`],
  ['a', 'With an index on employees (dept_id, salary), show the plan for <code>WHERE dept_id = 20 ORDER BY salary</code>. Is there a sort step?', `CREATE INDEX IF NOT EXISTS IX_emp_dept_salary ON employees (dept_id, salary);
EXPLAIN QUERY PLAN
SELECT name, salary FROM employees WHERE dept_id = 20 ORDER BY salary;`],
  ['h', "With an index on orders (emp_id, order_date), show the plan for <code>WHERE emp_id IN (3, 4) AND order_date &gt;= '2026-01-15'</code>.", `CREATE INDEX IF NOT EXISTS IX_orders_emp_date ON orders (emp_id, order_date);
EXPLAIN QUERY PLAN
SELECT order_id FROM orders WHERE emp_id IN (3, 4) AND order_date >= '2026-01-15';`] ],
 'index-choose': [
  ['e', "Create <code>IX_orders_emp_status</code> on orders (emp_id, status), then show its columns with PRAGMA index_info.", `CREATE INDEX IF NOT EXISTS IX_orders_emp_status ON orders (emp_id, status);
PRAGMA index_info('IX_orders_emp_status');`],
  ['i', 'How selective is employees.dept_id? One row: the number of distinct values and the total rows.', `SELECT COUNT(DISTINCT dept_id) AS distinct_depts, COUNT(*) AS total_rows
FROM employees;`],
  ['a', 'Create <code>IX_emp_hire</code> on employees (hire_date) and show the plan for employees hired in 2023, keeping the column bare.', `CREATE INDEX IF NOT EXISTS IX_emp_hire ON employees (hire_date);
EXPLAIN QUERY PLAN
SELECT name FROM employees
WHERE hire_date >= '2023-01-01' AND hire_date < '2024-01-01';`],
  ['h', "Create an expression index <code>IX_emp_email_lower</code> on employees (LOWER(email)) and show that <code>WHERE LOWER(email) = 'ravi@co.com'</code> now uses it.", `CREATE INDEX IF NOT EXISTS IX_emp_email_lower ON employees (LOWER(email));
EXPLAIN QUERY PLAN
SELECT name FROM employees WHERE LOWER(email) = 'ravi@co.com';`] ],
 'query-analysis': [
  ['e', 'How many big_orders rows does employee 42 have?', `SELECT COUNT(*) FROM big_orders WHERE emp_id = 42;`],
  ['i', 'The average amount per status in big_orders, rounded to 2 decimals.', `SELECT status, ROUND(AVG(amount), 2) FROM big_orders GROUP BY status;`],
  ['a', 'Create <code>ix_big_orders_emp</code> on big_orders (emp_id) and show the plan for counting orders per emp_id for emp_ids 1 to 10.', `CREATE INDEX IF NOT EXISTS ix_big_orders_emp ON big_orders (emp_id);
EXPLAIN QUERY PLAN
SELECT emp_id, COUNT(*) FROM big_orders
WHERE emp_id BETWEEN 1 AND 10
GROUP BY emp_id;`],
  ['h', 'The top 3 employees by total big_orders amount: emp_id and total (2 decimals), highest first.', `SELECT emp_id, ROUND(SUM(amount), 2) AS total
FROM big_orders
GROUP BY emp_id
ORDER BY total DESC
LIMIT 3;`, { ordered: true }] ],
 'slow-query': [
  ['e', 'Show the plan for <code>SELECT * FROM big_orders WHERE order_id = 1000</code>.', `EXPLAIN QUERY PLAN SELECT * FROM big_orders WHERE order_id = 1000;`],
  ['i', 'Count the big_orders placed in March 2026, using a date range.', `SELECT COUNT(*) FROM big_orders
WHERE order_date >= '2026-03-01' AND order_date < '2026-04-01';`],
  ['a', "Create <code>ix_big_status_date</code> on big_orders (status, order_date) and show the plan for the pending orders of 2026 sorted by date.", `CREATE INDEX IF NOT EXISTS ix_big_status_date ON big_orders (status, order_date);
EXPLAIN QUERY PLAN
SELECT order_id, order_date FROM big_orders
WHERE status = 'pending'
  AND order_date >= '2026-01-01' AND order_date < '2027-01-01'
ORDER BY order_date;`],
  ['h', "For employee 42, the number of orders per month in 2026 (month, orders), filtering with a bare date range and using strftime only in SELECT and GROUP BY.", `SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders
FROM big_orders
WHERE emp_id = 42
  AND order_date >= '2026-01-01' AND order_date < '2027-01-01'
GROUP BY month
ORDER BY month;`, { ordered: true }] ],
 'perf-problems': [
  ['e', 'Page 1 of big_orders: the first 5 orders by order_id (order_id, amount).', `SELECT order_id, amount FROM big_orders ORDER BY order_id LIMIT 5;`, { ordered: true }],
  ['i', 'Does employee 4999 have any cancelled order? Answer 1 or 0 with EXISTS.', `SELECT CASE WHEN EXISTS (SELECT 1 FROM big_orders
                         WHERE emp_id = 4999 AND status = 'cancelled')
            THEN 1 ELSE 0 END AS has_cancelled;`],
  ['a', "Two-column keyset pagination: the 5 orders after (order_date '2026-01-01', order_id 0), sorted by order_date, then order_id.", `SELECT order_id, order_date FROM big_orders
WHERE (order_date, order_id) > ('2026-01-01', 0)
ORDER BY order_date, order_id
LIMIT 5;`, { ordered: true, hint: 'Row values compare column by column: (a, b) > (x, y).' }],
  ['h', 'One set-based query instead of a loop: for emp_ids 1 to 5, the number of orders and the date of their latest order.', `SELECT emp_id, COUNT(*) AS orders, MAX(order_date) AS latest
FROM big_orders
WHERE emp_id BETWEEN 1 AND 5
GROUP BY emp_id;`] ],
 'in-list': [
  ['e', 'Orders whose emp_id is in the list (2, 4), using IN: order_id and emp_id.', `SELECT order_id, emp_id FROM orders WHERE emp_id IN (2, 4);`],
  ['i', "Turn the JSON list '[3, 4, 4]' into rows with json_each and show each distinct value once.", `SELECT DISTINCT value FROM json_each('[3, 4, 4]');`],
  ['a', 'Join employees to a CTE list of ids (1, 2, 3): name and salary.', `WITH ids(id) AS (VALUES (1), (2), (3))
SELECT e.name, e.salary
FROM employees e
JOIN ids i ON i.id = e.emp_id;`],
  ['h', "Given the JSON list '[\"Sales\", \"HR\"]' of department names, return the employees in those departments (join through departments): name.", `SELECT e.name
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE d.dept_name IN (SELECT value FROM json_each('["Sales", "HR"]'));`] ],
 'bugs-adv': [
  ['e', "Fix the search box for a 'starts with' search: names starting with 'Ka'.", `SELECT emp_id, name FROM employees WHERE name LIKE 'Ka%';`],
  ['i', "Fix bug 5: employees with emp_id 2 or email 'john@co.com', as two queries combined with UNION.", `SELECT emp_id, name FROM employees WHERE emp_id = 2
UNION
SELECT emp_id, name FROM employees WHERE email = 'john@co.com';`],
  ['a', 'Fix bug 10: the next 2 orders after order_id 102, using keyset pagination.', `SELECT order_id, amount FROM orders
WHERE order_id > 102
ORDER BY order_id
LIMIT 2;`, { ordered: true }],
  ['h', 'For the catch-all search (bug 6), why does OPTION (RECOMPILE) help, and what does it cost?', null, { answer: 'Each call is planned with its actual values, so a call that filters only on dept_id gets a seek instead of a scan built to suit every combination. The cost is compiling the query on every call, which is fine for a search screen but too expensive for a query that runs thousands of times a second.' }] ],
 'cheat-adv': [
  ['e', 'The top 2 salaries with LIMIT: name and salary.', `SELECT name, salary FROM employees ORDER BY salary DESC LIMIT 2;`, { ordered: true }],
  ['i', 'A running total of order amounts in order_id order: order_id, amount, running_total.', `SELECT order_id, amount,
       SUM(amount) OVER (ORDER BY order_id
                         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total
FROM orders;`],
  ['a', "Each employee's company-wide salary rank (RANK) next to their department's average salary: name, rnk, dept_avg.", `SELECT name,
       RANK() OVER (ORDER BY salary DESC) AS rnk,
       AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg
FROM employees;`],
  ['h', 'Monthly order totals for 2026 with a running total across months: month, total, running_total.', `WITH m AS (
  SELECT strftime('%Y-%m', order_date) AS month, SUM(amount) AS total
  FROM orders
  WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01'
  GROUP BY month
)
SELECT month, total,
       SUM(total) OVER (ORDER BY month) AS running_total
FROM m
ORDER BY month;`, { ordered: true }] ],

 /* Workbook topics (workbook dataset) */
 'wb-dataset': [
  ['e', 'The departments that have no employees: dept_id and dept_name.', `SELECT dept_id, dept_name FROM departments
WHERE dept_id NOT IN (SELECT dept_id FROM employees WHERE dept_id IS NOT NULL);`],
  ['i', 'The number of customers per segment.', `SELECT segment, COUNT(*) FROM customers GROUP BY segment;`],
  ['a', "Each employee with their manager's name (15 rows): employee and manager.", `SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON m.emp_id = e.manager_id;`],
  ['h', "Per customer state: the number of orders and their total amount (join customers and orders).", `SELECT c.state, COUNT(*) AS orders, SUM(o.amount) AS total
FROM orders o
JOIN customers c ON c.customer_id = o.customer_id
GROUP BY c.state;`] ],
 'wb-subq': [
  ['e', 'Employees who earn more than the company average salary: name and salary.', `SELECT name, salary FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);`],
  ['i', 'Customers whose orders total more than 1,000 (subquery with GROUP BY and HAVING): name.', `SELECT name FROM customers
WHERE customer_id IN (SELECT customer_id FROM orders
                      GROUP BY customer_id
                      HAVING SUM(amount) > 1000);`],
  ['a', 'For each customer who has ordered: name and order count, with a subquery in the SELECT list.', `SELECT c.name,
       (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.customer_id) AS orders
FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);`],
  ['h', "In each state, the customer with the single largest order (correlated subquery comparing with the state's maximum): state and name.", `SELECT c.state, c.name
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.customer_id, c.state, c.name
HAVING MAX(o.amount) = (SELECT MAX(o2.amount)
                        FROM orders o2
                        JOIN customers c2 ON c2.customer_id = o2.customer_id
                        WHERE c2.state = c.state);`] ],
 'wb-cte': [
  ['e', 'With a CTE, the Engineering employees (dept 20) earning 80,000 or more: name and salary.', `WITH eng AS (
  SELECT name, salary FROM employees WHERE dept_id = 20
)
SELECT * FROM eng WHERE salary >= 80000;`],
  ['i', "A CTE of order totals per customer, then the customers whose total is above the average customer total: customer_id and total.", `WITH totals AS (
  SELECT customer_id, SUM(amount) AS total FROM orders GROUP BY customer_id
)
SELECT customer_id, total FROM totals
WHERE total > (SELECT AVG(total) FROM totals);`],
  ['a', "Everyone below Ravi (emp_id 2) at any depth, with their depth (Ravi's direct reports are 1): name and depth.", `WITH RECURSIVE below(emp_id, name, depth) AS (
  SELECT emp_id, name, 1 FROM employees WHERE manager_id = 2
  UNION ALL
  SELECT e.emp_id, e.name, b.depth + 1
  FROM employees e JOIN below b ON e.manager_id = b.emp_id
)
SELECT name, depth FROM below;`],
  ['h', 'For each person with at least one report, how many people are below them at any depth: name and people_below.', `WITH RECURSIVE tree(root, emp_id) AS (
  SELECT manager_id, emp_id FROM employees WHERE manager_id IS NOT NULL
  UNION ALL
  SELECT t.root, e.emp_id
  FROM employees e JOIN tree t ON e.manager_id = t.emp_id
)
SELECT m.name, COUNT(*) AS people_below
FROM tree t
JOIN employees m ON m.emp_id = t.root
GROUP BY m.emp_id, m.name;`] ],
 'wb-window': [
  ['e', 'Rank all employees with a known salary, highest first, using RANK(): name, salary, rnk.', `SELECT name, salary, RANK() OVER (ORDER BY salary DESC) AS rnk
FROM employees
WHERE salary IS NOT NULL;`],
  ['i', "Number each customer's orders by date (ties broken by order_id): order_id, customer_id, n.", `SELECT order_id, customer_id,
       ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS n
FROM orders;`],
  ['a', 'For employees with a department, the gap to the next-higher salary in their department, ordering by salary DESC, emp_id: name, dept_id, salary, gap.', `SELECT name, dept_id, salary,
       LAG(salary) OVER (PARTITION BY dept_id ORDER BY salary DESC, emp_id) - salary AS gap
FROM employees
WHERE dept_id IS NOT NULL;`],
  ['h', "For customers with more than one order, each order's share of that customer's total amount (percent, 1 decimal): customer_id, order_id, pct.", `WITH x AS (
  SELECT customer_id, order_id, amount,
         COUNT(*)    OVER (PARTITION BY customer_id) AS n,
         SUM(amount) OVER (PARTITION BY customer_id) AS total
  FROM orders
)
SELECT customer_id, order_id, ROUND(100.0 * amount / total, 1) AS pct
FROM x
WHERE n > 1;`] ],
 'wb-condagg': [
  ['e', 'One row: the number of Premium and of Standard customers.', `SELECT SUM(CASE WHEN segment = 'Premium' THEN 1 ELSE 0 END) AS premium,
       SUM(CASE WHEN segment = 'Standard' THEN 1 ELSE 0 END) AS standard
FROM customers;`],
  ['i', 'Per state: the number of customers and how many of them are Premium.', `SELECT state, COUNT(*) AS customers,
       SUM(CASE WHEN segment = 'Premium' THEN 1 ELSE 0 END) AS premium
FROM customers
GROUP BY state;`],
  ['a', 'Per emp_id that took orders: shipped, cancelled and pending counts in one query.', `SELECT emp_id,
       SUM(CASE WHEN status = 'shipped'   THEN 1 ELSE 0 END) AS shipped,
       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled,
       SUM(CASE WHEN status = 'pending'   THEN 1 ELSE 0 END) AS pending
FROM orders
GROUP BY emp_id;`],
  ['h', "Per month (strftime('%Y-%m')): number of orders, shipped value, and the cancelled share of orders as a percent (1 decimal).", `SELECT strftime('%Y-%m', order_date) AS month,
       COUNT(*) AS orders,
       SUM(CASE WHEN status = 'shipped' THEN amount ELSE 0 END) AS shipped_value,
       ROUND(100.0 * SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / COUNT(*), 1) AS cancelled_pct
FROM orders
GROUP BY month;`] ],
 'wb-upsert': [
  ['e', "Upsert department 90 'Research'. It's new, so it gets inserted.", `INSERT INTO departments (dept_id, dept_name)
VALUES (90, 'Research')
ON CONFLICT (dept_id) DO UPDATE SET dept_name = EXCLUDED.dept_name;`, { check: 'SELECT * FROM departments ORDER BY dept_id;' }],
  ['i', 'In one upsert, save Sara (9, unchanged values from staging) and Ibrahim (17, new) from staging_employees.', `INSERT INTO employees (emp_id, name, dept_id, manager_id, salary)
SELECT emp_id, name, dept_id, manager_id, salary
FROM staging_employees
WHERE emp_id IN (9, 17)
ON CONFLICT (emp_id) DO UPDATE
SET name = EXCLUDED.name, dept_id = EXCLUDED.dept_id,
    manager_id = EXCLUDED.manager_id, salary = EXCLUDED.salary;`, { check: 'SELECT emp_id, name, dept_id, salary FROM employees WHERE emp_id IN (9, 17) ORDER BY emp_id;' }],
  ['a', "Apply staging_orders to orders as an upsert on order_id that sets only status.", `INSERT INTO orders (order_id, status)
SELECT order_id, status FROM staging_orders
WHERE true
ON CONFLICT (order_id) DO UPDATE SET status = EXCLUDED.status;`, { check: 'SELECT order_id, status FROM orders ORDER BY order_id;', hint: "SQLite needs WHERE true before ON CONFLICT in INSERT … SELECT." }],
  ['h', 'Upsert the staging employees keeping only the newest row per emp_id, but never lower an existing salary.', `INSERT INTO employees (emp_id, name, dept_id, manager_id, salary)
SELECT emp_id, name, dept_id, manager_id, salary
FROM (SELECT s.*, ROW_NUMBER() OVER (PARTITION BY emp_id ORDER BY loaded_at DESC) AS rn
      FROM staging_employees s) latest
WHERE rn = 1
ON CONFLICT (emp_id) DO UPDATE
SET salary = EXCLUDED.salary
WHERE EXCLUDED.salary > employees.salary;`, { check: 'SELECT emp_id, name, salary FROM employees WHERE emp_id IN (7, 9, 16, 17) ORDER BY emp_id;' }] ],
 'wb-bulk': [
  ['e', "Insert order 1016: customer 209, emp 11, 95.00, '2026-04-06', 'pending'.", `INSERT INTO orders (order_id, customer_id, emp_id, amount, order_date, status)
VALUES (1016, 209, 11, 95.00, '2026-04-06', 'pending');`, { check: 'SELECT COUNT(*), MAX(order_id) FROM orders;' }],
  ['i', 'Copy the pending orders into orders_archive with INSERT … SELECT.', `INSERT INTO orders_archive (order_id, customer_id, emp_id, amount, order_date, status)
SELECT order_id, customer_id, emp_id, amount, order_date, status
FROM orders WHERE status = 'pending';`, { check: 'SELECT order_id FROM orders_archive ORDER BY order_id;' }],
  ['a', "In one UPDATE: Acme's (201) pending orders become 'shipped', and a NULL amount becomes 0.", `UPDATE orders
SET status = 'shipped', amount = COALESCE(amount, 0)
WHERE customer_id = 201 AND status = 'pending';`, { check: 'SELECT order_id, amount, status FROM orders WHERE customer_id = 201 ORDER BY order_id;' }],
  ['h', 'Delete the shipped orders in batches of 4 (repeat the batch DELETE until none are left), then show the count per status.', `DELETE FROM orders WHERE order_id IN (SELECT order_id FROM orders WHERE status = 'shipped' ORDER BY order_id LIMIT 4);
DELETE FROM orders WHERE order_id IN (SELECT order_id FROM orders WHERE status = 'shipped' ORDER BY order_id LIMIT 4);
DELETE FROM orders WHERE order_id IN (SELECT order_id FROM orders WHERE status = 'shipped' ORDER BY order_id LIMIT 4);`, { check: 'SELECT status, COUNT(*) FROM orders GROUP BY status ORDER BY status;', hint: '11 shipped orders in batches of 4 need three rounds.' }] ],
 'wb-views': [
  ['e', 'Create a view <code>premium_customers</code> (customer_id, name, city) and select from it.', `DROP VIEW IF EXISTS premium_customers;
CREATE VIEW premium_customers AS
SELECT customer_id, name, city FROM customers WHERE segment = 'Premium';
SELECT * FROM premium_customers;`],
  ['i', "Create a view <code>team</code> (employee, manager) with a self join, then list Meena's direct reports from it.", `DROP VIEW IF EXISTS team;
CREATE VIEW team AS
SELECT e.name AS employee, m.name AS manager
FROM employees e
JOIN employees m ON m.emp_id = e.manager_id;
SELECT employee FROM team WHERE manager = 'Meena';`],
  ['a', 'Create a view <code>dept_payroll</code> (dept_name, headcount, total_salary) for staffed departments, then show the departments whose payroll is above 150,000.', `DROP VIEW IF EXISTS dept_payroll;
CREATE VIEW dept_payroll AS
SELECT d.dept_name, COUNT(*) AS headcount, SUM(e.salary) AS total_salary
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
GROUP BY d.dept_name;
SELECT * FROM dept_payroll WHERE total_salary > 150000;`],
  ['h', 'Create a view <code>monthly_sales</code> (month, shipped_value), then a second view on top of it that adds a running total, and select from the second view by month.', `DROP VIEW IF EXISTS monthly_running;
DROP VIEW IF EXISTS monthly_sales;
CREATE VIEW monthly_sales AS
SELECT strftime('%Y-%m', order_date) AS month,
       SUM(CASE WHEN status = 'shipped' THEN amount ELSE 0 END) AS shipped_value
FROM orders
GROUP BY month;
CREATE VIEW monthly_running AS
SELECT month, shipped_value,
       SUM(shipped_value) OVER (ORDER BY month) AS running_total
FROM monthly_sales;
SELECT * FROM monthly_running ORDER BY month;`, { ordered: true }] ],
 'wb-procs': [
  ['e', 'How many employees would give_raise(20, 5) update?', `SELECT COUNT(*) FROM employees WHERE dept_id = 20;`],
  ['i', "Without changing data, Engineering's salaries after a 5% raise: name and new_salary.", `SELECT name, salary * 1.05 AS new_salary FROM employees WHERE dept_id = 20;`],
  ['a', 'Do the work of move_employee(13, 60), and also make Omar (14) her manager.', `UPDATE employees SET dept_id = 60, manager_id = 14 WHERE emp_id = 13;`, { check: 'SELECT emp_id, dept_id, manager_id FROM employees WHERE emp_id = 13;' }],
  ['h', 'Per department, what a 3% raise would cost in total (the sum of the increases), as one set-based query: dept_id and raise_cost.', `SELECT dept_id, SUM(salary * 0.03) AS raise_cost
FROM employees
WHERE dept_id IS NOT NULL
GROUP BY dept_id;`] ],
 'wb-triggers': [
  ['e', "Create cust_log (customer_id INT) and an AFTER INSERT trigger on customers that logs the new id. Insert customer 213 'Mosaic' (Chennai, TN, Standard).", `DROP TABLE IF EXISTS cust_log;
CREATE TABLE cust_log (customer_id INT);
DROP TRIGGER IF EXISTS trg_cust_log;
CREATE TRIGGER trg_cust_log
AFTER INSERT ON customers
FOR EACH ROW
BEGIN
  INSERT INTO cust_log (customer_id) VALUES (NEW.customer_id);
END;

INSERT INTO customers (customer_id, name, city, state, segment)
VALUES (213, 'Mosaic', 'Chennai', 'TN', 'Standard');`, { check: 'SELECT customer_id FROM cust_log;' }],
  ['i', 'Create an AFTER DELETE trigger on orders that copies the deleted row into orders_archive. Then delete order 1009.', `DROP TRIGGER IF EXISTS trg_archive_deleted;
CREATE TRIGGER trg_archive_deleted
AFTER DELETE ON orders
FOR EACH ROW
BEGIN
  INSERT INTO orders_archive (order_id, customer_id, emp_id, amount, order_date, status)
  VALUES (OLD.order_id, OLD.customer_id, OLD.emp_id, OLD.amount, OLD.order_date, OLD.status);
END;

DELETE FROM orders WHERE order_id = 1009;`, { check: 'SELECT order_id, status FROM orders_archive;' }],
  ['a', 'Create status_log (order_id, old_status, new_status) and an AFTER UPDATE OF status trigger that fills it. Then apply staging_orders with UPDATE … FROM.', `DROP TABLE IF EXISTS status_log;
CREATE TABLE status_log (order_id INT, old_status TEXT, new_status TEXT);
DROP TRIGGER IF EXISTS trg_status_log;
CREATE TRIGGER trg_status_log
AFTER UPDATE OF status ON orders
FOR EACH ROW
WHEN OLD.status IS NOT NEW.status
BEGIN
  INSERT INTO status_log VALUES (OLD.order_id, OLD.status, NEW.status);
END;

UPDATE orders SET status = s.status
FROM staging_orders s
WHERE s.order_id = orders.order_id;`, { check: 'SELECT * FROM status_log ORDER BY order_id;' }],
  ['h', "Create a BEFORE INSERT trigger on employees that rejects a salary above the new person's manager's salary. Then insert Hana (16, dept 50, manager 12, salary 61000), which is allowed.", `DROP TRIGGER IF EXISTS trg_salary_cap;
CREATE TRIGGER trg_salary_cap
BEFORE INSERT ON employees
FOR EACH ROW
WHEN NEW.salary > (SELECT salary FROM employees WHERE emp_id = NEW.manager_id)
BEGIN
  SELECT RAISE(ABORT, 'salary above the manager''s');
END;

INSERT INTO employees (emp_id, name, dept_id, manager_id, salary)
VALUES (16, 'Hana', 50, 12, 61000);`, { check: "SELECT (SELECT COUNT(*) FROM employees) AS employees,\n       (SELECT COUNT(*) FROM sqlite_master WHERE type = 'trigger' AND tbl_name = 'employees') AS triggers;" }] ],
 'wb-index-work': [
  ['e', 'The leaf entries of an index on customers (city): city and customer_id, in index order.', `SELECT city, customer_id FROM customers ORDER BY city, customer_id;`, { ordered: true }],
  ['i', "Create <code>ix_orders_cust_date</code> on orders (customer_id, order_date) and show the plan for customer 201's orders from March 2026 on.", `CREATE INDEX IF NOT EXISTS ix_orders_cust_date ON orders (customer_id, order_date);
EXPLAIN QUERY PLAN
SELECT order_id FROM orders WHERE customer_id = 201 AND order_date >= '2026-03-01';`],
  ['a', 'With the same index, show the plan for customer 201 sorted by order_date. Is there a sort step?', `CREATE INDEX IF NOT EXISTS ix_orders_cust_date ON orders (customer_id, order_date);
EXPLAIN QUERY PLAN
SELECT order_id, order_date FROM orders WHERE customer_id = 201 ORDER BY order_date;`],
  ['h', "The leftmost rule made visible: number all orders in (customer_id, order_date, order_id) order, then show only the March orders with their position, to see they are scattered.", `WITH idx AS (
  SELECT ROW_NUMBER() OVER (ORDER BY customer_id, order_date, order_id) AS position,
         customer_id, order_date
  FROM orders
)
SELECT position, customer_id, order_date FROM idx
WHERE order_date >= '2026-03-01' AND order_date < '2026-04-01'
ORDER BY position;`, { ordered: true }] ],
 'wb-index-choose': [
  ['e', 'One row: the number of distinct cities and of distinct states in customers.', `SELECT COUNT(DISTINCT city) AS cities, COUNT(DISTINCT state) AS states FROM customers;`],
  ['i', "Each customer's share of all orders as a percent (1 decimal): customer_id and pct.", `SELECT customer_id,
       ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM orders), 1) AS pct
FROM orders
GROUP BY customer_id;`],
  ['a', "Create <code>ix_emp_mgr</code> on employees (manager_id) and show the plan for Asha's direct reports.", `CREATE INDEX IF NOT EXISTS ix_emp_mgr ON employees (manager_id);
EXPLAIN QUERY PLAN SELECT name FROM employees WHERE manager_id = 1;`],
  ['h', "Create a partial index on orders (order_date) for pending orders only, and show the plan for the pending orders after 2026-01-01.", `CREATE INDEX IF NOT EXISTS ix_orders_pending ON orders (order_date) WHERE status = 'pending';
EXPLAIN QUERY PLAN
SELECT order_id FROM orders WHERE status = 'pending' AND order_date > '2026-01-01';`] ],
 'wb-analysis': [
  ['e', 'The number of orders per status.', `SELECT status, COUNT(*) FROM orders GROUP BY status;`],
  ['i', 'The customer with the most orders and its share of all orders: customer_id, orders, pct (1 decimal).', `SELECT customer_id, COUNT(*) AS orders,
       ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM orders), 1) AS pct
FROM orders
GROUP BY customer_id
ORDER BY orders DESC
LIMIT 1;`],
  ['a', "Create <code>ix_orders_customer</code> on orders (customer_id), then show the plan for customer 201's orders.", `CREATE INDEX IF NOT EXISTS ix_orders_customer ON orders (customer_id);
EXPLAIN QUERY PLAN SELECT order_id, amount FROM orders WHERE customer_id = 201;`],
  ['h', "With that index in place, run ANALYZE and read its statistics row from sqlite_stat1: tbl, idx, stat.", `CREATE INDEX IF NOT EXISTS ix_orders_customer ON orders (customer_id);
ANALYZE;
SELECT tbl, idx, stat FROM sqlite_stat1 WHERE idx = 'ix_orders_customer';`, { hint: "stat holds the table's row count, then the average number of rows per customer_id." }] ],
 'wb-slow': [
  ['e', "Acme's (201) shipped orders in 2026 with a date range: order_id only.", `SELECT order_id FROM orders
WHERE customer_id = 201 AND status = 'shipped'
  AND order_date >= '2026-01-01' AND order_date < '2027-01-01';`],
  ['i', "Acme's orders per status in 2026, filtering with a date range: status and orders.", `SELECT status, COUNT(*) AS orders FROM orders
WHERE customer_id = 201
  AND order_date >= '2026-01-01' AND order_date < '2027-01-01'
GROUP BY status;`],
  ['a', "Create the index (customer_id, status, order_date, amount) and show the plan for Acme's pending orders sorted by date.", `CREATE INDEX IF NOT EXISTS ix_orders_cust_status_date
  ON orders (customer_id, status, order_date, amount);
EXPLAIN QUERY PLAN
SELECT order_id, order_date, amount FROM orders
WHERE customer_id = 201 AND status = 'pending'
ORDER BY order_date;`],
  ['h', 'Per customer, the total of their shipped orders in Q1 2026 (January to March) using only bare-column filters, highest total first: customer_id and total.', `SELECT customer_id, SUM(amount) AS total
FROM orders
WHERE status = 'shipped'
  AND order_date >= '2026-01-01' AND order_date < '2026-04-01'
GROUP BY customer_id
ORDER BY total DESC;`, { ordered: true }] ],
 'wb-perf': [
  ['e', 'Page 1 of the orders by order_id, 5 per page: order_id and order_date.', `SELECT order_id, order_date FROM orders ORDER BY order_id LIMIT 5;`, { ordered: true }],
  ['i', 'Page 3 with keyset paging (the last id on page 2 was 1010): order_id and order_date.', `SELECT order_id, order_date FROM orders
WHERE order_id > 1010
ORDER BY order_id
LIMIT 5;`, { ordered: true }],
  ['a', "Count the Premium customers' orders with EXISTS instead of a per-row function.", `SELECT COUNT(*) FROM orders o
WHERE EXISTS (SELECT 1 FROM customers c
              WHERE c.customer_id = o.customer_id AND c.segment = 'Premium');`],
  ['h', 'Why multiplying selectivities underestimates: one row with the percent of customers in Chennai, in TN, and in both (1 decimal each).', `SELECT ROUND(100.0 * SUM(city = 'Chennai') / COUNT(*), 1) AS chennai_pct,
       ROUND(100.0 * SUM(state = 'TN') / COUNT(*), 1) AS tn_pct,
       ROUND(100.0 * SUM(city = 'Chennai' AND state = 'TN') / COUNT(*), 1) AS both_pct
FROM customers;`, { hint: 'In SQLite a comparison is 1 or 0, so SUM(city = ...) counts the matches.' }] ],
 'wb-inlist': [
  ['e', 'The orders of customers 204 and 206 using IN with a plain list: order_id and customer_id.', `SELECT order_id, customer_id FROM orders WHERE customer_id IN (204, 206);`],
  ['i', "Turn '[201, 204, 206]' into rows with json_each, sorted: value.", `SELECT value FROM json_each('[201, 204, 206]') ORDER BY value;`, { ordered: true }],
  ['a', "The total amount per customer for the JSON list '[201, 204, 206]', joining to json_each: customer_id and total.", `SELECT o.customer_id, SUM(o.amount) AS total
FROM orders o
JOIN json_each('[201, 204, 206]') ids ON ids.value = o.customer_id
GROUP BY o.customer_id;`],
  ['h', "With the duplicate list '[201, 204, 204, 206]', count the orders correctly using a JOIN, by removing duplicates from the list first.", `SELECT COUNT(*)
FROM orders o
JOIN (SELECT DISTINCT value FROM json_each('[201, 204, 204, 206]')) ids
  ON ids.value = o.customer_id;`] ]
};

/* ------------------------------------------------------------------ */

  // Initialize merged practice items per topic
  const FLAT = [];
  TRACKS.forEach(tr => {
    tr.data = tr.data || 'guide';
    tr.parts.forEach(p => p.topics.forEach(t => {
      t.track = tr;
      t.part = p.name;
      FLAT.push(t);
    }));
  });

  const TRACK_LV = { zero: 'easy', depth: 'intermediate', workbook: 'advanced' };
  FLAT.forEach(t => {
    const base = (PRACTICE[t.id] || []).map(p => Object.assign({ lv: TRACK_LV[t.track.id] }, p));
    const more = (EXTRA[t.id] || []).map(([l, q, sol, o]) => Object.assign({ lv: LEVELS[l], q, sol }, o || {}));
    PRACTICE[t.id] = base.concat(more);
  });

  L3D.sqlData = {
    seeds: SEEDS,
    dbNames: DB_NAMES,
    tracks: TRACKS,
    flat: FLAT,
    practice: PRACTICE,
    levels: LEVELS,
    extra: EXTRA,
    bigOrders: BIG_ORDERS,
    seedCreate: SEED_CREATE,
    seedInsert: SEED_INSERT
  };
})();
