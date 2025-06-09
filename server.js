const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

const DATA_FILE = path.join(__dirname, 'data.json');

// Helper function to read payables from file
function readPayables() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

// Helper function to write payables to file
function writePayables(payables) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(payables, null, 2));
}

// Get all payables
app.get('/api/payables', (req, res) => {
  const payables = readPayables();
  res.json(payables);
});

// Add a new payable
app.post('/api/payables', (req, res) => {
  const payables = readPayables();
  const newPayable = {
    id: Date.now(),
    description: req.body.description,
    amount: req.body.amount,
    dueDate: req.body.dueDate,
    status: 'pending'
  };
  payables.push(newPayable);
  writePayables(payables);
  res.status(201).json(newPayable);
});

// Update a payable (e.g., mark as paid)
app.put('/api/payables/:id', (req, res) => {
  const payables = readPayables();
  const id = parseInt(req.params.id);
  const index = payables.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Payable not found' });
  }
  payables[index] = { ...payables[index], ...req.body };
  writePayables(payables);
  res.json(payables[index]);
});

// Delete a payable
app.delete('/api/payables/:id', (req, res) => {
  let payables = readPayables();
  const id = parseInt(req.params.id);
  payables = payables.filter(p => p.id !== id);
  writePayables(payables);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
