const db = require('../db');

const insertStmt = db.prepare(
  'INSERT INTO messages (username, text) VALUES (?, ?)'
);
const selectByIdStmt = db.prepare('SELECT * FROM messages WHERE id = ?');
const selectHistoryStmt = db.prepare(
  'SELECT * FROM messages ORDER BY id DESC LIMIT ?'
);

function saveMessage({ username, text }) {
  const cleanText = text.trim();
  const cleanUsername = username.trim();

  if (!cleanUsername || !cleanText) {
    const err = new Error('username and text are both required');
    err.status = 400;
    throw err;
  }

  if (cleanText.length > 2000) {
    const err = new Error('message is too long (max 2000 chars)');
    err.status = 400;
    throw err;
  }

  const info = insertStmt.run(cleanUsername, cleanText);
  return selectByIdStmt.get(info.lastInsertRowid);
}

function getHistory(limit = 100) {
 
  const rows = selectHistoryStmt.all(limit);
  return rows.reverse();
}


function getMessages(req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 100, 500);
    const messages = getHistory(limit);
    res.json({ messages });
  } catch (err) {
    next(err);
  }
}

function postMessage(req, res, next) {
  try {
    const { username, text } = req.body;
    const message = saveMessage({ username, text });

    const io = req.app.get('io');
    if (io) {
      io.emit('message:new', message);
    }

    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  saveMessage,
  getHistory,
  getMessages,
  postMessage,
};
