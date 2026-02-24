const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to SQLite database (file will be created automatically)
const db = new sqlite3.Database("./expense.db", (err) => {
  if (err) {
    console.error("Error opening database", err.message);
  } else {
    console.log("Connected to SQLite database");
  }
});

// Create expenses table if not exists
db.run(`
  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    amount REAL,
    category TEXT,
    date TEXT
  )
`);
// Add expense
app.post("/expenses", (req, res) => {
  const { title, amount, category, date } = req.body;

  db.run(
    `INSERT INTO expenses (title, amount, category, date) VALUES (?, ?, ?, ?)`,
    [title, amount, category, date],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID });
    }
  );
});
// Get all expenses
app.get("/expenses", (req, res) => {
  db.all(`SELECT * FROM expenses`, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});
// Update expense
app.put("/expenses/:id", (req, res) => {
  const { id } = req.params;
  const { title, amount, category, date } = req.body;

  db.run(
    `UPDATE expenses SET title = ?, amount = ?, category = ?, date = ? WHERE id = ?`,
    [title, amount, category, date, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ updated: this.changes });
    }
  );
});
// Delete expense
app.delete("/expenses/:id", (req, res) => {
  const { id } = req.params;

  db.run(`DELETE FROM expenses WHERE id = ?`, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ deleted: this.changes });
  });
});


// Test route
app.get("/", (req, res) => {
  res.send("Expense Tracker Backend is running 🚀");
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

