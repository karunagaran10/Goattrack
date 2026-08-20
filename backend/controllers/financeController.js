const db = require('../config/db');

// Sales Controller
const getSales = async (req, res, next) => {
  try {
    const sql = `
      SELECT s.*, g.goat_id as tag_id, g.name as goat_name, g.breed
      FROM sales s
      JOIN goats g ON s.goat_id = g.id
      ORDER BY s.sale_date DESC, s.id DESC
    `;
    const sales = await db.query(sql);
    return res.json({ success: true, count: sales.length, sales });
  } catch (err) {
    next(err);
  }
};

const createSale = async (req, res, next) => {
  try {
    const { goat_id, buyer, sale_date, sale_weight, sale_price, purchase_price, remarks } = req.body;

    if (!goat_id || !buyer || !sale_date || !sale_price) {
      return res.status(400).json({ success: false, message: 'Goat ID, Buyer, Sale Date and Sale Price are required' });
    }

    const goat = await db.get('SELECT * FROM goats WHERE id = ? OR goat_id = ?', [goat_id, goat_id]);
    if (!goat) {
      return res.status(404).json({ success: false, message: 'Goat not found' });
    }

    if (goat.status === 'Sold') {
      return res.status(400).json({ success: false, message: `Goat ${goat.goat_id} has already been sold.` });
    }

    const purchPrice = purchase_price !== undefined ? parseFloat(purchase_price) : (goat.purchase_price || 0);
    const slPrice = parseFloat(sale_price);
    const profit = slPrice - purchPrice;

    const result = await db.run(
      `INSERT INTO sales (goat_id, buyer, sale_date, sale_weight, sale_price, purchase_price, profit, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [goat.id, buyer, sale_date, sale_weight || goat.weight, slPrice, purchPrice, profit, remarks || null]
    );

    // Update goat status to 'Sold'
    await db.run('UPDATE goats SET status = ? WHERE id = ?', ['Sold', goat.id]);

    const saleRecord = await db.get('SELECT * FROM sales WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: `Sale recorded for Goat ${goat.goat_id}. Profit: $${profit.toFixed(2)}`,
      sale: saleRecord
    });
  } catch (err) {
    next(err);
  }
};

// Expenses Controller
const getExpenses = async (req, res, next) => {
  try {
    const { category } = req.query;
    let sql = 'SELECT * FROM expenses WHERE 1=1';
    const params = [];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    sql += ' ORDER BY expense_date DESC, id DESC';
    const expenses = await db.query(sql, params);
    return res.json({ success: true, count: expenses.length, expenses });
  } catch (err) {
    next(err);
  }
};

const createExpense = async (req, res, next) => {
  try {
    const { category, amount, expense_date, description } = req.body;

    if (!category || !amount || !expense_date) {
      return res.status(400).json({ success: false, message: 'Category, Amount, and Expense Date are required' });
    }

    const result = await db.run(
      `INSERT INTO expenses (category, amount, expense_date, description)
       VALUES (?, ?, ?, ?)`,
      [category, parseFloat(amount), expense_date, description || null]
    );

    const expense = await db.get('SELECT * FROM expenses WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Expense recorded successfully',
      expense
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getSales,
  createSale,
  getExpenses,
  createExpense
};
