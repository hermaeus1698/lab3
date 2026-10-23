INSERT INTO authors (name, birth_year, country) VALUES
('Фёдор Достоевский', 1821, 'Россия'),
('Лев Толстой', 1828, 'Россия'),
('Габриэль Гарсия Маркес', 1927, 'Колумбия');

INSERT INTO categories (name, description) VALUES
('Классика', 'Классическая литература'),
('Фантастика', 'Научная фантастика');

INSERT INTO books (title, author_id, category_id, isbn, year_published, total_copies, available_copies) VALUES
('Преступление и наказание', 1, 1, '978-5-389-04926-6', 1866, 5, 3),
('Война и мир', 2, 1, '978-5-17-090254-3', 1869, 3, 2),
('1984', 3, 2, '978-5-17-080262-3', 1949, 6, 3);

INSERT INTO readers (first_name, last_name, email, phone, registration_date, max_books_allowed, rating) VALUES
('Анна', 'Петрова', 'anna@mail.ru', '+7-900-111-2233', '2024-01-15', 5, 85),
('Иван', 'Сидоров', 'ivan@mail.ru', '+7-900-222-3344', '2024-03-20', 3, 60);

INSERT INTO loans (reader_id, book_id, loan_date, due_date, return_date, status, fine_amount) VALUES
(1, 1, '2025-01-10', '2025-01-24', '2025-01-20', 'returned', 0),
(1, 3, '2025-02-01', '2025-02-15', NULL, 'active', 0),
(2, 2, '2025-01-05', '2025-01-19', '2025-01-25', 'returned', 120);

INSERT INTO reservations (reader_id, book_id, reservation_date, expiry_date, status) VALUES
(2, 1, '2025-02-15', '2025-02-22', 'active');
