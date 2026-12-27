CREATE DATABASE IF NOT EXISTS ebro_gallery CHARACTER SET utf8mb4;
USE ebro_gallery;

CREATE TABLE IF NOT EXISTS gallery_images (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  title      VARCHAR(100)  NOT NULL,
  category   VARCHAR(50)   NOT NULL,
  image_url  VARCHAR(2048) NOT NULL,
  created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Deletes all old rows, including any you added yourself
TRUNCATE TABLE gallery_images;

INSERT INTO gallery_images (title, category, image_url) VALUES
('Cat 1',  'Cat', 'https://loremflickr.com/600/400/cat?lock=1'),
('Cat 2',  'Cat', 'https://loremflickr.com/600/400/cat?lock=2'),
('Cat 3',  'Cat', 'https://loremflickr.com/600/400/cat?lock=3'),
('Cat 4',  'Cat', 'https://loremflickr.com/600/400/cat?lock=4'),
('Cat 5',  'Cat', 'https://loremflickr.com/600/400/cat?lock=5'),
('Cat 6',  'Cat', 'https://loremflickr.com/600/400/cat?lock=6'),
('Cat 7',  'Cat', 'https://loremflickr.com/600/400/cat?lock=7'),
('Cat 8',  'Cat', 'https://loremflickr.com/600/400/cat?lock=8'),
('Cat 9',  'Cat', 'https://loremflickr.com/600/400/cat?lock=9'),
('Cat 10', 'Cat', 'https://loremflickr.com/600/400/cat?lock=10'),

('Tiger 1',  'Tiger', 'https://loremflickr.com/600/400/tiger?lock=11'),
('Tiger 2',  'Tiger', 'https://loremflickr.com/600/400/tiger?lock=12'),
('Tiger 3',  'Tiger', 'https://loremflickr.com/600/400/tiger?lock=13'),
('Tiger 4',  'Tiger', 'https://loremflickr.com/600/400/tiger?lock=14'),
('Tiger 5',  'Tiger', 'https://loremflickr.com/600/400/tiger?lock=15'),
('Tiger 6',  'Tiger', 'https://loremflickr.com/600/400/tiger?lock=16'),
('Tiger 7',  'Tiger', 'https://loremflickr.com/600/400/tiger?lock=17'),
('Tiger 8',  'Tiger', 'https://loremflickr.com/600/400/tiger?lock=18'),
('Tiger 9',  'Tiger', 'https://loremflickr.com/600/400/tiger?lock=19'),
('Tiger 10', 'Tiger', 'https://loremflickr.com/600/400/tiger?lock=20'),

('Lion 1',  'Lion', 'https://loremflickr.com/600/400/lion?lock=21'),
('Lion 2',  'Lion', 'https://loremflickr.com/600/400/lion?lock=22'),
('Lion 3',  'Lion', 'https://loremflickr.com/600/400/lion?lock=23'),
('Lion 4',  'Lion', 'https://loremflickr.com/600/400/lion?lock=24'),
('Lion 5',  'Lion', 'https://loremflickr.com/600/400/lion?lock=25'),
('Lion 6',  'Lion', 'https://loremflickr.com/600/400/lion?lock=26'),
('Lion 7',  'Lion', 'https://loremflickr.com/600/400/lion?lock=27'),
('Lion 8',  'Lion', 'https://loremflickr.com/600/400/lion?lock=28'),
('Lion 9',  'Lion', 'https://loremflickr.com/600/400/lion?lock=29'),
('Lion 10', 'Lion', 'https://loremflickr.com/600/400/lion?lock=30'),

-- Hero and About pictures (not shown as gallery cards)
('gallery', 'Site', 'https://loremflickr.com/800/600/lion?lock=31'),
('album',   'Site', 'https://loremflickr.com/800/600/tiger?lock=32');