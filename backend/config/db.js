const path = require('path');
const fs = require('fs');

let dbDriver = 'sqlite';
let sqliteDb = null;
let mysqlPool = null;

// Determine driver based on environment
if (process.env.DB_DRIVER === 'mysql' || (process.env.DB_HOST && process.env.DB_USER)) {
  dbDriver = 'mysql';
  const mysql = require('mysql2/promise');
  mysqlPool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'goattrack',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  console.log('[Database] Configured MySQL pool connection.');
} else {
  dbDriver = 'sqlite';
  const sqlite3 = require('sqlite3').verbose();
  const dbPath = path.resolve(__dirname, '../goattrack.db');
  sqliteDb = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('[Database] SQLite connection error:', err);
    } else {
      console.log('[Database] Connected to SQLite embedded database at:', dbPath);
    }
  });
  // Enable foreign keys
  sqliteDb.run('PRAGMA foreign_keys = ON;');
}

// Convert MySQL placeholder style (?) to SQLite parameters seamlessly
const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    if (dbDriver === 'mysql') {
      mysqlPool.query(sql, params)
        .then(([rows]) => resolve(rows))
        .catch(reject);
    } else {
      // Determine if query is SELECT vs INSERT/UPDATE/DELETE
      const trimmed = sql.trim().toUpperCase();
      if (trimmed.startsWith('SELECT') || trimmed.startsWith('PRAGMA')) {
        sqliteDb.all(sql, params, (err, rows) => {
          if (err) return reject(err);
          resolve(rows);
        });
      } else {
        sqliteDb.run(sql, params, function (err) {
          if (err) return reject(err);
          resolve({ insertId: this.lastID, affectedRows: this.changes });
        });
      }
    }
  });
};

const get = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    if (dbDriver === 'mysql') {
      mysqlPool.query(sql, params)
        .then(([rows]) => resolve(rows[0] || null))
        .catch(reject);
    } else {
      sqliteDb.get(sql, params, (err, row) => {
        if (err) return reject(err);
        resolve(row || null);
      });
    }
  });
};

const run = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    if (dbDriver === 'mysql') {
      mysqlPool.query(sql, params)
        .then(([result]) => resolve({ insertId: result.insertId, affectedRows: result.affectedRows }))
        .catch(reject);
    } else {
      sqliteDb.run(sql, params, function (err) {
        if (err) return reject(err);
        resolve({ insertId: this.lastID, affectedRows: this.changes });
      });
    }
  });
};

// Database Initializer (creates SQLite tables automatically if using SQLite)
const initDb = async () => {
  if (dbDriver === 'sqlite') {
    const tableQueries = [
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT CHECK(role IN ('ADMIN', 'STAFF', 'VETERINARIAN')) NOT NULL DEFAULT 'STAFF',
        status TEXT CHECK(status IN ('ACTIVE', 'INACTIVE')) NOT NULL DEFAULT 'ACTIVE',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );`,

      `CREATE TABLE IF NOT EXISTS goats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        goat_id TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        breed TEXT NOT NULL,
        gender TEXT CHECK(gender IN ('Male', 'Female')) NOT NULL,
        dob TEXT NULL,
        color TEXT NULL,
        weight REAL DEFAULT 0.00,
        status TEXT CHECK(status IN ('Active', 'Sold', 'Missing', 'Deceased', 'Inactive')) DEFAULT 'Active',
        photo TEXT NULL,
        purchase_price REAL DEFAULT 0.00,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );`,

      `CREATE TABLE IF NOT EXISTS goat_movements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        goat_id INTEGER NOT NULL,
        out_date TEXT NOT NULL,
        out_time TEXT NOT NULL,
        in_date TEXT NULL,
        in_time TEXT NULL,
        location TEXT NOT NULL,
        purpose TEXT NOT NULL,
        taken_by TEXT NOT NULL,
        expected_return TEXT NOT NULL,
        status TEXT CHECK(status IN ('OUT', 'RETURNED')) DEFAULT 'OUT',
        condition_on_return TEXT NULL,
        remarks TEXT NULL,
        duration_minutes INTEGER NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE CASCADE
      );`,

      `CREATE TABLE IF NOT EXISTS health_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        goat_id INTEGER NOT NULL,
        checkup_date TEXT NOT NULL,
        health_status TEXT NOT NULL,
        disease TEXT NULL,
        medicine TEXT NULL,
        treatment TEXT NULL,
        veterinarian TEXT NOT NULL,
        follow_up_date TEXT NULL,
        remarks TEXT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE CASCADE
      );`,

      `CREATE TABLE IF NOT EXISTS vaccinations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        goat_id INTEGER NOT NULL,
        vaccine_name TEXT NOT NULL,
        given_date TEXT NOT NULL,
        next_due_date TEXT NOT NULL,
        veterinarian TEXT NOT NULL,
        remarks TEXT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE CASCADE
      );`,

      `CREATE TABLE IF NOT EXISTS feeding_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        goat_id INTEGER NULL,
        date TEXT NOT NULL,
        feed_type TEXT NOT NULL,
        quantity REAL NOT NULL,
        water_status TEXT DEFAULT 'Available',
        cost REAL DEFAULT 0.00,
        remarks TEXT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE SET NULL
      );`,

      `CREATE TABLE IF NOT EXISTS weight_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        goat_id INTEGER NOT NULL,
        measured_date TEXT NOT NULL,
        weight REAL NOT NULL,
        recorded_by TEXT NOT NULL,
        remarks TEXT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE CASCADE
      );`,

      `CREATE TABLE IF NOT EXISTS breeding_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        female_goat_id INTEGER NOT NULL,
        male_goat_id INTEGER NULL,
        heat_date TEXT NULL,
        mating_date TEXT NULL,
        expected_delivery TEXT NULL,
        actual_delivery TEXT NULL,
        kids INTEGER DEFAULT 0,
        status TEXT DEFAULT 'Observed',
        remarks TEXT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (female_goat_id) REFERENCES goats(id) ON DELETE CASCADE,
        FOREIGN KEY (male_goat_id) REFERENCES goats(id) ON DELETE SET NULL
      );`,

      `CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        goat_id INTEGER NOT NULL,
        buyer TEXT NOT NULL,
        sale_date TEXT NOT NULL,
        sale_weight REAL NOT NULL,
        sale_price REAL NOT NULL,
        purchase_price REAL DEFAULT 0.00,
        profit REAL NOT NULL,
        remarks TEXT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE CASCADE
      );`,

      `CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category TEXT NOT NULL,
        amount REAL NOT NULL,
        expense_date TEXT NOT NULL,
        description TEXT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );`,

      `CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        goat_id INTEGER NULL,
        message TEXT NOT NULL,
        due_date TEXT NULL,
        status TEXT CHECK(status IN ('UNREAD', 'READ', 'RESOLVED')) DEFAULT 'UNREAD',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE CASCADE
      );`
    ];

    for (const q of tableQueries) {
      await run(q);
    }
    console.log('[Database] SQLite schema verified and ready.');
  }
};

module.exports = {
  query,
  get,
  run,
  initDb,
  dbDriver
};
