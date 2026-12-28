const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const db = new sqlite3.Database('./make_me_fit.db');

app.use(express.json());
app.use(express.static(__dirname));

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        age INTEGER,
        gender TEXT,
        height REAL,
        weight REAL,
        password TEXT
    )`);
});

app.post('/api/register', (req, res) => {
    const { name, age, gender, height, weight, password } = req.body;

    db.get('SELECT * FROM users WHERE name = ? AND password = ?', [name, password], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });

        if (row) {
            db.run(`UPDATE users SET age = ?, gender = ?, height = ?, weight = ? WHERE id = ?`,
                [age, gender, height, weight, row.id],
                (err) => {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ success: true, user: { id: row.id, name, age, gender, height, weight } });
                }
            );
        } else {
            db.run(`INSERT INTO users (name, age, gender, height, weight, password) VALUES (?, ?, ?, ?, ?, ?)`,
                [name, age, gender, height, weight, password],
                function (err) {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({
                        success: true,
                        user: { id: this.lastID, name, age, gender, height, weight }
                    });
                }
            );
        }
    });
});

app.post('/api/update-weight', (req, res) => {
    const { id, weight } = req.body;

    db.run(`UPDATE users SET weight = ? WHERE id = ?`, [weight, id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, weight });
    });
});

app.listen(3000, () => {
    console.log('Backend Node.js Server is running on http://localhost:3000');
});