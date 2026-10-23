import { useState } from 'react';

type Tab = 'overview' | 'schema' | 'operations';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  return (
    <div className="p-6 max-w-3xl mx-auto font-sans">
      <h1 className="text-xl font-bold mb-1">Library Management System</h1>
      <p className="text-xs text-gray-600 mb-4">Java / Spring Boot / PostgreSQL</p>

      <div className="flex gap-3 text-sm border-b pb-2 mb-4">
        <button onClick={() => setActiveTab('overview')} className={activeTab === 'overview' ? 'font-bold' : 'text-gray-500'}>Обзор</button>
        <button onClick={() => setActiveTab('schema')} className={activeTab === 'schema' ? 'font-bold' : 'text-gray-500'}>Схема БД</button>
        <button onClick={() => setActiveTab('operations')} className={activeTab === 'operations' ? 'font-bold' : 'text-gray-500'}>Бизнес-операции</button>
      </div>

      {activeTab === 'overview' && <Overview />}
      {activeTab === 'schema' && <SchemaView />}
      {activeTab === 'operations' && <OperationsView />}
    </div>
  );
}

function Overview() {
  return (
    <div className="text-sm">
      <p className="mb-3">Система управления библиотекой. Учёт книг, читателей, выдач и бронирований.</p>

      <h3 className="font-bold mt-4 mb-2">Сущности</h3>
      <table className="border-collapse text-sm mb-4">
        <tbody>
          <tr><td className="border px-2 py-1">Author</td><td className="border px-2 py-1">автор</td></tr>
          <tr><td className="border px-2 py-1">Category</td><td className="border px-2 py-1">категория</td></tr>
          <tr><td className="border px-2 py-1">Book</td><td className="border px-2 py-1">книга</td></tr>
          <tr><td className="border px-2 py-1">Reader</td><td className="border px-2 py-1">читатель</td></tr>
          <tr><td className="border px-2 py-1">Loan</td><td className="border px-2 py-1">выдача</td></tr>
          <tr><td className="border px-2 py-1">Reservation</td><td className="border px-2 py-1">бронь</td></tr>
        </tbody>
      </table>

      <h3 className="font-bold mt-4 mb-2">Связи</h3>
      <div className="font-mono text-xs space-y-1 mb-4">
        <div>Author --&gt; Book (1:N)</div>
        <div>Category --&gt; Book (1:N)</div>
        <div>Reader --&gt; Loan (1:N)</div>
        <div>Book --&gt; Loan (1:N)</div>
        <div>Reader --&gt; Reservation (1:N)</div>
        <div>Book --&gt; Reservation (1:N)</div>
      </div>

      <h3 className="font-bold mt-4 mb-2">Технологии</h3>
      <ul className="list-disc list-inside text-xs mb-4">
        <li>Java 17, Spring Boot 3</li>
        <li>Spring Data JPA, Hibernate</li>
        <li>PostgreSQL</li>
        <li>Flyway (миграции)</li>
        <li>Maven</li>
      </ul>

      <h3 className="font-bold mt-4 mb-2">Запуск</h3>
      <ol className="list-decimal list-inside text-xs">
        <li>Скачать проект и распаковать</li>
        <li>Открыть папку backend/ в IntelliJ IDEA</li>
        <li>Создать БД: createdb library_db</li>
        <li>Указать пароль в application.properties</li>
        <li>Запустить LibraryApplication.java</li>
      </ol>
    </div>
  );
}

function SchemaView() {
  return (
    <div className="text-sm">
      <h3 className="font-bold mb-2">Таблицы</h3>
      <pre className="text-xs bg-gray-50 border p-3 mb-4 overflow-x-auto">
{`authors (id, name, birth_year, country)
   |
   v
books (id, title, author_id, category_id, isbn,
       year_published, total_copies, available_copies)
   ^
   |
categories (id, name, description)


readers (id, first_name, last_name, email, phone,
         registration_date, max_books_allowed, rating)
   |
   v
loans (id, reader_id, book_id, loan_date, due_date,
       return_date, status, fine_amount, renewal_count)


readers --> reservations (id, reader_id, book_id,
                          reservation_date, expiry_date, status)
books   --> reservations`}
      </pre>

      <h3 className="font-bold mt-4 mb-2">Ограничения целостности</h3>
      <ul className="list-disc list-inside text-xs">
        <li>available_copies &gt;= 0</li>
        <li>total_copies &gt; 0</li>
        <li>rating BETWEEN 0 AND 100</li>
        <li>isbn UNIQUE</li>
        <li>email UNIQUE</li>
        <li>FOREIGN KEY на все id</li>
      </ul>
    </div>
  );
}

function OperationsView() {
  return (
    <div className="text-sm">
      <div className="border-b pb-3 mb-3">
        <h3 className="font-bold">1. Выдать книгу</h3>
        <div className="text-xs text-gray-600">POST /api/operations/issue</div>
        <div className="text-xs mt-1">Тела: Book, Reader, Loan</div>
        <div className="text-xs">Проверки: available &gt; 0, нет просрочек, лимит не превышен</div>
        <div className="text-xs">Эффект: available--, создаётся Loan (14 дней)</div>
      </div>

      <div className="border-b pb-3 mb-3">
        <h3 className="font-bold">2. Вернуть книгу</h3>
        <div className="text-xs text-gray-600">POST /api/operations/return</div>
        <div className="text-xs mt-1">Тела: Loan, Book, Reader</div>
        <div className="text-xs">Эффект: available++, штраф 50 руб/день, рейтинг +5 или -10</div>
      </div>

      <div className="border-b pb-3 mb-3">
        <h3 className="font-bold">3. Забронировать</h3>
        <div className="text-xs text-gray-600">POST /api/operations/reserve</div>
        <div className="text-xs mt-1">Тела: Book, Reader, Reservation</div>
        <div className="text-xs">Проверка: книга недоступна</div>
        <div className="text-xs">Эффект: создаётся Reservation (7 дней)</div>
      </div>

      <div className="border-b pb-3 mb-3">
        <h3 className="font-bold">4. Продлить выдачу</h3>
        <div className="text-xs text-gray-600">PUT /api/operations/renew</div>
        <div className="text-xs mt-1">Тела: Loan, Reservation</div>
        <div className="text-xs">Проверки: нет броней, продлено &lt; 2 раз</div>
        <div className="text-xs">Эффект: due_date + 14 дней</div>
      </div>

      <div className="pb-3">
        <h3 className="font-bold">5. Заблокировать читателя</h3>
        <div className="text-xs text-gray-600">PUT /api/operations/block-reader</div>
        <div className="text-xs mt-1">Тела: Reader, Loan, Reservation</div>
        <div className="text-xs">Эффект: max_books_allowed=0, все выдачи --&gt; overdue, брони отменяются</div>
      </div>
    </div>
  );
}
