const db = require('../config/db');

const getBreedingRecords = async (req, res, next) => {
  try {
    const { female_goat_id } = req.query;
    let sql = `
      SELECT b.*,
        f.goat_id as female_tag, f.name as female_name,
        m.goat_id as male_tag, m.name as male_name
      FROM breeding_records b
      JOIN goats f ON b.female_goat_id = f.id
      LEFT JOIN goats m ON b.male_goat_id = m.id
      WHERE 1=1
    `;
    const params = [];

    if (female_goat_id) {
      const goat = await db.get('SELECT id FROM goats WHERE id = ? OR goat_id = ?', [female_goat_id, female_goat_id]);
      if (goat) {
        sql += ' AND b.female_goat_id = ?';
        params.push(goat.id);
      }
    }

    sql += ' ORDER BY b.id DESC';
    const records = await db.query(sql, params);
    return res.json({ success: true, count: records.length, records });
  } catch (err) {
    next(err);
  }
};

const createBreedingRecord = async (req, res, next) => {
  try {
    const { female_goat_id, male_goat_id, heat_date, mating_date, expected_delivery, actual_delivery, kids, status, remarks } = req.body;

    if (!female_goat_id) {
      return res.status(400).json({ success: false, message: 'Female Goat ID is required' });
    }

    const female = await db.get('SELECT id, gender FROM goats WHERE id = ? OR goat_id = ?', [female_goat_id, female_goat_id]);
    if (!female) {
      return res.status(404).json({ success: false, message: 'Female goat not found' });
    }

    let maleDbId = null;
    if (male_goat_id) {
      const male = await db.get('SELECT id FROM goats WHERE id = ? OR goat_id = ?', [male_goat_id, male_goat_id]);
      if (male) maleDbId = male.id;
    }

    // Auto-calculate expected delivery if mating_date is provided and expected_delivery is empty (Goat gestation is ~150 days)
    let calculatedExpected = expected_delivery;
    if (mating_date && !expected_delivery) {
      const mating = new Date(mating_date);
      mating.setDate(mating.getDate() + 150);
      calculatedExpected = mating.toISOString().split('T')[0];
    }

    const result = await db.run(
      `INSERT INTO breeding_records (female_goat_id, male_goat_id, heat_date, mating_date, expected_delivery, actual_delivery, kids, status, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [female.id, maleDbId, heat_date || null, mating_date || null, calculatedExpected || null, actual_delivery || null, kids || 0, status || 'Pregnant', remarks || null]
    );

    const record = await db.get('SELECT * FROM breeding_records WHERE id = ?', [result.insertId]);
    return res.status(201).json({ success: true, message: 'Breeding record logged successfully', record });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getBreedingRecords,
  createBreedingRecord
};
