const db = require('../config/db');

const getWeightRecords = async (req, res, next) => {
  try {
    const { goat_id } = req.query;
    let sql = `
      SELECT w.*, g.goat_id as tag_id, g.name as goat_name
      FROM weight_records w
      JOIN goats g ON w.goat_id = g.id
      WHERE 1=1
    `;
    const params = [];

    if (goat_id) {
      const goat = await db.get('SELECT id FROM goats WHERE id = ? OR goat_id = ?', [goat_id, goat_id]);
      if (goat) {
        sql += ' AND w.goat_id = ?';
        params.push(goat.id);
      }
    }

    sql += ' ORDER BY w.measured_date ASC, w.id ASC';
    const records = await db.query(sql, params);
    return res.json({ success: true, count: records.length, records });
  } catch (err) {
    next(err);
  }
};

const createWeightRecord = async (req, res, next) => {
  try {
    const { goat_id, measured_date, weight, recorded_by, remarks } = req.body;

    if (!goat_id || !measured_date || !weight || !recorded_by) {
      return res.status(400).json({ success: false, message: 'Goat ID, Measured Date, Weight and Recorded By are required' });
    }

    const goat = await db.get('SELECT id FROM goats WHERE id = ? OR goat_id = ?', [goat_id, goat_id]);
    if (!goat) {
      return res.status(404).json({ success: false, message: 'Goat not found' });
    }

    const result = await db.run(
      `INSERT INTO weight_records (goat_id, measured_date, weight, recorded_by, remarks)
       VALUES (?, ?, ?, ?, ?)`,
      [goat.id, measured_date, weight, recorded_by, remarks || null]
    );

    // Update current goat weight in goats table
    await db.run('UPDATE goats SET weight = ? WHERE id = ?', [weight, goat.id]);

    const record = await db.get('SELECT * FROM weight_records WHERE id = ?', [result.insertId]);
    return res.status(201).json({ success: true, message: 'Weight record logged successfully', record });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getWeightRecords,
  createWeightRecord
};
