const bcrypt = require('bcryptjs');
const db = require('../config/db');

const getUsers = async (req, res, next) => {
  try {
    const users = await db.query('SELECT id, name, email, role, status, created_at FROM users ORDER BY id ASC');
    return res.json({ success: true, count: users.length, users });
  } catch (err) {
    next(err);
  }
};

const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Name, Email, Password and Role are required' });
    }

    const existing = await db.get('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await db.run(
      `INSERT INTO users (name, email, password_hash, role, status)
       VALUES (?, ?, ?, ?, ?)`,
      [name.trim(), email.trim().toLowerCase(), passwordHash, role, 'ACTIVE']
    );

    const newUser = await db.get('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: newUser
    });
  } catch (err) {
    next(err);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, role } = req.body;

    const user = await db.get('SELECT * FROM users WHERE id = ?', [id]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await db.run(
      'UPDATE users SET status = COALESCE(?, status), role = COALESCE(?, role) WHERE id = ?',
      [status, role, id]
    );

    const updated = await db.get('SELECT id, name, email, role, status FROM users WHERE id = ?', [id]);

    return res.json({
      success: true,
      message: 'User updated successfully',
      user: updated
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUserStatus
};
