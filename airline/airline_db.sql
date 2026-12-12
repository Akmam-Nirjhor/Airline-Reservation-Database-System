-- airline_db : import this file using phpMyAdmin > Import
CREATE DATABASE IF NOT EXISTS `airline_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `airline_db`;

DROP TABLE IF EXISTS `flights`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE `flights` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `flight_number` VARCHAR(20) NOT NULL UNIQUE,
  `airline` VARCHAR(100) NOT NULL,
  `origin` VARCHAR(100) NOT NULL,
  `destination` VARCHAR(100) NOT NULL,
  `departure_time` DATETIME NOT NULL,
  `arrival_time` DATETIME NOT NULL,
  `price` DECIMAL(10,2) NOT NULL,
  `seats` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO `flights` (`flight_number`,`airline`,`origin`,`destination`,`departure_time`,`arrival_time`,`price`,`seats`) VALUES
('BG-101','Biman Bangladesh','Dhaka','Chittagong','2027-01-10 09:00:00','2027-01-10 10:00:00',5500.00,120),
('BG-205','Biman Bangladesh','Dhaka','Cox''s Bazar','2027-01-11 14:30:00','2027-01-11 15:45:00',7200.00,90),
('US-312','US-Bangla Airlines','Dhaka','Sylhet','2027-01-12 07:15:00','2027-01-12 08:10:00',4800.00,80),
('EK-585','Emirates','Dhaka','Dubai','2027-01-15 02:30:00','2027-01-15 06:00:00',38000.00,300);
