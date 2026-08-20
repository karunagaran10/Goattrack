const db = require('../config/db');

const getVaccinations = async (req, res, next) => {
  try {
    const { goat_id } = req.query;
    let sql = `
      SELECT v.*, g.goat_id as tag_id, g.name as goat_name, g.breed
      FROM vaccinations v
      JOIN goats g ON v.goat_id = g.id
      WHERE 1=1
    `;
    const params = [];

    if (goat_id) {
      const goat = await db.get('SELECT id FROM goats WHERE id = ? OR goat_id = ?', [goat_id, goat_id]);
      if (goat) {
        sql += ' AND v.goat_id = ?';
        params.push(goat.id);
      }
    }

    sql += ' ORDER BY v.given_date DESC, v.id DESC';
    const vaccinations = await db.query(sql, params);
    return res.json({ success: true, count: vaccinations.length, vaccinations });
  } catch (err) {
    next(err);
  }
};

const createVaccination = async (req, res, next) => {
  try {
    const { goat_id, vaccine_name, given_date, next_due_date, veterinarian, remarks } = req.body;

    if (!goat_id || !vaccine_name || !given_date || !next_due_date || !veterinarian) {
      return res.status(400).json({ success: false, message: 'Goat ID, Vaccine Name, Given Date, Next Due Date and Veterinarian are required' });
    }

    const goat = await db.get('SELECT id FROM goats WHERE id = ? OR goat_id = ?', [goat_id, goat_id]);
    if (!goat) {
      return res.status(404).json({ success: false, message: 'Goat not found' });
    }

    const result = await db.run(
      `INSERT INTO vaccinations (goat_id, vaccine_name, given_date, next_due_date, veterinarian, remarks)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [goat.id, vaccine_name, given_date, next_due_date, veterinarian, remarks || null]
    );

    const newVaccination = await db.get('SELECT * FROM vaccinations WHERE id = ?', [result.insertId]);
    return res.status(201).json({ success: true, message: 'Vaccination record added successfully', vaccination: newVaccination });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getVaccinations,
  createVaccination
};
