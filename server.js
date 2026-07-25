// ---------- Simple Portfolio Backend ----------
// A minimal Express server that:
// 1. Serves your portfolio (index.html)
// 2. Accepts contact form submissions
// 3. Saves them to a local file (messages.json) — no database needed

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const MESSAGES_FILE = path.join(__dirname, 'messages.json');

// Parse JSON request bodies
app.use(express.json());

// Serve the frontend (index.html, css, images, etc.) from this folder
app.use(express.static(__dirname));

// Make sure messages.json exists
if (!fs.existsSync(MESSAGES_FILE)) {
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify([]));
}

// ---------- Route: receive contact form submissions ----------
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;

  // Basic validation
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are all required.' });
  }

  const newMessage = {
    name,
    email,
    message,
    date: new Date().toISOString()
  };

  // Read existing messages, add the new one, save back
  const existing = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf-8'));
  existing.push(newMessage);
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(existing, null, 2));

  console.log('New contact message received from:', email);
  res.status(200).json({ success: true, message: 'Message received. Thank you!' });
});

// ---------- Route: view all messages (simple admin check) ----------
app.get('/api/messages', (req, res) => {
  const existing = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf-8'));
  res.json(existing);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});