const db = require('../config/db');

// Dashboard Overview Metrics
const getDashboardSummary = async (req, res, next) => {
  try {
    const totalGoats = await db.get('SELECT COUNT(*) as count FROM goats WHERE status != ?', ['Inactive']);
    const activeGoats = await db.get('SELECT COUNT(*) as count FROM goats WHERE status = ?', ['Active']);
    const inGoats = await db.get('SELECT COUNT(*) as count FROM goats g WHERE g.status = ? AND g.id NOT IN (SELECT goat_id FROM goat_movements WHERE status = ?)', ['Active', 'OUT']);

    const outMovements = await db.get('SELECT COUNT(*) as count FROM goat_movements WHERE status = ?', ['OUT']);

    const nowIso = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const overdueMovements = await db.get('SELECT COUNT(*) as count FROM goat_movements WHERE status = ? AND expected_return < ?', ['OUT', nowIso]);

    const healthAlerts = await db.get('SELECT COUNT(*) as count FROM health_records WHERE health_status IN (?, ?, ?)', ['Sick', 'Under Observation', 'Under Treatment']);

    const next30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const today = new Date().toISOString().split('T')[0];
    const upcomingVaccinations = await db.get('SELECT COUNT(*) as count FROM vaccinations WHERE next_due_date >= ? AND next_due_date <= ?', [today, next30Days]);

    const salesTotal = await db.get('SELECT COALESCE(SUM(sale_price), 0) as total, COALESCE(SUM(profit), 0) as total_profit FROM sales');
    const expensesTotal = await db.get('SELECT COALESCE(SUM(amount), 0) as total FROM expenses');

    // Breed Distribution
    const breedDistribution = await db.query('SELECT breed, COUNT(*) as count FROM goats WHERE status != ? GROUP BY breed', ['Inactive']);

    // Gender Distribution
    const genderDistribution = await db.query('SELECT gender, COUNT(*) as count FROM goats WHERE status != ? GROUP BY gender', ['Inactive']);

    // Recent Movements
    const recentMovements = await db.query(`
      SELECT m.*, g.goat_id as tag_id, g.name as goat_name
      FROM goat_movements m
      JOIN goats g ON m.goat_id = g.id
      ORDER BY m.id DESC LIMIT 5
    `);

    return res.json({
      success: true,
      summary: {
        totalGoats: totalGoats.count || 0,
        activeGoats: activeGoats.count || 0,
        inGoats: inGoats.count || 0,
        outGoats: outMovements.count || 0,
        overdueGoats: overdueMovements.count || 0,
        healthAlerts: healthAlerts.count || 0,
        upcomingVaccinations: upcomingVaccinations.count || 0,
        totalSales: salesTotal.total || 0,
        totalProfit: salesTotal.total_profit || 0,
        totalExpenses: expensesTotal.total || 0,
        netProfit: (salesTotal.total_profit || 0) - (expensesTotal.total || 0),
        breedDistribution,
        genderDistribution,
        recentMovements
      }
    });
  } catch (err) {
    next(err);
  }
};

// Daily Movement Report
const getDailyReport = async (req, res, next) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];

    const outMovements = await db.query(`
      SELECT m.*, g.goat_id as tag_id, g.name as goat_name
      FROM goat_movements m
      JOIN goats g ON m.goat_id = g.id
      WHERE m.out_date = ?
    `, [date]);

    const inMovements = await db.query(`
      SELECT m.*, g.goat_id as tag_id, g.name as goat_name
      FROM goat_movements m
      JOIN goats g ON m.goat_id = g.id
      WHERE m.in_date = ?
    `, [date]);

    const healthCheckups = await db.query(`
      SELECT h.*, g.goat_id as tag_id, g.name as goat_name
      FROM health_records h
      JOIN goats g ON h.goat_id = g.id
      WHERE h.checkup_date = ?
    `, [date]);

    return res.json({
      success: true,
      date,
      outMovements,
      inMovements,
      healthCheckups
    });
  } catch (err) {
    next(err);
  }
};

// Monthly Summary Report
const getMonthlyReport = async (req, res, next) => {
  try {
    const yearMonth = req.query.month || new Date().toISOString().substring(0, 7); // YYYY-MM

    const movements = await db.query(`
      SELECT m.*, g.goat_id as tag_id, g.name as goat_name
      FROM goat_movements m
      JOIN goats g ON m.goat_id = g.id
      WHERE m.out_date LIKE ? OR m.in_date LIKE ?
    `, [`${yearMonth}%`, `${yearMonth}%`]);

    const sales = await db.query(`
      SELECT s.*, g.goat_id as tag_id, g.name as goat_name
      FROM sales s
      JOIN goats g ON s.goat_id = g.id
      WHERE s.sale_date LIKE ?
    `, [`${yearMonth}%`]);

    const expenses = await db.query(`
      SELECT * FROM expenses WHERE expense_date LIKE ?
    `, [`${yearMonth}%`]);

    const totalSales = sales.reduce((sum, item) => sum + parseFloat(item.sale_price || 0), 0);
    const totalProfit = sales.reduce((sum, item) => sum + parseFloat(item.profit || 0), 0);
    const totalExpenses = expenses.reduce((sum, item) => sum + parseFloat(item.amount || 0), 0);

    return res.json({
      success: true,
      month: yearMonth,
      movementsCount: movements.length,
      sales,
      expenses,
      financials: {
        totalSales,
        totalProfit,
        totalExpenses,
        netProfit: totalProfit - totalExpenses
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardSummary,
  getDailyReport,
  getMonthlyReport
};
