-- GoatTrack Database Schema for MySQL
-- Smart Goat Farm Management System

CREATE DATABASE IF NOT EXISTS goattrack;
USE goattrack;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN', 'STAFF', 'VETERINARIAN') NOT NULL DEFAULT 'STAFF',
  status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Goats Table
CREATE TABLE IF NOT EXISTS goats (
  id INT AUTO_INCREMENT PRIMARY KEY,
  goat_id VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  breed VARCHAR(50) NOT NULL,
  gender ENUM('Male', 'Female') NOT NULL,
  dob DATE NULL,
  color VARCHAR(50) NULL,
  weight DECIMAL(5,2) DEFAULT 0.00,
  status ENUM('Active', 'Sold', 'Missing', 'Deceased', 'Inactive') DEFAULT 'Active',
  photo TEXT NULL,
  purchase_price DECIMAL(10,2) DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Goat Movements Table
CREATE TABLE IF NOT EXISTS goat_movements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  goat_id INT NOT NULL,
  out_date DATE NOT NULL,
  out_time TIME NOT NULL,
  in_date DATE NULL,
  in_time TIME NULL,
  location VARCHAR(150) NOT NULL,
  purpose VARCHAR(150) NOT NULL,
  taken_by VARCHAR(100) NOT NULL,
  expected_return DATETIME NOT NULL,
  status ENUM('OUT', 'RETURNED') DEFAULT 'OUT',
  condition_on_return VARCHAR(100) NULL,
  remarks TEXT NULL,
  duration_minutes INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE CASCADE
);

-- 4. Health Records Table
CREATE TABLE IF NOT EXISTS health_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  goat_id INT NOT NULL,
  checkup_date DATE NOT NULL,
  health_status VARCHAR(50) NOT NULL,
  disease VARCHAR(150) NULL,
  medicine VARCHAR(150) NULL,
  treatment TEXT NULL,
  veterinarian VARCHAR(100) NOT NULL,
  follow_up_date DATE NULL,
  remarks TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE CASCADE
);

-- 5. Vaccinations Table
CREATE TABLE IF NOT EXISTS vaccinations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  goat_id INT NOT NULL,
  vaccine_name VARCHAR(100) NOT NULL,
  given_date DATE NOT NULL,
  next_due_date DATE NOT NULL,
  veterinarian VARCHAR(100) NOT NULL,
  remarks TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE CASCADE
);

-- 6. Feeding Records Table
CREATE TABLE IF NOT EXISTS feeding_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  goat_id INT NULL,
  date DATE NOT NULL,
  feed_type VARCHAR(100) NOT NULL,
  quantity DECIMAL(6,2) NOT NULL,
  water_status VARCHAR(50) DEFAULT 'Available',
  cost DECIMAL(10,2) DEFAULT 0.00,
  remarks TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE SET NULL
);

-- 7. Weight Records Table
CREATE TABLE IF NOT EXISTS weight_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  goat_id INT NOT NULL,
  measured_date DATE NOT NULL,
  weight DECIMAL(5,2) NOT NULL,
  recorded_by VARCHAR(100) NOT NULL,
  remarks TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE CASCADE
);

-- 8. Breeding Records Table
CREATE TABLE IF NOT EXISTS breeding_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  female_goat_id INT NOT NULL,
  male_goat_id INT NULL,
  heat_date DATE NULL,
  mating_date DATE NULL,
  expected_delivery DATE NULL,
  actual_delivery DATE NULL,
  kids INT DEFAULT 0,
  status VARCHAR(50) DEFAULT 'Observed',
  remarks TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (female_goat_id) REFERENCES goats(id) ON DELETE CASCADE,
  FOREIGN KEY (male_goat_id) REFERENCES goats(id) ON DELETE SET NULL
);

-- 9. Sales Table
CREATE TABLE IF NOT EXISTS sales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  goat_id INT NOT NULL,
  buyer VARCHAR(100) NOT NULL,
  sale_date DATE NOT NULL,
  sale_weight DECIMAL(5,2) NOT NULL,
  sale_price DECIMAL(10,2) NOT NULL,
  purchase_price DECIMAL(10,2) DEFAULT 0.00,
  profit DECIMAL(10,2) NOT NULL,
  remarks TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE CASCADE
);

-- 10. Expenses Table
CREATE TABLE IF NOT EXISTS expenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(100) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  expense_date DATE NOT NULL,
  description TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 11. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type VARCHAR(50) NOT NULL,
  goat_id INT NULL,
  message TEXT NOT NULL,
  due_date DATE NULL,
  status ENUM('UNREAD', 'READ', 'RESOLVED') DEFAULT 'UNREAD',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (goat_id) REFERENCES goats(id) ON DELETE CASCADE
);
