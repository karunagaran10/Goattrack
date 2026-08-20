const bcrypt = require('bcryptjs');
const db = require('../config/db');

const seed = async () => {
  try {
    console.log('[Seed] Initializing database schema...');
    await db.initDb();

    // Check if users exist
    const existingUsers = await db.query('SELECT * FROM users');
    if (existingUsers.length === 0) {
      console.log('[Seed] Seeding default users...');
      const adminPass = await bcrypt.hash('Admin@123', 10);
      const staffPass = await bcrypt.hash('Staff@123', 10);
      const vetPass = await bcrypt.hash('Vet@123', 10);

      await db.run(
        `INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)`,
        ['Farm Administrator', 'admin@goattrack.com', adminPass, 'ADMIN', 'ACTIVE']
      );
      await db.run(
        `INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)`,
        ['Farm Staff Member', 'staff@goattrack.com', staffPass, 'STAFF', 'ACTIVE']
      );
      await db.run(
        `INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)`,
        ['Dr. Sarah Jenkins (Vet)', 'vet@goattrack.com', vetPass, 'VETERINARIAN', 'ACTIVE']
      );
      console.log('[Seed] Users seeded successfully.');
    }

    // Check if goats exist
    const existingGoats = await db.query('SELECT * FROM goats');
    if (existingGoats.length === 0) {
      console.log('[Seed] Seeding sample goats...');

      const goatsData = [
        ['G001', 'Thunder', 'Boer', 'Male', '2024-03-15', 'Brown & White', 45.5, 'Active', 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?w=300', 350.00],
        ['G002', 'Bella', 'Jamnapari', 'Female', '2023-11-10', 'White', 38.0, 'Active', 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=300', 300.00],
        ['G003', 'Max', 'Kalahari Red', 'Male', '2024-01-20', 'Red Brown', 42.0, 'Active', 'https://images.unsplash.com/photo-1560807707-8cc77767d783?w=300', 320.00],
        ['G004', 'Daisy', 'Saanen', 'Female', '2024-04-05', 'White', 35.2, 'Active', 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?w=300', 280.00],
        ['G005', 'Shadow', 'Black Bengal', 'Male', '2023-08-12', 'Black', 28.5, 'Sold', 'https://images.unsplash.com/photo-1535591273668-578e31182c4f?w=300', 200.00]
      ];

      for (const g of goatsData) {
        await db.run(
          `INSERT INTO goats (goat_id, name, breed, gender, dob, color, weight, status, photo, purchase_price)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          g
        );
      }
      console.log('[Seed] Sample goats seeded.');

      // Fetch inserted goat IDs
      const g1 = await db.get('SELECT id FROM goats WHERE goat_id = ?', ['G001']);
      const g2 = await db.get('SELECT id FROM goats WHERE goat_id = ?', ['G002']);
      const g3 = await db.get('SELECT id FROM goats WHERE goat_id = ?', ['G003']);
      const g4 = await db.get('SELECT id FROM goats WHERE goat_id = ?', ['G004']);
      const g5 = await db.get('SELECT id FROM goats WHERE goat_id = ?', ['G005']);

      // Seed Movements (including Overdue test case)
      console.log('[Seed] Seeding sample goat movements...');
      // Overdue Movement: OUT yesterday, expected return yesterday
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const overdueReturn = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString().replace('T', ' ').substring(0, 19);

      // G001 is currently OUT and OVERDUE
      await db.run(
        `INSERT INTO goat_movements (goat_id, out_date, out_time, location, purpose, taken_by, expected_return, status, remarks)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [g1.id, yesterday, '08:00', 'North Pasture Field A', 'Grazing', 'Farm Staff Member', overdueReturn, 'OUT', 'Expected back before sunset']
      );

      // G002 was OUT and RETURNED
      await db.run(
        `INSERT INTO goat_movements (goat_id, out_date, out_time, in_date, in_time, location, purpose, taken_by, expected_return, status, condition_on_return, remarks, duration_minutes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [g2.id, yesterday, '09:00', yesterday, '17:00', 'East Meadow', 'Health Check at Vet Shed', 'Dr. Sarah Jenkins', overdueReturn, 'RETURNED', 'Healthy', 'Returned on time', 480]
      );

      // Seed Health Records
      console.log('[Seed] Seeding health records...');
      await db.run(
        `INSERT INTO health_records (goat_id, checkup_date, health_status, disease, medicine, treatment, veterinarian, follow_up_date, remarks)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [g1.id, '2026-08-01', 'Under Observation', 'Mild Cough', 'Terramycin Spray & Vitamins', '2 days oral antibiotic course', 'Dr. Sarah Jenkins', '2026-08-25', 'Improving well']
      );

      // Seed Vaccinations
      console.log('[Seed] Seeding vaccinations...');
      await db.run(
        `INSERT INTO vaccinations (goat_id, vaccine_name, given_date, next_due_date, veterinarian, remarks)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [g1.id, 'PPR Vaccine (Peste des Petits Ruminants)', '2026-02-10', '2027-02-10', 'Dr. Sarah Jenkins', 'Annual booster completed']
      );
      await db.run(
        `INSERT INTO vaccinations (goat_id, vaccine_name, given_date, next_due_date, veterinarian, remarks)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [g2.id, 'FMD (Foot and Mouth Disease)', '2026-03-15', '2026-09-15', 'Dr. Sarah Jenkins', 'Booster due soon']
      );

      // Seed Feeding Records
      console.log('[Seed] Seeding feeding records...');
      await db.run(
        `INSERT INTO feeding_records (goat_id, date, feed_type, quantity, water_status, cost, remarks)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [g1.id, '2026-08-18', 'Alfalfa Hay & Concentrates', 2.50, 'Abundant', 15.00, 'Morning feeding']
      );

      // Seed Weight Records
      console.log('[Seed] Seeding weight records...');
      await db.run(
        `INSERT INTO weight_records (goat_id, measured_date, weight, recorded_by, remarks)
         VALUES (?, ?, ?, ?, ?)`,
        [g1.id, '2026-06-01', 40.00, 'Farm Staff Member', 'Quarterly check']
      );
      await db.run(
        `INSERT INTO weight_records (goat_id, measured_date, weight, recorded_by, remarks)
         VALUES (?, ?, ?, ?, ?)`,
        [g1.id, '2026-08-15', 45.50, 'Farm Staff Member', 'Good growth progress (+5.5kg)']
      );

      // Seed Breeding Records
      console.log('[Seed] Seeding breeding records...');
      await db.run(
        `INSERT INTO breeding_records (female_goat_id, male_goat_id, heat_date, mating_date, expected_delivery, status, remarks)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [g2.id, g3.id, '2026-05-10', '2026-05-12', '2026-10-09', 'Pregnant', 'Ultrasound confirmed single kid']
      );

      // Seed Sales Records
      console.log('[Seed] Seeding sales records...');
      await db.run(
        `INSERT INTO sales (goat_id, buyer, sale_date, sale_weight, sale_price, purchase_price, profit, remarks)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [g5.id, 'Green Pastures Livestock Co.', '2026-08-01', 28.50, 450.00, 200.00, 250.00, 'Sold for breeding stock']
      );

      // Seed Expenses
      console.log('[Seed] Seeding farm expenses...');
      await db.run(
        `INSERT INTO expenses (category, amount, expense_date, description)
         VALUES (?, ?, ?, ?)`,
        ['Feed', 250.00, '2026-08-05', 'Bulk purchase of high-protein feed pellets']
      );
      await db.run(
        `INSERT INTO expenses (category, amount, expense_date, description)
         VALUES (?, ?, ?, ?)`,
        ['Veterinary', 120.00, '2026-08-10', 'Routine flock health inspection and vaccines']
      );

      // Seed Notifications
      console.log('[Seed] Seeding notifications...');
      await db.run(
        `INSERT INTO notifications (type, goat_id, message, due_date, status)
         VALUES (?, ?, ?, ?, ?)`,
        ['OVERDUE_MOVEMENT', g1.id, 'Goat G001 (Thunder) is OVERDUE for return from North Pasture Field A', yesterday, 'UNREAD']
      );
    }

    console.log('[Seed] Database initialization and seeding completed successfully!');
  } catch (err) {
    console.error('[Seed Error]', err);
  }
};

if (require.main === module) {
  seed().then(() => process.exit(0));
}

module.exports = seed;
