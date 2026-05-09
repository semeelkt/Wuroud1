const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const DB_PATH = path.join(__dirname, 'db.json');

function readDb() {
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return { users: [], orders: [], products: [] };
  }
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function nextId(items) {
  return (items.length ? (items[items.length - 1].id || items.length) : 0) + 1;
}

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Signup
app.post('/auth/signup', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Missing email or password' });
  const db = readDb();
  if (db.users.find(u => u.email === email)) return res.status(400).json({ message: 'Email already registered' });
  const user = { email, password, isAdmin: false };
  db.users.push(user);
  writeDb(db);
  res.status(201).json({ email: user.email, isAdmin: user.isAdmin });
});

// Login
app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Missing email or password' });
  const db = readDb();
  const user = db.users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(400).json({ message: 'Invalid email or password' });
  // Simple token (not secure) for dev purposes
  const token = 'local:' + Buffer.from(email + ':' + Date.now()).toString('base64');
  // return user and token
  res.json({ email: user.email, isAdmin: !!user.isAdmin, token });
});

// Get orders for a user
app.get('/users/:email/orders', (req, res) => {
  const { email } = req.params;
  const db = readDb();
  const orders = db.orders.filter(o => o.email === email || o.customer_email === email || o.created_by === email || o.created_by?.email === email);
  res.json(orders);
});

// Create order
app.post('/orders', (req, res) => {
  const order = req.body;
  if (!order || !order.email) return res.status(400).json({ message: 'Invalid order' });
  const db = readDb();
  order.id = nextId(db.orders);
  order.created_date = order.created_date || new Date().toISOString();
  db.orders.push(order);
  writeDb(db);
  res.status(201).json(order);
});

app.get('/orders', (req, res) => {
  const db = readDb();
  res.json(db.orders || []);
});

app.patch('/orders/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const db = readDb();
  const index = db.orders.findIndex(o => o.id === id);
  if (index === -1) return res.status(404).json({ message: 'Order not found' });
  db.orders[index] = { ...db.orders[index], ...req.body };
  writeDb(db);
  res.json(db.orders[index]);
});

// Get order by id
app.get('/orders/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const db = readDb();
  const order = db.orders.find(o => o.id === id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

// Simple products endpoints
app.get('/products/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const db = readDb();
  const product = db.products.find(p => p.id === id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

app.get('/products', (req, res) => {
  const db = readDb();
  res.json(db.products || []);
});

app.post('/products', (req, res) => {
  const product = req.body;
  if (!product || !product.name) return res.status(400).json({ message: 'Invalid product' });
  const db = readDb();
  product.id = nextId(db.products);
  product.created_date = product.created_date || new Date().toISOString();
  db.products.push(product);
  writeDb(db);
  res.status(201).json(product);
});

app.put('/products/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const db = readDb();
  const index = db.products.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ message: 'Product not found' });
  db.products[index] = { ...db.products[index], ...req.body, id };
  writeDb(db);
  res.json(db.products[index]);
});

app.delete('/products/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const db = readDb();
  const index = db.products.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ message: 'Product not found' });
  const [deleted] = db.products.splice(index, 1);
  writeDb(db);
  res.json(deleted);
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log('Dev API server listening on http://localhost:' + port);
});
