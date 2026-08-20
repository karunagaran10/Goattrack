const db = require('../config/db');

const getGoats = async (req, res, next) => {
  try {
    const { search, breed, gender, status } = req.query;
    let sql = 'SELECT * FROM goats WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (goat_id LIKE ? OR name LIKE ? OR color LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    if (breed) {
      sql += ' AND breed = ?';
      params.push(breed);
    }

    if (gender) {
      sql += ' AND gender = ?';
      params.push(gender);
    }

    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    sql += ' ORDER BY id DESC';

    const goats = await db.query(sql, params);
    return res.json({ success: true, count: goats.length, goats });
  } catch (err) {
    next(err);
  }
};

const getGoatById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const goat = await db.get('SELECT * FROM goats WHERE id = ? OR goat_id = ?', [id, id]);

    if (!goat) {
      return res.status(404).json({ success: false, message: 'Goat not found' });
    }

    // Fetch quick summary of related records for profile view
    const movements = await db.query('SELECT * FROM goat_movements WHERE goat_id = ? ORDER BY id DESC LIMIT 5', [goat.id]);
    const health = await db.query('SELECT * FROM health_records WHERE goat_id = ? ORDER BY id DESC LIMIT 5', [goat.id]);
    const vaccinations = await db.query('SELECT * FROM vaccinations WHERE goat_id = ? ORDER BY id DESC LIMIT 5', [goat.id]);
    const weights = await db.query('SELECT * FROM weight_records WHERE goat_id = ? ORDER BY measured_date ASC', [goat.id]);
    const breeding = await db.query('SELECT * FROM breeding_records WHERE female_goat_id = ? OR male_goat_id = ? ORDER BY id DESC LIMIT 5', [goat.id, goat.id]);
    const sale = await db.get('SELECT * FROM sales WHERE goat_id = ?', [goat.id]);

    return res.json({
      success: true,
      goat,
      summary: {
        movements,
        health,
        vaccinations,
        weights,
        breeding,
        sale
      }
    });
  } catch (err) {
    next(err);
  }
};

const createGoat = async (req, res, next) => {
  try {
    const { goat_id, name, breed, gender, dob, color, weight, status, photo, purchase_price } = req.body;

    if (!goat_id || !name || !breed || !gender) {
      return res.status(400).json({ success: false, message: 'Goat ID, Name, Breed and Gender are required' });
    }

    // Check for duplicate Goat ID
    const existing = await db.get('SELECT id FROM goats WHERE goat_id = ?', [goat_id.trim()]);
    if (existing) {
      return res.status(400).json({ success: false, message: `Goat ID '${goat_id}' already exists. Please use a unique ID.` });
    }

    const result = await db.run(
      `INSERT INTO goats (goat_id, name, breed, gender, dob, color, weight, status, photo, purchase_price)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        goat_id.trim().toUpperCase(),
        name.trim(),
        breed.trim(),
        gender,
        dob || null,
        color || null,
        weight || 0,
        status || 'Active',
        photo || null,
        purchase_price || 0
      ]
    );

    const newGoat = await db.get('SELECT * FROM goats WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Goat registered successfully',
      goat: newGoat
    });
  } catch (err) {
    next(err);
  }
};

const updateGoat = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, breed, gender, dob, color, weight, status, photo, purchase_price } = req.body;

    const goat = await db.get('SELECT * FROM goats WHERE id = ?', [id]);
    if (!goat) {
      return res.status(404).json({ success: false, message: 'Goat not found' });
    }

    await db.run(
      `UPDATE goats SET
        name = COALESCE(?, name),
        breed = COALESCE(?, breed),
        gender = COALESCE(?, gender),
        dob = COALESCE(?, dob),
        color = COALESCE(?, color),
        weight = COALESCE(?, weight),
        status = COALESCE(?, status),
        photo = COALESCE(?, photo),
        purchase_price = COALESCE(?, purchase_price)
       WHERE id = ?`,
      [name, breed, gender, dob, color, weight, status, photo, purchase_price, id]
    );

    const updated = await db.get('SELECT * FROM goats WHERE id = ?', [id]);
    return res.json({
      success: true,
      message: 'Goat updated successfully',
      goat: updated
    });
  } catch (err) {
    next(err);
  }
};

const deleteOrDeactivateGoat = async (req, res, next) => {
  try {
    const { id } = req.params;
    const goat = await db.get('SELECT * FROM goats WHERE id = ?', [id]);

    if (!goat) {
      return res.status(404).json({ success: false, message: 'Goat not found' });
    }

    // Set status to Inactive
    await db.run('UPDATE goats SET status = ? WHERE id = ?', ['Inactive', id]);

    return res.json({ success: true, message: `Goat ${goat.goat_id} deactivated successfully` });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getGoats,
  getGoatById,
  createGoat,
  updateGoat,
  deleteOrDeactivateGoat
};
