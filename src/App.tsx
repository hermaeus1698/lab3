import { useState } from 'react';

type Tab = 'overview' | 'schema' | 'operations';

interface Book {
  id: number;
  title: string;
  available: number;
  total: number;
}

interface Reader {
  id: number;
  name: string;
  maxBooks: number;
  rating: number;
}

interface Loan {
  id: number;
  readerId: number;
  bookId: number;
  dueDate: string;
  status: string;
  fine: number;
}

interface Reservation {
  id: number;
  readerId: number;
  bookId: number;
  expiryDate: string;
  status: string;
}

const initialBooks: Book[] = [
  { id: 1, title: 'Преступление и наказание', available: 3, total: 5 },
  { id: 2, title: 'Война и мир', available: 2, total: 3 },
  { id: 3, title: '1984', available: 3, total: 6 },
];

const initialReaders: Reader[] = [
  { id: 1, name: 'Анна', maxBooks: 5, rating: 85 },
  { id: 2, name: 'Иван', maxBooks: 3, rating: 60 },
];

const initialLoans: Loan[] = [
  { id: 1, readerId: 1, bookId: 3, dueDate: '2025-02-15', status: 'active', fine: 0 },
];

const initialReservations: Reservation[] = [];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('operations');

  return (
    <div className="p-6 max-w-5xl mx-auto font-sans">
      <h1 className="text-xl font-bold mb-1">Library Management System</h1>
      <p className="text-xs text-gray-600 mb-4">Java / Spring Boot / PostgreSQL</p>

      <div className="flex gap-3 text-sm border-b pb-2 mb-4">
        <button onClick={() => setActiveTab('overview')} className={activeTab === 'overview' ? 'font-bold' : 'text-gray-500'}>Обзор</button>
        <button onClick={() => setActiveTab('schema')} className={activeTab === 'schema' ? 'font-bold' : 'text-gray-500'}>Схема БД</button>
        <button onClick={() => setActiveTab('operations')} className={activeTab === 'operations' ? 'font-bold' : 'text-gray-500'}>Бизнес-операции</button>
      </div>

      {activeTab === 'overview' && <Overview />}
      {activeTab === 'schema' && <SchemaView />}
      {activeTab === 'operations' && <OperationsDemo />}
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

function OperationsDemo() {
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [readers, setReaders] = useState<Reader[]>(initialReaders);
  const [loans, setLoans] = useState<Loan[]>(initialLoans);
  const [reservations, setReservations] = useState<Reservation[]>(initialReservations);
  const [log, setLog] = useState<string[]>([]);

  const [selectedReader, setSelectedReader] = useState(1);
  const [selectedBook, setSelectedBook] = useState(1);
  const [selectedLoan, setSelectedLoan] = useState(1);

  const addLog = (msg: string) => {
    setLog(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev]);
  };

  const reset = () => {
    setBooks(initialBooks);
    setReaders(initialReaders);
    setLoans(initialLoans);
    setReservations(initialReservations);
    setLog([]);
  };

  // Бизнес-операция 1: Выдать книгу
  const issueBook = () => {
    const book = books.find(b => b.id === selectedBook);
    const reader = readers.find(r => r.id === selectedReader);
    if (!book || !reader) return;

    if (book.available <= 0) {
      addLog(`❌ Ошибка: книга "${book.title}" недоступна`);
      return;
    }

    const activeLoans = loans.filter(l => l.readerId === selectedReader && l.status === 'active');
    if (activeLoans.length >= reader.maxBooks) {
      addLog(`❌ Ошибка: превышен лимит книг у ${reader.name}`);
      return;
    }

    setBooks(books.map(b => b.id === selectedBook ? { ...b, available: b.available - 1 } : b));
    
    const newLoan: Loan = {
      id: loans.length + 1,
      readerId: selectedReader,
      bookId: selectedBook,
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      status: 'active',
      fine: 0,
    };
    setLoans([...loans, newLoan]);
    addLog(`✅ Выдана "${book.title}" читателю ${reader.name}. Срок до ${newLoan.dueDate}`);
  };

  // Бизнес-операция 2: Вернуть книгу
  const returnBook = () => {
    const loan = loans.find(l => l.id === selectedLoan);
    if (!loan) return;

    if (loan.status === 'returned') {
      addLog(`❌ Ошибка: книга уже возвращена`);
      return;
    }

    const book = books.find(b => b.id === loan.bookId);
    const reader = readers.find(r => r.id === loan.readerId);
    if (!book || !reader) return;

    const today = new Date();
    const dueDate = new Date(loan.dueDate);
    const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / 86400000);
    const fine = daysOverdue > 0 ? daysOverdue * 50 : 0;

    setBooks(books.map(b => b.id === loan.bookId ? { ...b, available: b.available + 1 } : b));
    setLoans(loans.map(l => l.id === selectedLoan ? { ...l, status: 'returned', fine } : l));
    
    const ratingChange = daysOverdue > 0 ? -10 : 5;
    setReaders(readers.map(r => r.id === loan.readerId ? { ...r, rating: Math.min(100, Math.max(0, r.rating + ratingChange)) } : r));

    if (fine > 0) {
      addLog(`✅ Возвращена "${book.title}" с опозданием на ${daysOverdue} дн. Штраф: ${fine}₽. Рейтинг ${reader.name}: ${ratingChange}`);
    } else {
      addLog(`✅ Возвращена "${book.title}" вовремя. Рейтинг ${reader.name}: +5`);
    }
  };

  // Бизнес-операция 3: Забронировать
  const reserveBook = () => {
    const book = books.find(b => b.id === selectedBook);
    const reader = readers.find(r => r.id === selectedReader);
    if (!book || !reader) return;

    if (book.available > 0) {
      addLog(`❌ Ошибка: книга "${book.title}" доступна, бронирование не нужно`);
      return;
    }

    const newRes: Reservation = {
      id: reservations.length + 1,
      readerId: selectedReader,
      bookId: selectedBook,
      expiryDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      status: 'active',
    };
    setReservations([...reservations, newRes]);
    addLog(`✅ Забронирована "${book.title}" для ${reader.name} до ${newRes.expiryDate}`);
  };

  // Бизнес-операция 4: Продлить выдачу
  const renewLoan = () => {
    const loan = loans.find(l => l.id === selectedLoan);
    if (!loan) return;

    if (loan.status !== 'active') {
      addLog(`❌ Ошибка: можно продлить только активную выдачу`);
      return;
    }

    const hasReservation = reservations.some(r => r.bookId === loan.bookId && r.status === 'active');
    if (hasReservation) {
      addLog(`❌ Ошибка: на книгу есть бронирования`);
      return;
    }

    const newDueDate = new Date(new Date(loan.dueDate).getTime() + 14 * 86400000).toISOString().split('T')[0];
    setLoans(loans.map(l => l.id === selectedLoan ? { ...l, dueDate: newDueDate } : l));
    addLog(`✅ Выдача продлена до ${newDueDate}`);
  };

  // Бизнес-операция 5: Заблокировать читателя
  const blockReader = () => {
    const reader = readers.find(r => r.id === selectedReader);
    if (!reader) return;

    const activeLoans = loans.filter(l => l.readerId === selectedReader && l.status === 'active');
    if (activeLoans.length === 0) {
      addLog(`❌ Ошибка: у ${reader.name} нет активных выдач`);
      return;
    }

    setReaders(readers.map(r => r.id === selectedReader ? { ...r, maxBooks: 0 } : r));
    setLoans(loans.map(l => l.readerId === selectedReader && l.status === 'active' ? { ...l, status: 'overdue' } : l));
    setReservations(reservations.map(r => r.readerId === selectedReader && r.status === 'active' ? { ...r, status: 'cancelled' } : r));
    
    addLog(`✅ Читатель ${reader.name} заблокирован. Все выдачи → overdue, брони отменены`);
  };

  return (
    <div className="text-sm">
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <h3 className="font-bold mb-2">Книги</h3>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-1">Название</th>
                <th className="text-left p-1">Доступно</th>
              </tr>
            </thead>
            <tbody>
              {books.map(b => (
                <tr key={b.id} className="border-b">
                  <td className="p-1">{b.title}</td>
                  <td className="p-1">{b.available}/{b.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h3 className="font-bold mb-2">Читатели</h3>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-1">Имя</th>
                <th className="text-left p-1">Лимит</th>
                <th className="text-left p-1">Рейтинг</th>
              </tr>
            </thead>
            <tbody>
              {readers.map(r => (
                <tr key={r.id} className="border-b">
                  <td className="p-1">{r.name}</td>
                  <td className="p-1">{r.maxBooks}</td>
                  <td className="p-1">{r.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <h3 className="font-bold mb-2">Выдачи</h3>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-1">ID</th>
                <th className="text-left p-1">Книга</th>
                <th className="text-left p-1">Срок</th>
                <th className="text-left p-1">Статус</th>
              </tr>
            </thead>
            <tbody>
              {loans.map(l => {
                const book = books.find(b => b.id === l.bookId);
                return (
                  <tr key={l.id} className="border-b">
                    <td className="p-1">{l.id}</td>
                    <td className="p-1">{book?.title}</td>
                    <td className="p-1">{l.dueDate}</td>
                    <td className="p-1">{l.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div>
          <h3 className="font-bold mb-2">Бронирования</h3>
          {reservations.length === 0 ? (
            <p className="text-xs text-gray-500">Нет бронирований</p>
          ) : (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-1">ID</th>
                  <th className="text-left p-1">Книга</th>
                  <th className="text-left p-1">Срок</th>
                  <th className="text-left p-1">Статус</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map(r => {
                  const book = books.find(b => b.id === r.bookId);
                  return (
                    <tr key={r.id} className="border-b">
                      <td className="p-1">{r.id}</td>
                      <td className="p-1">{book?.title}</td>
                      <td className="p-1">{r.expiryDate}</td>
                      <td className="p-1">{r.status}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="border p-3 mb-4">
        <h3 className="font-bold mb-2">Управление</h3>
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div>
            <label className="text-xs">Читатель:</label>
            <select value={selectedReader} onChange={e => setSelectedReader(+e.target.value)} className="w-full border p-1 text-xs">
              {readers.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs">Книга:</label>
            <select value={selectedBook} onChange={e => setSelectedBook(+e.target.value)} className="w-full border p-1 text-xs">
              {books.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs">Выдача:</label>
            <select value={selectedLoan} onChange={e => setSelectedLoan(+e.target.value)} className="w-full border p-1 text-xs">
              {loans.map(l => {
                const book = books.find(b => b.id === l.bookId);
                return <option key={l.id} value={l.id}>#{l.id} - {book?.title}</option>;
              })}
            </select>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          <button onClick={issueBook} className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700">1. Выдать книгу</button>
          <button onClick={returnBook} className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700">2. Вернуть книгу</button>
          <button onClick={reserveBook} className="px-3 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700">3. Забронировать</button>
          <button onClick={renewLoan} className="px-3 py-1 bg-yellow-600 text-white text-xs rounded hover:bg-yellow-700">4. Продлить</button>
          <button onClick={blockReader} className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700">5. Заблокировать</button>
          <button onClick={reset} className="px-3 py-1 bg-gray-500 text-white text-xs rounded hover:bg-gray-600">Сброс</button>
        </div>
      </div>

      {log.length > 0 && (
        <div className="border p-3">
          <h3 className="font-bold mb-2">Журнал операций</h3>
          <div className="max-h-48 overflow-y-auto">
            {log.map((entry, i) => (
              <div key={i} className="text-xs font-mono mb-1">{entry}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
