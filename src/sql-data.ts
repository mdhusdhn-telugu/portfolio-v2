export const setup = `
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id), amount INTEGER NOT NULL, status TEXT NOT NULL);
INSERT INTO customers VALUES (1,'Aarav','Hyderabad'), (2,'Priya','Bengaluru'), (3,'Meera','Chennai'), (4,'Rohan','Pune'), (5,'Nisha','Hyderabad');
INSERT INTO orders VALUES (101,1,1500,'paid'), (102,1,900,'paid'), (103,2,2200,'paid'), (104,2,700,'pending'), (105,3,1250,'paid'), (106,4,1800,'pending');
CREATE INDEX idx_orders_customer ON orders(customer_id);
`
export const presets = [
 {name:'INNER JOIN',description:'Match customers to their orders.',query:'SELECT c.name, o.id AS order_id, o.amount, o.status\nFROM customers c\nJOIN orders o ON c.id = o.customer_id\nORDER BY c.name, o.id;'},
 {name:'LEFT JOIN',description:'Keep every customer, including Nisha who has no orders.',query:'SELECT c.name, COUNT(o.id) AS orders,\n       COALESCE(SUM(o.amount), 0) AS total\nFROM customers c\nLEFT JOIN orders o ON c.id = o.customer_id\nGROUP BY c.id, c.name\nORDER BY total DESC;'},
 {name:'GROUP BY',description:'Summarize amounts by city.',query:"SELECT c.city, SUM(o.amount) AS paid_total\nFROM customers c\nJOIN orders o ON c.id = o.customer_id\nWHERE o.status = 'paid'\nGROUP BY c.city\nORDER BY paid_total DESC;"},
 {name:'FILTER',description:'Find pending orders above 500.',query:"SELECT id, customer_id, amount\nFROM orders\nWHERE status = 'pending' AND amount > 500\nORDER BY amount DESC;"}
] as const
export interface QueryResult {columns:string[];rows:(string|number|null)[][];plan:string[];elapsed:number;truncated:boolean}
