import { useState } from 'react';

type Tab = 'overview' | 'schema' | 'operations';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b p-4">
        <h1 className="text-xl font-bold">📚 Library Management System</h1>
        <p className="text-sm text-gray-600">Java/Spring Boot + PostgreSQL</p>
      </header>

      <nav className="bg-white border-b flex gap-2 p-2">
        <button onClick={() => setActiveTab('overview')} className={`px-4 py-2 rounded ${activeTab === 'overview' ? 'bg-blue-100' : ''}`}>Обзор</button>
        <button onClick={() => setActiveTab('schema')} className={`px-4 py-2 rounded ${activeTab === 'schema' ? 'bg-blue-100' : ''}`}>Схема БД</button>
        <button onClick={() => setActiveTab('operations')} className={`px-4 py-2 rounded ${activeTab === 'operations' ? 'bg-blue-100' : ''}`}>Бизнес-операции</button>
      </nav>

      <main className="max-w-5xl mx-auto p-6">
        {activeTab === 'overview' && <Overview />}
        {activeTab === 'schema' && <SchemaView />}
        {activeTab === 'operations' && <OperationsView />}
      </main>
    </div>
  );
}

function Overview() {
  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h2 className="font-bold text-lg mb-2">🎯 Что это?</h2>
        <p>Система управления библиотекой. Учёт книг, читателей, выдач и бронирований.</p>
      </div>

      <div className="bg-white border rounded-lg p-4">
        <h2 className="font-bold text-lg mb-3">📊 Предметная область</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <h3 className="font-semibold mb-2">Сущности:</h3>
            <ul className="space-y-1">
              <li>• <strong>Author</strong> — автор</li>
              <li>• <strong>Category</strong> — категория</li>
              <li>• <strong>Book</strong> — книга</li>
              <li>• <strong>Reader</strong> — читатель</li>
              <li>• <strong>Loan</strong> — выдача</li>
              <li>• <strong>Reservation</strong> — бронь</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Связи:</h3>
            <ul className="space-y-1">
              <li>• Author → Book (1:N)</li>
              <li>• Category → Book (1:N)</li>
              <li>• Reader → Loan (1:N)</li>
              <li>• Book → Loan (1:N)</li>
              <li>• Reader → Reservation (1:N)</li>
              <li>• Book → Reservation (1:N)</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-lg p-4">
        <h2 className="font-bold text-lg mb-3">⭐ 5 Бизнес-операций</h2>
        <div className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-bold">1</span>
            <div><strong>Выдать книгу</strong> — проверка доступности, лимитов, просрочек</div>
          </div>
          <div className="flex items-start gap-2">
            <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-bold">2</span>
            <div><strong>Вернуть книгу</strong> — расчёт штрафа, обновление рейтинга</div>
          </div>
          <div className="flex items-start gap-2">
            <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-xs font-bold">3</span>
            <div><strong>Забронировать</strong> — для недоступных книг на 7 дней</div>
          </div>
          <div className="flex items-start gap-2">
            <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded text-xs font-bold">4</span>
            <div><strong>Продлить выдачу</strong> — на 14 дней (макс. 2 раза)</div>
          </div>
          <div className="flex items-start gap-2">
            <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded text-xs font-bold">5</span>
            <div><strong>Заблокировать читателя</strong> — при систематических просрочках</div>
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-lg p-4">
        <h2 className="font-bold text-lg mb-3">🛠 Технологии</h2>
        <div className="flex flex-wrap gap-2">
          {['Java 17', 'Spring Boot 3', 'PostgreSQL', 'Spring Data JPA', 'Flyway', 'Maven'].map(t => (
            <span key={t} className="px-3 py-1 bg-gray-100 rounded text-sm">{t}</span>
          ))}
        </div>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h2 className="font-bold text-lg mb-2">🚀 Как запустить</h2>
        <ol className="list-decimal list-inside space-y-1 text-sm">
          <li>Откройте папку <code className="bg-white px-1 rounded">java-project</code> в IntelliJ IDEA</li>
          <li>Дождитесь загрузки Maven-зависимостей</li>
          <li>Создайте БД PostgreSQL: <code className="bg-white px-1 rounded">createdb library_db</code></li>
          <li>Укажите пароль в <code className="bg-white px-1 rounded">application.properties</code></li>
          <li>Запустите <code className="bg-white px-1 rounded">LibraryApplication.java</code></li>
        </ol>
      </div>
    </div>
  );
}

function SchemaView() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">🗃 Схема базы данных</h2>
      
      <div className="bg-gray-900 text-gray-300 rounded-lg p-4 overflow-x-auto">
        <pre className="text-xs font-mono">
{`CREATE TABLE authors (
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
    total_copies INTEGER CHECK (total_copies > 0),
    available_copies INTEGER CHECK (available_copies >= 0)
);

CREATE TABLE readers (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    phone VARCHAR(20),
    registration_date DATE DEFAULT CURRENT_DATE,
    max_books_allowed INTEGER DEFAULT 5,
    rating INTEGER CHECK (rating BETWEEN 0 AND 100)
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
);`}
        </pre>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <h3 className="font-bold mb-2">🔒 Ограничения целостности</h3>
        <ul className="text-sm space-y-1">
          <li>• <code>available_copies ≥ 0</code> — нельзя выдать больше, чем есть</li>
          <li>• <code>total_copies &gt; 0</code> — книга должна иметь экземпляры</li>
          <li>• <code>rating ∈ [0, 100]</code> — рейтинг ограничен</li>
          <li>• <code>UNIQUE</code> — isbn и email уникальны</li>
          <li>• <code>FOREIGN KEY</code> — все ссылки на существующие записи</li>
        </ul>
      </div>
    </div>
  );
}

function OperationsView() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">⚡ Бизнес-операции</h2>
      
      <div className="space-y-3">
        <div className="bg-white border rounded-lg p-4">
          <h3 className="font-bold mb-2">1. Выдать книгу <code className="text-xs bg-gray-100 px-1 rounded">POST /api/operations/issue</code></h3>
          <p className="text-sm mb-2">Затрагивает: Book, Reader, Loan</p>
          <div className="text-sm">
            <strong>Проверки:</strong>
            <ul className="list-disc list-inside ml-2">
              <li>Книга доступна (available &gt; 0)</li>
              <li>Нет просрочек у читателя</li>
              <li>Лимит книг не превышен</li>
            </ul>
            <strong>Эффекты:</strong>
            <ul className="list-disc list-inside ml-2">
              <li>available_copies уменьшается</li>
              <li>Создаётся Loan (срок 14 дней)</li>
            </ul>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-4">
          <h3 className="font-bold mb-2">2. Вернуть книгу <code className="text-xs bg-gray-100 px-1 rounded">POST /api/operations/return</code></h3>
          <p className="text-sm mb-2">Затрагивает: Loan, Book, Reader</p>
          <div className="text-sm">
            <strong>Эффекты:</strong>
            <ul className="list-disc list-inside ml-2">
              <li>available_copies увеличивается</li>
              <li>Штраф: 50₽/день просрочки</li>
              <li>Рейтинг: +5 (вовремя) / -10 (просрочка)</li>
            </ul>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-4">
          <h3 className="font-bold mb-2">3. Забронировать <code className="text-xs bg-gray-100 px-1 rounded">POST /api/operations/reserve</code></h3>
          <p className="text-sm mb-2">Затрагивает: Book, Reader, Reservation</p>
          <div className="text-sm">
            <strong>Проверки:</strong>
            <ul className="list-disc list-inside ml-2">
              <li>Книга недоступна (available = 0)</li>
            </ul>
            <strong>Эффекты:</strong>
            <ul className="list-disc list-inside ml-2">
              <li>Создаётся Reservation (срок 7 дней)</li>
            </ul>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-4">
          <h3 className="font-bold mb-2">4. Продлить выдачу <code className="text-xs bg-gray-100 px-1 rounded">PUT /api/operations/renew</code></h3>
          <p className="text-sm mb-2">Затрагивает: Loan, Reservation</p>
          <div className="text-sm">
            <strong>Проверки:</strong>
            <ul className="list-disc list-inside ml-2">
              <li>Нет бронирований на книгу</li>
              <li>Продлено менее 2 раз</li>
            </ul>
            <strong>Эффекты:</strong>
            <ul className="list-disc list-inside ml-2">
              <li>due_date + 14 дней</li>
            </ul>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-4">
          <h3 className="font-bold mb-2">5. Заблокировать читателя <code className="text-xs bg-gray-100 px-1 rounded">PUT /api/operations/block-reader</code></h3>
          <p className="text-sm mb-2">Затрагивает: Reader, Loan, Reservation</p>
          <div className="text-sm">
            <strong>Эффекты:</strong>
            <ul className="list-disc list-inside ml-2">
              <li>max_books_allowed = 0</li>
              <li>Все активные выдачи → overdue</li>
              <li>Брони отменяются</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
