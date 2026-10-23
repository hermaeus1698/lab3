CREATE TABLE authors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    birth_year INTEGER NOT NULL,
    country VARCHAR(100) NOT NULL
);

CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE books (
    id SERIAL PRIMARY KEY,
    title VARCHAR(300) NOT NULL,
    author_id INTEGER REFERENCES authors(id),
    category_id INTEGER REFERENCES categories(id),
    isbn VARCHAR(20) UNIQUE,
    year_published INTEGER NOT NULL,
    total_copies INTEGER NOT NULL CHECK (total_copies > 0),
    available_copies INTEGER NOT NULL CHECK (available_copies >= 0)
);

CREATE TABLE readers (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(200) NOT NULL UNIQUE,
    phone VARCHAR(20),
    registration_date DATE DEFAULT CURRENT_DATE,
    max_books_allowed INTEGER DEFAULT 5,
    rating INTEGER DEFAULT 50 CHECK (rating BETWEEN 0 AND 100)
);

CREATE TABLE loans (
    id SERIAL PRIMARY KEY,
    reader_id INTEGER REFERENCES readers(id),
    book_id INTEGER REFERENCES books(id),
    loan_date DATE DEFAULT CURRENT_DATE,
    due_date DATE NOT NULL,
    return_date DATE,
    status VARCHAR(20) DEFAULT 'active',
    fine_amount DECIMAL(10,2) DEFAULT 0,
    renewal_count INTEGER DEFAULT 0
);

CREATE TABLE reservations (
    id SERIAL PRIMARY KEY,
    reader_id INTEGER REFERENCES readers(id),
    book_id INTEGER REFERENCES books(id),
    reservation_date DATE DEFAULT CURRENT_DATE,
    expiry_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'active'
);
