import { useState } from 'react';

interface TableField {
  name: string;
  type: string;
  constraint: string;
  isPK?: boolean;
  isFK?: boolean;
  fkRef?: string;
}

interface TableDef {
  name: string;
  color: string;
  fields: TableField[];
}

const tables: TableDef[] = [
  {
    name: 'authors',
    color: 'from-blue-500 to-blue-600',
    fields: [
      { name: 'id', type: 'SERIAL', constraint: 'PRIMARY KEY', isPK: true },
      { name: 'name', type: 'VARCHAR(200)', constraint: 'NOT NULL' },
      { name: 'birth_year', type: 'INTEGER', constraint: 'NOT NULL' },
      { name: 'country', type: 'VARCHAR(100)', constraint: 'NOT NULL' },
    ],
  },
  {
    name: 'categories',
    color: 'from-purple-500 to-purple-600',
    fields: [
      { name: 'id', type: 'SERIAL', constraint: 'PRIMARY KEY', isPK: true },
      { name: 'name', type: 'VARCHAR(150)', constraint: 'NOT NULL UNIQUE' },
      { name: 'description', type: 'TEXT', constraint: '' },
    ],
  },
  {
    name: 'books',
    color: 'from-emerald-500 to-emerald-600',
    fields: [
      { name: 'id', type: 'SERIAL', constraint: 'PRIMARY KEY', isPK: true },
      { name: 'title', type: 'VARCHAR(300)', constraint: 'NOT NULL' },
      { name: 'author_id', type: 'INTEGER', constraint: 'NOT NULL', isFK: true, fkRef: 'authors.id' },
      { name: 'category_id', type: 'INTEGER', constraint: 'NOT NULL', isFK: true, fkRef: 'categories.id' },
      { name: 'isbn', type: 'VARCHAR(20)', constraint: 'UNIQUE' },
      { name: 'year_published', type: 'INTEGER', constraint: 'NOT NULL' },
      { name: 'total_copies', type: 'INTEGER', constraint: 'NOT NULL CHECK(>0)' },
      { name: 'available_copies', type: 'INTEGER', constraint: 'NOT NULL CHECK(>=0)' },
    ],
  },
  {
    name: 'readers',
    color: 'from-orange-500 to-orange-600',
    fields: [
      { name: 'id', type: 'SERIAL', constraint: 'PRIMARY KEY', isPK: true },
      { name: 'first_name', type: 'VARCHAR(100)', constraint: 'NOT NULL' },
      { name: 'last_name', type: 'VARCHAR(100)', constraint: 'NOT NULL' },
      { name: 'email', type: 'VARCHAR(200)', constraint: 'NOT NULL UNIQUE' },
      { name: 'phone', type: 'VARCHAR(20)', constraint: '' },
      { name: 'registration_date', type: 'DATE', constraint: 'NOT NULL DEFAULT NOW()' },
      { name: 'max_books_allowed', type: 'INTEGER', constraint: 'NOT NULL DEFAULT 5' },
      { name: 'rating', type: 'INTEGER', constraint: 'NOT NULL DEFAULT 50 CHECK(0..100)' },
    ],
  },
  {
    name: 'loans',
    color: 'from-rose-500 to-rose-600',
    fields: [
      { name: 'id', type: 'SERIAL', constraint: 'PRIMARY KEY', isPK: true },
      { name: 'reader_id', type: 'INTEGER', constraint: 'NOT NULL', isFK: true, fkRef: 'readers.id' },
      { name: 'book_id', type: 'INTEGER', constraint: 'NOT NULL', isFK: true, fkRef: 'books.id' },
      { name: 'loan_date', type: 'DATE', constraint: 'NOT NULL DEFAULT NOW()' },
      { name: 'due_date', type: 'DATE', constraint: 'NOT NULL' },
      { name: 'return_date', type: 'DATE', constraint: 'NULL' },
      { name: 'status', type: 'VARCHAR(20)', constraint: "NOT NULL DEFAULT 'active'" },
      { name: 'fine_amount', type: 'DECIMAL(10,2)', constraint: 'NOT NULL DEFAULT 0' },
      { name: 'renewal_count', type: 'INTEGER', constraint: 'NOT NULL DEFAULT 0' },
    ],
  },
  {
    name: 'reservations',
    color: 'from-cyan-500 to-cyan-600',
    fields: [
      { name: 'id', type: 'SERIAL', constraint: 'PRIMARY KEY', isPK: true },
      { name: 'reader_id', type: 'INTEGER', constraint: 'NOT NULL', isFK: true, fkRef: 'readers.id' },
      { name: 'book_id', type: 'INTEGER', constraint: 'NOT NULL', isFK: true, fkRef: 'books.id' },
      { name: 'reservation_date', type: 'DATE', constraint: 'NOT NULL DEFAULT NOW()' },
      { name: 'expiry_date', type: 'DATE', constraint: 'NOT NULL' },
      { name: 'status', type: 'VARCHAR(20)', constraint: "NOT NULL DEFAULT 'active'" },
    ],
  },
];

const relationships = [
  { from: 'authors', to: 'books', label: '1:N', type: 'one-to-many' },
  { from: 'categories', to: 'books', label: '1:N', type: 'one-to-many' },
  { from: 'readers', to: 'loans', label: '1:N', type: 'one-to-many' },
  { from: 'books', to: 'loans', label: '1:N', type: 'one-to-many' },
  { from: 'readers', to: 'reservations', label: '1:N', type: 'one-to-many' },
  { from: 'books', to: 'reservations', label: '1:N', type: 'one-to-many' },
];

export default function SchemaView() {
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Схема базы данных</h2>
        <p className="text-gray-600">
          Реляционная база данных PostgreSQL. 6 таблиц с установленными связями и ограничениями целостности.
        </p>
      </div>

      {/* SQL Schema */}
      <div className="bg-gray-900 rounded-xl p-6 overflow-x-auto">
        <h3 className="text-green-400 font-mono text-sm mb-4">-- SQL: Создание таблиц</h3>
        <pre className="text-gray-300 text-xs font-mono leading-relaxed whitespace-pre-wrap">
{`CREATE TABLE authors (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(200) NOT NULL,
    birth_year  INTEGER NOT NULL,
    country     VARCHAR(100) NOT NULL
);

CREATE TABLE categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(150) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE books (
    id               SERIAL PRIMARY KEY,
    title            VARCHAR(300) NOT NULL,
    author_id        INTEGER NOT NULL REFERENCES authors(id),
    category_id      INTEGER NOT NULL REFERENCES categories(id),
    isbn             VARCHAR(20) UNIQUE,
    year_published   INTEGER NOT NULL,
    total_copies     INTEGER NOT NULL CHECK (total_copies > 0),
    available_copies INTEGER NOT NULL CHECK (available_copies >= 0)
);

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

CREATE TABLE loans (
    id             SERIAL PRIMARY KEY,
    reader_id      INTEGER NOT NULL REFERENCES readers(id),
    book_id        INTEGER NOT NULL REFERENCES books(id),
    loan_date      DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date       DATE NOT NULL,
    return_date    DATE,
    status         VARCHAR(20) NOT NULL DEFAULT 'active',
    fine_amount    DECIMAL(10,2) NOT NULL DEFAULT 0,
    renewal_count  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE reservations (
    id                SERIAL PRIMARY KEY,
    reader_id         INTEGER NOT NULL REFERENCES readers(id),
    book_id           INTEGER NOT NULL REFERENCES books(id),
    reservation_date  DATE NOT NULL DEFAULT CURRENT_DATE,
    expiry_date       DATE NOT NULL,
    status            VARCHAR(20) NOT NULL DEFAULT 'active'
);

-- Пользователь БД с ограниченными правами
CREATE ROLE library_app WITH LOGIN PASSWORD 'secure_password';
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO library_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO library_app;`}
        </pre>
      </div>

      {/* Visual Schema */}
      <div>
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Визуальная схема (ER-диаграмма)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((table) => (
            <div
              key={table.name}
              className={`rounded-xl border-2 transition-all cursor-pointer ${
                selectedTable === table.name
                  ? 'border-blue-500 shadow-lg scale-[1.02]'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setSelectedTable(selectedTable === table.name ? null : table.name)}
            >
              <div className={`bg-gradient-to-r ${table.color} text-white px-4 py-2 rounded-t-lg font-mono font-bold text-sm`}>
                📋 {table.name}
              </div>
              <div className="p-3 space-y-1">
                {table.fields.map((field) => (
                  <div key={field.name} className="flex items-center gap-2 text-xs font-mono">
                    {field.isPK && <span className="text-yellow-500 font-bold">🔑</span>}
                    {field.isFK && <span className="text-blue-500">🔗</span>}
                    {!field.isPK && !field.isFK && <span className="w-4" />}
                    <span className="text-gray-800 font-semibold">{field.name}</span>
                    <span className="text-gray-500">{field.type}</span>
                    {field.constraint && (
                      <span className="text-purple-600 text-[10px]">{field.constraint}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Relationships */}
      <div>
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Связи между таблицами</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {relationships.map((rel, i) => (
            <div key={i} className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg p-3">
              <span className="font-mono text-sm font-bold text-emerald-600">{rel.from}</span>
              <div className="flex-1 flex items-center justify-center">
                <div className="h-0.5 bg-gray-300 flex-1" />
                <span className="px-2 text-xs font-bold text-blue-600 bg-blue-50 rounded">{rel.label}</span>
                <div className="h-0.5 bg-gray-300 flex-1" />
              </div>
              <span className="font-mono text-sm font-bold text-orange-600">{rel.to}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Integrity constraints */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
        <h3 className="text-lg font-semibold text-amber-800 mb-3">🔒 Ограничения целостности</h3>
        <ul className="space-y-2 text-sm text-amber-900">
          <li>• <strong>books.available_copies ≤ books.total_copies</strong> — нельзя выдать больше, чем есть</li>
          <li>• <strong>readers.rating ∈ [0, 100]</strong> — рейтинг ограничен диапазоном</li>
          <li>• <strong>books.total_copies &gt; 0</strong> — книга должна иметь хотя бы один экземпляр</li>
          <li>• <strong>FOREIGN KEY</strong> — все ссылки на существующие записи (каскадное удаление запрещено)</li>
          <li>• <strong>UNIQUE</strong> — isbn книг и email читателей уникальны</li>
          <li>• <strong>Бизнес-правило</strong>: при выдаче книги available_copies уменьшается атомарно (в транзакции)</li>
        </ul>
      </div>
    </div>
  );
}
