const db = require('../config/db');

const getHealthRecords = async (req, res, next) => {
  try {
    const { goat_id } = req.query;
    let sql = `
      SELECT h.*, g.goat_id as tag_id, g.name as goat_name, g.breed
      FROM health_records h
      JOIN goats g ON h.goat_id = g.id
      WHERE 1=1
    `;
    const params = [];

    if (goat_id) {
      const goat = await db.get('SELECT id FROM goats WHERE id = ? OR goat_id = ?', [goat_id, goat_id]);
      if (goat) {
        sql += ' AND h.goat_id = ?';
        params.push(goat.id);
      }
    }

    sql += ' ORDER BY h.checkup_date DESC, h.id DESC';
    const records = await db.query(sql, params);
    return res.json({ success: true, count: records.length, records });
  } catch (err) {
    next(err);
  }
};

const createHealthRecord = async (req, res, next) => {
  try {
    const { goat_id, checkup_date, health_status, disease, medicine, treatment, veterinarian, follow_up_date, remarks } = req.body;

    if (!goat_id || !checkup_date || !health_status || !veterinarian) {
      return res.status(400).json({ success: false, message: 'Goat ID, Checkup Date, Health Status, and Veterinarian are required' });
    }

    const goat = await db.get('SELECT id, goat_id, name FROM goats WHERE id = ? OR goat_id = ?', [goat_id, goat_id]);
    if (!goat) {
      return res.status(404).json({ success: false, message: 'Goat not found' });
    }

    const result = await db.run(
      `INSERT INTO health_records (goat_id, checkup_date, health_status, disease, medicine, treatment, veterinarian, follow_up_date, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [goat.id, checkup_date, health_status, disease || null, medicine || null, treatment || null, veterinarian, follow_up_date || null, remarks || null]
    );

    const newRecord = await db.get('SELECT * FROM health_records WHERE id = ?', [result.insertId]);
    return res.status(201).json({ success: true, message: 'Health record added successfully', record: newRecord });
  } catch (err) {
    next(err);
  }
};

const deleteHealthRecord = async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.run('DELETE FROM health_records WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Health record deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getHealthRecords,
  createHealthRecord,
  deleteHealthRecord
};
