const db = require('../config/db');

const getFeedingRecords = async (req, res, next) => {
  try {
    const { goat_id } = req.query;
    let sql = `
      SELECT f.*, g.goat_id as tag_id, g.name as goat_name
      FROM feeding_records f
      LEFT JOIN goats g ON f.goat_id = g.id
      WHERE 1=1
    `;
    const params = [];

    if (goat_id) {
      const goat = await db.get('SELECT id FROM goats WHERE id = ? OR goat_id = ?', [goat_id, goat_id]);
      if (goat) {
        sql += ' AND f.goat_id = ?';
        params.push(goat.id);
      }
    }

    sql += ' ORDER BY f.date DESC, f.id DESC';
    const records = await db.query(sql, params);
    return res.json({ success: true, count: records.length, records });
  } catch (err) {
    next(err);
  }
};

const createFeedingRecord = async (req, res, next) => {
  try {
    const { goat_id, date, feed_type, quantity, water_status, cost, remarks } = req.body;

    if (!date || !feed_type || !quantity) {
      return res.status(400).json({ success: false, message: 'Date, Feed Type and Quantity are required' });
    }

    let targetGoatDbId = null;
    if (goat_id) {
      const goat = await db.get('SELECT id FROM goats WHERE id = ? OR goat_id = ?', [goat_id, goat_id]);
      if (goat) {
        targetGoatDbId = goat.id;
      }
    }

    const result = await db.run(
      `INSERT INTO feeding_records (goat_id, date, feed_type, quantity, water_status, cost, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [targetGoatDbId, date, feed_type, quantity, water_status || 'Available', cost || 0, remarks || null]
    );

    const record = await db.get('SELECT * FROM feeding_records WHERE id = ?', [result.insertId]);
    return res.status(201).json({ success: true, message: 'Feeding record added successfully', record });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getFeedingRecords,
  createFeedingRecord
};
