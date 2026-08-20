require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./config/db');
const seed = require('./seed/seedData');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const goatRoutes = require('./routes/goatRoutes');
const movementRoutes = require('./routes/movementRoutes');
const healthRoutes = require('./routes/healthRoutes');
const vaccinationRoutes = require('./routes/vaccinationRoutes');
const feedingRoutes = require('./routes/feedingRoutes');
const weightRoutes = require('./routes/weightRoutes');
const breedingRoutes = require('./routes/breedingRoutes');
const financeRoutes = require('./routes/financeRoutes');
const reportRoutes = require('./routes/reportRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check Endpoint
app.get('/api/healthcheck', (req, res) => {
  res.json({ status: 'ok', service: 'GoatTrack API', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/goats', goatRoutes);
app.use('/api/movements', movementRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/vaccinations', vaccinationRoutes);
app.use('/api/feeding', feedingRoutes);
app.use('/api/weights', weightRoutes);
app.use('/api/breeding', breedingRoutes);
app.use('/api/sales', financeRoutes);
app.use('/api/expenses', financeRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/users', userRoutes);

// Error Handling Middleware
app.use(errorHandler);

// Background task to check and alert overdue movements
const checkOverdueMovements = async () => {
  try {
    const nowIso = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const overdue = await db.query(
      `SELECT m.*, g.goat_id as tag_id, g.name as goat_name
       FROM goat_movements m
       JOIN goats g ON m.goat_id = g.id
       WHERE m.status = 'OUT' AND m.expected_return < ?`,
      [nowIso]
    );

    for (const item of overdue) {
      // Check if notification already exists
      const existingNotif = await db.get(
        `SELECT id FROM notifications WHERE goat_id = ? AND type = 'OVERDUE_MOVEMENT' AND status = 'UNREAD'`,
        [item.goat_id]
      );
      if (!existingNotif) {
        await db.run(
          `INSERT INTO notifications (type, goat_id, message, due_date, status)
           VALUES (?, ?, ?, ?, ?)`,
          [
            'OVERDUE_MOVEMENT',
            item.goat_id,
            `ALERT: Goat ${item.tag_id} (${item.goat_name}) is OVERDUE for return from ${item.location}! Expected return was ${item.expected_return}.`,
            item.expected_return.split(' ')[0],
            'UNREAD'
          ]
        );
      }
    }
  } catch (err) {
    console.error('[Background Overdue Monitor Error]', err.message);
  }
};

// Initialize DB, seed initial data, and start server
const startServer = async () => {
  try {
    await db.initDb();
    await seed();

    // Check overdue movements every 60 seconds
    setInterval(checkOverdueMovements, 60000);
    checkOverdueMovements();

    app.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(`  GoatTrack REST API Server running on port ${PORT}     `);
      console.log(`  Health check: http://localhost:${PORT}/api/healthcheck`);
      console.log(`=======================================================`);
    });
  } catch (err) {
    console.error('[Server Startup Error]', err);
    process.exit(1);
  }
};

startServer();
