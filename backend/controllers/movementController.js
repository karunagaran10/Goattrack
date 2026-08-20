const db = require('../config/db');

// Record OUT Movement
const recordOut = async (req, res, next) => {
  try {
    const { goat_id, out_date, out_time, location, purpose, taken_by, expected_return, remarks } = req.body;

    if (!goat_id || !out_date || !out_time || !location || !purpose || !taken_by || !expected_return) {
      return res.status(400).json({ success: false, message: 'All fields (Goat ID, OUT Date/Time, Location, Purpose, Taken By, Expected Return) are required' });
    }

    // OUT Rule 1: Goat must exist
    const goat = await db.get('SELECT * FROM goats WHERE id = ? OR goat_id = ?', [goat_id, goat_id]);
    if (!goat) {
      return res.status(404).json({ success: false, message: 'Goat not found' });
    }

    // OUT Rule 2: Goat must be active
    if (goat.status !== 'Active') {
      return res.status(400).json({ success: false, message: `Cannot record OUT movement: Goat status is '${goat.status}' (must be Active)` });
    }

    // OUT Rule 3: Check if goat is already OUT
    const activeOut = await db.get('SELECT * FROM goat_movements WHERE goat_id = ? AND status = ?', [goat.id, 'OUT']);
    if (activeOut) {
      return res.status(400).json({
        success: false,
        message: `Goat ${goat.goat_id} (${goat.name}) is ALREADY marked as OUT at ${activeOut.location} since ${activeOut.out_date} ${activeOut.out_time}`
      });
    }

    const result = await db.run(
      `INSERT INTO goat_movements (goat_id, out_date, out_time, location, purpose, taken_by, expected_return, status, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [goat.id, out_date, out_time, location, purpose, taken_by, expected_return, 'OUT', remarks || null]
    );

    const movement = await db.get('SELECT * FROM goat_movements WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: `OUT movement recorded successfully for Goat ${goat.goat_id}`,
      movement
    });
  } catch (err) {
    next(err);
  }
};

// Record IN Movement
const recordIn = async (req, res, next) => {
  try {
    const { movement_id, goat_id, in_date, in_time, condition_on_return, remarks } = req.body;

    if (!in_date || !in_time) {
      return res.status(400).json({ success: false, message: 'IN Date and IN Time are required' });
    }

    let activeMovement = null;
    let targetGoatId = goat_id;

    if (movement_id) {
      activeMovement = await db.get('SELECT * FROM goat_movements WHERE id = ? AND status = ?', [movement_id, 'OUT']);
    } else if (goat_id) {
      const goat = await db.get('SELECT id FROM goats WHERE id = ? OR goat_id = ?', [goat_id, goat_id]);
      if (goat) {
        targetGoatId = goat.id;
        activeMovement = await db.get('SELECT * FROM goat_movements WHERE goat_id = ? AND status = ? ORDER BY id DESC LIMIT 1', [goat.id, 'OUT']);
      }
    }

    // IN Rule: Active OUT movement must exist
    if (!activeMovement) {
      return res.status(400).json({
        success: false,
        message: 'IN movement failed: No active OUT movement record found for this goat.'
      });
    }

    // Calculate duration in minutes
    const outDateTimeStr = `${activeMovement.out_date}T${activeMovement.out_time.length === 5 ? activeMovement.out_time + ':00' : activeMovement.out_time}`;
    const inDateTimeStr = `${in_date}T${in_time.length === 5 ? in_time + ':00' : in_time}`;

    const outTime = new Date(outDateTimeStr).getTime();
    const inTime = new Date(inDateTimeStr).getTime();

    let durationMinutes = 0;
    if (!isNaN(outTime) && !isNaN(inTime) && inTime >= outTime) {
      durationMinutes = Math.round((inTime - outTime) / (1000 * 60));
    }

    await db.run(
      `UPDATE goat_movements SET
        in_date = ?,
        in_time = ?,
        condition_on_return = ?,
        remarks = COALESCE(?, remarks),
        status = ?,
        duration_minutes = ?
       WHERE id = ?`,
      [in_date, in_time, condition_on_return || 'Normal', remarks, 'RETURNED', durationMinutes, activeMovement.id]
    );

    const updatedMovement = await db.get('SELECT * FROM goat_movements WHERE id = ?', [activeMovement.id]);

    return res.json({
      success: true,
      message: 'IN movement recorded successfully',
      movement: updatedMovement,
      duration: `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`
    });
  } catch (err) {
    next(err);
  }
};

// Get Overdue Goats
const getOverdueGoats = async (req, res, next) => {
  try {
    const nowIso = new Date().toISOString().replace('T', ' ').substring(0, 19);

    // Find OUT movements where expected_return < now
    const sql = `
      SELECT m.*, g.goat_id as tag_id, g.name as goat_name, g.breed, g.photo
      FROM goat_movements m
      JOIN goats g ON m.goat_id = g.id
      WHERE m.status = 'OUT' AND m.expected_return < ?
      ORDER BY m.expected_return ASC
    `;

    const overdueList = await db.query(sql, [nowIso]);

    return res.json({
      success: true,
      count: overdueList.length,
      overdueGoats: overdueList
    });
  } catch (err) {
    next(err);
  }
};

// Get All Movement History
const getMovementHistory = async (req, res, next) => {
  try {
    const { goat_id, status, limit } = req.query;
    let sql = `
      SELECT m.*, g.goat_id as tag_id, g.name as goat_name, g.breed, g.gender, g.photo
      FROM goat_movements m
      JOIN goats g ON m.goat_id = g.id
      WHERE 1=1
    `;
    const params = [];

    if (goat_id) {
      const goat = await db.get('SELECT id FROM goats WHERE id = ? OR goat_id = ?', [goat_id, goat_id]);
      if (goat) {
        sql += ' AND m.goat_id = ?';
        params.push(goat.id);
      }
    }

    if (status) {
      sql += ' AND m.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY m.id DESC';

    if (limit) {
      sql += ' LIMIT ?';
      params.push(parseInt(limit, 10));
    }

    const movements = await db.query(sql, params);
    return res.json({ success: true, count: movements.length, movements });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  recordOut,
  recordIn,
  getOverdueGoats,
  getMovementHistory
};
