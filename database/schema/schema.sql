CREATE DATABASE IF NOT EXISTS dream_destination;
USE dream_destination;

CREATE TABLE states (
    id INT AUTO_INCREMENT PRIMARY KEY,
    state_name VARCHAR(100) NOT NULL,
    state_slug VARCHAR(100) NOT NULL
);

CREATE TABLE destinations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    state_id INT,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) NOT NULL,
    description TEXT,
    short_description VARCHAR(255),
    image_url VARCHAR(255),
    best_season VARCHAR(100),
    average_budget DECIMAL(10,2),
    featured BOOLEAN DEFAULT FALSE,
    status VARCHAR(30) DEFAULT 'active',

    FOREIGN KEY (state_id) REFERENCES states(id)
);

CREATE TABLE destination_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    destination_id INT,
    image_url VARCHAR(255) NOT NULL,
    caption VARCHAR(255),

    FOREIGN KEY (destination_id) REFERENCES destinations(id)
);

CREATE TABLE attractions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    destination_id INT,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    image_url VARCHAR(255),

    FOREIGN KEY (destination_id) REFERENCES destinations(id)
);

CREATE TABLE packages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) NOT NULL,
    short_description VARCHAR(255),
    description TEXT,
    duration_days INT,
    duration_nights INT,
    price_per_person DECIMAL(10,2),
    max_people INT,
    package_image VARCHAR(255),
    featured BOOLEAN DEFAULT FALSE,
    status VARCHAR(30) DEFAULT 'active'
);

CREATE TABLE package_destinations (
    package_id INT,
    destination_id INT,

    PRIMARY KEY (package_id, destination_id),

    FOREIGN KEY (package_id) REFERENCES packages(id),
    FOREIGN KEY (destination_id) REFERENCES destinations(id)
);