-- Таблица авторов
CREATE TABLE authors (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(200) NOT NULL,
    birth_year  INTEGER NOT NULL,
    country     VARCHAR(100) NOT NULL
);

-- Таблица категорий
CREATE TABLE categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(150) NOT NULL UNIQUE,
    description TEXT
);

-- Таблица книг
CREATE TABLE books (
    id               SERIAL PRIMARY KEY,
    title            VARCHAR(300) NOT NULL,
    author_id        INTEGER NOT NULL REFERENCES authors(id) ON DELETE RESTRICT,
    category_id      INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    isbn             VARCHAR(20) UNIQUE,
    year_published   INTEGER NOT NULL,
    total_copies     INTEGER NOT NULL CHECK (total_copies > 0),
    available_copies INTEGER NOT NULL CHECK (available_copies >= 0)
);

-- Таблица читателей
CREATE TABLE readers (
    id                SERIAL PRIMARY KEY,
    first_name        VARCHAR(100) NOT NULL,
    last_name         VARCHAR(100) NOT NULL,
    email             VARCHAR(200) NOT NULL UNIQUE,
    phone             VARCHAR(20),
    registration_date DATE NOT NULL DEFAULT CURRENT_DATE,
    max_books_allowed INTEGER NOT NULL DEFAULT 5,
    rating            INTEGER NOT NULL DEFAULT 50 CHECK (rating BETWEEN 0 AND 100)
);

-- Таблица выдач
CREATE TABLE loans (
    id             SERIAL PRIMARY KEY,
    reader_id      INTEGER NOT NULL REFERENCES readers(id) ON DELETE RESTRICT,
    book_id        INTEGER NOT NULL REFERENCES books(id) ON DELETE RESTRICT,
    loan_date      DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date       DATE NOT NULL,
    return_date    DATE,
    status         VARCHAR(20) NOT NULL DEFAULT 'active',
    fine_amount    DECIMAL(10,2) NOT NULL DEFAULT 0,
    renewal_count  INTEGER NOT NULL DEFAULT 0
);

-- Таблица бронирований
CREATE TABLE reservations (
    id                SERIAL PRIMARY KEY,
    reader_id         INTEGER NOT NULL REFERENCES readers(id) ON DELETE RESTRICT,
    book_id           INTEGER NOT NULL REFERENCES books(id) ON DELETE RESTRICT,
    reservation_date  DATE NOT NULL DEFAULT CURRENT_DATE,
    expiry_date       DATE NOT NULL,
    status            VARCHAR(20) NOT NULL DEFAULT 'active'
);

-- Индексы для производительности
CREATE INDEX idx_books_author ON books(author_id);
CREATE INDEX idx_books_category ON books(category_id);
CREATE INDEX idx_loans_reader ON loans(reader_id);
CREATE INDEX idx_loans_book ON loans(book_id);
CREATE INDEX idx_loans_status ON loans(status);
CREATE INDEX idx_reservations_reader ON reservations(reader_id);
CREATE INDEX idx_reservations_book ON reservations(book_id);
CREATE INDEX idx_reservations_status ON reservations(status);
